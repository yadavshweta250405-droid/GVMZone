import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Medal, Star, Zap, Award, Crown, Target, Flame } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

import { getLeaderboard } from "@/services/userActivityService";

interface LeaderboardUser {
  id: string;
  name: string;
  xp: number;
  rank: number;
  badge: string;
  stats?: any;
}

const achievements = [
  { title: "First Quiz", desc: "Complete your first quiz", icon: Star, earned: true },
  { title: "Streak Master", desc: "7 day login streak", icon: Flame, earned: true },
  { title: "Top Scorer", desc: "Score 100% on any quiz", icon: Crown, earned: true },
  { title: "Speed Demon", desc: "Finish a quiz in under 5 min", icon: Zap, earned: false },
  { title: "Bookworm", desc: "Read 50 notes", icon: Target, earned: false },
  { title: "Champion", desc: "Reach rank #1", icon: Trophy, earned: false },
];

export default function Gamification() {
  const [showReward, setShowReward] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const { userProfile } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    getLeaderboard().then(data => {
      setLeaderboard(data);
      if (userProfile?.role !== 'student' && data.length > 0) {
        setSelectedUserId(data[0].id);
      }
    }).catch(console.error);
  }, [userProfile]);

  const targetUserStats = selectedUserId 
    ? leaderboard.find(u => u.id === selectedUserId)?.stats || {} 
    : userProfile?.stats || {};

  const targetName = selectedUserId 
    ? leaderboard.find(u => u.id === selectedUserId)?.name || "Student"
    : userProfile?.name || "Student";

  const xp = targetUserStats?.xpEarned || 0;
  const level = Math.floor(xp / 1000) + 1;
  const nextLevelXp = level * 1000;
  const progressPct = Math.min(100, Math.round((xp / nextLevelXp) * 100));

  // Real achievements based on actual stats
  const dynamicAchievements = [
    { title: "First XP!", desc: "Earn your first XP points", icon: Star, earned: xp > 0 },
    { title: "Learner", desc: "Reach 500 XP", icon: Flame, earned: xp >= 500 },
    { title: "Avid Reader", desc: "Download 5 notes", icon: Target, earned: (targetUserStats?.notesDownloaded || 0) >= 5 },
    { title: "Quizzer", desc: "Take a quiz", icon: Zap, earned: (targetUserStats?.quizScoreAvg || 0) > 0 },
    { title: "Scholar", desc: "Reach Level 5", icon: Crown, earned: level >= 5 },
    { title: "Elite", desc: "Reach 10,000 XP", icon: Trophy, earned: xp >= 10000 },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Gamification</h1>
        <p className="text-muted-foreground text-sm">Compete, earn XP, and unlock achievements</p>
      </div>

      {/* XP Progress */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-semibold text-foreground">{selectedUserId && selectedUserId !== userProfile?.uid ? `${targetName}'s Progress` : "Your Progress"}</h3>
            <p className="text-sm text-muted-foreground">Level {level} · {selectedUserId && selectedUserId !== userProfile?.uid ? "Student" : (userProfile?.role ? userProfile.role.charAt(0).toUpperCase() + userProfile.role.slice(1) : "Student")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-warning" />
            <span className="font-display text-2xl font-bold text-foreground">{xp.toLocaleString()} XP</span>
          </div>
        </div>
        <div className="h-4 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1.5 }}
            className="h-full gradient-primary rounded-full relative"
          >
            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-primary-foreground">{progressPct}%</div>
          </motion.div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">{nextLevelXp - xp} XP to Level {level + 1}</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Leaderboard */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-warning" /> Leaderboard
          </h3>
          <div className="space-y-3">
            {leaderboard.map((u, i) => (
              <div
                key={u.id}
                onClick={() => setSelectedUserId(u.id)}
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors cursor-pointer ${u.id === (selectedUserId || userProfile?.uid) ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/50"}`}
              >
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i === 0 ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                  {u.rank}
                </span>
                <div className="flex-1">
                  <span className="text-sm font-medium text-foreground">{u.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">{u.badge}</span>
                </div>
                <span className="text-sm font-semibold text-foreground">{u.xp.toLocaleString()} XP</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-accent" /> {selectedUserId && selectedUserId !== userProfile?.uid ? `${targetName}'s Achievements` : "Achievements"}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {dynamicAchievements.map((a) => (
              <div
                key={a.title}
                onClick={() => a.earned && setShowReward(true)}
                className={`p-4 rounded-xl border text-center cursor-pointer transition-all ${a.earned ? "border-primary/20 bg-primary/5 hover:scale-105" : "border-border opacity-50"
                  }`}
              >
                <a.icon className={`w-8 h-8 mx-auto mb-2 ${a.earned ? "text-primary" : "text-muted-foreground"}`} />
                <h4 className="text-sm font-semibold text-foreground">{a.title}</h4>
                <p className="text-xs text-muted-foreground">{a.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Reward Popup */}
      <AnimatePresence>
        {showReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm"
            onClick={() => setShowReward(false)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="glass-card p-8 text-center max-w-sm mx-4 animate-pulse-glow"
              onClick={(e) => e.stopPropagation()}
            >
              <Trophy className="w-16 h-16 mx-auto text-warning mb-4" />
              <h2 className="font-display text-xl font-bold text-foreground mb-2">🎉 Achievement Unlocked!</h2>
              <p className="text-muted-foreground mb-4">You've earned this badge for your dedication.</p>
              <button onClick={() => setShowReward(false)} className="gradient-primary text-primary-foreground px-6 py-2 rounded-lg font-medium">
                Awesome!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
