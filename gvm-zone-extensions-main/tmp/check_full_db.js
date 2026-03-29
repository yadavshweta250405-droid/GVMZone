import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error("Missing env vars: VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
}

// Use service role to bypass RLS
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function runCheck() {
    console.log("--- SYSTEM CHECK (Bypassing RLS) ---");
    
    const { data: users, error: ue } = await supabase.from('users').select('*');
    console.log(`\nUsers table (${users?.length || 0} rows):`);
    console.table(users?.map(u => ({ id: u.id, auth_id: u.auth_id, role: u.role, email: u.email })));

    const { data: authUsers, error: aue } = await supabase.auth.admin.listUsers();
    console.log(`\nAuth.users (${authUsers?.users?.length || 0} users):`);
    console.table(authUsers?.users?.map(u => ({ id: u.id, email: u.email, role: u.user_metadata?.role })));

    const { data: quizzes } = await supabase.from('quizzes').select('*');
    console.log(`\nQuizzes (${quizzes?.length || 0} rows):`);
    console.table(quizzes?.map(q => ({ id: q.id, title: q.title, author_id: q.author_id })));

    const { data: questions } = await supabase.from('quiz_questions').select('*');
    console.log(`\nQuiz Questions (${questions?.length || 0} rows):`);
    console.table(questions?.map(q => ({ id: q.id, quiz_id: q.quiz_id, question: q.question?.substring(0, 30) })));

    const { data: interview } = await supabase.from('interview_questions').select('*');
    console.log(`\nInterview Questions (${interview?.length || 0} rows):`);
    console.table(interview?.map(q => ({ id: q.id, author_id: q.author_id, question: q.question?.substring(0, 30) })));
}

runCheck().catch(console.error);
