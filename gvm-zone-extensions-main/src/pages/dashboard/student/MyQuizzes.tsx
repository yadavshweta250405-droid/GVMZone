import { motion } from "framer-motion";
import { FileQuestion, CheckCircle2, XCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { getMyQuizzes } from "@/services/userActivityService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function MyQuizzes() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      getMyQuizzes(client)
        .then(setQuizzes)
        .catch(() => toast.error("Failed to load quiz history"))
        .finally(() => setLoading(false));
    }
  }, [userProfile?.role, getSupabaseForRole]);

  const passed = quizzes.filter(q => q.status === "passed").length;
  const passRate = quizzes.length > 0 ? Math.round((passed / quizzes.length) * 100) : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">My Quizzes</h1>
        <p className="text-muted-foreground text-sm">Review your quiz history and performance</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 text-center hover-lift">
          <div className="font-display text-3xl font-bold text-foreground">{quizzes.length}</div>
          <p className="text-sm text-muted-foreground">Total Quizzes</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 text-center hover-lift">
          <div className="font-display text-3xl font-bold text-success">{passed}</div>
          <p className="text-sm text-muted-foreground">Passed</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5 text-center hover-lift">
          <div className="font-display text-3xl font-bold text-foreground">{passRate}%</div>
          <p className="text-sm text-muted-foreground">Pass Rate</p>
        </motion.div>
      </div>

      <div className="space-y-3">
        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="glass-card p-4 h-16 animate-pulse bg-muted/30" />)
        ) : quizzes.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileQuestion className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No quiz attempts yet. Start practicing!</p>
          </div>
        ) : (
          quizzes.map((q, i) => (
            <motion.div key={q.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-4 flex items-center justify-between hover-lift">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${q.status === "passed" ? "bg-success/10" : "bg-destructive/10"}`}>
                  {q.status === "passed" ? <CheckCircle2 className="w-5 h-5 text-success" /> : <XCircle className="w-5 h-5 text-destructive" />}
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm">{q.quiz_title || "Unknown Quiz"}</h3>
                  <p className="text-xs text-muted-foreground">{new Date(q.created_at).toLocaleDateString()} · Score: {q.score}/{q.total}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>Review</Button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
