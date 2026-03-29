import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface Announcement {
    id: string;
    title: string;
    content: string;
    status: "Published" | "Draft";
    createdAt?: number;
}

export async function getAnnouncements(client: SupabaseClient = defaultSupabase): Promise<Announcement[]> {
    const { data, error } = await client
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        content: d.content,
        status: d.status,
        createdAt: d.created_at,
    }));
}

import { createNotification } from "./notificationService";

export async function createAnnouncement(
    a: Omit<Announcement, "id" | "createdAt">,
    client: SupabaseClient = defaultSupabase
): Promise<void> {
    const { data: { session } } = await client.auth.getSession();
    const { error } = await client.from("announcements").insert({
        title: a.title,
        content: a.content,
        status: a.status,
        created_by: session?.user?.id,
    });
    if (error) throw error;
    
    if (a.status === 'Published') {
        try {
            await createNotification({
                title: "New Announcement: " + a.title,
                message: a.content,
                type: 'general',
                target_role: 'all'
            }, client);
        } catch (e) { console.error('Error creating notif for announcement', e); }
    }
}

export async function deleteAnnouncement(id: string, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("announcements").delete().eq("id", id);
    if (error) throw error;
}

export async function updateAnnouncementStatus(
    id: string,
    status: "Published" | "Draft",
    client: SupabaseClient = defaultSupabase
): Promise<void> {
    const { error } = await client.from("announcements").update({ status }).eq("id", id);
    if (error) throw error;
    
    if (status === 'Published') {
        try {
            await createNotification({
                title: "Announcement Published",
                message: "A new announcement has been published.",
                type: 'general',
                target_role: 'all'
            }, client);
        } catch (e) { console.error('Error creating notif for announcement', e); }
    }
}
