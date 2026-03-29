import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";
import { createNotification } from "./notificationService";

export interface CalendarEntry {
    id: string;
    title: string;
    date: string; // YYYY-MM-DD
    description: string;
    type: string;
    isImportant?: boolean;
    createdAt?: number;
}

export async function getCalendarEntries(client: SupabaseClient = defaultSupabase): Promise<CalendarEntry[]> {
    const { data, error } = await client
        .from("academic_calendar")
        .select("*")
        .order("date", { ascending: true });
    
    if (error) throw error;
    
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        date: d.date,
        description: d.description ?? "",
        type: d.type?.replace("important:", "") || "Academic",
        isImportant: d.type?.startsWith("important:"),
        createdAt: d.created_at,
    }));
}

export async function createCalendarEntry(entry: Omit<CalendarEntry, "id" | "createdAt">, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { data: { session } } = await client.auth.getSession();
    const finalType = entry.isImportant ? `important:${entry.type}` : entry.type;
    const { error: insertError } = await client.from("academic_calendar").insert({
        title: entry.title,
        date: entry.date,
        description: entry.description,
        type: finalType,
        created_by: session?.user?.id,
    });
    
    if (insertError) {
        console.error("Calendar Insert Detail Error:", insertError);
        throw new Error(insertError.message || "Failed to insert calendar entry");
    }

    try {
        await createNotification({
            title: `Academic Update: ${entry.type}`,
            message: `${entry.title} has been added to the calendar for ${new Date(entry.date).toLocaleDateString()}.`,
            type: 'calendar',
            target_role: 'student'
        }, client);
    } catch (notifErr) {
        console.error("Notification Error (Calendar created though):", notifErr);
    }
}

export async function deleteCalendarEntry(id: string, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("academic_calendar").delete().eq("id", id);
    if (error) throw error;
}

export async function updateCalendarEntry(id: string, updates: Partial<CalendarEntry>, client: SupabaseClient = defaultSupabase): Promise<void> {
    const finalType = updates.isImportant !== undefined 
        ? (updates.isImportant ? `important:${updates.type || "Academic"}` : (updates.type?.replace("important:", "") || "Academic"))
        : updates.type;

    const { error } = await client.from("academic_calendar").update({
        title: updates.title,
        date: updates.date,
        description: updates.description,
        type: finalType,
    }).eq("id", id);
    if (error) throw error;
}
