import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";
import { createNotification } from "./notificationService";

// Helper to count roles
async function getRoleDistribution(client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from('users')
        .select('role');

    if (error || !data) return { students: 0, faculty: 0, admins: 0 };

    return data.reduce((acc, user) => {
        if (user.role === 'student') acc.students++;
        if (user.role === 'faculty') acc.faculty++;
        if (user.role === 'admin') acc.admins++;
        return acc;
    }, { students: 0, faculty: 0, admins: 0 });
}

export async function getSystemStats(client: SupabaseClient = defaultSupabase) {
    // Aggregate counts from multiple tables using count queries
    const [
        { count: usersCount },
        { count: notesCount },
        { count: quizzesCount },
        { count: eventsCount },
        roleCounts
    ] = await Promise.all([
        client.from("users").select("*", { count: 'exact', head: true }),
        client.from("notes").select("*", { count: 'exact', head: true }),
        client.from("quizzes").select("*", { count: 'exact', head: true }),
        client.from("events").select("*", { count: 'exact', head: true }),
        getRoleDistribution(client)
    ]);

    return {
        totalUsers: usersCount || 0,
        totalNotes: notesCount || 0,
        totalQuizzes: quizzesCount || 0,
        totalEvents: eventsCount || 0,
        roleCounts
    };
}

export async function getTimetable(client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from("exam_timetable")
        .select("*")
        .order("exam_date", { ascending: true });

    if (error) throw error;
    return data || [];
}

export async function getAllContentAggregated(client: SupabaseClient = defaultSupabase) {
    // Simulating a unified view by fetching notes and quizzes simultaneously
    const [{ data: notes }, { data: quizzes }] = await Promise.all([
        client.from("notes").select("*, users(name)"),
        client.from("quizzes").select("*, users(name)")
    ]);

    const combined = [
        ...(notes?.map(n => ({
            id: n.id,
            title: n.title,
            type: n.download_url ? (n.download_url.includes('mp4') || n.download_url.includes('youtube') ? 'Video' : 'Notes') : 'Notes',
            author: n.users?.name || 'Unknown',
            date: new Date(n.created_at).toLocaleDateString(),
            views: Math.floor(Math.random() * 500), // Mock views until we track them
            download_url: n.download_url || ''
        })) || []),
        ...(quizzes?.map(q => ({
            id: q.id,
            title: q.title,
            type: 'Quiz',
            author: q.users?.name || 'Unknown',
            date: new Date(q.created_at).toLocaleDateString(),
            views: Math.floor(Math.random() * 500),
            download_url: `/quiz/${q.id}`
        })) || [])
    ];

    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function deleteContentItem(id: string, type: string, client: SupabaseClient = defaultSupabase) {
    const table = type === 'Quiz' ? 'quizzes' : 'notes';
    const { error } = await client.from(table).delete().eq("id", id);
    if (error) throw error;
}

export async function createTimetable(entry: { subject: string; exam_date: string; time_slot: string; room: string }, client: SupabaseClient = defaultSupabase) {
    const { data: { session } } = await client.auth.getSession();
    const { error: insertError } = await client.from("exam_timetable").insert({
        ...entry,
        created_by: session?.user?.id
    });
    
    if (insertError) {
        console.error("Timetable Insert Detail Error:", insertError);
        throw new Error(insertError.message || "Failed to insert timetable entry");
    }

    try {
        await createNotification({
            title: "New Exam Schedule",
            message: `An exam for ${entry.subject} has been scheduled for ${new Date(entry.exam_date).toLocaleDateString()} at ${entry.time_slot}.`,
            type: 'timetable',
            target_role: 'student'
        }, client);
    } catch (notifErr) {
        console.error("Notification Error (Timetable created though):", notifErr);
    }
}

export async function deleteTimetable(id: string, client: SupabaseClient = defaultSupabase) {
    const { error } = await client.from("exam_timetable").delete().eq("id", id);
    if (error) throw error;
}

export async function updateTimetable(id: string, updates: Partial<{ subject: string; exam_date: string; time_slot: string; room: string }>, client: SupabaseClient = defaultSupabase) {
    const { error } = await client.from("exam_timetable").update(updates).eq("id", id);
    if (error) throw error;
}
