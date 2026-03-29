import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Plus, Trash2, Clock, CheckCircle, RefreshCw, X, FileText, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCalendarEntries, createCalendarEntry, deleteCalendarEntry, updateCalendarEntry, type CalendarEntry } from "@/services/calendarService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function ManageCalendar() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    date: "",
    description: "",
    type: "Academic" as "Academic" | "Holiday" | "Exam",
    isImportant: false
  });

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", date: "", description: "", type: "Academic", isImportant: false });
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      const data = await getCalendarEntries(client);
      setEntries(data);
    }
    catch { toast.error("Failed to load calendar"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [userProfile?.role]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) { toast.error("Title and date required"); return; }
    setSaving(true);
    const client = getSupabaseForRole(userProfile!.role as any);
    try {
      await createCalendarEntry(form, client);
      toast.success("Calendar entry created!");
      setForm({ title: "", date: "", description: "", type: "Academic", isImportant: false });
      setShowForm(false);
      await load();
    } catch (err) {
      console.error("Calendar Creation Error:", err);
      toast.error(err instanceof Error ? err.message : "Create failed");
    } finally { setSaving(false); }
  };

  const startEditing = (entry: CalendarEntry) => {
    setEditingId(entry.id);
    setEditForm({ 
      title: entry.title, 
      date: entry.date, 
      description: entry.description || "", 
      type: entry.type || "Academic",
      isImportant: !!entry.isImportant
    });
  };

  const handleUpdate = async (id: string) => {
    if (!editForm.title.trim() || !userProfile?.role) return;
    setUpdating(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      await updateCalendarEntry(id, {
        title: editForm.title.trim(),
        date: editForm.date,
        description: editForm.description,
        type: editForm.type as any,
        isImportant: editForm.isImportant
      }, client);
      toast.success("Calendar entry updated");
      setEditingId(null);
      await load();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update entry");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete calendar entry "${title}"?`)) return;
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await deleteCalendarEntry(id, client);
      setEntries(ev => ev.filter(e => e.id !== id));
      toast.success("Entry deleted");
    } catch { toast.error("Delete failed"); }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Academic Calendar</h1>
          <p className="text-muted-foreground text-sm">Manage holidays, academic dates, and schedules</p>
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
              <h3 className="font-display font-semibold text-foreground">New Calendar Entry</h3>
              <Input placeholder="Event title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              <div className="grid grid-cols-2 gap-4">
                <Input type="date" placeholder="Date *" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
                <Select
                  value={form.type}
                  onValueChange={v => setForm(f => ({ ...f, type: v as any }))}
                >
                  <SelectTrigger className="w-[180px] bg-background border-border">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Academic">Academic</SelectItem>
                    <SelectItem value="Holiday">Holiday</SelectItem>
                    <SelectItem value="Exam">Exam</SelectItem>
                    <SelectItem value="Event">Event</SelectItem>
                    <SelectItem value="Occasion">Occasion</SelectItem>
                    <SelectItem value="Seminar">Seminar</SelectItem>
                    <SelectItem value="Workshop">Workshop</SelectItem>
                    <SelectItem value="Meeting">Meeting</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2 px-3 h-10 bg-background border border-border rounded-lg">
                  <input 
                    type="checkbox" 
                    id="isImportant" 
                    checked={form.isImportant} 
                    onChange={e => setForm(f => ({ ...f, isImportant: e.target.checked }))}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <label htmlFor="isImportant" className="text-sm font-medium text-foreground cursor-pointer">Mark as Important</label>
                </div>
              </div>
              <textarea className="w-full h-20 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground resize-none"
                placeholder="Short description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              <div className="flex items-center gap-3">
                <Button type="submit" disabled={saving} className="gradient-primary text-primary-foreground border-0">
                  {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                  {saving ? "Creating..." : "Add to Calendar"}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Entries List */}
      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card p-5 h-20 animate-pulse bg-muted/30" />)}</div>
      ) : entries.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No calendar entries yet. Add one!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((ev, i) => (
            <motion.div key={ev.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5 hover-lift">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${ev.type === 'Holiday' ? 'bg-success/10' : ev.type === 'Exam' ? 'bg-primary/10' : 'bg-muted'
                    }`}>
                    {ev.type === 'Holiday' ? <PartyIcon className="w-6 h-6 text-success" /> :
                      ev.type === 'Exam' ? <FileText className="w-6 h-6 text-primary" /> :
                        <Calendar className="w-6 h-6 text-muted-foreground" />}
                  </div>
                  <div className="flex-1">
                    {editingId === ev.id ? (
                      <div className="space-y-3 py-1">
                        <Input
                          value={editForm.title}
                          onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                          className="h-9"
                          placeholder="Event Title"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            type="date"
                            value={editForm.date}
                            onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))}
                            className="h-9"
                          />
                           <Select
                            value={editForm.type}
                            onValueChange={v => setEditForm(f => ({ ...f, type: v as any }))}
                          >
                            <SelectTrigger className="h-9 bg-background border-border">
                              <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Academic">Academic</SelectItem>
                              <SelectItem value="Holiday">Holiday</SelectItem>
                              <SelectItem value="Exam">Exam</SelectItem>
                              <SelectItem value="Event">Event</SelectItem>
                              <SelectItem value="Occasion">Occasion</SelectItem>
                              <SelectItem value="Seminar">Seminar</SelectItem>
                              <SelectItem value="Workshop">Workshop</SelectItem>
                              <SelectItem value="Meeting">Meeting</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-2 px-3 h-9 bg-background border border-border rounded-lg shrink-0">
                            <input 
                              type="checkbox" 
                              id={`edit-important-${ev.id}`}
                              checked={editForm.isImportant} 
                              onChange={e => setEditForm(f => ({ ...f, isImportant: e.target.checked }))}
                              className="w-3.5 h-3.5 rounded border-border text-primary focus:ring-primary"
                            />
                            <label htmlFor={`edit-important-${ev.id}`} className="text-[10px] font-medium text-foreground cursor-pointer">Important</label>
                          </div>
                        </div>
                        <textarea
                          className="w-full h-20 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground resize-none"
                          placeholder="Short description..."
                          value={editForm.description}
                          onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleUpdate(ev.id)} disabled={updating} className="h-7 text-[10px] px-2">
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
                        <h3 className="font-display font-semibold text-foreground">{ev.title}</h3>
                        <div className="flex flex-wrap gap-3 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {ev.date}</span>
                          <span className="px-2 py-0.5 rounded-full bg-muted text-[10px] uppercase font-bold tracking-wider">{ev.type}</span>
                          {ev.isImportant && (
                            <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-[10px] uppercase font-bold tracking-wider">
                              Important
                            </span>
                          )}
                        </div>
                        {ev.description && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{ev.description}</p>}
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {!editingId && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary" onClick={() => startEditing(ev)}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(ev.id, ev.title)}>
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

// Simple icons import for the logic above if not already handled
import { PartyPopper as PartyIcon } from "lucide-react";
