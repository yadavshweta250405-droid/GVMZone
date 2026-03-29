import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const anonClient = createClient(supabaseUrl, anonKey);
const serviceClient = createClient(supabaseUrl, serviceKey);

async function checkVisibility() {
    const tables = ['quizzes', 'quiz_questions', 'interview_questions', 'notes'];
    
    console.log("--- VISIBILITY CHECK ---");
    for (const t of tables) {
        const { count: anonCount, error: ae } = await anonClient.from(t).select('*', { count: 'exact', head: true });
        const { count: serviceCount, error: se } = await serviceClient.from(t).select('*', { count: 'exact', head: true });
        
        console.log(`Table: ${t}`);
        console.log(`  Anon visible: ${anonCount ?? 0} ${ae ? `(Error: ${ae.message})` : ""}`);
        console.log(`  Service visible: ${serviceCount ?? 0} ${se ? `(Error: ${se.message})` : ""}`);
    }

    console.log("\n--- POLICY CHECK ---");
    const { data: policies, error: pe } = await serviceClient.rpc('get_policies'); // If available
    if (pe) {
        const { data: rawPolicies } = await serviceClient.from('pg_policies').select('*').in('tablename', tables);
        // Note: pg_policies is a system view, might need different approach or just rely on findings.
        console.log("Raw Policies (if accessible):", JSON.stringify(rawPolicies, null, 2));
    }
}

checkVisibility();
