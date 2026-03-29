import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface QuizQuestion {
    question: string;
    options: string[];
    correct: number;
}

export interface Quiz {
    id: string;
    title: string;
    description: string;
    category: string;
    questions: number;
    time: number; // minutes
    difficulty: "Easy" | "Medium" | "Hard";
    badge?: "new" | "trending" | "premium" | null;
    quiz_questions?: any[];
    created_at?: string;
    author_id?: string;
}

// Fetch questions for a specific quiz
export async function getQuizQuestions(quizId: string, client: SupabaseClient = defaultSupabase) {
    const { data, error } = await client
        .from('quiz_questions')
        .select('*')
        .eq('quiz_id', quizId);

    if (error) throw error;
    return data || [];
}

// Fetch all quizzes for students to view and take
export async function getQuizzes(client: SupabaseClient = defaultSupabase): Promise<Quiz[]> {
    const { data, error } = await client
        .from('quizzes')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
}

// Fetch quizzes created by the currently logged in faculty member
export async function getFacultyQuizzes(authorId: string, client: SupabaseClient = defaultSupabase): Promise<Quiz[]> {
    const { data, error } = await client
        .from('quizzes')
        .select('*')
        .eq('author_id', authorId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
}

// Delete a quiz
export async function deleteQuiz(id: string, client: SupabaseClient = defaultSupabase) {
    const { error } = await client
        .from('quizzes')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Update a quiz
export async function updateQuiz(id: string, updates: Partial<Quiz>, client: SupabaseClient = defaultSupabase) {
    const { error } = await client
        .from('quizzes')
        .update(updates)
        .eq('id', id);

    if (error) throw error;
}

const DUMMY_QUIZZES: Omit<Quiz, 'id' | 'created_at'>[] = [
    {
        title: "Data Structures Basics",
        description: "Test your fundamental knowledge of arrays, lists, and trees.",
        category: "Computer Science",
        questions: 10,
        time: 15,
        difficulty: "Medium",
        badge: "trending"
    },
    {
        title: "Web Development Fundamentals",
        description: "Core concepts of HTML, CSS, and modern JavaScript.",
        category: "Web Dev",
        questions: 15,
        time: 20,
        difficulty: "Easy",
        badge: "new"
    },
    {
        title: "Advanced React Patterns",
        description: "Master hooks, context, and performance optimization.",
        category: "React",
        questions: 20,
        time: 30,
        difficulty: "Hard",
        badge: "premium"
    },
    {
        title: "Database Management Systems",
        description: "SQL queries, normalization, and transactions.",
        category: "Database",
        questions: 25,
        time: 45,
        difficulty: "Medium"
    }
];

// Helper to seed quizzes table if empty
export async function seedQuizzes(client: SupabaseClient = defaultSupabase) {
    const { count } = await client.from('quizzes').select('*', { count: 'exact', head: true });
    if (count === 0) {
        await client.from('quizzes').insert(DUMMY_QUIZZES as any);
    }
}
