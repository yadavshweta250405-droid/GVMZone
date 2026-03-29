import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { BarChart3, Users, TrendingUp, Activity } from "lucide-react";
import { getSystemStats } from "@/services/adminService";
import { toast } from "sonner";

function AnimatedCounter({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return <span>{count.toLocaleString()}</span>;
}

const weeklyData = [
  { label: "Mon", users: 420, sessions: 680 },
  { label: "Tue", users: 380, sessions: 590 },
  { label: "Wed", users: 510, sessions: 780 },
  { label: "Thu", users: 340, sessions: 520 },
  { label: "Fri", users: 460, sessions: 710 },
  { label: "Sat", users: 280, sessions: 430 },
  { label: "Sun", users: 190, sessions: 310 },
];

const roleColors: Record<string, string> = {
  Students: "bg-primary",
  Faculty: "bg-accent",
  Admins: "bg-destructive",
};

export default function SystemAnalytics() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSystemStats()
      .then(setStats)
      .catch(() => toast.error("Failed to load system stats"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">System Analytics</h1>
        <p className="text-muted-foreground text-sm">Platform-wide usage and performance metrics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading ? (
          [...Array(4)].map((_, i) => <div key={i} className="glass-card p-5 h-28 animate-pulse bg-muted/30" />)
        ) : [
          { label: "Total Users", value: stats?.totalUsers || 0, icon: Users },
          { label: "Total Notes", value: stats?.totalNotes || 0, icon: Activity },
          { label: "Total Quizzes", value: stats?.totalQuizzes || 0, icon: BarChart3 },
          { label: "Total Events", value: stats?.totalEvents || 0, icon: TrendingUp },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-5 hover-lift">
            <s.icon className="w-5 h-5 text-primary mb-2" />
            <div className="font-display text-2xl font-bold text-foreground">
              <AnimatedCounter target={s.value} />
            </div>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-6">Weekly Active Users</h3>
          <div className="flex items-end gap-3 h-48">
            {weeklyData.map((d, i) => (
              <div key={d.label} className="flex-1 flex flex-col items-center gap-2">
                <motion.div initial={{ height: 0 }} animate={{ height: `${(d.users / 510) * 100}%` }} transition={{ duration: 0.8, delay: 0.4 + i * 0.08 }} className="w-full rounded-t-lg gradient-primary min-h-[4px]" />
                <span className="text-xs text-muted-foreground">{d.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-6">User Distribution</h3>
          <div className="space-y-4">
            {loading ? (
              <div className="h-40 flex flex-col justify-center items-center text-muted-foreground">Loading distribution...</div>
            ) : (() => {
              const rCounts = stats?.roleCounts || { students: 0, faculty: 0, admins: 0 };
              const tUsers = stats?.totalUsers || 1; // prevent div by zero
              const dist = [
                { label: "Students", count: rCounts.students, pct: Math.round((rCounts.students / tUsers) * 100) || 0, color: roleColors.Students },
                { label: "Faculty", count: rCounts.faculty, pct: Math.round((rCounts.faculty / tUsers) * 100) || 0, color: roleColors.Faculty },
                { label: "Admins", count: rCounts.admins, pct: Math.round((rCounts.admins / tUsers) * 100) || 0, color: roleColors.Admins },
              ];
              return dist.map((r, i) => (
                <div key={r.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-foreground font-medium">{r.label} ({r.count})</span>
                    <span className="text-muted-foreground">{r.pct}%</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${r.pct}%` }} transition={{ duration: 1, delay: 0.5 + i * 0.1 }} className={`h-full rounded-full ${r.color}`} />
                  </div>
                </div>
              ));
            })()}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
