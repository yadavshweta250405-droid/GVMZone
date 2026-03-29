import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Video, Link as LinkIcon, RefreshCw, CheckCircle, X, Plus, Trash2, Search, ExternalLink, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EditableSelect } from "@/components/ui/editable-select";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { deleteNote, getFacultyVideos, type Note, updateNote } from "@/services/notesService";
import { formatDistanceToNow } from "date-fns";

const SUBJECTS = ["Data Structures", "Algorithms", "Web Development", "Machine Learning", "DBMS", "Operating Systems"];

export default function UploadVideos() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [videos, setVideos] = useState<any[]>([]);
  const [videosLoading, setVideosLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchVideos = async () => {
    if (!userProfile?.uid || !userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      setVideosLoading(true);
      const data = await getFacultyVideos(userProfile.uid, client);
      setVideos(data || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load videos");
    } finally {
      setVideosLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, [userProfile?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error("Title required"); return; }
    if (!url.trim() && !file) { toast.error("Provide a URL or upload a video file"); return; }
    if (!userProfile?.role) { toast.error("Auth role missing"); return; }
    
    setLoading(true); setProgress(10);
    const client = getSupabaseForRole(userProfile.role);

    try {
      let finalUrl = url.trim();

      if (file && !finalUrl) {
        setProgress(30);
        const ext = file.name.split(".").pop();
        const path = `videos/${Date.now()}_${title.replace(/\s+/g, "_")}.${ext}`;
        const { error: uploadErr } = await client.storage
          .from("uploads")
          .upload(path, file, { cacheControl: "3600", upsert: false });
        if (uploadErr) throw uploadErr;
        setProgress(70);
        const { data } = client.storage.from("uploads").getPublicUrl(path);
        finalUrl = data.publicUrl;
      }

      setProgress(85);
      const { data: { user } } = await client.auth.getUser();
      const { error } = await client.from("notes").insert({
        title: title.trim(),
        subject,
        chapters: 0,
        pages: 0,
        size: "Video",
        rating: 0,
        badge: "new",
        updated: "just now",
        download_url: finalUrl || null,
        author_id: user?.id ?? null,
      });
      if (error) throw error;

      setProgress(100);
      toast.success("Video uploaded! 🎉");
      setTitle(""); setUrl(""); setFile(null);
      setShowForm(false);
      fetchVideos();
      setTimeout(() => setProgress(0), 1000);
    } catch (err: any) {
      if (err?.message?.includes("Bucket not found")) {
        toast.error("Create a public bucket named 'uploads' in Supabase Storage first!");
      } else {
        toast.error(err?.message ?? "Upload failed");
      }
      setProgress(0);
    } finally { setLoading(false); }
  };

  const handleDeleteVideo = async (id: string, videoTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${videoTitle}"?`)) return;
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await deleteNote(id, client);
      setVideos(prev => prev.filter(v => v.id !== id));
      toast.success("Video deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete video");
    }
  };

  const filteredVideos = videos.filter(v => 
    v.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Videos</h1>
          <p className="text-muted-foreground text-sm">Upload and manage video tutorials for students</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} className="gradient-primary text-primary-foreground border-0 shadow-lg shadow-primary/20">
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancel" : "Upload Video"}
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-8">
            <form onSubmit={handleSubmit} className="glass-card p-6 max-w-2xl space-y-4 border-primary/20">
              <h3 className="font-display font-semibold text-foreground">New Video Reference</h3>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Video Title *</label>
                <Input placeholder="Enter video title..." value={title} onChange={e => setTitle(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Subject</label>
                <EditableSelect
                  options={SUBJECTS}
                  value={subject}
                  onChange={setSubject}
                  placeholder="Select or type subject..."
                />
              </div>

              {/* URL Option */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Video URL (YouTube / Google Drive)</label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="https://youtube.com/watch?v=..." className="pl-10 bg-background/50"
                    value={url} onChange={e => setUrl(e.target.value)} />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">OR UPLOAD FILE</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* File Upload */}
              <div>
                <input ref={fileRef} type="file" accept=".mp4,.webm,.mov,.avi"
                  className="hidden" onChange={e => setFile(e.target.files?.[0] ?? null)} />
                <div onClick={() => fileRef.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); setFile(e.dataTransfer.files[0] ?? null); }}
                  className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 hover:bg-primary/3 transition-all cursor-pointer group">
                  {file ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Video className="w-6 h-6 text-primary" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                      </div>
                      <button type="button" onClick={e => { e.stopPropagation(); setFile(null); }}
                        className="ml-2 p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Video className="w-10 h-10 mx-auto text-muted-foreground mb-3 group-hover:text-primary transition-colors" />
                      <p className="text-sm text-muted-foreground">Drag & drop or <span className="text-primary font-medium">browse</span></p>
                      <p className="text-xs text-muted-foreground mt-1">MP4, WebM, MOV (max 500MB)</p>
                    </>
                  )}
                </div>
              </div>

              {progress > 0 && progress < 100 && (
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
              )}

              <Button type="submit" disabled={loading || !title.trim() || (!url.trim() && !file)}
                className="w-full gradient-primary text-primary-foreground border-0 h-11 shadow-lg shadow-primary/20">
                {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                {loading ? `Uploading... ${progress}%` : "Upload Video"}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-semibold text-foreground">Your Shared Videos</h2>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search videos..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="pl-9 bg-background/50"
            />
          </div>
        </div>

        {videosLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(2)].map((_, i) => <div key={i} className="h-24 glass-card animate-pulse" />)}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="text-center py-16 glass-card border-dashed">
            <Video className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-muted-foreground">No videos found. Share your first tutorial!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredVideos.map((video) => (
              <motion.div 
                key={video.id} 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card p-4 flex flex-col justify-between hover:border-primary/30 transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1 overflow-hidden">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
                      <Video className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-foreground text-sm line-clamp-1">{video.title}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/5 text-primary font-semibold uppercase tracking-wider">{video.subject}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {video.download_url && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10" onClick={() => window.open(video.download_url, "_blank")}>
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDeleteVideo(video.id, video.title)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="text-[10px] text-muted-foreground flex items-center justify-between">
                  <span>Shared {formatDistanceToNow(new Date(video.created_at || Date.now()), { addSuffix: true })}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
