import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCalendarEntries, type CalendarEntry } from "@/services/calendarService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function AcademicCalendar() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [month, setMonth] = useState(2); // March (0-indexed)
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const [calendarEntries, setCalendarEntries] = useState<CalendarEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userProfile?.role) return;
    const client = getSupabaseForRole(userProfile.role);
    
    setLoading(true);
    getCalendarEntries(client)
      .then(setCalendarEntries)
      .catch(() => toast.error("Failed to load calendar events"))
      .finally(() => setLoading(false));
  }, [userProfile?.role]);

  const year = 2026;
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  // Mapping entries for the current month
  const eventMapping: Record<number, { title: string; type: string; isImportant: boolean }> = {};
  calendarEntries.forEach(entry => {
    const date = new Date(entry.date);
    if (date.getFullYear() === year && date.getMonth() === month) {
      eventMapping[date.getDate()] = { 
        title: entry.title, 
        type: entry.type,
        isImportant: !!entry.isImportant
      };
    }
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Academic Calendar</h1>
        <p className="text-muted-foreground text-sm">View important dates and exam schedules</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="sm" onClick={() => setMonth(Math.max(0, month - 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h2 className="font-display text-lg font-semibold text-foreground">{monthNames[month]} {year}</h2>
          <Button variant="ghost" size="sm" onClick={() => setMonth(Math.min(11, month + 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {blanks.map((b) => <div key={`b${b}`} />)}
          {days.map((d) => {
            const entry = eventMapping[d];
            const isExam = entry?.type === 'Exam';
            const isHoliday = entry?.type === 'Holiday';
            const isImportant = entry?.isImportant;

            return (
              <div
                key={d}
                className="relative"
                onMouseEnter={() => setHoveredDay(d)}
                onMouseLeave={() => setHoveredDay(null)}
              >
                <div className={`aspect-square flex items-center justify-center rounded-lg text-sm font-medium cursor-pointer transition-all border-2 ${
                    isImportant ? "border-destructive animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" : "border-transparent"
                  } ${
                    isExam ? "gradient-primary text-primary-foreground" :
                    isHoliday ? "bg-success/15 text-success" :
                      "hover:bg-muted text-foreground"
                  }`}>
                  {d}
                </div>
                {hoveredDay === d && entry && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-foreground text-background text-xs whitespace-nowrap shadow-lg flex flex-col items-center gap-1"
                  >
                    <span className="font-bold">{entry.title}</span>
                    {isImportant && <span className="text-[10px] text-destructive-foreground bg-destructive px-1.5 py-0.5 rounded leading-none uppercase">Important</span>}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-6 mt-6 text-xs">
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded gradient-primary" /> Exam</span>
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-success/30" /> Holiday</span>
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded border-2 border-destructive shadow-[0_0_5px_rgba(239,68,68,0.5)]" /> Important Day</span>
        </div>
      </motion.div>
    </div>
  );
}
