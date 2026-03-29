import {
  LayoutDashboard, Users, FileText, Megaphone, BarChart3, Settings, User
} from "lucide-react";
import DashboardShell from "./DashboardShell";
import type { NavItem } from "./DashboardShell";

const navItems: NavItem[] = [
  { label: "Overview", icon: LayoutDashboard, path: "/admin" },
  { label: "Manage Users", icon: Users, path: "/admin/users" },
  { label: "Manage Content", icon: FileText, path: "/admin/content" },
  { label: "Announcements", icon: Megaphone, path: "/admin/announcements" },
  { label: "Manage Registrations", icon: FileText, path: "/admin/manage-registrations" },
  { label: "System Analytics", icon: BarChart3, path: "/admin/analytics" },
  { label: "Platform Settings", icon: Settings, path: "/admin/settings" },
  { label: "Gamification", icon: BarChart3, path: "/admin/gamification" },
  { label: "Profile", icon: User, path: "/admin/profile" },
];

export default function AdminDashboardLayout() {
  return <DashboardShell navItems={navItems} roleLabel="Admin" roleColor="text-destructive" />;
}
