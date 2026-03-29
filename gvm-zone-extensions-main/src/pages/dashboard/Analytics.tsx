import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { BarChart3, PieChart, TrendingUp, Target } from "lucide-react";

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

const pieData = [
  { label: "Data Structures", pct: 35, color: "bg-primary" },
  { label: "Web Dev", pct: 25, color: "bg-accent" },
  { label: "DBMS", pct: 20, color: "bg-success" },
  { label: "OS", pct: 15, color: "bg-warning" },
  { label: "Others", pct: 5, color: "bg-muted-foreground" },
];

const barData = [
  { label: "Mon", value: 85 },
  { label: "Tue", value: 65 },
  { label: "Wed", value: 90 },
  { label: "Thu", value: 45 },
  { label: "Fri", value: 70 },
  { label: "Sat", value: 55 },
  { label: "Sun", value: 30 },
];

export default function Analytics() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Analytics Dashboard</h1>
        <p className="text-muted-foreground text-sm">Track your learning performance</p>
      </div>

      {/* Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total XP", value: 12450, icon: TrendingUp },
          { label: "Quizzes Passed", value: 87, icon: Target },
          { label: "Study Hours", value: 234, icon: BarChart3 },
          { label: "Completion %", value: 78, icon: PieChart },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5 hover-lift">
            <s.icon className="w-5 h-5 text-primary mb-2" />
            <div className="font-display text-2xl font-bold text-foreground">
              <AnimatedCounter target={s.value} />
              {s.label === "Completion %" && "%"}
            </div>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-6">Weekly Activity</h3>
          <div className="flex items-end gap-3 h-48">
            {barData.map((b, i) => (
              <div key={b.label} className="flex-1 flex flex-col items-center gap-2">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${b.value}%` }}
                  transition={{ duration: 0.8, delay: 0.4 + i * 0.08 }}
                  className="w-full rounded-t-lg gradient-primary min-h-[4px]"
                />
                <span className="text-xs text-muted-foreground">{b.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Pie Chart (simplified) */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-6">Subject Distribution</h3>
          <div className="space-y-4">
            {pieData.map((p, i) => (
              <div key={p.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-foreground font-medium">{p.label}</span>
                  <span className="text-muted-foreground">{p.pct}%</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${p.pct}%` }}
                    transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                    className={`h-full rounded-full ${p.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Progress trackers */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6 mt-6">
        <h3 className="font-display font-semibold text-foreground mb-6">Course Progress</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { course: "Data Structures", progress: 85 },
            { course: "Operating Systems", progress: 62 },
            { course: "DBMS", progress: 94 },
            { course: "Computer Networks", progress: 45 },
            { course: "Machine Learning", progress: 73 },
            { course: "Web Development", progress: 88 },
          ].map((c, i) => (
            <div key={c.course}>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-foreground">{c.course}</span>
                <span className="text-muted-foreground">{c.progress}%</span>
              </div>
              <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${c.progress}%` }}
                  transition={{ duration: 1.2, delay: 0.7 + i * 0.08 }}
                  className="h-full gradient-primary rounded-full"
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
