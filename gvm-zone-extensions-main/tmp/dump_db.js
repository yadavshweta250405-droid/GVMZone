import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
    console.log("--- USERS (Public) ---");
    const { data: users } = await supabase.from('users').select('*');
    console.log(JSON.stringify(users, null, 2));

    console.log("\n--- QUIZZES ---");
    const { data: quizzes } = await supabase.from('quizzes').select('*');
    console.log(JSON.stringify(quizzes, null, 2));

    console.log("\n--- QUIZ QUESTIONS ---");
    const { data: qqs } = await supabase.from('quiz_questions').select('*');
    console.log(JSON.stringify(qqs, null, 2));

    console.log("\n--- INTERVIEW QUESTIONS ---");
    const { data: iqs } = await supabase.from('interview_questions').select('*');
    console.log(JSON.stringify(iqs, null, 2));

    console.log("\n--- NOTES ---");
    const { data: notes } = await supabase.from('notes').select('*');
    console.log(JSON.stringify(notes, null, 2));
}

run();
