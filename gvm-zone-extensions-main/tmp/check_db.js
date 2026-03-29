import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function check() {
    const tables = ['quizzes', 'quiz_questions', 'interview_questions', 'notes'];
    
    for (const t of tables) {
        const { data, count, error } = await supabase.from(t).select('*', { count: 'exact' });
        console.log(`\n--- Table: ${t} (Count: ${count}) ---`);
        if (error) {
            console.error(`Error: ${error.message}`);
        } else {
            // Log first 10 rows
            data.slice(0, 10).forEach(row => {
               console.log(JSON.stringify(row));
            });
        }
    }
}

check();
