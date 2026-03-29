import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Megaphone, Plus, Trash2, Eye, RefreshCw, X, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getAnnouncements, createAnnouncement, deleteAnnouncement, updateAnnouncementStatus,
  type Announcement
} from "@/services/announcementsService";
import { toast } from "sonner";

import { useAuth } from "@/contexts/AuthContext";

export default function ManageAnnouncements() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", status: "Draft" as "Published" | "Draft" });

  const load = async () => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try { setAnnouncements(await getAnnouncements(client)); }
    catch { toast.error("Failed to load announcements"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [userProfile?.role]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) { toast.error("Title and content required"); return; }
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    setSaving(true);
    try {
      await createAnnouncement({ title: form.title.trim(), content: form.content.trim(), status: form.status }, client);
      toast.success(`Announcement ${form.status.toLowerCase()}!`);
      setForm({ title: "", content: "", status: "Draft" });
      setShowForm(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Create failed");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await deleteAnnouncement(id, client);
      setAnnouncements(a => a.filter(x => x.id !== id));
      toast.success("Announcement deleted");
    } catch { toast.error("Delete failed"); }
  };

  const toggleStatus = async (id: string, current: "Published" | "Draft") => {
    const next = current === "Published" ? "Draft" : "Published";
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await updateAnnouncementStatus(id, next, client);
      setAnnouncements(a => a.map(x => x.id === id ? { ...x, status: next } : x));
      toast.success(`Announcement ${next.toLowerCase()}`);
    } catch { toast.error("Update failed"); }
  };

  const formatDate = (ms?: number) => {
    if (!ms) return "";
    return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Announcements</h1>
          <p className="text-muted-foreground text-sm">Create and publish campus announcements</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} className="gradient-primary text-primary-foreground border-0">
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancel" : "New Announcement"}
        </Button>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <form onSubmit={handleCreate} className="glass-card p-6 max-w-2xl space-y-4">
              <h3 className="font-display font-semibold text-foreground">New Announcement</h3>
              <Input placeholder="Title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              <textarea
                className="w-full h-28 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground resize-none"
                placeholder="Write your announcement... *"
                value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} required />
              <div className="flex items-center gap-3">
                <Select
                  value={form.status}
                  onValueChange={v => setForm(f => ({ ...f, status: v as "Published" | "Draft" }))}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Published">Published</SelectItem>
                  </SelectContent>
                </Select>
                <Button type="submit" disabled={saving} className="gradient-primary text-primary-foreground border-0">
                  {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                  {saving ? "Saving..." : form.status === "Published" ? "Publish" : "Save Draft"}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Announcements List */}
      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card p-5 h-20 animate-pulse bg-muted/30" />)}</div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No announcements yet. Create one!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="glass-card p-5 hover-lift">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Megaphone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-foreground">{a.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.content}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      {a.createdAt && <span>{formatDate(a.createdAt)}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleStatus(a.id, a.status)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all ${a.status === "Published" ? "bg-success/10 text-success hover:bg-success/20" : "bg-warning/10 text-warning hover:bg-warning/20"}`}>
                    {a.status}
                  </button>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(a.id, a.title)}>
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
