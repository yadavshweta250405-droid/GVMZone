import { supabase } from "@/lib/supabase";

export interface ProjectIdea {
    id: string;
    category: string;
    idea_text: string;
    created_at: number;
}

export async function getProjectIdeas(): Promise<ProjectIdea[]> {
    const { data, error } = await supabase
        .from("project_ideas")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
}

export async function addProjectIdea(category: string, ideaText: string): Promise<ProjectIdea> {
    const { data, error } = await supabase
        .from("project_ideas")
        .insert({
            category,
            idea_text: ideaText,
            created_at: Date.now(),
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}
