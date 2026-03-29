import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, CheckCircle2, Circle, Trash2, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  getPlannerTasks,
  addPlannerTask,
  togglePlannerTask,
  deletePlannerTask,
  type PlannerTask,
} from "@/services/plannerService";

export default function StudyPlanner() {
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const { userProfile, getSupabaseForRole } = useAuth();
  const client = getSupabaseForRole(userProfile?.role || "student");

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = () => {
    getPlannerTasks(client)
      .then(setTasks)
      .catch((err) => toast.error("Failed to load tasks: " + err.message))
      .finally(() => setLoading(false));
  };

  const addTask = async () => {
    if (!newTask.trim() || adding) return;
    setAdding(true);
    try {
      const added = await addPlannerTask(newTask.trim(), client);
      setTasks([...tasks, added]);
      setNewTask("");
    } catch (err: any) {
      toast.error(err.message || "Failed to add task");
    } finally {
      setAdding(false);
    }
  };

  const toggle = async (id: string, isCompleted: boolean) => {
    // Optimistic UI update
    setTasks(tasks.map((t) => (t.id === id ? { ...t, is_completed: !t.is_completed } : t)));
    try {
      await togglePlannerTask(id, !isCompleted, client);
    } catch (err) {
      toast.error("Failed to update task");
      // Revert on error
      loadTasks();
    }
  };

  const remove = async (id: string) => {
    // Optimistic UI update
    const previousTasks = [...tasks];
    setTasks(tasks.filter((t) => t.id !== id));
    try {
      await deletePlannerTask(id, client);
    } catch (err) {
      toast.error("Failed to delete task");
      // Revert on error
      setTasks(previousTasks);
    }
  };

  const done = tasks.filter((t) => t.is_completed).length;
  const total = tasks.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Smart Study Planner</h1>
        <p className="text-muted-foreground text-sm">Organize your study tasks and track progress</p>
      </div>

      {/* Progress */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold text-foreground">Today's Progress</h3>
          <span className="text-sm text-muted-foreground">{done}/{total} completed</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8 }}
            className="h-full gradient-primary rounded-full"
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">{pct}% complete</p>
      </motion.div>

      {/* Add Task */}
      <div className="flex gap-3 mb-6">
        <Input
          placeholder="Add a new study task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          className="flex-1"
          disabled={adding || loading}
        />
        <Button onClick={addTask} disabled={adding || !newTask.trim() || loading} className="gradient-primary text-primary-foreground border-0">
          {adding ? <RefreshCw className="w-4 h-4 mr-1 animate-spin" /> : <Plus className="w-4 h-4 mr-1" />}
          Add
        </Button>
      </div>

      {/* Tasks */}
      <div className="space-y-3">
        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="glass-card p-4 h-14 animate-pulse bg-muted/30" />)
        ) : tasks.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <p>No tasks yet. Add one above to get started!</p>
          </div>
        ) : (
          <AnimatePresence>
            {tasks.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                layout
                className="glass-card p-4 flex items-center gap-3 hover-lift"
              >
                <button onClick={() => toggle(t.id, t.is_completed)} className="shrink-0">
                  {t.is_completed ? (
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
                <span className={`flex-1 text-sm ${t.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {t.task_text}
                </span>
                <button onClick={() => remove(t.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
