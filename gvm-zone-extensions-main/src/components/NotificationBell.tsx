import { useState, useEffect } from "react";
import { Bell, PartyPopper, Calendar, Clock, FileText, Info, CheckCheck, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  getNotifications, 
  subscribeToNotifications, 
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type Notification 
} from "@/services/notificationService";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "./ui/button";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const { userProfile, getSupabaseForRole } = useAuth();
  const navigate = useNavigate();
  const client = getSupabaseForRole(userProfile?.role || "student");

  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    // Initial load
    refreshNotifications();

    // Subscribe to new ones
    const subscription = subscribeToNotifications((newNotif) => {
      // Filter by role if applicable
      if (userProfile && newNotif.target_role !== 'all' && newNotif.target_role !== userProfile.role) {
        return;
      }

      setNotifications(prev => [newNotif, ...prev.slice(0, 19)]);
      
      const audio = new Audio("/notification.mp3");
      audio.play().catch(() => {}); // Ignore if blocked by browser

      toast.info(newNotif.title, {
        description: newNotif.message,
      });
    }, client); // Pass client to subscription

    return () => {
      subscription.unsubscribe();
    };
  }, [userProfile, client]);

  const refreshNotifications = () => {
    getNotifications(client)
      .then(data => {
        if (userProfile) {
          setNotifications(data.filter(n => n.target_role === 'all' || n.target_role === userProfile.role));
        } else {
          setNotifications(data);
        }
      })
      .catch(console.error);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead(client);
      setNotifications([]); // "sab hatt jana chahiye"
      toast.success("All notifications marked as read");
      setIsOpen(false);
    } catch (error) {
      toast.error("Failed to mark all as read");
    }
  };

  const handleNotificationClick = async (n: Notification) => {
    if (!n.is_read) {
      await markNotificationAsRead(n.id, client);
      setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, is_read: true } : notif));
    }
    
    if (n.link) {
      navigate(n.link);
    } else {
      // Default navigation based on type
      const rolePrefix = userProfile?.role === 'admin' ? '/admin' : userProfile?.role === 'faculty' ? '/faculty' : '/student';
      switch (n.type) {
        case 'event': navigate(`${rolePrefix}/events`); break;
        case 'fest': navigate(`${rolePrefix}/fest`); break;
        case 'timetable': navigate(`${rolePrefix}/timetable`); break;
        case 'calendar': navigate(`${rolePrefix}/calendar`); break;
        case 'notes': navigate(`/notes`); break;
      }
    }
    setIsOpen(false);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'fest': return <PartyPopper className="w-4 h-4 text-primary" />;
      case 'event': return <Calendar className="w-4 h-4 text-success" />;
      case 'timetable': return <Clock className="w-4 h-4 text-warning" />;
      case 'calendar': return <FileText className="w-4 h-4 text-accent" />;
      default: return <Info className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl border border-border/50 hover:bg-muted transition-all active:scale-95"
      >
        <Bell className={cn("w-5 h-5", unreadCount > 0 ? "text-primary animate-pulse" : "text-muted-foreground")} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg border-2 border-background">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95, transformOrigin: 'top right' }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-3 w-80 max-h-[500px] bg-card/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
            >
              <div className="p-4 border-b border-border/50 bg-muted/30 flex items-center justify-between">
                <h3 className="font-display font-bold text-foreground">Notifications</h3>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="h-7 text-[10px] gap-1 px-2 hover:bg-primary/10 hover:text-primary">
                      <CheckCheck className="w-3 h-3" /> Mark all read
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground" onClick={() => setIsOpen(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="overflow-y-auto py-1 custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3 opacity-20">
                      <Bell className="w-6 h-6" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => handleNotificationClick(n)}
                      className={cn(
                        "p-4 hover:bg-muted/50 transition-all cursor-pointer border-b border-border/20 last:border-0 relative group",
                        !n.is_read && "bg-primary/5"
                      )}
                    >
                      {!n.is_read && <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-full" />}
                      <div className="flex gap-3">
                        <div className="mt-1 shrink-0 bg-background p-2 rounded-lg border border-border/50 group-hover:border-primary/30 transition-colors">
                          {getTypeIcon(n.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-sm leading-tight truncate-2-lines", n.is_read ? "text-muted-foreground font-medium" : "text-foreground font-bold")}>
                            {n.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 leading-normal line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-muted-foreground/60 mt-2 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {new Date(n.created_at).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
