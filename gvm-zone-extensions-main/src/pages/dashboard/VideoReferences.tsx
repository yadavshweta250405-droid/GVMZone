import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Clock, Eye, Bookmark, X, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const categories = ["All", "Data Structures", "Algorithms", "Web Dev", "Machine Learning", "DBMS"];

import { getNotes, getAllVideos, type Note } from "@/services/notesService";

const badgeClass: Record<string, string> = { new: "badge-new", trending: "badge-trending", premium: "badge-premium" };

const thumbnailGradients = [
  "from-primary/30 to-accent/30",
  "from-accent/30 to-info/30",
  "from-success/20 to-primary/20",
  "from-warning/20 to-accent/20",
  "from-primary/20 to-success/20",
  "from-destructive/15 to-primary/25",
  "from-info/20 to-accent/30",
  "from-accent/20 to-warning/20",
];

export default function VideoReferences() {
  const [active, setActive] = useState("All");
  const [watchLater, setWatchLater] = useState<Set<string>>(new Set());
  const [playing, setPlaying] = useState<string | null>(null);

  const [videos, setVideos] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllVideos()
      .then(setVideos)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = active === "All" ? videos : videos.filter(v => v.subject === active);

  const toggleWatchLater = (title: string) => {
    setWatchLater(prev => {
      const next = new Set(prev);
      next.has(title) ? next.delete(title) : next.add(title);
      return next;
    });
  };

  return (
    <>
      <div>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">Video Library</h1>
          <p className="text-muted-foreground text-sm">Curated video lectures by subject</p>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
          {categories.map(c => (
            <motion.button
              key={c}
              onClick={() => setActive(c)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 shrink-0",
                active === c
                  ? "gradient-primary text-primary-foreground border-transparent shadow-lg shadow-primary/20"
                  : "border-border text-muted-foreground hover:border-primary/30 hover:text-primary hover:bg-primary/5"
              )}
            >
              {c}
            </motion.button>
          ))}
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass-card aspect-video animate-pulse bg-muted/30" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">
            <p>No videos found for this category.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((v, i) => (
                <motion.div
                  key={v.title}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-card overflow-hidden hover-lift gradient-border group cursor-pointer relative"
                >
                  {/* Thumbnail */}
                  <div
                    className={cn("relative aspect-video bg-gradient-to-br flex items-center justify-center", thumbnailGradients[i % thumbnailGradients.length])}
                    onClick={() => setPlaying(v.title)}
                  >
                    {/* Animated play button */}
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center shadow-xl shadow-primary/30 backdrop-blur-sm border border-primary-foreground/20"
                    >
                      <Play className="w-6 h-6 text-primary-foreground ml-1" />
                    </motion.div>

                    {/* Duration */}
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-foreground/70 text-background text-xs font-medium backdrop-blur-sm">
                      {v.updated || "HD"}
                    </span>

                    {/* Badge */}
                    {v.badge && (
                      <span className={cn("absolute top-2 left-2", badgeClass[v.badge])}>{v.badge}</span>
                    )}

                    {/* Watch Later */}
                    <button
                      onClick={e => { e.stopPropagation(); toggleWatchLater(v.title); }}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-foreground/20 hover:bg-foreground/40 backdrop-blur-sm transition-all duration-200"
                    >
                      <Bookmark className={cn("w-3.5 h-3.5 text-white transition-all", watchLater.has(v.title) && "fill-white")} />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-medium text-foreground text-sm mb-2 line-clamp-2 group-hover:text-primary transition-colors duration-200">
                      {v.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="px-2 py-0.5 rounded-full bg-primary/8 text-primary font-medium border border-primary/10">{v.subject}</span>
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {(v.rating * 10).toFixed(0)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* "Playing" modal */}
      <AnimatePresence>
        {playing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-md p-4"
            onClick={() => setPlaying(null)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              onClick={e => e.stopPropagation()}
              className="glass-card p-6 max-w-md w-full text-center"
            >
              <button onClick={() => setPlaying(null)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-muted transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
              <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary/30 animate-[pulse-glow_2s_ease-in-out_infinite]">
                <Volume2 className="w-10 h-10 text-primary-foreground" />
              </div>
              <h3 className="font-display font-bold text-foreground mb-1">Now Playing</h3>
              <p className="text-muted-foreground text-sm mb-4">{playing}</p>
              <p className="text-xs text-muted-foreground">This is a frontend demo. Connect a video source to stream content.</p>
              <Button className="mt-4 gradient-primary text-primary-foreground border-0 btn-glow" onClick={() => {
                const vid = videos.find(x => x.title === playing);
                if (vid?.downloadUrl) {
                  window.open(vid.downloadUrl, '_blank');
                }
                setPlaying(null);
              }}>
                {videos.find(x => x.title === playing)?.downloadUrl ? "Open Video externally" : "No Video Source Found"}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
