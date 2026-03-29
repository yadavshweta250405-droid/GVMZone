import { motion } from "framer-motion";
import { FileText, Video, BookOpen, Trash2, Eye, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { getAllContentAggregated, deleteContentItem } from "@/services/adminService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const typeIcon: Record<string, typeof FileText> = { Notes: BookOpen, Quiz: FileText, Video: Video };

export default function ManageContent() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [search, setSearch] = useState("");
  const [contentItems, setContentItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getAllContentAggregated()
      .then(setContentItems)
      .catch(() => toast.error("Failed to load platform content"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, type: string) => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    try {
      await deleteContentItem(id, type, client);
      toast.success(`${type} deleted successfully!`);
      load();
    } catch {
      toast.error(`Failed to delete ${type}`);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Content</h1>
          <p className="text-muted-foreground text-sm">Review and moderate all platform content</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search content..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          [...Array(5)].map((_, i) => <div key={i} className="glass-card p-4 h-16 animate-pulse bg-muted/30" />)
        ) : contentItems.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No content has been uploaded yet.</p>
          </div>
        ) : contentItems.filter(c => c.title.toLowerCase().includes(search.toLowerCase())).map((c, i) => {
          const Icon = typeIcon[c.type] || FileText;
          return (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-4 flex items-center justify-between hover-lift">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm">{c.title}</h3>
                  <p className="text-xs text-muted-foreground">{c.type} · by {c.author} · {c.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Eye className="w-3 h-3" /> {c.views}</span>
                <Button variant="outline" size="sm" onClick={() => c.download_url ? window.open(c.download_url) : null}><Eye className="w-4 h-4" /></Button>
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(c.id, c.type)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
