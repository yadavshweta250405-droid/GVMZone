import { motion } from "framer-motion";
import { Download, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { getTimetable } from "@/services/adminService";
import { toast } from "sonner";

const today = new Date().toISOString().split("T")[0];

export default function ExamTimetable() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTimetable()
      .then(setExams)
      .catch(() => toast.error("Failed to load exam timetable"))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Exam Timetable</h1>
          <p className="text-muted-foreground text-sm">March 2026 End Semester Examinations</p>
        </div>
        <Button className="gradient-primary text-primary-foreground border-0">
          <Download className="w-4 h-4 mr-2" /> Download PDF
        </Button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-sm font-semibold text-foreground">Date</th>
                <th className="text-left p-4 text-sm font-semibold text-foreground">Subject</th>
                <th className="text-left p-4 text-sm font-semibold text-foreground">Time</th>
                <th className="text-left p-4 text-sm font-semibold text-foreground">Room</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-muted-foreground">
                    Loading timetable...
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    No exams scheduled at the moment.
                  </td>
                </tr>
              ) : exams.map((e, i) => {
                const isToday = e.date === today;
                return (
                  <motion.tr
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`border-b border-border last:border-0 ${isToday ? "bg-primary/5" : "hover:bg-muted/30"} transition-colors`}
                  >
                    <td className="p-4 text-sm">
                      <div className="flex items-center gap-2">
                        {isToday && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
                        <span className={isToday ? "font-semibold text-primary" : "text-foreground"}>
                          {new Date(e.exam_date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-medium text-foreground">{e.subject}</td>
                    <td className="p-4 text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {e.time_slot}
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{e.room}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
