import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, Book, GraduationCap, Building, Save, RefreshCw, PencilLine } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { updateUserProfile } from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Profile() {
  const { userProfile, getSupabaseForRole, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phoneNumber: "",
    department: "",
    specialization: "",
    course: "",
    semester: "",
    rollNumber: "",
    facultyId: "",
  });

  useEffect(() => {
    if (userProfile) {
      setForm({
        name: userProfile.name || "",
        phoneNumber: userProfile.phoneNumber || "",
        department: userProfile.department || "",
        specialization: userProfile.specialization || "",
        course: userProfile.course || "",
        semester: userProfile.semester || "",
        rollNumber: userProfile.rollNumber || "",
        facultyId: userProfile.facultyId || "",
      });
    }
  }, [userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    setLoading(true);
    try {
      const client = getSupabaseForRole(userProfile.role);
      await updateUserProfile(userProfile.uid, form, client);
      await refreshProfile(userProfile.role);
      toast.success("Profile updated successfully!");
      setEditing(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!userProfile) return null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
        {/* Header */}
        <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5 relative">
          <div className="absolute -bottom-12 left-8 p-1 rounded-3xl bg-background border-4 border-background shadow-xl">
            <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center">
              <User className="w-12 h-12 text-primary" />
            </div>
          </div>
          <div className="absolute top-4 right-4">
            <Button
              variant={editing ? "ghost" : "outline"}
              onClick={() => setEditing(!editing)}
              className="bg-background/50 backdrop-blur-sm"
            >
              {editing ? "Cancel" : <><PencilLine className="w-4 h-4 mr-2" /> Edit Profile</>}
            </Button>
          </div>
        </div>

        <div className="pt-16 pb-8 px-8">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground">{userProfile.name}</h1>
            <p className="text-primary font-medium flex items-center gap-2 mt-1 capitalize">
              <GraduationCap className="w-4 h-4" /> {userProfile.role}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <User className="w-4 h-4" /> Full Name
                </label>
                <Input
                  disabled={!editing}
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="bg-muted/30"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4" /> Email Address
                </label>
                <Input disabled value={userProfile.email} className="bg-muted/50 opacity-70" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Phone className="w-4 h-4" /> Phone Number
                </label>
                <Input
                  disabled={!editing}
                  value={form.phoneNumber}
                  onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))}
                  className="bg-muted/30"
                />
              </div>
            </div>

            <div className="space-y-4">
              {userProfile.role === 'faculty' && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Building className="w-4 h-4" /> Department
                    </label>
                    <Input
                      disabled={!editing}
                      value={form.department}
                      onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                      className="bg-muted/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Book className="w-4 h-4" /> Specialization
                    </label>
                    <Input
                      disabled={!editing}
                      value={form.specialization}
                      onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))}
                      className="bg-muted/30"
                    />
                  </div>
                </>
              )}

              {userProfile.role === 'student' && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Building className="w-4 h-4" /> Course
                    </label>
                    <Input
                      disabled={!editing}
                      value={form.course}
                      onChange={e => setForm(f => ({ ...f, course: e.target.value }))}
                      className="bg-muted/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" /> Semester
                    </label>
                    <Input
                      disabled={!editing}
                      value={form.semester}
                      onChange={e => setForm(f => ({ ...f, semester: e.target.value }))}
                      className="bg-muted/30"
                    />
                  </div>
                </>
              )}
            </div>

            {editing && (
              <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                <Button type="submit" disabled={loading} className="gradient-primary text-primary-foreground min-w-[120px]">
                  {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        </div>
      </motion.div>
    </div>
  );
}
