import { useState } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { GraduationCap, Menu, X, ChevronLeft, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import NotificationBell from "./NotificationBell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
export interface NavItem {
  label: string;
  icon: LucideIcon;
  path: string;
}

interface DashboardShellProps {
  navItems: NavItem[];
  roleLabel: string;
  roleColor: string;
}

export default function DashboardShell({ navItems, roleLabel, roleColor }: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { userProfile, logout } = useAuth();
  const initials = userProfile?.name?.charAt(0).toUpperCase() || "?";

  const handleLogout = async () => {
    try {
      const role = userProfile?.role;
      await logout(role);
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      navigate("/login", { state: { loggedOut: true } });
    }
  };

  return (
    <div className="flex min-h-screen bg-background noise-bg">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed top-0 left-0 z-50 h-full bg-sidebar text-sidebar-foreground flex flex-col overflow-hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        style={{ boxShadow: "4px 0 32px hsl(var(--foreground) / 0.08)" }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border shrink-0">
          <AnimatePresence mode="wait">
            {!collapsed ? (
              <motion.div
                key="expanded"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2.5 overflow-hidden"
              >
                <Link to="/" className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shadow-lg shadow-primary/25 shrink-0">
                    <GraduationCap className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-display font-bold text-base text-sidebar-accent-foreground tracking-tight leading-none whitespace-nowrap">GVM ZONE</span>
                    <span className={cn("text-[10px] font-semibold uppercase tracking-wider mt-0.5 whitespace-nowrap", roleColor)}>{roleLabel}</span>
                  </div>
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="collapsed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center mx-auto shadow-lg shadow-primary/25"
              >
                <GraduationCap className="w-5 h-5 text-primary-foreground" />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground transition-all duration-200 shrink-0"
          >
            <motion.span animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
              <ChevronLeft className="w-4 h-4" />
            </motion.span>
          </button>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-sidebar-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-0.5 scrollbar-thin">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative group overflow-hidden",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-primary/20"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                {/* Active bg shimmer */}
                {isActive && (
                  <motion.span
                    layoutId="sidebarActive"
                    className="absolute inset-0 gradient-primary opacity-100 rounded-xl"
                    transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  />
                )}
                <item.icon className={cn(
                  "w-5 h-5 shrink-0 transition-all duration-200 relative z-10",
                  isActive ? "scale-110" : "group-hover:scale-105"
                )} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="truncate relative z-10"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Active dot */}
                {isActive && !collapsed && (
                  <motion.div
                    layoutId="activeDot"
                    className="absolute right-2 w-1.5 h-1.5 rounded-full bg-sidebar-primary-foreground opacity-60 z-10"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-sidebar-border shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-200 group w-full text-left"
          >
            <LogOut className="w-5 h-5 shrink-0 group-hover:text-destructive transition-colors duration-200" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} transition={{ duration: 0.2 }}>
                  Sign Out
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* Main content */}
      <motion.main
        animate={{ marginLeft: collapsed ? 72 : 256 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 hidden lg:block"
      >
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-background/70 backdrop-blur-2xl backdrop-saturate-200 border-b border-border/50 flex items-center px-6">
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <NotificationBell />

            <div className="h-5 w-px bg-border" />
            <span className={cn("text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full", roleColor, "bg-primary/10 border border-primary/10")}>
              {roleLabel}
            </span>

            {/* Profile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center shadow-md shadow-primary/20 cursor-pointer hover:shadow-lg hover:shadow-primary/30 hover:scale-105 transition-all duration-200 font-bold text-primary-foreground text-sm select-none">
                  {initials}
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-2">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userProfile?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate(`/${roleLabel.toLowerCase()}/profile`)} className="cursor-pointer">
                  Profile
                </DropdownMenuItem>
                {roleLabel === "Student" && (
                  <DropdownMenuItem onClick={() => navigate("/student/progress")} className="cursor-pointer">
                    My Progress
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer hover:text-destructive hover:bg-destructive/10 focus:text-destructive focus:bg-destructive/10">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <div className="p-4 lg:p-6 page-enter">
          <Outlet />
        </div>
      </motion.main>

      {/* Mobile main - always full width */}
      <main className="flex-1 lg:hidden">
        <header className="sticky top-0 z-30 h-16 bg-background/70 backdrop-blur-2xl border-b border-border/50 flex items-center px-4">
          <button onClick={() => setMobileOpen(true)} className="mr-4 p-2 rounded-xl hover:bg-muted transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <span className={cn("text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full", roleColor, "bg-primary/10")}>{roleLabel}</span>

          <div className="ml-3 flex items-center gap-2">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="ml-3 w-9 h-9 rounded-full gradient-primary flex items-center justify-center shadow-md shadow-primary/20 font-bold text-primary-foreground text-sm select-none cursor-pointer">
                  {initials}
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-2">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userProfile?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { setMobileOpen(false); navigate(`/${roleLabel.toLowerCase()}/profile`); }} className="cursor-pointer">
                  Profile
                </DropdownMenuItem>
                {roleLabel === "Student" && (
                  <DropdownMenuItem onClick={() => { setMobileOpen(false); navigate("/student/progress"); }} className="cursor-pointer">
                    My Progress
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => { setMobileOpen(false); handleLogout(); }} className="text-destructive cursor-pointer hover:text-destructive hover:bg-destructive/10 focus:text-destructive focus:bg-destructive/10">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

        </header>
        <div className="p-4 page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
