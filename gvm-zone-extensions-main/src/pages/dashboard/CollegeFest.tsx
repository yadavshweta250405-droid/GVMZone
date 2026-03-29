import { motion } from "framer-motion";
import { PartyPopper, Calendar, MapPin, RefreshCw, CheckCircle2, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

import { getEvents, type Event } from "@/services/eventsService";
import { registerForEvent, unregisterFromEvent, getRegisteredEventIds } from "@/services/userActivityService";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

function Countdown({ targetDate }: { targetDate: string }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) { clearInterval(timer); return; }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="flex gap-3">
      {Object.entries(timeLeft).map(([k, v]) => (
        <div key={k} className="text-center">
          <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-display text-xl font-bold">
            {v}
          </div>
          <span className="text-xs text-muted-foreground mt-1 block capitalize">{k}</span>
        </div>
      ))}
    </div>
  );
}

export default function CollegeFest() {
  const [fests, setFests] = useState<Event[]>([]);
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
      const [festsData, regIds] = await Promise.all([
        getEvents("Fest", client),
        getRegisteredEventIds(client)
      ]);
      setFests(festsData);
      setRegisteredIds(regIds);
    } catch (err: any) {
      toast.error("Failed to load fests");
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
        toast.success("Successfully registered for fest! +20 XP earned.");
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
        <h1 className="font-display text-2xl font-bold text-foreground">College Fest Updates</h1>
        <p className="text-muted-foreground text-sm">Don't miss the biggest events of the year</p>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="glass-card h-64 animate-pulse bg-muted/30" />
          <div className="glass-card h-64 animate-pulse bg-muted/30" />
        </div>
      ) : fests.length === 0 ? (
        <div className="text-muted-foreground text-center py-10">
          No college fests currently scheduled.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {fests.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card overflow-hidden hover-lift group"
            >
              <div className="h-32 gradient-primary flex items-center justify-center relative overflow-hidden">
                <PartyPopper className="w-16 h-16 text-primary-foreground/30 absolute -right-4 -bottom-4 rotate-12 group-hover:scale-110 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                <div className="absolute top-4 left-4">
                   <div className="px-3 py-1 bg-background/20 backdrop-blur-md rounded-full text-[10px] font-bold text-primary-foreground uppercase tracking-widest border border-white/10">
                     Annual Fest
                   </div>
                </div>
              </div>
              <div className="p-5 -mt-6 relative">
                <h3 className="font-display font-bold text-foreground text-lg mb-2 group-hover:text-primary transition-colors">{f.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{f.description}</p>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-5">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(f.date).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {f.venue}</span>
                </div>
                
                <div className="space-y-4">
                  <Countdown targetDate={f.date} />
                  <Button 
                    variant={registeredIds.includes(f.id) ? "ghost" : "outline"} 
                    className={cn(
                      "w-full text-xs h-9 transition-all duration-300 group",
                      registeredIds.includes(f.id) 
                        ? "text-success hover:text-destructive hover:bg-destructive/10 border-success/20 hover:border-destructive/20" 
                        : "bg-background hover:bg-primary hover:text-primary-foreground"
                    )}
                    onClick={() => handleToggleRegistration(f.id)}
                    disabled={processing === f.id}
                  >
                    {processing === f.id ? (
                      <><RefreshCw className="w-3 h-3 mr-2 animate-spin" /> Processing...</>
                    ) : registeredIds.includes(f.id) ? (
                      <>
                        <span className="flex items-center gap-1 group-hover:hidden">
                          <CheckCircle2 className="w-3 h-3" /> Registered
                        </span>
                        <span className="hidden group-hover:flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Cancel Registration
                        </span>
                      </>
                    ) : (
                      "Register for Fest"
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
