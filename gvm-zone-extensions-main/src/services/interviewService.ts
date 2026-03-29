import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export async function getQuestionsByCategory(category: string, client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from('interview_questions')
        .select('*')
        .eq('category', category)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
}

export async function getAllQuestions(client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from('interview_questions')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
}

export async function createQuestion(category: string, question: string, authorId: string, client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from('interview_questions')
        .insert({
            category,
            question,
            author_id: authorId,
            created_at: Date.now()
        })
        .select()
        .single();

    if (error) {
        console.error("Interview Question Insertion Error:", error);
        throw error;
    }
    return data;
}

export async function deleteQuestion(id: string, client: SupabaseClient = defaultSupabase) {
    const { error } = await client
        .from('interview_questions')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

export async function updateQuestion(id: string, updates: { category?: string; question?: string }, client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from('interview_questions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error("Interview Question Update Error:", error);
        throw error;
    }
    return data;
}
