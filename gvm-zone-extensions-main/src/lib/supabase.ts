import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
        "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env"
    );
}

export type UserRole = "student" | "faculty" | "admin";

const clients: Record<string, any> = {};

/** 
 * Returns a Supabase client with a role-specific storage key.
 * This allows multiple users (of different roles) to stay logged in simultaneously
 * on the same browser without overwriting each other's sessions.
 */
export const getSupabase = (role?: UserRole) => {
    const key = role || 'default';
    if (clients[key]) return clients[key];

    const storageKey = role ? `gvm-auth-${role}` : 'gvm-auth-v2';
    clients[key] = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
            storageKey,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true
        }
    });
    return clients[key];
};

// Default client for legacy and public usage
export const supabase = getSupabase();
