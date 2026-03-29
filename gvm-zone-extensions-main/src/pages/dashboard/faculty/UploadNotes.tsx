import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, RefreshCw, CheckCircle, FileText, X, Plus, Trash2, Search, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { getFacultyNotes, deleteNote, updateNote, type Note } from "@/services/notesService";

const SUBJECTS = ["Data Structures", "Operating Systems", "DBMS", "Computer Networks", "Machine Learning", "Web Development"];

export default function UploadNotes() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", subject: "", description: "", downloadUrl: "" });
  const [updating, setUpdating] = useState(false);

  const fetchNotes = async () => {
    if (!userProfile?.uid || !userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      setNotesLoading(true);
      const data = await getFacultyNotes(userProfile.uid, client);
      setNotes(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load your notes");
    } finally {
      setNotesLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [userProfile?.uid]);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error("Title required"); return; }
    if (!userProfile?.role) { toast.error("Auth role missing"); return; }
    
    setLoading(true);
    setProgress(10);
    const client = getSupabaseForRole(userProfile.role);

    try {
      let downloadUrl: string | null = null;
      let sizeStr = "—";

      if (file) {
        setProgress(30);
        const ext = file.name.split(".").pop();
        const path = `notes/${Date.now()}_${title.replace(/\s+/g, "_")}.${ext}`;
        const { error: uploadErr } = await client.storage
          .from("uploads")
          .upload(path, file, { cacheControl: "3600", upsert: false });
        if (uploadErr) throw uploadErr;
        setProgress(70);
        const { data } = client.storage.from("uploads").getPublicUrl(path);
        downloadUrl = data.publicUrl;
        sizeStr = `${(file.size / 1024 / 1024).toFixed(1)} MB`;
      }

      setProgress(85);
      const { data: { user } } = await client.auth.getUser();
      const { error } = await client.from("notes").insert({
        title: title.trim(),
        subject,
        description: description.trim() || null,
        chapters: 0,
        pages: 0,
        size: sizeStr,
        rating: 0,
        badge: "new",
        updated: "just now",
        download_url: downloadUrl,
        author_id: user?.id ?? null,
      });
      if (error) throw error;

      setProgress(100);
      toast.success("Notes uploaded successfully! 🎉");
      setTitle(""); setDescription(""); setFile(null);
      setShowForm(false);
      fetchNotes();
      setTimeout(() => setProgress(0), 1000);
    } catch (err: any) {
      if (err?.message?.includes("Bucket not found") || err?.statusCode === 400) {
        toast.error("Storage bucket not set up! Create a public bucket named 'uploads' in Supabase → Storage.");
      } else {
        toast.error(err?.message ?? "Upload failed");
      }
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (note: Note) => {
    setEditingId(note.id);
    setEditForm({ 
      title: note.title, 
      subject: note.subject, 
      description: note.description || "", 
      downloadUrl: note.downloadUrl || "" 
    });
  };

  const handleUpdate = async (id: string) => {
    if (!editForm.title.trim() || !userProfile?.role) return;
    setUpdating(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      await updateNote(id, {
        title: editForm.title.trim(),
        subject: editForm.subject,
        description: editForm.description.trim(),
        downloadUrl: editForm.downloadUrl.trim()
      }, client);
      toast.success("Note updated successfully");
      setEditingId(null);
      fetchNotes();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update note");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteNote = async (id: string, noteTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${noteTitle}"?`)) return;
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await deleteNote(id, client);
      setNotes(prev => prev.filter(n => n.id !== id));
      toast.success("Note deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete note");
    }
  };

  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Notes</h1>
          <p className="text-muted-foreground text-sm">Upload and manage study materials for students</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} className="gradient-primary text-primary-foreground border-0">
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancel" : "Upload Note"}
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: "auto" }} 
            exit={{ opacity: 0, height: 0 }} 
            className="overflow-hidden mb-8"
          >
            <div className="glass-card p-6 max-w-2xl border-primary/20">
              <h3 className="font-display font-semibold text-foreground mb-4">New Study Note</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Title *</label>
                  <Input placeholder="Enter note title..." value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Subject</label>
                  <input
                    list="notes-subjects"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="Select or type subject..."
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  />
                  <datalist id="notes-subjects">
                    {SUBJECTS.map(s => <option key={s} value={s} />)}
                  </datalist>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Description</label>
                  <textarea className="w-full h-24 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground resize-none focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="Brief description..." value={description} onChange={e => setDescription(e.target.value)} />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Upload File (PDF, DOCX, PPTX)</label>
                  <input ref={fileRef} type="file" accept=".pdf,.docx,.pptx,.doc"
                    className="hidden" onChange={e => setFile(e.target.files?.[0] ?? null)} />
                  <div
                    onClick={() => fileRef.current?.click()}
                    onDragOver={e => e.preventDefault()}
                    onDrop={handleFileDrop}
                    className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 hover:bg-primary/3 transition-all cursor-pointer group">
                    {file ? (
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-medium text-foreground">{file.name}</p>
                          <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <button type="button" onClick={e => { e.stopPropagation(); setFile(null); }}
                          className="ml-2 p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-3 group-hover:text-primary transition-colors" />
                        <p className="text-sm text-muted-foreground">Drag & drop files here, or <span className="text-primary font-medium">click to browse</span></p>
                        <p className="text-xs text-muted-foreground mt-1">Supports PDF, DOCX, PPTX (max 50MB)</p>
                      </>
                    )}
                  </div>
                </div>

                {progress > 0 && progress < 100 && (
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                  </div>
                )}

                <Button type="submit" disabled={loading || !title.trim()} className="w-full gradient-primary text-primary-foreground border-0 h-11 shadow-lg shadow-primary/20">
                  {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                  {loading ? `Uploading... ${progress}%` : "Upload Notes"}
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-semibold text-foreground">Your Uploaded Notes</h2>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search notes..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="pl-9 bg-background/50"
            />
          </div>
        </div>

        {notesLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="h-20 glass-card animate-pulse" />)}
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-16 glass-card border-dashed">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-muted-foreground">No notes found. Upload your first material!</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredNotes.map((note) => (
              <motion.div 
                key={note.id} 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-4 flex items-center justify-between hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    {editingId === note.id ? (
                      <div className="space-y-2 py-1">
                        <Input 
                          value={editForm.title} 
                          onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                          className="h-8 text-sm"
                          placeholder="Note Title"
                        />
                        <input
                          list="notes-subjects-edit"
                          value={editForm.subject}
                          onChange={e => setEditForm(f => ({ ...f, subject: e.target.value }))}
                          className="w-full h-8 px-3 rounded-lg border border-border bg-background text-xs text-foreground outline-none"
                          placeholder="Subject..."
                        />
                        <textarea
                          placeholder="Description..."
                          value={editForm.description}
                          onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                          className="w-full h-16 px-3 py-2 rounded-lg border border-border bg-background text-xs text-foreground outline-none resize-none"
                        />
                        <Input 
                          value={editForm.downloadUrl} 
                          onChange={e => setEditForm(f => ({ ...f, downloadUrl: e.target.value }))}
                          className="h-8 text-[10px]"
                          placeholder="Download URL (Drive link, etc.)"
                        />
                        <datalist id="notes-subjects-edit">
                          {SUBJECTS.map(s => <option key={s} value={s} />)}
                        </datalist>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleUpdate(note.id)} disabled={updating} className="h-7 text-[10px] px-2">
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
                        <h3 className="font-medium text-foreground text-sm">{note.title}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/5 text-primary font-semibold uppercase tracking-wider">{note.subject}</span>
                          <span className="text-xs text-muted-foreground">{note.size}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!editingId && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary" onClick={() => startEditing(note)}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDeleteNote(note.id, note.title)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
