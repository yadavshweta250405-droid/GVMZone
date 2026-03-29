import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRole?: "student" | "faculty" | "admin";
}

export default function ProtectedRoute({
    children,
    allowedRole,
}: ProtectedRouteProps) {
    const { loading: isLoading, user, userProfile, sessions } = useAuth();
    
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                    <p className="text-sm text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user || !userProfile) {
        return <Navigate to="/login" replace />;
    }

    // Role check
    if (allowedRole && userProfile.role !== allowedRole) {
        // Admin is a superuser - can access any protected route
        if (userProfile.role === "admin") {
            return <>{children}</>;
        }

        const roleRedirect = {
            student: "/student",
            faculty: "/faculty",
            admin: "/admin",
        };
        return <Navigate to={roleRedirect[userProfile.role]} replace />;
    }

    return <>{children}</>;
}
