import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Plus, Trash2, Clock, CheckCircle, RefreshCw, X, BookOpen, MapPin, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getTimetable, createTimetable, deleteTimetable, updateTimetable } from "@/services/adminService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function ManageTimetable() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [timetable, setTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ subject: "", exam_date: "", time_slot: "", room: "" });

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ subject: "", exam_date: "", time_slot: "", room: "" });
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try { 
      const data = await getTimetable(client);
      setTimetable(data); 
    }
    catch { toast.error("Failed to load timetable"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [userProfile?.role]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.exam_date || !form.time_slot || !form.room) { 
        toast.error("All fields are required"); 
        return; 
    }
    setSaving(true);
    const client = getSupabaseForRole(userProfile!.role as any);
    try {
      await createTimetable(form, client);
      toast.success("Timetable entry created!");
      setForm({ subject: "", exam_date: "", time_slot: "", room: "" });
      setShowForm(false);
      await load();
    } catch (err) {
      console.error("Timetable Creation Error:", err);
      toast.error(err instanceof Error ? err.message : "Create failed");
    } finally { setSaving(false); }
  };

  const startEditing = (entry: any) => {
    setEditingId(entry.id);
    setEditForm({ 
      subject: entry.subject, 
      exam_date: entry.exam_date, 
      time_slot: entry.time_slot, 
      room: entry.room 
    });
  };

  const handleUpdate = async (id: string) => {
    if (!editForm.subject.trim() || !userProfile?.role) return;
    setUpdating(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      await updateTimetable(id, {
        subject: editForm.subject.trim(),
        exam_date: editForm.exam_date,
        time_slot: editForm.time_slot,
        room: editForm.room
      }, client);
      toast.success("Timetable entry updated");
      setEditingId(null);
      await load();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update timetable");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string, subject: string) => {
    if (!confirm(`Delete exam entry for "${subject}"?`)) return;
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await deleteTimetable(id, client);
      setTimetable(ev => ev.filter(e => e.id !== id));
      toast.success("Entry deleted");
    } catch { toast.error("Delete failed"); }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Exam Timetable</h1>
          <p className="text-muted-foreground text-sm">Create and manage examination schedules</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} className="gradient-primary text-primary-foreground border-0">
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancel" : "Add Entry"}
        </Button>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <form onSubmit={handleCreate} className="glass-card p-6 max-w-2xl space-y-4">
              <h3 className="font-display font-semibold text-foreground">New Timetable Entry</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Subject *" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required />
                <Input type="date" placeholder="Date *" value={form.exam_date} onChange={e => setForm(f => ({ ...f, exam_date: e.target.value }))} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Time Slot (e.g. 10:00 AM - 01:00 PM) *" value={form.time_slot} onChange={e => setForm(f => ({ ...f, time_slot: e.target.value }))} required />
                <Input placeholder="Room / Hall *" value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} required />
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" disabled={saving} className="gradient-primary text-primary-foreground border-0">
                  {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                  {saving ? "Creating..." : "Add to Timetable"}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timetable List */}
      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card p-5 h-20 animate-pulse bg-muted/30" />)}</div>
      ) : timetable.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No exams scheduled yet. Add one!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {timetable.map((entry, i) => (
            <motion.div key={entry.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5 hover-lift">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    {editingId === entry.id ? (
                      <div className="space-y-3 py-1">
                        <div className="grid grid-cols-2 gap-2">
                          <Input 
                            value={editForm.subject} 
                            onChange={e => setEditForm(f => ({ ...f, subject: e.target.value }))}
                            className="h-9"
                            placeholder="Subject"
                          />
                          <Input 
                            type="date"
                            value={editForm.exam_date} 
                            onChange={e => setEditForm(f => ({ ...f, exam_date: e.target.value }))}
                            className="h-9"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Input 
                            value={editForm.time_slot} 
                            onChange={e => setEditForm(f => ({ ...f, time_slot: e.target.value }))}
                            className="h-9"
                            placeholder="Time Slot"
                          />
                          <Input 
                            value={editForm.room} 
                            onChange={e => setEditForm(f => ({ ...f, room: e.target.value }))}
                            className="h-9"
                            placeholder="Room"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleUpdate(entry.id)} disabled={updating} className="h-7 text-[10px] px-2">
                            {updating ? <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> : <Check className="w-3 h-3 mr-1" />}
                            Save
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)} className="h-7 text-[10px] px-2">
                            <X className="w-3 h-3 mr-1" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-display font-semibold text-foreground">{entry.subject}</h3>
                        <div className="flex flex-wrap gap-3 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {entry.exam_date}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {entry.time_slot}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {entry.room}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {!editingId && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary" onClick={() => startEditing(entry)}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(entry.id, entry.subject)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
