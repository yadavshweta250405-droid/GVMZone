import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface Note {
    id: string;
    title: string;
    subject: string;
    chapters: number;
    pages: number;
    size: string;
    rating: number;
    badge: "trending" | "new" | "premium" | null;
    updated: string;
    description?: string;
    downloadUrl?: string;
}

// Fetch only notes (documents), excluding videos
export async function getNotes(client: SupabaseClient = defaultSupabase): Promise<Note[]> {
    const { data, error } = await client
        .from("notes")
        .select("*")
        .neq("size", "Video")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        subject: d.subject,
        chapters: d.chapters,
        pages: d.pages,
        size: d.size,
        rating: d.rating,
        badge: d.badge,
        updated: d.updated,
        description: d.description,
        downloadUrl: d.download_url,
    }));
}

// Fetch only videos
export async function getAllVideos(client: SupabaseClient = defaultSupabase): Promise<Note[]> {
    const { data, error } = await client
        .from("notes")
        .select("*")
        .eq("size", "Video")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        subject: d.subject,
        chapters: d.chapters,
        pages: d.pages,
        size: d.size,
        rating: d.rating,
        badge: d.badge,
        updated: d.updated,
        description: d.description,
        downloadUrl: d.download_url,
    }));
}

// Fetch notes for a specific faculty member (excl. videos)
export async function getFacultyNotes(authorId: string, client: SupabaseClient = defaultSupabase): Promise<Note[]> {
    const { data, error } = await client
        .from("notes")
        .select("*")
        .eq("author_id", authorId)
        .neq("size", "Video")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        subject: d.subject,
        chapters: d.chapters,
        pages: d.pages,
        size: d.size,
        rating: d.rating,
        badge: d.badge,
        updated: d.updated,
        description: d.description,
        downloadUrl: d.download_url,
    }));
}

// Fetch only videos for a specific faculty member
export async function getFacultyVideos(authorId: string, client: SupabaseClient = defaultSupabase): Promise<Note[]> {
    const { data, error } = await client
        .from("notes")
        .select("*")
        .eq("author_id", authorId)
        .eq("size", "Video")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        subject: d.subject,
        chapters: d.chapters,
        pages: d.pages,
        size: d.size,
        rating: d.rating,
        badge: d.badge,
        updated: d.updated,
        description: d.description,
        downloadUrl: d.download_url,
    }));
}
// Delete a note
export async function deleteNote(id: string, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client
        .from("notes")
        .delete()
        .eq("id", id);

    if (error) throw error;
}

// Update a note
export async function updateNote(id: string, updates: Partial<Note>, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client
        .from("notes")
        .update({
            title: updates.title,
            subject: updates.subject,
            chapters: updates.chapters,
            pages: updates.pages,
            size: updates.size,
            rating: updates.rating,
            badge: updates.badge,
            updated: updates.updated,
            description: updates.description,
            download_url: updates.downloadUrl,
        })
        .eq("id", id);

    if (error) throw error;
}

// Seed function — Admin panel se ek baar call karo
export async function seedNotes(client: SupabaseClient = defaultSupabase): Promise<void> {
    const initial = [
        { title: "Data Structures", subject: "Data Structures", chapters: 12, pages: 148, size: "4.2 MB", rating: 4.8, badge: "trending", updated: "2 days ago" },
        { title: "Operating Systems", subject: "Operating Systems", chapters: 9, pages: 112, size: "3.1 MB", rating: 4.6, badge: "new", updated: "5 days ago" },
        { title: "DBMS Complete Notes", subject: "DBMS", chapters: 11, pages: 136, size: "5.0 MB", rating: 4.9, badge: "premium", updated: "1 day ago" },
        { title: "Computer Networks", subject: "Computer Networks", chapters: 8, pages: 98, size: "2.8 MB", rating: 4.5, badge: null, updated: "3 days ago" },
        { title: "Machine Learning", subject: "Machine Learning", chapters: 14, pages: 180, size: "6.3 MB", rating: 4.7, badge: "trending", updated: "7 days ago" },
        { title: "Web Development", subject: "Web Dev", chapters: 10, pages: 122, size: "3.7 MB", rating: 4.4, badge: "new", updated: "4 days ago" },
    ];
    const { error } = await client.from("notes").insert(initial);
    if (error) throw error;
}
