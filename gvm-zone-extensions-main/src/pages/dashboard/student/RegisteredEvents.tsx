import { motion } from "framer-motion";
import { CalendarCheck, MapPin, Clock, TicketX, PartyPopper } from "lucide-react";
import { useState, useEffect } from "react";
import { getRegisteredEvents } from "@/services/userActivityService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisteredEvents() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      getRegisteredEvents(undefined, client)
        .then(setEvents)
        .catch(() => toast.error("Failed to load your events"))
        .finally(() => setLoading(false));
    }
  }, [userProfile?.role, getSupabaseForRole]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Registered Events & Fests</h1>
        <p className="text-muted-foreground text-sm">Activities you've signed up for</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          [...Array(2)].map((_, i) => <div key={i} className="glass-card p-5 h-24 animate-pulse bg-muted/30" />)
        ) : events.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <TicketX className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>You haven't registered for anything yet!</p>
          </div>
        ) : (
          events.map((e, i) => (
            <motion.div key={e.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-5 hover-lift relative overflow-hidden group">
              {e.category === 'Fest' && (
                <div className="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-colors" />
              )}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${e.category === 'Fest' ? 'bg-primary/20 text-primary' : 'gradient-primary text-primary-foreground'}`}>
                    {e.category === 'Fest' ? <PartyPopper className="w-6 h-6" /> : <CalendarCheck className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                       <h3 className="font-display font-semibold text-foreground text-lg">{e.title}</h3>
                       {e.category === 'Fest' && <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary">Fest</span>}
                    </div>
                    <div className="flex flex-wrap gap-4 mt-1.5 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(e.date).toLocaleDateString()}</span>
                      {e.venue && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {e.venue}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${e.registration_status === "Confirmed" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                    {e.registration_status || 'Registered'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
