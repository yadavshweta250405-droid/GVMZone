import { motion } from "framer-motion";
import { TrendingUp, Target, BookOpen, Trophy, CheckCircle2, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { getMyQuizzes } from "@/services/userActivityService";
import { useAuth } from "@/contexts/AuthContext";

export default function MyProgress() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      getMyQuizzes(client)
        .then(setQuizzes)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [userProfile, getSupabaseForRole]);

  const xp = userProfile?.stats?.xpEarned || 0;
  const totalQuizzes = quizzes.length;
  const passed = quizzes.filter(q => q.status === "passed").length;
  const avgScore = totalQuizzes > 0
    ? Math.round((quizzes.reduce((sum, q) => sum + (q.score / q.total) * 100, 0) / totalQuizzes))
    : 0;
  const level = Math.floor(xp / 1000) + 1;

  const stats = [
    { label: "XP Earned", value: xp.toLocaleString(), icon: TrendingUp },
    { label: "Quizzes Taken", value: String(totalQuizzes), icon: BookOpen },
    { label: "Avg Score", value: `${avgScore}%`, icon: Target },
    { label: "Quizzes Passed", value: String(passed), icon: CheckCircle2 },
  ];

  const achievements = [
    { title: "First XP!", desc: "Earn your first XP", icon: Target, earned: xp > 0 },
    { title: "Quiz Starter", desc: "Complete your first quiz", icon: BookOpen, earned: totalQuizzes >= 1 },
    { title: "Level 5", desc: "Reach Level 5", icon: Trophy, earned: level >= 5 },
    { title: "Speed Learner", desc: "Complete 5 quizzes in 1 day", icon: Clock, earned: false },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">My Progress</h1>
        <p className="text-muted-foreground text-sm">Track your academic journey and achievements</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-5 hover-lift">
            <s.icon className="w-5 h-5 text-primary mb-2" />
            <div className="font-display text-2xl font-bold text-foreground">
              {loading ? <div className="h-7 w-16 bg-muted animate-pulse rounded" /> : s.value}
            </div>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Quiz Scores */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6 mb-6">
        <h3 className="font-display font-semibold text-foreground mb-6">Recent Quiz Scores</h3>
        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-8 bg-muted animate-pulse rounded" />)}</div>
        ) : quizzes.length === 0 ? (
          <p className="text-muted-foreground text-sm">No quizzes attempted yet. Head to Quiz Arena!</p>
        ) : (
          <div className="space-y-5">
            {quizzes.slice(0, 6).map((q, i) => {
              const pct = Math.round((q.score / q.total) * 100);
              return (
                <div key={q.id}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-foreground">{q.quiz_title}</span>
                    <span className="text-muted-foreground">{q.status === "passed" ? "✓ Passed" : "✗ Failed"} · {pct}%</span>
                  </div>
                  <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, delay: 0.4 + i * 0.1 }}
                      className={`h-full rounded-full ${q.status === "passed" ? "gradient-primary" : "bg-destructive/50"}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Achievements */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
        <h3 className="font-display font-semibold text-foreground mb-4">Achievements</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((a) => (
            <div key={a.title} className={`p-4 rounded-xl border text-center transition-all ${a.earned ? "border-primary/20 bg-primary/5" : "border-border opacity-50"}`}>
              <a.icon className={`w-8 h-8 mx-auto mb-2 ${a.earned ? "text-primary" : "text-muted-foreground"}`} />
              <h4 className="text-sm font-semibold text-foreground">{a.title}</h4>
              <p className="text-xs text-muted-foreground">{a.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
