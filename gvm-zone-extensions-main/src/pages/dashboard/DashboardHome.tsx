import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, FileQuestion, Trophy, Video, TrendingUp, Clock, Flame, Medal, Megaphone } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getAnnouncements, type Announcement } from "@/services/announcementsService";

function useCountUp(target: number, duration = 1600, delay = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const timeout = setTimeout(() => {
      let start = 0;
      const step = target / (duration / 16);
      const timer = setInterval(() => {
        start += step;
        if (start >= target) { setVal(target); clearInterval(timer); }
        else setVal(Math.floor(start));
      }, 16);
      return () => clearInterval(timer);
    }, delay);
    return () => clearTimeout(timeout);
  }, [target, duration, delay]);
  return val;
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } } };

function StatCard({ stat, index }: { stat: { label: string; display: number; icon: typeof BookOpen; change: string; gradient: string; suffix: string }; index: number }) {
  const count = useCountUp(stat.display, 1400, 200 + index * 120);
  return (
    <motion.div variants={item} className={`glass-card p-6 hover-lift ${stat.gradient} gradient-border`}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
          <stat.icon className="w-5 h-5 text-primary" />
        </div>
        <span className="text-xs font-semibold text-success flex items-center gap-1 bg-success/10 px-2 py-1 rounded-full border border-success/15">
          <TrendingUp className="w-3 h-3" /> {stat.change}
        </span>
      </div>
      <div className="font-display text-3xl font-bold text-foreground tracking-tight tabular-nums">
        {stat.display >= 1000 ? (count >= 1000 ? `${(count / 1000).toFixed(1)}K` : count) : count}{stat.suffix}
      </div>
      <div className="text-sm text-muted-foreground mt-0.5">{stat.label}</div>
    </motion.div>
  );
}

export default function DashboardHome() {
  const { userProfile } = useAuth();
  const userName = userProfile?.name || "Student";
  const stats = userProfile?.stats;
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    getAnnouncements()
      .then(data => setAnnouncements(data.filter(a => a.status === "Published").slice(0, 3)))
      .catch(console.error);
  }, []);

  const quickStats = [
    { label: "Notes Downloaded", display: stats?.notesDownloaded ?? 0, icon: BookOpen, change: "+0%", gradient: "stat-gradient-1", suffix: "" },
    { label: "Quiz Score Avg", display: stats?.quizScoreAvg ?? 0, icon: FileQuestion, change: "+0%", gradient: "stat-gradient-2", suffix: "%" },
    { label: "XP Earned", display: stats?.xpEarned ?? 0, icon: Trophy, change: "+0%", gradient: "stat-gradient-3", suffix: "" },
    { label: "Videos Watched", display: stats?.videosWatched ?? 0, icon: Video, change: "+0%", gradient: "stat-gradient-4", suffix: "" },
  ];

  const goals = [
    { label: "Complete 2 quizzes", progress: 0 },
    { label: "Watch 3 videos", progress: 0 },
    { label: "Read 1 chapter", progress: 0 },
    { label: "30 min study", progress: 0 },
  ];

  const achievements = [
    { label: "Streak Master", icon: Flame, color: "text-warning", bg: "bg-warning/10", earned: (stats?.xpEarned ?? 0) > 100 },
    { label: "Quiz Champion", icon: Trophy, color: "text-primary", bg: "bg-primary/10", earned: (stats?.quizScoreAvg ?? 0) > 80 },
    { label: "Top Learner", icon: Medal, color: "text-accent", bg: "bg-accent/10", earned: (stats?.notesDownloaded ?? 0) > 50 },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground tracking-tight">Welcome back, {userName}! 👋</h1>
        </div>
        <p className="text-muted-foreground mb-8">Here's your learning overview for today.</p>
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {quickStats.map((s, i) => <StatCard key={s.label} stat={s} index={i} />)}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Recent Activity placeholder */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-2 glass-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground mb-5">Recent Activity</h2>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Clock className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">No recent activity yet. Start learning!</p>
          </div>
        </motion.div>

        {/* Goals */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground mb-5">Today's Goals</h2>
          <div className="space-y-5">
            {goals.map((g, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-foreground font-medium">{g.label}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-muted-foreground bg-muted">{g.progress}%</span>
                </div>
                <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${g.progress}%` }}
                    transition={{ duration: 1.3, delay: 0.5 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full gradient-primary rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Achievement Badges */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="glass-card p-6">
        <h2 className="font-display text-lg font-semibold text-foreground mb-5">Achievement Badges</h2>
        <div className="flex flex-wrap gap-4">
          {achievements.map((a, i) => (
            <motion.div key={a.label} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.65 + i * 0.1, type: "spring", stiffness: 200, damping: 14 }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 ${a.earned ? "border-primary/15 bg-primary/5 hover:border-primary/25" : "border-border bg-muted/50 opacity-50 cursor-not-allowed"}`}>
              <div className={`w-9 h-9 rounded-xl ${a.bg} flex items-center justify-center shrink-0`}>
                <a.icon className={`w-5 h-5 ${a.color} ${a.earned ? "" : "opacity-40"}`} />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{a.label}</p>
                <p className="text-xs text-muted-foreground">{a.earned ? "Earned ✓" : "Locked"}</p>
              </div>
            </motion.div>
          ))}
          <div className="flex items-center px-4 py-3 rounded-xl border border-dashed border-border text-muted-foreground text-sm">+ more to unlock</div>
        </div>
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
