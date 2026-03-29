import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Download, Search, Bookmark, Eye, Star, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getNotes, type Note } from "@/services/notesService";
import { saveNote } from "@/services/userActivityService";
import { toast } from "sonner";

const subjects = ["All", "Data Structures", "Operating Systems", "DBMS", "Computer Networks", "Machine Learning", "Web Dev"];
const badgeClass = { new: "badge-new", trending: "badge-trending", premium: "badge-premium" };

const StarRating = ({ value }: { value: number }) => (
  <span className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map(s => (
      <Star key={s} className={cn("w-3 h-3", s <= Math.round(value) ? "fill-warning text-warning" : "text-muted-foreground/30")} />
    ))}
    <span className="text-xs text-muted-foreground ml-1">{value}</span>
  </span>
);

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeSubject, setActiveSubject] = useState("All");
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    getNotes()
      .then(data => setNotes(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = notes.filter(n => {
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase());
    const matchSubject = activeSubject === "All" || n.subject === activeSubject;
    return matchSearch && matchSubject;
  });

  const toggleBookmark = async (id: string) => {
    try {
      if (bookmarked.has(id)) {
        // Optionally implement unbookmark
      } else {
        await saveNote(id);
        toast.success("Note bookmarked successfully!");
      }
      setBookmarked(prev => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to bookmark note");
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Study Notes</h1>
          <p className="text-muted-foreground text-sm">Access, download & bookmark subject materials</p>
        </div>
        <div className="flex gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search notes..." className="pl-10 input-float-group" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="outline" size="icon" onClick={() => setShowFilter(v => !v)} className={cn("shrink-0", showFilter && "bg-primary/10 border-primary/30")}>
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showFilter && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-5">
            <div className="flex gap-2 flex-wrap pb-2">
              {subjects.map(s => (
                <button key={s} onClick={() => setActiveSubject(s)} className={cn("px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200", activeSubject === s ? "gradient-primary text-primary-foreground border-transparent shadow-md shadow-primary/20" : "border-border text-muted-foreground hover:border-primary/30 hover:text-primary hover:bg-primary/5")}>
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading skeleton */}
      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card p-5 animate-pulse">
              <div className="h-11 w-11 rounded-xl bg-muted mb-4" />
              <div className="h-4 bg-muted rounded mb-2 w-3/4" />
              <div className="h-3 bg-muted rounded mb-4 w-1/2" />
              <div className="h-9 bg-muted rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((n, i) => (
              <motion.div key={n.id} layout initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="glass-card p-5 hover-lift gradient-border group relative">
                <button onClick={() => toggleBookmark(n.id)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-primary/10 transition-all duration-200 z-10">
                  <Bookmark className={cn("w-4 h-4 transition-all", bookmarked.has(n.id) ? "fill-primary text-primary" : "text-muted-foreground")} />
                </button>
                {n.badge && <span className={cn("absolute top-4 left-4", badgeClass[n.badge])}>{n.badge}</span>}
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 mt-6 group-hover:scale-110 transition-transform duration-300">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-1">{n.title}</h3>
                <p className="text-xs text-muted-foreground mb-2">{n.chapters} chapters · {n.pages} pages · {n.size}</p>
                <div className="mb-3"><StarRating value={n.rating} /></div>
                <p className="text-[11px] text-muted-foreground mb-4">Updated {n.updated}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 hover:bg-primary/5 hover:border-primary/30" onClick={() => n.downloadUrl && window.open(n.downloadUrl, '_blank')} disabled={!n.downloadUrl}>
                    <Eye className="w-3.5 h-3.5 mr-1.5" /> Preview
                  </Button>
                  <Button size="sm" className="flex-1 gradient-primary text-primary-foreground border-0 btn-glow" onClick={() => n.downloadUrl && window.open(n.downloadUrl, '_blank')} disabled={!n.downloadUrl}>
                    <Download className="w-3.5 h-3.5 mr-1.5" /> Download
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="font-medium">No notes found</p>
          <p className="text-sm mt-1">Try a different search or filter</p>
        </motion.div>
      )}
    </div>
  );
}
