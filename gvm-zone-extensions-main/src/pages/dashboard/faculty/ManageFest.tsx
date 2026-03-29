import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PartyPopper, Plus, Trash2, MapPin, Clock, CheckCircle, RefreshCw, X, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getEvents, createEvent, deleteEvent, updateEventStatus, updateEvent, type Event } from "@/services/eventsService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function ManageFest() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [fests, setFests] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    date: "",
    venue: "",
    description: "",
    status: "Published" as "Published" | "Draft",
    category: "Fest" as "Fest" | "Event"
  });

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", date: "", venue: "", description: "", status: "Draft" as "Published" | "Draft" });
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try { 
      const data = await getEvents("Fest", client);
      setFests(data); 
    }
    catch { toast.error("Failed to load fests"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [userProfile?.role]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) { toast.error("Title and date required"); return; }
    setSaving(true);
    const client = getSupabaseForRole(userProfile!.role as any);
    try {
      await createEvent(form, client);


      toast.success("Fest created!");
      setForm({ title: "", date: "", venue: "", description: "", status: "Published", category: "Fest" });
      setShowForm(false);
      await load();
    } catch (err) {
      console.error("Fest Creation Error:", err);
      toast.error(err instanceof Error ? err.message : "Create failed");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    const client = getSupabaseForRole(userProfile!.role as any);
    try {
      await deleteEvent(id, client);
      setFests(ev => ev.filter(e => e.id !== id));
      toast.success("Fest deleted");
    } catch { toast.error("Delete failed"); }
  };

  const toggleStatus = async (id: string, current: "Published" | "Draft") => {
    const next = current === "Published" ? "Draft" : "Published";
    const client = getSupabaseForRole(userProfile!.role as any);
    try {
      await updateEventStatus(id, next, client);
      setFests(ev => ev.map(e => e.id === id ? { ...e, status: next } : e));
      toast.success(`Fest ${next.toLowerCase()}`);
    } catch { toast.error("Update failed"); }
  };

  const startEditing = (fest: Event) => {
    setEditingId(fest.id);
    setEditForm({ 
      title: fest.title, 
      date: fest.date, 
      venue: fest.venue || "", 
      description: fest.description || "",
      status: fest.status
    });
  };

  const handleUpdate = async (id: string) => {
    if (!editForm.title.trim() || !userProfile?.role) return;
    setUpdating(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      await updateEvent(id, {
        title: editForm.title.trim(),
        date: editForm.date,
        venue: editForm.venue,
        description: editForm.description,
        status: editForm.status
      }, client);
      toast.success("Fest updated successfully");
      setEditingId(null);
      await load();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update fest");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage College Fests</h1>
          <p className="text-muted-foreground text-sm">Create and manage large campus festivals</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} className="gradient-primary text-primary-foreground border-0">
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancel" : "Create Fest"}
        </Button>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <form onSubmit={handleCreate} className="glass-card p-6 max-w-2xl space-y-4">
              <h3 className="font-display font-semibold text-foreground">New Fest</h3>
              <Input placeholder="Fest title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              <div className="grid grid-cols-2 gap-4">
                <Input type="date" placeholder="Date *" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
                <Input placeholder="Venue (e.g. Main Playground)" value={form.venue} onChange={e => setForm(f => ({ ...f, venue: e.target.value }))} />
              </div>
              <textarea className="w-full h-20 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground resize-none"
                placeholder="Description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              <div className="flex items-center gap-3">
                <Select
                  value={form.status}
                  onValueChange={v => setForm(f => ({ ...f, status: v as "Published" | "Draft" }))}
                >
                  <SelectTrigger className="w-[180px] bg-background border-border">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Published">Published</SelectItem>
                  </SelectContent>
                </Select>
                <Button type="submit" disabled={saving} className="gradient-primary text-primary-foreground border-0">
                  {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                  {saving ? "Creating..." : "Create Fest"}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fests List */}
      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card p-5 h-20 animate-pulse bg-muted/30" />)}</div>
      ) : fests.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <PartyPopper className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No fests yet. Create one!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {fests.map((ev, i) => (
            <motion.div key={ev.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5 hover-lift">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <PartyPopper className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    {editingId === ev.id ? (
                      <div className="space-y-3 py-1">
                        <Input 
                          value={editForm.title} 
                          onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                          className="h-9"
                          placeholder="Fest Title"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input 
                            type="date"
                            value={editForm.date} 
                            onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))}
                            className="h-9"
                          />
                          <Input 
                            value={editForm.venue} 
                            onChange={e => setEditForm(f => ({ ...f, venue: e.target.value }))}
                            className="h-9"
                            placeholder="Venue"
                          />
                        </div>
                        <textarea 
                          className="w-full h-20 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground resize-none"
                          placeholder="Description..."
                          value={editForm.description}
                          onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                        />
                        <Select
                          value={editForm.status}
                          onValueChange={v => setEditForm(f => ({ ...f, status: v as any }))}
                        >
                          <SelectTrigger className="h-9 bg-background border-border">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Draft">Draft</SelectItem>
                            <SelectItem value="Published">Published</SelectItem>
                          </SelectContent>
                        </Select>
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
                          {ev.venue && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {ev.venue}</span>}
                        </div>
                        {ev.description && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{ev.description}</p>}
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {!editingId && (
                    <>
                      <button onClick={() => toggleStatus(ev.id, ev.status)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all ${ev.status === "Published" ? "bg-success/10 text-success hover:bg-success/20" : "bg-warning/10 text-warning hover:bg-warning/20"}`}>
                        {ev.status}
                      </button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary" onClick={() => startEditing(ev)}>
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                    </>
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
