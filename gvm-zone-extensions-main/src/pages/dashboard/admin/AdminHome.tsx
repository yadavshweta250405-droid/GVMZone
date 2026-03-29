import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, FileText, Megaphone, BarChart3, TrendingUp, Activity, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { seedNotes } from "@/services/notesService";
import { seedQuizzes } from "@/services/quizService";
import { toast } from "sonner";

interface Stat {
  label: string;
  value: string;
  icon: typeof Users;
  change: string;
}

export default function AdminHome() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [stats, setStats] = useState<Stat[]>([
    { label: "Total Users", value: "—", icon: Users, change: "Loading..." },
    { label: "Notes", value: "—", icon: FileText, change: "Loading..." },
    { label: "Quizzes", value: "—", icon: Megaphone, change: "Loading..." },
    { label: "Active Sessions", value: "—", icon: Activity, change: "Live" },
  ]);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      const fetchCounts = async () => {
        try {
          const [
            { count: usersCount },
            { count: notesCount },
            { count: quizzesCount },
          ] = await Promise.all([
            client.from("users").select("*", { count: "exact", head: true }),
            client.from("notes").select("*", { count: "exact", head: true }),
            client.from("quizzes").select("*", { count: "exact", head: true }),
          ]);
          setStats([
            { label: "Total Users", value: (usersCount ?? 0).toString(), icon: Users, change: "Registered" },
            { label: "Notes", value: (notesCount ?? 0).toString(), icon: FileText, change: "Published" },
            { label: "Quizzes", value: (quizzesCount ?? 0).toString(), icon: Megaphone, change: "Active" },
            { label: "Active Sessions", value: "—", icon: Activity, change: "Live" },
          ]);
        } catch (e) {
          console.error("Failed to fetch counts:", e);
        }
      };
      fetchCounts();
    }
  }, [userProfile?.role, getSupabaseForRole]);

  const handleSeedData = async () => {
    if (!userProfile?.role) return;
    setSeeding(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      await Promise.all([seedNotes(client), seedQuizzes(client)]);
      toast.success("Seed data added to Supabase!");
      window.location.reload();
    } catch (e) {
      toast.error("Seeding failed. Check console.");
      console.error(e);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-1 tracking-tight">Admin Panel 🔧</h1>
        <p className="text-muted-foreground mb-8">Platform overview and management.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-6 hover-lift">
            <div className="flex items-center justify-between mb-4">
              <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
                <s.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs font-semibold text-success flex items-center gap-1 bg-success/10 px-2 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" /> {s.change}
              </span>
            </div>
            <div className="font-display text-3xl font-bold text-foreground tracking-tight">{s.value}</div>
            <div className="text-sm text-muted-foreground mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Database Actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
        <h2 className="font-display text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" /> Database Actions
        </h2>
        <p className="text-sm text-muted-foreground mb-4">Seed initial data into Supabase if tables are empty.</p>
        <Button onClick={handleSeedData} disabled={seeding} className="gradient-primary text-primary-foreground border-0 btn-glow">
          {seeding ? "Seeding..." : "Seed Notes & Quizzes Data"}
        </Button>
      </motion.div>
    </div>
  );
}
