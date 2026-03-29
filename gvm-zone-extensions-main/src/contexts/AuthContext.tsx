import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useMemo,
    ReactNode,
} from "react";
import { Session, User, SupabaseClient } from "@supabase/supabase-js";
import { getSupabase, UserRole } from "@/lib/supabase";

export interface UserProfile {
    uid: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt?: number;
    stats?: {
        notesDownloaded: number;
        quizScoreAvg: number;
        xpEarned: number;
        videosWatched: number;
    };
    // New role-specific fields
    phoneNumber?: string;
    department?: string;
    rollNumber?: string;
    course?: string;
    semester?: string;
    facultyId?: string;
    specialization?: string;
    adminId?: string;
}

interface AuthState {
    user: User | null;
    session: Session | null;
    userProfile: UserProfile | null;
    loading: boolean;
}

interface AuthContextType {
    // Current role's state
    user: User | null;
    session: Session | null;
    userProfile: UserProfile | null;
    loading: boolean;
    
    // Independent states for each role
    sessions: Record<UserRole, AuthState>;
    
    // Actions
    logout: (role?: UserRole) => Promise<void>;
    refreshProfile: (role: UserRole) => Promise<UserProfile | null>;
    getSupabaseForRole: (role: UserRole) => SupabaseClient;
}

const initialRoleState: AuthState = {
    user: null,
    session: null,
    userProfile: null,
    loading: true,
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    userProfile: null,
    loading: true,
    sessions: {
        student: { ...initialRoleState },
        faculty: { ...initialRoleState },
        admin: { ...initialRoleState },
    },
    logout: async () => { },
    refreshProfile: async () => null,
    getSupabaseForRole: (role: UserRole) => getSupabase(role),
});

/** JWT user_metadata fallback */
function profileFromUser(user: User): UserProfile {
    const meta = user.user_metadata ?? {};
    const validRoles: UserRole[] = ["student", "faculty", "admin"];
    const role = validRoles.includes(meta.role) ? meta.role : "student";
    return {
        uid: user.id,
        name: meta.name ?? user.email?.split("@")[0] ?? "User",
        email: user.email ?? "",
        role: role as UserRole,
    };
}

async function fetchUserProfile(client: SupabaseClient, authId: string): Promise<UserProfile | null> {
    try {
        const { data, error } = await client.from("users").select("*").eq("auth_id", authId).single();
        if (data && !error) {
            return {
                uid: data.auth_id,
                name: data.name,
                email: data.email,
                role: data.role as UserRole,
                createdAt: data.created_at,
                stats: data.stats,
                phoneNumber: data.phone_number,
                department: data.department,
                rollNumber: data.roll_number,
                course: data.course,
                semester: data.semester,
                facultyId: data.faculty_id,
                specialization: data.specialization,
                adminId: data.admin_id
            };
        }
        return null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [sessions, setSessions] = useState<Record<UserRole, AuthState>>({
        student: { ...initialRoleState },
        faculty: { ...initialRoleState },
        admin: { ...initialRoleState },
    });

    const resolveProfile = async (client: SupabaseClient, sessionUser: User): Promise<UserProfile> => {
        try {
            const dbProfile = await Promise.race([
                fetchUserProfile(client, sessionUser.id),
                new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000))
            ]);
            return dbProfile ?? profileFromUser(sessionUser);
        } catch (err) {
            console.warn("Profile resolution fallback triggered:", err);
            return profileFromUser(sessionUser);
        }
    };

    const initRoleSession = useCallback(async (role: UserRole) => {
        const client = getSupabase(role);
        try {
            const { data: { session }, error } = await client.auth.getSession();
            if (error) throw error;

            const sessionUser = session?.user ?? null;
            let profile: UserProfile | null = null;
            
            if (sessionUser) {
                profile = await resolveProfile(client, sessionUser);
            }

            setSessions(prev => ({
                ...prev,
                [role]: {
                    user: sessionUser,
                    session,
                    userProfile: profile,
                    loading: false,
                }
            }));

            // Listen for changes on this role's client
            const { data: { subscription } } = client.auth.onAuthStateChange(
                async (event, session) => {
                    if (event === 'INITIAL_SESSION') return;
                    
                    const sessionUser = session?.user ?? null;
                    let profile: UserProfile | null = null;
                    
                    if (sessionUser) {
                        profile = await resolveProfile(client, sessionUser);
                    }

                    setSessions(prev => ({
                        ...prev,
                        [role]: {
                            user: sessionUser,
                            session,
                            userProfile: profile,
                            loading: false,
                        }
                    }));
                }
            );

            return () => subscription.unsubscribe();
        } catch (err) {
            console.error(`Auth session error for ${role}:`, err);
            setSessions(prev => ({
                ...prev,
                [role]: { ...prev[role], loading: false }
            }));
        }
    }, []);

    useEffect(() => {
        const unsubStudent = initRoleSession('student');
        const unsubFaculty = initRoleSession('faculty');
        const unsubAdmin = initRoleSession('admin');

        return () => {
            unsubStudent.then(fn => fn?.());
            unsubFaculty.then(fn => fn?.());
            unsubAdmin.then(fn => fn?.());
        };
    }, [initRoleSession]);

    const refreshProfile = useCallback(async (role: UserRole): Promise<UserProfile | null> => {
        const client = getSupabase(role);
        const { data: { session } } = await client.auth.getSession();
        if (session?.user) {
            const profile = await resolveProfile(client, session.user);
            setSessions(prev => ({
                ...prev,
                [role]: { 
                    user: session.user,
                    session,
                    userProfile: profile,
                    loading: false 
                }
            }));
            return profile;
        }
        return null;
    }, []);

    const logout = async (role?: UserRole) => {
        if (role) {
            const client = getSupabase(role);
            await client.auth.signOut();
            setSessions(prev => ({
                ...prev,
                [role]: { ...initialRoleState, loading: false }
            }));
        } else {
            // Logout all roles
            const roles: UserRole[] = ['student', 'faculty', 'admin'];
            await Promise.all(roles.map(r => getSupabase(r).auth.signOut()));
            setSessions({
                student: { ...initialRoleState, loading: false },
                faculty: { ...initialRoleState, loading: false },
                admin: { ...initialRoleState, loading: false },
            });
        }
        if (!role) window.location.href = '/';
    };

    const getSupabaseForRole = (role: UserRole) => getSupabase(role);

    const getActiveState = useCallback((): AuthState => {
        const path = window.location.pathname;
        if (path.startsWith('/student')) return sessions.student;
        if (path.startsWith('/faculty')) return sessions.faculty;
        if (path.startsWith('/admin')) return sessions.admin;
        if (path.startsWith('/dashboard')) return sessions.student;
        if (sessions.admin.user) return sessions.admin;
        if (sessions.faculty.user) return sessions.faculty;
        if (sessions.student.user) return sessions.student;
        return sessions.student;
    }, [sessions]);

    const activeState = getActiveState();
    const allLoading = sessions.student.loading || sessions.faculty.loading || sessions.admin.loading;

    const value = useMemo(() => ({
        ...activeState,
        loading: activeState.loading || allLoading,
        sessions,
        logout,
        refreshProfile,
        getSupabaseForRole
    }), [activeState, sessions, logout, refreshProfile, getSupabaseForRole, allLoading]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
