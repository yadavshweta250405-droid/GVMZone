import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface UserProfile {
    uid: string;
    name: string;
    email: string;
    role: "student" | "faculty" | "admin";
    createdAt: number;
    stats: {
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

export async function getUserProfile(authId: string, client: SupabaseClient = defaultSupabase): Promise<UserProfile | null> {
    const { data, error } = await client
        .from("users")
        .select("*")
        .eq("auth_id", authId)
        .single();

    if (error || !data) return null;
    return {
        uid: data.auth_id,
        name: data.name,
        email: data.email,
        role: data.role,
        createdAt: data.created_at,
        stats: data.stats,
        phoneNumber: data.phone_number,
        department: data.department,
        rollNumber: data.roll_number,
        course: data.course,
        semester: data.semester,
        facultyId: data.faculty_id,
        specialization: data.specialization,
        adminId: data.admin_id,
    };
}

export async function createUserProfile(
    authId: string,
    data: Omit<UserProfile, "uid">,
    client: SupabaseClient = defaultSupabase
): Promise<void> {
    const { error } = await client.from("users").insert({
        auth_id: authId,
        name: data.name,
        email: data.email.toLowerCase(),
        role: data.role,
        created_at: Date.now(),
        stats: {
            notesDownloaded: 0,
            quizScoreAvg: 0,
            xpEarned: 0,
            videosWatched: 0,
        },
        phone_number: data.phoneNumber,
        department: data.department,
        roll_number: data.rollNumber,
        course: data.course,
        semester: data.semester,
        faculty_id: data.facultyId,
        specialization: data.specialization,
        admin_id: data.adminId,
    });
    if (error) throw error;
}

export async function updateUserStats(
    authId: string,
    stats: Partial<UserProfile["stats"]>,
    client: SupabaseClient = defaultSupabase
): Promise<void> {
    const { error } = await client
        .from("users")
        .update({ stats })
        .eq("auth_id", authId);
    if (error) throw error;
}

export async function getUserByEmail(
    email: string,
    client: SupabaseClient = defaultSupabase
): Promise<UserProfile | null> {
    const { data, error } = await client
        .from("users")
        .select("*")
        .eq("email", email.toLowerCase())
        .single();

    if (error || !data) return null;
    return {
        uid: data.auth_id,
        name: data.name,
        email: data.email,
        role: data.role,
        createdAt: data.created_at,
        stats: data.stats,
        phoneNumber: data.phone_number,
        department: data.department,
        rollNumber: data.roll_number,
        course: data.course,
        semester: data.semester,
        facultyId: data.faculty_id,
        specialization: data.specialization,
        adminId: data.admin_id,
    };
}

export async function updateUserProfile(
    authId: string,
    updates: Partial<Omit<UserProfile, "uid" | "role" | "createdAt" | "stats">>,
    client: SupabaseClient = defaultSupabase
): Promise<void> {
    const { error } = await client
        .from("users")
        .update({
            name: updates.name,
            phone_number: updates.phoneNumber || null,
            department: updates.department || null,
            roll_number: updates.rollNumber || null,
            course: updates.course || null,
            semester: updates.semester || null,
            faculty_id: updates.facultyId || null,
            specialization: updates.specialization || null,
            admin_id: updates.adminId || null,
        })
        .eq("auth_id", authId);
    if (error) throw error;
}
