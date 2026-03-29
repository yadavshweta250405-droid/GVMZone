import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, X, Calendar, Activity, CheckCircle, XCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function ManageRegistrations() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = async () => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    setLoading(true);
    try {
      const { data: regData, error } = await client
        .from("user_registered_events")
        .select(`
          status,
          user_id,
          event_id,
          events ( title, category )
        `);
      
      if (error) throw error;

      if (!regData || regData.length === 0) {
        setRegistrations([]);
        return;
      }

      // Fetch users manually to bypass foreign key constraint errors
      const userIds = [...new Set(regData.map(r => r.user_id))];
      const { data: usersData } = await client
        .from("users")
        .select("auth_id, name, email")
        .in("auth_id", userIds);

      const combinedData = regData.map(r => {
        const matchingUser = usersData?.find(u => u.auth_id === r.user_id);
        return {
          ...r,
          users: matchingUser || { name: "Unknown Student", email: "No Email" }
        };
      });

      setRegistrations(combinedData || []);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to load registrations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userProfile?.role]);

  const updateStatus = async (userId: string, eventId: string, newStatus: string) => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    
    try {
      const { error } = await client
        .from("user_registered_events")
        .update({ status: newStatus })
        .eq("user_id", userId)
        .eq("event_id", eventId);
        
      if (error) throw error;
      
      toast.success(`Registration ${newStatus}`);
      setRegistrations(prev => prev.map(r => (r.user_id === userId && r.event_id === eventId) ? { ...r, status: newStatus } : r));
    } catch (err: any) {
      toast.error("Failed to update status");
    }
  };

  const filtered = registrations.filter(r => {
    const term = search.toLowerCase();
    return r.users?.name?.toLowerCase().includes(term) || 
           r.events?.title?.toLowerCase().includes(term);
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Registrations</h1>
          <p className="text-muted-foreground text-sm">Approve or cancel student event/fest registrations</p>
        </div>
        <div className="relative w-full sm:w-64">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
           <Input placeholder="Search student or event..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="glass-card h-20 animate-pulse bg-muted/30" />)
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No registrations found.</p>
          </div>
        ) : (
          filtered.map(r => (
            <motion.div key={`${r.user_id}-${r.event_id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 hover-lift flex flex-col md:flex-row justify-between gap-4 md:items-center">
              <div>
                <h3 className="font-display font-semibold text-foreground text-lg flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" /> {r.events?.title || "Unknown Event"} 
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase font-bold">{r.events?.category || "Event"}</span>
                </h3>
                <p className="text-sm text-muted-foreground mt-1">Student: <span className="font-medium text-foreground">{r.users?.name}</span> ({r.users?.email})</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  r.status === 'approved' ? 'bg-success/10 text-success' : 
                  r.status === 'cancelled' || r.status === 'rejected' ? 'bg-destructive/10 text-destructive' : 
                  'bg-warning/10 text-warning'
                }`}>
                  {(r.status || 'pending').toUpperCase()}
                </span>
                <Button variant="outline" size="sm" className="bg-success/5 border-success/20 text-success hover:bg-success hover:text-success-foreground" onClick={() => updateStatus(r.user_id, r.event_id, 'approved')}>
                  <Check className="w-4 h-4 mr-1" /> Approve
                </Button>
                <Button variant="outline" size="sm" className="bg-destructive/5 border-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => updateStatus(r.user_id, r.event_id, 'cancelled')}>
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
