import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function checkSchema() {
    console.log("Checking quiz_questions schema...");
    const { data: cols, error: ce } = await supabase.rpc('get_table_columns', { table_name: 'quiz_questions' });
    if (ce) {
        console.log("RPC get_table_columns failed, trying select * limit 0");
        const { data, error } = await supabase.from('quiz_questions').select('*').limit(0);
        if (error) console.error("Could not even select 0 rows:", error.message);
        else console.log("Table exists and is readable.");
    } else {
        console.log("Columns:", JSON.stringify(cols, null, 2));
    }

    console.log("\nAttempting dummy insert into quiz_questions...");
    // Find a quiz ID first
    const { data: quiz } = await supabase.from('quizzes').select('id').limit(1).single();
    if (quiz) {
        console.log(`Using quiz_id: ${quiz.id}`);
        const { error: ie } = await supabase.from('quiz_questions').insert({
            quiz_id: quiz.id,
            question: "Test Diagnostic Question",
            options: ["A", "B", "C", "D"],
            correct_answer: 0
        });
        if (ie) console.error("Insert failed:", ie.message);
        else console.log("Insert SUCCESS!");
    } else {
        console.log("No quizzes found to test insert.");
    }
}

checkSchema();
