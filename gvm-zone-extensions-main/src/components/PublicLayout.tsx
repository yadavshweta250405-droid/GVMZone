import { useState, useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { GraduationCap, Menu, X, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence, useScroll } from "framer-motion";
const navLinks = [
  { label: "Home", path: "/" },
  { label: "Notes", path: "/notes" },
  { label: "Quiz", path: "/quiz" },
  { label: "Interview", path: "/interview-prep" },
  { label: "Videos", path: "/videos" },
  { label: "Papers", path: "/papers" },
  { label: "Events", path: "/events" },
  { label: "Timetable", path: "/timetable" },
  { label: "About & Contact", path: "/about-contact" },
];

/* Pages that should show a "login required" blurred overlay */
const lockedPaths = ["/notes", "/quiz", "/interview-prep", "/videos", "/papers", "/events", "/timetable"];

function LoginRequiredModal({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/30 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, y: 28, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        onClick={e => e.stopPropagation()}
        className="glass-card p-8 max-w-sm w-full text-center relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>

        <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-5 shadow-xl shadow-primary/30 animate-[pulse-glow_2s_ease-in-out_infinite]">
          <Lock className="w-8 h-8 text-primary-foreground" />
        </div>

        <h3 className="font-display font-bold text-xl text-foreground mb-2">Login Required</h3>
        <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
          Sign in to unlock full access to all academic content — notes, quizzes, videos, and more.
        </p>

        <div className="flex gap-3">
          <Link to="/login" className="flex-1" onClick={onClose}>
            <Button className="w-full gradient-primary text-primary-foreground border-0 btn-glow">
              Sign In <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link to="/register" className="flex-1" onClick={onClose}>
            <Button variant="outline" className="w-full hover:border-primary/30 hover:bg-primary/5">
              Register
            </Button>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginModal, setLoginModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const isLocked = lockedPaths.includes(location.pathname);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* Auto-show modal on locked pages */
  useEffect(() => {
    if (isLocked) {
      const t = setTimeout(() => setLoginModal(true), 600);
      return () => clearTimeout(t);
    }
  }, [location.pathname, isLocked]);

  return (
    <div className="min-h-screen bg-background noise-bg">
      {/* Navbar */}
      <nav
        className={cn(
          "fixed top-0 w-full z-50 transition-all duration-300",
          scrolled
            ? "bg-background/80 backdrop-blur-2xl backdrop-saturate-200 border-b border-border/60 shadow-sm shadow-primary/5"
            : "bg-background/60 backdrop-blur-xl border-b border-border/50 backdrop-saturate-150"
        )}
      >
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 group-hover:scale-110 transition-all duration-300">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground tracking-tight">GVM ZONE</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navLinks.map(link => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    "nav-link-animated px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 relative",
                    active
                      ? "text-primary bg-primary/8"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="navIndicator"
                      className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="font-medium hidden sm:inline-flex hover:bg-primary/8 hover:text-primary transition-all duration-200">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="gradient-primary text-primary-foreground border-0 btn-glow shadow-lg shadow-primary/20">
                Get Started
              </Button>
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileOpen ? "x" : "menu"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="lg:hidden border-t border-border/50 bg-background/95 backdrop-blur-2xl overflow-hidden"
            >
              <div className="container mx-auto px-4 py-3 space-y-1">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "block px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                        location.pathname === link.path
                          ? "bg-primary/10 text-primary border border-primary/15"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      )}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block sm:hidden px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground">
                  Login
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Page Content */}
      <div className="pt-16 relative">
        {/* Lock overlay for protected public pages */}
        {isLocked && (
          <div className="relative">
            <div
              className="pointer-events-none select-none"
              style={{ filter: "blur(3px)", opacity: 0.55 }}
            >
              <div className="public-page-wrapper">
                <Outlet />
              </div>
            </div>
            {/* Sticky lock banner */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-start pt-24 px-4"
            >
              <div className="glass-card p-6 text-center max-w-md shadow-2xl shadow-primary/10 border-primary/15">
                <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/25 animate-[pulse-glow_2s_ease-in-out_infinite]">
                  <Lock className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-display font-bold text-lg text-foreground mb-1.5">Login Required</h3>
                <p className="text-muted-foreground text-sm mb-5">Sign in to access full content and unlock all academic tools.</p>
                <div className="flex gap-3 justify-center">
                  <Link to="/login">
                    <Button className="gradient-primary text-primary-foreground border-0 btn-glow shadow-lg shadow-primary/20">
                      Sign In <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="outline" className="hover:border-primary/30 hover:bg-primary/5">
                      Register Free
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {!isLocked && (
          <div className="public-page-wrapper">
            <Outlet />
          </div>
        )}
      </div>

      <AnimatePresence>
        {loginModal && <LoginRequiredModal onClose={() => setLoginModal(false)} />}
      </AnimatePresence>
    </div>
  );
}
