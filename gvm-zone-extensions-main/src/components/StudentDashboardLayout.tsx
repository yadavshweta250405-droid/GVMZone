import {
  LayoutDashboard, BookOpen, FileQuestion, Video, Calendar,
  PartyPopper, Clock, BarChart3, Trophy, CalendarDays,
  Brain, Lightbulb, GraduationCap, TrendingUp, MessageSquare, Bookmark, CalendarCheck, Gamepad2
} from "lucide-react";
import DashboardShell from "./DashboardShell";
import type { NavItem } from "./DashboardShell";

const navItems: NavItem[] = [
  { label: "Overview", icon: LayoutDashboard, path: "/student" },
  { label: "My Progress", icon: TrendingUp, path: "/student/progress" },
  { label: "My Quizzes", icon: FileQuestion, path: "/student/my-quizzes" },
  { label: "Saved Notes", icon: Bookmark, path: "/student/saved-notes" },
  { label: "Registered Events", icon: CalendarCheck, path: "/student/registered-events" },
  { label: "Discussion Forum", icon: MessageSquare, path: "/student/forum" },
  { label: "My Profile", icon: GraduationCap, path: "/student/profile" },
  { label: "Notes", icon: BookOpen, path: "/student/notes" },
  { label: "Quiz Arena", icon: FileQuestion, path: "/student/quiz" },
  { label: "Interview Prep", icon: GraduationCap, path: "/student/interview-prep" },
  { label: "Video Library", icon: Video, path: "/student/videos" },
  { label: "Question Papers", icon: FileQuestion, path: "/student/papers" },
  { label: "Events", icon: Calendar, path: "/student/events" },
  { label: "College Fest", icon: PartyPopper, path: "/student/fest" },
  { label: "Exam Timetable", icon: Clock, path: "/student/timetable" },
  { label: "Analytics", icon: BarChart3, path: "/student/analytics" },
  { label: "Gamification", icon: Gamepad2, path: "/student/gamification" },
  { label: "Academic Calendar", icon: CalendarDays, path: "/student/calendar" },
  { label: "Study Planner", icon: Brain, path: "/student/planner" },
  { label: "Project Ideas", icon: Lightbulb, path: "/student/projects" },
];

export default function StudentDashboardLayout() {
  return <DashboardShell navItems={navItems} roleLabel="Student" roleColor="text-primary" />;
}
