import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface PlannerTask {
    id: string;
    user_id: string;
    task_text: string;
    is_completed: boolean;
    created_at: number;
}

export async function getPlannerTasks(client: SupabaseClient = defaultSupabase): Promise<PlannerTask[]> {
    const { data: { session } } = await client.auth.getSession();
    if (!session?.user) return [];

    const { data, error } = await client
        .from("study_planner")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: true });

    if (error) throw error;
    return data || [];
}

export async function addPlannerTask(text: string, client: SupabaseClient = defaultSupabase): Promise<PlannerTask> {
    const { data: { session } } = await client.auth.getSession();
    if (!session?.user) throw new Error("User not authenticated");

    const { data, error } = await client
        .from("study_planner")
        .insert({
            user_id: session.user.id,
            task_text: text,
            is_completed: false,
            created_at: Date.now(),
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function togglePlannerTask(taskId: string, isCompleted: boolean, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client
        .from("study_planner")
        .update({ is_completed: isCompleted })
        .eq("id", taskId);

    if (error) throw error;
}

export async function deletePlannerTask(taskId: string, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client
        .from("study_planner")
        .delete()
        .eq("id", taskId);

    if (error) throw error;
}
