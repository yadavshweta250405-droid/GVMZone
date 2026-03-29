import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Users, FileQuestion, Video, TrendingUp, RefreshCw, FileText, Megaphone } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getFacultyStats } from "@/services/userActivityService";
import { getFacultyQuizzes } from "@/services/quizService";
import { getPapers } from "@/services/papersService";
import { getAnnouncements, type Announcement } from "@/services/announcementsService";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function FacultyHome() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const facultyName = userProfile?.name || "Professor";

  const [stats, setStats] = useState({ notes: 0, quizzes: 0, videos: 0, students: 0 });
  const [recentUploads, setRecentUploads] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile?.uid && userProfile?.role) {
      loadData(userProfile.role);
    }
  }, [userProfile?.uid, userProfile?.role]);

  const loadData = async (role: any) => {
    try {
      setLoading(true);
      const client = getSupabaseForRole(role);

      // Fetch stats
      const fetchedStats = await getFacultyStats(userProfile!.uid, client);
      setStats(fetchedStats);

      // Fetch recent uploads (mix of quizzes and papers for variety)
      const [quizzes, papers] = await Promise.all([
        getFacultyQuizzes(userProfile!.uid, client),
        getPapers(client)
      ]);

      const combined = [
        ...quizzes.map(q => ({ id: q.id, title: q.title, type: "Quiz", date: q.created_at || Date.now() })),
        ...papers.map(p => ({ id: p.id, title: p.title, type: "Paper", date: p.createdAt || Date.now() }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5); // Take top 5

      setRecentUploads(combined);

      // Fetch announcements
      try {
        const anns = await getAnnouncements(client);
        setAnnouncements(anns.filter(a => a.status === "Published").slice(0, 3));
      } catch (err) {
        console.error("Failed to fetch announcements:", err);
      }

    } catch (e) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const dashboardStats = [
    { label: "Notes Uploaded", value: stats.notes, icon: BookOpen, change: "All time" },
    { label: "Quizzes Created", value: stats.quizzes, icon: FileQuestion, change: "All time" },
    { label: "Videos Shared", value: stats.videos, icon: Video, change: "All time" },
    { label: "Students Engaged", value: stats.students, icon: Users, change: "Coming soon" },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-1 tracking-tight">Welcome, {facultyName}! 🎓</h1>
        <p className="text-muted-foreground mb-8">Manage your academic content and track engagement.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {dashboardStats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-6 hover-lift">
            <div className="flex items-center justify-between mb-4">
              <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
                <s.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1 bg-muted px-2 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" /> {s.change}
              </span>
            </div>
            <div className="font-display text-3xl font-bold text-foreground tracking-tight">
              {loading ? <RefreshCw className="w-5 h-5 animate-spin opacity-50" /> : s.value}
            </div>
            <div className="text-sm text-muted-foreground mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
        <h2 className="font-display text-lg font-semibold text-foreground mb-5">Recent Uploads</h2>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <RefreshCw className="w-8 h-8 animate-spin opacity-50 mb-3" />
            <p className="text-sm">Loading recent activity...</p>
          </div>
        ) : recentUploads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <BookOpen className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">No uploads yet. Start by uploading notes or creating a quiz!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentUploads.map((item, i) => (
              <div key={`${item.id}-${i}`} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/30 transition-colors border border-transparent hover:border-border/50">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  {item.type === "Quiz" ? <FileQuestion className="w-5 h-5 text-primary" /> : <FileText className="w-5 h-5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="font-semibold">{item.type}</span>
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(item.date), { addSuffix: true })}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Announcements */}
      {announcements.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="glass-card p-6 mt-6">
          <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary" /> Announcements
          </h2>
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="p-4 rounded-xl border border-border bg-primary/3 hover:bg-primary/5 transition-colors">
                <h3 className="font-semibold text-foreground text-sm">{a.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{a.content}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
