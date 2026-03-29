import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, ThumbsUp, Reply, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EditableSelect } from "@/components/ui/editable-select";
import { useState, useEffect } from "react";
import { getPosts, createPost, likePost, type ForumPost } from "@/services/forumService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function DiscussionForum() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [search, setSearch] = useState("");
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);

  // New Thread Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newContent, setNewContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchPosts = () => {
    if (!userProfile?.role) return;
    setLoading(true);
    const client = getSupabaseForRole(userProfile.role);
    getPosts(client)
      .then(setPosts)
      .catch(() => toast.error("Failed to load discussions"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosts();
  }, [userProfile?.role]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newCategory || !newContent) return toast.error("Please fill all fields");
    if (!userProfile?.role) return;

    setSubmitting(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      await createPost(newTitle, newContent, newCategory, client);
      toast.success("Discussion posted!");
      setIsModalOpen(false);
      setNewTitle("");
      setNewCategory("");
      setNewContent("");
      fetchPosts();
    } catch (err: any) {
      toast.error(err.message || "Failed to post");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await likePost(postId, client);
      // Optimistic UI update
      setPosts(posts.map(p => p.id === postId ? { ...p, likes: p.likes + 1 } : p));
    } catch (err: any) {
      toast.error(err.message || "Failed to like post");
    }
  };

  const filtered = posts.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Discussion Forum</h1>
          <p className="text-muted-foreground text-sm">Connect with peers and share knowledge</p>
        </div>
        <div className="flex gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search discussions..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="gradient-primary text-primary-foreground border-0 shrink-0">
            <MessageSquare className="w-4 h-4 mr-2" /> New Thread
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          [...Array(4)].map((_, i) => <div key={i} className="glass-card p-5 h-24 animate-pulse bg-muted/30" />)
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No discussions found. Start a new thread!</p>
          </div>
        ) : (
          filtered.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass-card p-5 hover-lift group cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
                  {t.author?.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{t.category}</span>
                    <span className="text-xs text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">{t.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1 text-ellipsis overflow-hidden whitespace-nowrap">
                    {t.content}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">by {t.author?.name}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0 mt-2">
                  <span className="flex items-center gap-1 hover:text-primary transition-colors"><Reply className="w-3.5 h-3.5" /> {t.replies_count}</span>
                  <button onClick={(e) => { e.stopPropagation(); handleLike(t.id); }} className="flex items-center gap-1 hover:text-primary transition-colors">
                    <ThumbsUp className="w-3.5 h-3.5" /> {t.likes}
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* New Thread Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.95, y: 20 }} 
              className="glass-card p-6 w-full max-w-lg border border-border relative my-auto shadow-2xl"
            >
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="absolute right-4 top-4 p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground z-10"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h2 className="font-display text-xl font-bold mb-6 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" /> Start a Discussion
              </h2>

              <form onSubmit={handleCreatePost} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Title</label>
                  <Input placeholder="What's your question or topic?" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Category</label>
                  <EditableSelect
                    options={["DSA", "DBMS", "OS", "Web Dev", "Placement", "General"]}
                    value={newCategory}
                    onChange={setNewCategory}
                    placeholder="Select or type a category..."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Details</label>
                  <textarea
                    className="w-full min-h-[120px] p-3 rounded-lg border border-border bg-background text-sm resize-y focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Elaborate on your topic here..."
                    value={newContent} onChange={(e) => setNewContent(e.target.value)} required
                  />
                </div>
                <div className="flex justify-end gap-3 pt-6 border-t border-border/50 mt-2">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={submitting} className="min-w-[120px] gradient-primary text-primary-foreground border-0">
                    {submitting ? "Posting..." : "Post Discussion"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
