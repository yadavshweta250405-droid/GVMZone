import { motion } from "framer-motion";
import { Bookmark, FolderOpen, Search, BookX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { getSavedNotes } from "@/services/userActivityService";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function SavedNotes() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      getSavedNotes(client)
        .then(setNotes)
        .catch(() => toast.error("Failed to load bookmarks"))
        .finally(() => setLoading(false));
    }
  }, [userProfile?.role, getSupabaseForRole]);

  const filtered = notes.filter(n => n?.title?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Saved Notes</h1>
          <p className="text-muted-foreground text-sm">Your bookmarked study materials</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search saved notes..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="glass-card p-5 h-36 animate-pulse bg-muted/30" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BookX className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No saved notes found. Bookmark items in the main Notes section!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5 hover-lift group flex flex-col items-start justify-between">
              <div className="w-full">
                <div className="flex items-center justify-between mb-3 w-full">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Bookmark className="w-5 h-5 text-primary fill-primary" />
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">{n.subject}</span>
                </div>
                <h3 className="font-display font-semibold text-foreground text-sm mb-1">{n.title}</h3>
                <p className="text-xs text-muted-foreground mb-4">Saved: {new Date(n.saved_at).toLocaleDateString()}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => n.download_url ? window.open(n.download_url, '_blank') : navigate('/student/notes')}
              >
                <FolderOpen className="w-4 h-4 mr-2" /> Open
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
