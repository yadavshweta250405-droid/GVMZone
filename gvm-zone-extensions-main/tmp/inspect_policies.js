import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkPolicies() {
    console.log("--- REAL POLICIES ---");
    const tables = ['quizzes', 'quiz_questions', 'interview_questions', 'notes'];
    
    // Query pg_policies system view
    const { data, error } = await supabase.from('pg_policies').select('*').in('tablename', tables);
    
    if (error) {
        console.error("Error fetching policies:", error.message);
        // Try direct SQL if allowed via RPC or just guess
    } else {
        data.forEach(p => {
            console.log(`Table: ${p.tablename} | Name: ${p.policyname} | Command: ${p.cmd} | Qualifier: ${p.qual}`);
        });
    }
}

checkPolicies();
