import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const roleMap: Record<string, string> = {
    student: "/student",
    faculty: "/faculty",
    admin: "/admin",
};

export default function Redirect() {
    const { user, userProfile, loading, refreshProfile } = useAuth();
    const navigate = useNavigate();
    const [retries, setRetries] = useState(0);

    useEffect(() => {
        if (loading) return;
        if (!user) { navigate("/login", { replace: true }); return; }

        if (userProfile) {
            navigate(roleMap[userProfile.role] || "/student", { replace: true });
            return;
        }

        // Profile nahi mila — async ho sakta hai, retry karo
        if (retries < 3) {
            const timer = setTimeout(async () => {
                await refreshProfile();
                setRetries(r => r + 1);
            }, 100);
            return () => clearTimeout(timer);
        }

        // 5 retries ke baad bhi nahi mila — login pe wapas bhejo
        toast.error("Profile load nahi hua. Dobara login karo.");
        navigate("/login", { replace: true });
    }, [user, userProfile, loading, navigate, retries, refreshProfile]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
            </div>
        </div>
    );
}
