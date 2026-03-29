import { motion } from "framer-motion";
import { Settings, Globe, Bell, Shield, Palette, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { getPlatformSettings, savePlatformSettings, type PlatformConfig } from "@/services/settingsService";

const settingSections = [
  {
    title: "General Settings",
    icon: Globe,
    settings: [
      { label: "Platform Name", value: "GVM ZONE", type: "text" },
      { label: "Contact Email", value: "admin@gvm.edu", type: "text" },
    ]
  },
  {
    title: "Notifications",
    icon: Bell,
    settings: [
      { label: "Email Notifications", value: true, type: "toggle" },
      { label: "Push Notifications", value: false, type: "toggle" },
    ]
  },
  {
    title: "Security",
    icon: Shield,
    settings: [
      { label: "Two-Factor Authentication", value: true, type: "toggle" },
      { label: "Session Timeout (min)", value: "30", type: "text" },
    ]
  },
];

export default function PlatformSettings() {
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [config, setConfig] = useState<PlatformConfig>({
    platformName: "GVM ZONE",
    contactEmail: "admin@gvm.edu",
    emailLogs: true,
    pushLogs: false,
    twoFactor: true,
    timeout: "30"
  });

  useEffect(() => {
    getPlatformSettings()
      .then(setConfig)
      .catch(() => toast.error("Failed to load platform settings"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await savePlatformSettings(config);
      toast.success("Platform settings successfully updated and saved to database.");
    } catch (error: any) {
      if (error?.code === '42P01') { // 42P01 is Postgres "undefined_table"
        toast.error("Database table missing! Please run 'schema_v5.sql' in your Supabase SQL Editor first.", { duration: 6000 });
      } else {
        toast.error("Failed to save settings. Check your database connection.", { duration: 6000 });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Platform Settings</h1>
        <p className="text-muted-foreground text-sm">Configure platform-wide settings</p>
      </div>

      {loading ? (
        <div className="p-10 text-center text-muted-foreground">Loading settings...</div>
      ) : (
        <div className="max-w-2xl space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground">General Settings</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-foreground">Platform Name</label>
                <Input value={config.platformName} onChange={e => setConfig({ ...config, platformName: e.target.value })} className="max-w-xs" />
              </div>
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-foreground">Contact Email</label>
                <Input value={config.contactEmail} onChange={e => setConfig({ ...config, contactEmail: e.target.value })} className="max-w-xs" />
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground">Notifications</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-foreground">Email Notifications</label>
                <button onClick={() => setConfig({ ...config, emailLogs: !config.emailLogs })} className={`w-11 h-6 rounded-full transition-colors relative ${config.emailLogs ? "bg-primary" : "bg-muted"}`}>
                  <div className={`w-5 h-5 rounded-full bg-primary-foreground shadow absolute top-0.5 transition-transform ${config.emailLogs ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-foreground">Push Notifications</label>
                <button onClick={() => setConfig({ ...config, pushLogs: !config.pushLogs })} className={`w-11 h-6 rounded-full transition-colors relative ${config.pushLogs ? "bg-primary" : "bg-muted"}`}>
                  <div className={`w-5 h-5 rounded-full bg-primary-foreground shadow absolute top-0.5 transition-transform ${config.pushLogs ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground">Security</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-foreground">Two-Factor Authentication</label>
                <button onClick={() => setConfig({ ...config, twoFactor: !config.twoFactor })} className={`w-11 h-6 rounded-full transition-colors relative ${config.twoFactor ? "bg-primary" : "bg-muted"}`}>
                  <div className={`w-5 h-5 rounded-full bg-primary-foreground shadow absolute top-0.5 transition-transform ${config.twoFactor ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-foreground">Session Timeout (min)</label>
                <Input value={config.timeout} onChange={e => setConfig({ ...config, timeout: e.target.value })} className="max-w-xs" />
              </div>
            </div>
          </motion.div>

          <Button onClick={handleSave} disabled={saving} className="w-full gradient-primary text-primary-foreground border-0 h-11">
            <Settings className="w-4 h-4 mr-2" /> {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      )}
    </div>
  );
}
