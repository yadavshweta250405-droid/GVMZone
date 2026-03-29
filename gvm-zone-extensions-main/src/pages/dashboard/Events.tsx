import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, Clock, RefreshCw, CheckCircle2, XCircle } from "lucide-react";
import { getEvents, type Event } from "@/services/eventsService";
import { registerForEvent, unregisterFromEvent, getRegisteredEventIds } from "@/services/userActivityService";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);
  const [processing, setProcessing] = useState<string | null>(null);

  const { userProfile, getSupabaseForRole } = useAuth();
  const client = getSupabaseForRole(userProfile?.role || "student");

  useEffect(() => {
    loadData();
  }, [client]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eventsData, regIds] = await Promise.all([
        getEvents("Event", client),
        getRegisteredEventIds(client)
      ]);
      setEvents(eventsData);
      setRegisteredIds(regIds);
    } catch (error) {
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRegistration = async (eventId: string) => {
    const isRegistered = registeredIds.includes(eventId);
    setProcessing(eventId);
    try {
      if (isRegistered) {
        await unregisterFromEvent(eventId, client);
        setRegisteredIds(prev => prev.filter(id => id !== eventId));
        toast.info("Registration cancelled");
      } else {
        await registerForEvent(eventId, client);
        setRegisteredIds(prev => [...prev, eventId]);
        toast.success("Successfully registered! +20 XP earned.");
      }
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Upcoming Events</h1>
        <p className="text-muted-foreground text-sm">Stay updated with what's happening on campus</p>
      </div>

      <div className="relative">
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => <div key={i} className="glass-card ml-14 p-5 h-20 animate-pulse bg-muted/30" />)}
          </div>
        ) : events.length === 0 ? (
          <div className="ml-14 py-10 text-muted-foreground flex items-center gap-3">
            <Calendar className="w-6 h-6 opacity-40" />
            <p>No upcoming events at the moment.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {events.map((e, i) => (
              <motion.div key={e.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="relative pl-14">
                <div className="absolute left-4 top-4 w-4 h-4 rounded-full gradient-primary border-4 border-background z-10" />
                <div className="glass-card p-5 hover-lift group">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-semibold text-foreground text-lg group-hover:text-primary transition-colors">{e.title}</h3>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {e.date}</span>
                        {/* Fake time/attendees for visual richness since DB only has date */}
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> 10:00 AM</span>
                        {e.venue && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {e.venue}</span>}
                        {e.description && <span className="w-full mt-1 line-clamp-2 italic">{e.description}</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 mt-2 sm:mt-0 shrink-0 min-w-[120px]">
                      <span className="px-3 py-1 rounded-full bg-success/10 text-success text-xs font-semibold">
                        Upcoming
                      </span>
                      <Button 
                        size="sm" 
                        variant={registeredIds.includes(e.id) ? "ghost" : "outline"} 
                        className={cn(
                          "w-full text-xs h-8 transition-all group",
                          registeredIds.includes(e.id) 
                            ? "text-success hover:text-destructive hover:bg-destructive/10 border-success/20 hover:border-destructive/20" 
                            : ""
                        )}
                        onClick={() => handleToggleRegistration(e.id)}
                        disabled={processing === e.id}
                      >
                        {processing === e.id ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : registeredIds.includes(e.id) ? (
                          <>
                            <span className="flex items-center gap-1 group-hover:hidden">
                              <CheckCircle2 className="w-3 h-3" /> Registered
                            </span>
                            <span className="hidden group-hover:flex items-center gap-1">
                              <XCircle className="w-3 h-3" /> Cancel
                            </span>
                          </>
                        ) : (
                          "Register"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
