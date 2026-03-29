import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Upload, Trash2, Download, Plus, RefreshCw, X, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EditableSelect } from "@/components/ui/editable-select";
import { getPapers, uploadPaper, deletePaper, updatePaper, type Paper } from "@/services/papersService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const SUBJECTS = ["DSA", "OS", "DBMS", "CN", "ML", "Web Dev", "Other"];
const YEARS = ["2026", "2025", "2024", "2023", "2022"];

export default function ManagePapers() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({ title: "", subject: SUBJECTS[0], year: YEARS[0], downloadUrl: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", subject: "", year: "", downloadUrl: "" });
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    if (!userProfile?.role) return;
    try {
      const client = getSupabaseForRole(userProfile.role);
      setPapers(await getPapers(client));
    } catch (e) {
      toast.error("Failed to load papers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [userProfile?.role]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Title required"); return; }
    if (!userProfile?.role) return;
    
    setSaving(true); setProgress(10);
    const client = getSupabaseForRole(userProfile.role);

    try {
      let finalUrl = form.downloadUrl.trim();
      if (file && !finalUrl) {
        setProgress(35);
        const ext = file.name.split(".").pop();
        const path = `papers/${Date.now()}_${form.title.replace(/\s+/g, "_")}.${ext}`;
        const { error: uploadErr } = await client.storage.from("uploads").upload(path, file, { cacheControl: "3600", upsert: false });
        if (uploadErr) throw uploadErr;
        setProgress(70);
        const { data } = client.storage.from("uploads").getPublicUrl(path);
        finalUrl = data.publicUrl;
      }
      setProgress(85);
      await uploadPaper({ title: form.title.trim(), subject: form.subject, year: form.year, downloadUrl: finalUrl }, client);
      

      setProgress(100);
      toast.success("Paper uploaded!");
      setForm({ title: "", subject: SUBJECTS[0], year: YEARS[0], downloadUrl: "" });
      setFile(null); setShowForm(false);
      setTimeout(() => setProgress(0), 800);
      await load();
    } catch (err: any) {
      if (err?.message?.includes("Bucket not found")) {
        toast.error("Create a public 'uploads' bucket in Supabase Storage!");
      } else {
        toast.error(err instanceof Error ? err.message : "Upload failed");
      }
      setProgress(0);
    } finally { setSaving(false); }
  };

  const startEditing = (paper: Paper) => {
    setEditingId(paper.id);
    setEditForm({ title: paper.title, subject: paper.subject, year: paper.year, downloadUrl: paper.downloadUrl || "" });
  };

  const handleUpdate = async (id: string) => {
    if (!editForm.title.trim() || !userProfile?.role) return;
    setUpdating(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      await updatePaper(id, {
        title: editForm.title.trim(),
        subject: editForm.subject,
        year: editForm.year,
        downloadUrl: editForm.downloadUrl.trim()
      }, client);
      toast.success("Paper updated successfully");
      setEditingId(null);
      await load();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update paper");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await deletePaper(id, client);
      setPapers(p => p.filter(x => x.id !== id));
      toast.success("Paper deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Question Papers</h1>
          <p className="text-muted-foreground text-sm">Upload and manage previous year papers</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} className="gradient-primary text-primary-foreground border-0">
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancel" : "Upload Paper"}
        </Button>
      </div>

      {/* Upload Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <form onSubmit={handleUpload} className="glass-card p-6 max-w-2xl space-y-4">
              <h3 className="font-display font-semibold text-foreground">Upload New Paper</h3>
              <Input placeholder="Paper title (e.g. DSA - Mid Sem 2025)" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              <div className="grid grid-cols-2 gap-4">
                <EditableSelect
                  options={SUBJECTS}
                  value={form.subject}
                  onChange={v => setForm(f => ({ ...f, subject: v }))}
                  placeholder="Select or type subject"
                />
                <EditableSelect
                  options={YEARS}
                  value={form.year}
                  onChange={v => setForm(f => ({ ...f, year: v }))}
                  placeholder="Select or type year"
                />
              </div>
              {/* File picker */}
              <div>
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.pptx" className="hidden"
                  onChange={e => setFile(e.target.files?.[0] ?? null)} />
                <div onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary/50 cursor-pointer transition-all group">
                  {file ? (
                    <div className="flex items-center justify-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span className="text-sm font-medium text-foreground">{file.name}</span>
                      <button type="button" onClick={ev => { ev.stopPropagation(); setFile(null); }}
                        className="p-0.5 hover:text-destructive text-muted-foreground"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Click to <span className="text-primary font-medium">choose a file</span> (PDF, DOCX, PPTX)</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3"><div className="flex-1 h-px bg-border" /><span className="text-xs text-muted-foreground">OR PASTE URL</span><div className="flex-1 h-px bg-border" /></div>
              <Input placeholder="Google Drive / direct PDF link" value={form.downloadUrl} onChange={e => setForm(f => ({ ...f, downloadUrl: e.target.value }))} />
              {progress > 0 && progress < 100 && (
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div className="bg-primary h-1.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
              )}
              <Button type="submit" disabled={saving} className="gradient-primary text-primary-foreground border-0">
                {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                {saving ? "Uploading..." : "Upload Paper"}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Papers List */}
      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="glass-card p-4 h-16 animate-pulse bg-muted/30" />)}</div>
      ) : papers.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No papers yet. Upload the first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {papers.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-4 flex items-center justify-between hover-lift">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  {editingId === p.id ? (
                    <div className="space-y-2">
                       <Input 
                        value={editForm.title} 
                        onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                        className="h-8 text-sm"
                        placeholder="Paper Title"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <EditableSelect
                          options={SUBJECTS}
                          value={editForm.subject}
                          onChange={v => setEditForm(f => ({ ...f, subject: v }))}
                          placeholder="Subject"
                          className="h-8"
                        />
                        <EditableSelect
                          options={YEARS}
                          value={editForm.year}
                          onChange={v => setEditForm(f => ({ ...f, year: v }))}
                          placeholder="Year"
                          className="h-8"
                        />
                      </div>
                      <Input 
                        value={editForm.downloadUrl} 
                        onChange={e => setEditForm(f => ({ ...f, downloadUrl: e.target.value }))}
                        className="h-8 text-[10px]"
                        placeholder="Download URL (Drive link, direct PDF, etc.)"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleUpdate(p.id)} disabled={updating} className="h-7 text-[10px] px-2">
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
                      <h3 className="font-medium text-foreground text-sm">{p.title}</h3>
                      <p className="text-xs text-muted-foreground">{p.subject} · {p.year}</p>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!editingId && (
                  <>
                    {p.downloadUrl && (
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => window.open(p.downloadUrl, "_blank")}>
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                     <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary" onClick={() => startEditing(p)}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                  </>
                )}
                <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                  onClick={() => handleDelete(p.id, p.title)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
