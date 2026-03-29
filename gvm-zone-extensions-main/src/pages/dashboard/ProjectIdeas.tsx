import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditableSelect } from "@/components/ui/editable-select";
import { toast } from "sonner";
import { getProjectIdeas, type ProjectIdea } from "@/services/projectIdeasService";

export default function ProjectIdeas() {
  const [ideas, setIdeas] = useState<ProjectIdea[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [idea, setIdea] = useState<ProjectIdea | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    getProjectIdeas()
      .then((data) => {
        setIdeas(data);
        const uniqueCats = Array.from(new Set(data.map(i => i.category))).sort();
        setCategories(uniqueCats);
        if (uniqueCats.length > 0) setCategory(uniqueCats[0]);
      })
      .catch((err) => toast.error("Failed to load ideas: " + err.message))
      .finally(() => setLoading(false));
  }, []);

  const generate = () => {
    if (ideas.length === 0) return;
    setGenerating(true);
    setIdea(null);

    setTimeout(() => {
      const filtered = ideas.filter(i => i.category === category);
      if (filtered.length === 0) {
        toast.info("No ideas found for this category");
      } else {
        setIdea(filtered[Math.floor(Math.random() * filtered.length)]);
      }
      setGenerating(false);
    }, 800);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Project Idea Generator</h1>
        <p className="text-muted-foreground text-sm">Get inspired for your next academic project</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-xl">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted w-1/4 rounded" />
            <div className="h-10 bg-muted rounded-lg" />
            <div className="h-11 bg-muted rounded-lg w-full mt-4" />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center text-muted-foreground py-6">
            <p>No project ideas available in the database yet.</p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Select Category</label>
              <EditableSelect
                options={categories}
                value={category}
                onChange={setCategory}
                placeholder="Select or type category..."
              />
            </div>

            <Button onClick={generate} disabled={generating} className="w-full gradient-primary text-primary-foreground border-0 h-11 mb-6">
              {generating ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              {generating ? "Generating..." : "Generate Idea"}
            </Button>

            <AnimatePresence mode="wait">
              {idea && (
                <motion.div
                  key={idea.id}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-6 rounded-xl bg-primary/5 border border-primary/20"
                >
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-6 h-6 text-warning shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display font-semibold text-foreground text-lg mb-1">Project Idea</h3>
                      <p className="text-foreground">{idea.idea_text}</p>
                      <p className="text-xs text-muted-foreground mt-3">Category: {category}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </motion.div>
    </div>
  );
}
