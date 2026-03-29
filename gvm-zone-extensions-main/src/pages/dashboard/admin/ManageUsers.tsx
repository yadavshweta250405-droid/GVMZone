import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Search, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface DBUser {
  auth_id: string;
  name: string;
  email: string;
  role: "student" | "faculty" | "admin";
  created_at: number;
}

const roleColors = {
  admin: "bg-rose-500/10 text-rose-500",
  faculty: "bg-violet-500/10 text-violet-500",
  student: "bg-primary/10 text-primary",
};

export default function ManageUsers() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [users, setUsers] = useState<DBUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      const fetchUsers = async () => {
        try {
          const { data, error } = await client.from("users").select("*").order("created_at", { ascending: false });
          if (error) { toast.error("Failed to load users"); return; }
          setUsers(data ?? []);
        } finally {
          setLoading(false);
        }
      };
      fetchUsers();
    }
  }, [userProfile?.role, getSupabaseForRole]);

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (ms: number) => {
    if (!ms) return "—";
    return new Date(ms).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Users</h1>
          <p className="text-muted-foreground text-sm">
            {loading ? "Loading..." : `${users.length} registered users`}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-muted-foreground">
            <RefreshCw className="w-5 h-5 animate-spin" /> Loading users...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <User className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>{search ? "No users match your search" : "No registered users yet"}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-sm font-semibold text-foreground">User</th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">Role</th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <motion.tr key={u.auth_id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                          {(u.name?.[0] ?? u.email?.[0] ?? "?").toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{u.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${roleColors[u.role] ?? "bg-muted text-muted-foreground"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{formatDate(u.created_at)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
