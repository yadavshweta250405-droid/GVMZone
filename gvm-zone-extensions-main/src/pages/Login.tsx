import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { GraduationCap, Mail, Lock, Eye, EyeOff, LogIn, BookOpen, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const roles = [
  { id: "student", label: "Student", icon: GraduationCap, path: "/student" },
  { id: "faculty", label: "Faculty", icon: BookOpen, path: "/faculty" },
  { id: "admin", label: "Admin", icon: Shield, path: "/admin" },
] as const;

function FloatingInput({ type = "text", label, icon: Icon, value, onChange, rightElement }: {
  type?: string; label: string; icon: typeof Mail;
  value: string; onChange: (v: string) => void; rightElement?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  const floating = focused || value.length > 0;
  return (
    <div className="relative group">
      <div className={cn("flex items-center rounded-xl border bg-background transition-all duration-250",
        focused ? "border-primary ring-2 ring-primary/15" : "border-input hover:border-primary/40")}>
        <Icon className={cn("w-4 h-4 ml-3.5 shrink-0 transition-colors", focused ? "text-primary" : "text-muted-foreground")} />
        <div className="relative flex-1 px-3 py-3">
          <label className={cn("absolute left-3 transition-all duration-200 pointer-events-none text-muted-foreground origin-left",
            floating ? "top-1 text-[10px] text-primary font-medium" : "top-1/2 -translate-y-1/2 text-sm")}>{label}</label>
          <input type={type} value={value} onChange={e => onChange(e.target.value)}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            className={cn("w-full bg-transparent text-sm text-foreground outline-none", floating ? "pt-2" : "")} />
        </div>
        {rightElement && <div className="mr-3 shrink-0 flex items-center justify-center">{rightElement}</div>}
      </div>
    </div>
  );
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("student");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { sessions, refreshProfile, getSupabaseForRole } = useAuth();

  const isLoggedOut = location.state?.loggedOut;

  // Auto-detect role and redirect after successful login is removed to allow manual role selection/login
  // even if a ghost session exists.

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);

    const loginProcess = async () => {
      const role = selectedRole as any;
      const client = getSupabaseForRole(role);

      const { data: { user }, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
      if (!user) throw new Error("Login failed");

      // Verify role in database
      const profile = await refreshProfile(role);

      if (profile && profile.role !== selectedRole) {
        await client.auth.signOut();
        throw new Error(`Invalid role selected for this account. This account is registered as a ${profile.role}.`);
      }
    };

    try {
      await Promise.race([
        loginProcess(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Login request timed out. Please check your network and try again.")), 8000))
      ]);
      toast.success("Signed in successfully!");
      const targetPath = roles.find(r => r.id === selectedRole)?.path || "/dashboard";
      navigate(targetPath, { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid login credentials.";
      toast.error(msg);
      console.error("Login Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="float-shape w-96 h-96 -top-40 -right-40" />
      <div className="float-shape w-72 h-72 bottom-20 -left-20" style={{ animationDelay: "3s" }} />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="w-full max-w-md relative z-10">
        <div className="glass-card p-8">
          <div className="text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2 mb-5">
              <motion.div whileHover={{ scale: 1.08, rotate: 5 }}
                className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/25">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </motion.div>
              <span className="font-display font-bold text-2xl text-foreground">GVM ZONE</span>
            </Link>
            <h1 className="font-display text-2xl font-bold text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to your account</p>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-6">
            {roles.map(role => (
              <button key={role.id} type="button" onClick={() => setSelectedRole(role.id)}
                className={cn("p-3 rounded-xl border-2 transition-all text-center",
                  selectedRole === role.id ? "border-primary/40 bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-border/80")}>
                <role.icon className={cn("w-5 h-5 mx-auto mb-1", selectedRole === role.id ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-xs font-semibold", selectedRole === role.id ? "text-foreground" : "text-muted-foreground")}>
                  {role.label}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <FloatingInput label="Email address" icon={Mail} type="email" value={email} onChange={setEmail} />

            <FloatingInput
              label="Password"
              icon={Lock}
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={setPassword}
              rightElement={
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            <div className="flex items-center justify-between">
              <Link to="/forgot-password" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" disabled={loading || !email || !password}
              className="w-full gradient-primary text-primary-foreground border-0 h-11 btn-glow shadow-lg shadow-primary/20 font-semibold mt-6">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
              ) : (
                <LogIn className="w-4 h-4 mr-2" />
              )}
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary font-semibold hover:underline">Sign up free</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
