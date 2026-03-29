import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface Paper {
    id: string;
    title: string;
    subject: string;
    year: string;
    downloadUrl: string;
    createdAt?: number;
}

export async function getPapers(client: SupabaseClient = defaultSupabase): Promise<Paper[]> {
    const { data, error } = await client
        .from("papers")
        .select("*")
        .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((d) => ({
        id: d.id,
        title: d.title,
        subject: d.subject,
        year: d.year,
        downloadUrl: d.download_url ?? "",
        createdAt: d.created_at,
    }));
}

export async function uploadPaper(paper: Omit<Paper, "id" | "createdAt">, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { data: { session } } = await client.auth.getSession();
    const { error } = await client.from("papers").insert({
        title: paper.title,
        subject: paper.subject,
        year: paper.year,
        download_url: paper.downloadUrl,
        created_by: session?.user?.id,
    });
    if (error) throw error;
}

export async function deletePaper(id: string, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("papers").delete().eq("id", id);
    if (error) throw error;
}

export async function updatePaper(id: string, updates: Partial<Paper>, client: SupabaseClient = defaultSupabase): Promise<void> {
    const { error } = await client.from("papers").update({
        title: updates.title,
        subject: updates.subject,
        year: updates.year,
        download_url: updates.downloadUrl,
    }).eq("id", id);
    if (error) throw error;
}
