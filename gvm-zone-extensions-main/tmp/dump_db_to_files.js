import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function dump() {
    const tables = ['users', 'quizzes', 'quiz_questions', 'interview_questions', 'notes'];
    for (const t of tables) {
        const { data } = await supabase.from(t).select('*');
        fs.writeFileSync(`tmp/${t}_dump.json`, JSON.stringify(data, null, 2));
        console.log(`Dumped ${t}: ${data?.length || 0} rows`);
    }
}

dump();
