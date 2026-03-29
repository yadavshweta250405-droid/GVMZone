import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkRealSchema() {
    const tables = ['quizzes', 'notes', 'interview_questions', 'quiz_questions'];
    
    for (const t of tables) {
        console.log(`\n--- Schema for ${t} ---`);
        const { data, error } = await supabase.rpc('get_table_columns_v2', { t_name: t }); // If exists
        if (error) {
            // Fallback: use a query that reveals types if possible, or just look at a row
            const { data: row } = await supabase.from(t).select('*').limit(1).single();
            if (row) {
                for (const [col, val] of Object.entries(row)) {
                    console.log(`${col}: ${typeof val} (${val})`);
                }
            } else {
                console.log("No rows found to inspect types.");
            }
        } else {
            console.log(JSON.stringify(data, null, 2));
        }
    }
}

checkRealSchema();
