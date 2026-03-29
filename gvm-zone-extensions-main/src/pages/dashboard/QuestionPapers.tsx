import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Download, Search, FileText, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { EditableSelect } from "@/components/ui/editable-select";
import { Button } from "@/components/ui/button";
import { getPapers, type Paper } from "@/services/papersService";
import { toast } from "sonner";

const years = ["All", "2026", "2025", "2024", "2023", "2022"];
const subjects = ["All", "DSA", "OS", "DBMS", "CN", "ML", "Web Dev", "Other"];

export default function QuestionPapers() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState("All");
  const [subject, setSubject] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPapers()
      .then(setPapers)
      .catch(() => toast.error("Failed to load papers"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = papers.filter((p) => {
    if (year !== "All" && p.year !== year) return false;
    if (subject !== "All" && p.subject !== subject) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Previous Year Papers</h1>
        <p className="text-muted-foreground text-sm">Download and practice with past exam papers</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search papers..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="w-40">
          <EditableSelect
            options={years}
            value={year}
            onChange={setYear}
            placeholder="Year"
          />
        </div>
        <div className="w-40">
          <EditableSelect
            options={subjects}
            value={subject}
            onChange={setSubject}
            placeholder="Subject"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="glass-card p-4 h-16 animate-pulse bg-muted/30" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No papers found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              className="glass-card p-4 flex items-center justify-between hover-lift">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm">{p.title}</h3>
                  <p className="text-xs text-muted-foreground">{p.year} · {p.subject}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => p.downloadUrl && window.open(p.downloadUrl, "_blank")}
                disabled={!p.downloadUrl}>
                <Download className="w-4 h-4 mr-1" /> Download
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
