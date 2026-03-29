import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'event' | 'fest' | 'timetable' | 'calendar' | 'general' | 'notes';
    target_role: 'all' | 'student' | 'faculty' | 'admin';
    is_read: boolean;
    link?: string;
    created_at: number;
}

export async function getNotifications(client: SupabaseClient = defaultSupabase): Promise<Notification[]> {
    const { data: session } = await client.auth.getSession();
    const { data, error } = await client
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
    
    if (error) throw error;
    
    return (data ?? []).map(d => ({
        id: d.id,
        title: d.title,
        message: d.message,
        type: d.type as any,
        target_role: d.target_role as any,
        is_read: d.is_read,
        link: d.link,
        created_at: d.created_at
    }));
}

export async function markNotificationAsRead(id: string, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("notifications").update({ is_read: true }).eq("id", id);
    if (error) throw error;
}

export async function markAllNotificationsAsRead(client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("notifications").update({ is_read: true }).eq("is_read", false);
    if (error) throw error;
}

export async function createNotification(notification: Omit<Notification, "id" | "created_at" | "is_read">, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("notifications").insert({
        ...notification,
        is_read: false
    });
    if (error) throw error;
}

export function subscribeToNotifications(callback: (notification: Notification) => void, client: SupabaseClient = defaultSupabase) {
    return client
        .channel('public:notifications')
        .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'notifications' 
        }, payload => {
            callback(payload.new as Notification);
        })
        .subscribe();
}
