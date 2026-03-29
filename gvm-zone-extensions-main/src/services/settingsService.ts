import { supabase } from "@/lib/supabase";

export interface PlatformConfig {
    id?: string;
    platformName: string;
    contactEmail: string;
    emailLogs: boolean;
    pushLogs: boolean;
    twoFactor: boolean;
    timeout: string;
}

const DEFAULT_SETTINGS = {
    platformName: "GVM ZONE",
    contactEmail: "admin@gvm.edu",
    emailLogs: true,
    pushLogs: false,
    twoFactor: true,
    timeout: "30"
};

export async function getPlatformSettings(): Promise<PlatformConfig> {
    const { data, error } = await supabase
        .from("platform_settings")
        .select("*")
        .single();

    if (error) {
        // If table is empty or doesn't exist yet, return defaults
        if (error.code === 'PGRST116') return DEFAULT_SETTINGS as PlatformConfig;
        console.error("Failed to fetch settings:", error);
        return DEFAULT_SETTINGS as PlatformConfig;
    }

    return {
        ...DEFAULT_SETTINGS, // Fallback base
        ...data.config       // Merge DB config JSON over defaults
    };
}

export async function savePlatformSettings(config: PlatformConfig) {
    // Try to update the single existing row (assume id = 1 for singleton)
    const { error: updateError } = await supabase
        .from("platform_settings")
        .update({ config })
        .eq('id', 1);

    if (updateError) {
        // If update fails (e.g. no row exists), insert it
        const { error: insertError } = await supabase
            .from("platform_settings")
            .insert([{ id: 1, config }]);

        if (insertError) throw insertError;
    }
}
