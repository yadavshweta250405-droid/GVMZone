import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, Mail, User, ArrowRight, BookOpen, Shield, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Departments, Courses, Semester } from "@/lib/constants";

const roles = [
  { id: "student", label: "Student", icon: GraduationCap, path: "/student" },
  { id: "faculty", label: "Faculty", icon: BookOpen, path: "/faculty" },
  { id: "admin", label: "Admin", icon: Shield, path: "/admin" },
];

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

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("student");
  const [loading, setLoading] = useState(false);

  // Role-specific fields
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  
  // Student fields
  const [rollNumber, setRollNumber] = useState("");
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  
  // Faculty fields
  const [facultyId, setFacultyId] = useState("");
  const [specialization, setSpecialization] = useState("");
  
  // Admin fields
  const [adminId, setAdminId] = useState("");

  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email || !password) return;

    setLoading(true);
    try {
      // Prepare metadata based on role
      const metadata: Record<string, unknown> = {
        name: name.trim(),
        role: selectedRole,
        phone_number: phone,
        department: department
      };

      if (selectedRole === "student") {
        metadata.roll_number = rollNumber;
        metadata.course = course;
        metadata.semester = semester;
      } else if (selectedRole === "faculty") {
        metadata.faculty_id = facultyId;
        metadata.specialization = specialization;
      } else if (selectedRole === "admin") {
        metadata.admin_id = adminId;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: metadata
        }
      });

      if (error) throw error;

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        toast.error("This email is already registered. Please sign in or use a different email.");
        setLoading(false);
        return;
      }

      await supabase.auth.signOut();
      toast.success("Account created! Please sign in.");
      navigate("/login", { replace: true });

    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed.";
      toast.error(msg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="float-shape w-96 h-96 -top-40 -left-40" />
      <div className="float-shape w-72 h-72 bottom-10 -right-20" style={{ animationDelay: "3s" }} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10 my-8">
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-2xl text-foreground">GVM ZONE</span>
            </Link>
            <h1 className="font-display text-2xl font-bold text-foreground">Create Account</h1>
            <p className="text-sm text-muted-foreground mt-1">Start your learning journey today</p>
          </div>

          <motion.div key="signup-form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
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

            <form onSubmit={handleRegister} className="space-y-4">
              <FloatingInput label="Full Name" icon={User} value={name} onChange={setName} />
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

              <div className="pt-2 pb-1">
                <div className="h-px bg-border w-full opacity-50 mb-4" />
                <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-3">Role-specific info</p>
              </div>

              {/* Dynamic Fields */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedRole}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  {selectedRole === "student" && (
                    <>
                      <FloatingInput label="Student Roll Number" icon={ArrowRight} value={rollNumber} onChange={setRollNumber} />
                      <div className="grid grid-cols-2 gap-4">
                        <Select value={course} onValueChange={setCourse}>
                          <SelectTrigger className="h-11 rounded-xl border-input">
                            <SelectValue placeholder="Course" />
                          </SelectTrigger>
                          <SelectContent>
                            {Courses.map((c) => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Select value={semester} onValueChange={setSemester}>
                          <SelectTrigger className="h-11 rounded-xl border-input">
                            <SelectValue placeholder="Semester" />
                          </SelectTrigger>
                          <SelectContent>
                            {Semester.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <Select value={department} onValueChange={setDepartment}>
                        <SelectTrigger className="h-11 rounded-xl border-input">
                          <SelectValue placeholder="Department" />
                        </SelectTrigger>
                        <SelectContent>
                          {Departments.map((d) => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </>
                  )}

                  {selectedRole === "faculty" && (
                    <>
                      <FloatingInput label="Faculty ID" icon={ArrowRight} value={facultyId} onChange={setFacultyId} />
                      
                      <Select value={department} onValueChange={setDepartment}>
                        <SelectTrigger className="h-11 rounded-xl border-input">
                          <SelectValue placeholder="Department" />
                        </SelectTrigger>
                        <SelectContent>
                          {Departments.map((d) => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <FloatingInput label="Specialization/Subject" icon={BookOpen} value={specialization} onChange={setSpecialization} />
                    </>
                  )}

                  {selectedRole === "admin" && (
                    <>
                      <FloatingInput label="Admin ID / Employee Code" icon={ArrowRight} value={adminId} onChange={setAdminId} />
                      
                      <Select value={department} onValueChange={setDepartment}>
                        <SelectTrigger className="h-11 rounded-xl border-input">
                          <SelectValue placeholder="Department" />
                        </SelectTrigger>
                        <SelectContent>
                          {Departments.map((d) => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </>
                  )}

                  <FloatingInput label="Phone Number" icon={ArrowRight} value={phone} onChange={setPhone} />
                </motion.div>
              </AnimatePresence>

              <Button type="submit" disabled={loading || !name.trim() || !email || !password}
                className="w-full gradient-primary text-primary-foreground border-0 h-11 btn-glow font-semibold mt-6">
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                ) : (
                  <ArrowRight className="w-4 h-4 mr-2" />
                )}
                {loading ? "Creating..." : "Create Account"}
              </Button>
            </form>
          </motion.div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
