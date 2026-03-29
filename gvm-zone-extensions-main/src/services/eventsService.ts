import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";
import { createNotification } from "./notificationService";

export interface Event {
    id: string;
    title: string;
    date: string;
    venue: string;
    description: string;
    status: "Published" | "Draft";
    category: "Event" | "Fest";
    createdAt?: number;
}

export async function getEvents(category?: "Event" | "Fest", client: SupabaseClient = defaultSupabase): Promise<Event[]> {
    let query = client
        .from("events")
        .select("*")
        .order("created_at", { ascending: false });
    
    if (category) {
        query = query.eq("category", category);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        date: d.date,
        venue: d.venue ?? "",
        description: d.description ?? "",
        status: d.status,
        category: d.category || "Event",
        createdAt: d.created_at,
    }));
}

export async function createEvent(event: Omit<Event, "id" | "createdAt">, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { data: { session } } = await client.auth.getSession();
    const { error: insertError } = await client.from("events").insert({
        title: event.title,
        date: event.date,
        venue: event.venue,
        description: event.description,
        status: event.status,
        category: event.category,
        created_by: session?.user?.id,
    });
    
    if (insertError) {
        console.error("Event Insert Error:", insertError);
        throw insertError;
    }

    if (event.status === "Published") {
        try {
            await createNotification({
                title: `New ${event.category === 'Fest' ? 'College Fest' : 'Event'}`,
                message: `${event.title} has been scheduled for ${new Date(event.date).toLocaleDateString()}.`,
                type: event.category === 'Fest' ? 'fest' : 'event',
                target_role: 'student'
            }, client);
        } catch (notifErr) {
            console.error("Notification Error (Event created though):", notifErr);
            // We don't throw here so the event creation is still considered a success in the UI
        }
    }
}

// Delete an event
export async function deleteEvent(id: string, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("events").delete().eq("id", id);
    if (error) throw error;
}

// Update an event
export async function updateEvent(id: string, updates: Partial<Event>, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("events").update({
        title: updates.title,
        date: updates.date,
        venue: updates.venue,
        description: updates.description,
        status: updates.status,
        category: updates.category,
    }).eq("id", id);
    if (error) throw error;
}

export async function updateEventStatus(id: string, status: "Published" | "Draft", client: SupabaseClient = defaultSupabase): Promise<void> {
    const { data: event, error: fetchError } = await client.from("events").select("title, category, date").eq("id", id).single();
    
    const { error } = await client.from("events").update({ status }).eq("id", id);
    if (error) throw error;

    if (status === "Published" && event && !fetchError) {
        try {
            await createNotification({
                title: `${event.category === 'Fest' ? 'College Fest' : 'Event'} Published`,
                message: `${event.title} is now live! Scheduled for ${new Date(event.date).toLocaleDateString()}.`,
                type: event.category === 'Fest' ? 'fest' : 'event',
                target_role: 'student'
            }, client);
        } catch (notifErr) {
            console.error("Notification Error on status toggle:", notifErr);
        }
    }
}
