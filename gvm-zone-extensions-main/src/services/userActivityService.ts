import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export async function registerForEvent(eventId: string, client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) throw new Error("Not logged in");

    // Check if already registered to avoid duplicate key error
    const { data: existing } = await client
        .from("user_registered_events")
        .select("id")
        .eq("user_id", userData.user.id)
        .eq("event_id", eventId)
        .single();

    if (existing) {
        return existing; // Already registered
    }

    const { data, error } = await client.from("user_registered_events").insert([
        { user_id: userData.user.id, event_id: eventId }
    ]);

    if (error) throw error;

    // Also add some XP to the user
    await awardXP(userData.user.id, 20, client);

    return data;
}

export async function unregisterFromEvent(eventId: string, client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) throw new Error("Not logged in");

    const { error } = await client
        .from("user_registered_events")
        .delete()
        .eq("user_id", userData.user.id)
        .eq("event_id", eventId);

    if (error) throw error;
}

export async function getRegisteredEventIds(client: SupabaseClient = defaultSupabase): Promise<string[]> {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) return [];

    const { data, error } = await client
        .from("user_registered_events")
        .select("event_id")
        .eq("user_id", userData.user.id);

    if (error) throw error;
    return (data || []).map(d => d.event_id);
}

export async function getRegisteredEvents(category?: "Event" | "Fest", client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) return [];

    let query = client
        .from("user_registered_events")
        .select(`
      status,
      events (*)
    `)
        .eq("user_id", userData.user.id);

    const { data, error } = await query;

    if (error) throw error;

    const filtered = (data || []).filter((d: any) => {
        if (!d.events) return false;
        if (category && d.events.category !== category) return false;
        return true;
    });

    return filtered.map((d: any) => ({
        ...d.events,
        registration_status: d.status
    }));
}

export async function saveNote(noteId: string, client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) throw new Error("Not logged in");

    const { data, error } = await client.from("user_saved_notes").insert([
        { user_id: userData.user.id, note_id: noteId }
    ]);

    if (error) throw error;
    return data;
}

export async function getSavedNotes(client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) return [];

    const { data, error } = await client
        .from("user_saved_notes")
        .select(`
      created_at,
      notes (*)
    `)
        .eq("user_id", userData.user.id);

    if (error) throw error;

    return data.map((d: any) => ({
        ...d.notes,
        saved_at: d.created_at
    }));
}

export async function saveQuizResult(quizId: string, quizTitle: string, score: number, total: number, client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) throw new Error("Not logged in");

    const status = (score / total) >= 0.5 ? 'passed' : 'failed';

    const { data, error } = await client.from("user_quizzes").insert([
        {
            user_id: userData.user.id,
            quiz_id: quizId,
            quiz_title: quizTitle,
            score,
            total,
            status
        }
    ]);

    if (status === 'passed') {
        await awardXP(userData.user.id, 50, client);
    }

    if (error) throw error;
    return data;
}

export async function getMyQuizzes(client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) return [];

    const { data, error } = await client
        .from("user_quizzes")
        .select("*")
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
}

async function awardXP(userId: string, amount: number, client: SupabaseClient = defaultSupabase) {
    // Fetch current user stats
    const { data: profile } = await client.from("users").select("stats").eq("auth_id", userId).single();
    if (!profile) return;

    const currentStats = profile.stats || {};
    const newStats = {
        ...currentStats,
        xpEarned: (currentStats.xpEarned || 0) + amount
    };

    await client.from("users").update({ stats: newStats }).eq("auth_id", userId);
}

export async function getLeaderboard(client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from("users")
        .select("auth_id, name, stats");

    if (error) throw error;
    
    // Sort in JS to avoid stats->xpEarned Postgres constraint issues
    const sorted = (data || [])
        .sort((a, b) => {
            const xpA = a.stats?.xpEarned || 0;
            const xpB = b.stats?.xpEarned || 0;
            return xpB - xpA;
        })
        .slice(0, 10);

    return sorted.map((u: any, index: number) => {
        const xp = u.stats?.xpEarned || 0;
        let badge = "Bronze";
        if (xp >= 10000) badge = "Diamond";
        else if (xp >= 5000) badge = "Platinum";
        else if (xp >= 2000) badge = "Gold";
        else if (xp >= 500) badge = "Silver";

        return {
            id: u.auth_id,   // auth_id is the UUID that matches user.id from supabase.auth
            name: u.name,
            xp,
            rank: index + 1,
            badge,
            stats: u.stats
        };
    });
}

export async function getFacultyStats(userId: string, client: SupabaseClient = defaultSupabase) {
    // 1. Count Notes uploaded by THIS faculty member only
    const { count: notesCount } = await client
        .from("notes")
        .select('*', { count: 'exact', head: true })
        .eq('author_id', userId)   // Fixed: filter by this faculty's own uploads
        .neq('size', 'Video');

    // 2. Count Videos uploaded by THIS faculty member only
    const { count: videosCount } = await client
        .from("notes")
        .select('*', { count: 'exact', head: true })
        .eq('author_id', userId)   // Fixed: filter by this faculty's own uploads
        .eq('size', 'Video');

    // 3. Count Quizzes created by THIS faculty member
    const { count: quizzesCount } = await client
        .from("quizzes")
        .select('*', { count: 'exact', head: true })
        .eq('author_id', userId);

    // 4. Count unique students who attempted this faculty's quizzes
    const { data: quizIds } = await client
        .from("quizzes")
        .select('id')
        .eq('author_id', userId);

    let studentsReached = 0;
    if (quizIds && quizIds.length > 0) {
        const ids = quizIds.map((q: any) => q.id);
        const { count } = await client
            .from("user_quizzes")
            .select('user_id', { count: 'exact', head: true })
            .in('quiz_id', ids);
        studentsReached = count || 0;
    }

    return {
        notes: notesCount || 0,
        quizzes: quizzesCount || 0,
        videos: videosCount || 0,
        students: studentsReached
    };
}
