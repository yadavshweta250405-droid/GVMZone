import {
  LayoutDashboard, Upload, FileQuestion, Video, FileText, Calendar, Settings, PartyPopper, Clock, CalendarDays, User
} from "lucide-react";
import DashboardShell from "./DashboardShell";
import type { NavItem } from "./DashboardShell";

const navItems: NavItem[] = [
  { label: "Overview", icon: LayoutDashboard, path: "/faculty" },
  { label: "Manage Notes", icon: Upload, path: "/faculty/upload-notes" },
  { label: "Manage Quizzes", icon: FileText, path: "/faculty/manage-quizzes" },
  { label: "Manage Videos", icon: Video, path: "/faculty/upload-videos" },
  { label: "Manage Papers", icon: FileText, path: "/faculty/manage-papers" },
  { label: "Manage Events", icon: Calendar, path: "/faculty/manage-events" },
  { label: "Manage Fest", icon: PartyPopper, path: "/faculty/manage-fest" },
  { label: "Manage Timetable", icon: Clock, path: "/faculty/manage-timetable" },
  { label: "Manage Calendar", icon: CalendarDays, path: "/faculty/manage-calendar" },
  { label: "Manage Interviews", icon: FileQuestion, path: "/faculty/manage-interview-prep" },
  { label: "Manage Registrations", icon: FileText, path: "/faculty/manage-registrations" },
  { label: "Profile", icon: User, path: "/faculty/profile" },
];

export default function FacultyDashboardLayout() {
  return <DashboardShell navItems={navItems} roleLabel="Faculty" roleColor="text-accent" />;
}
