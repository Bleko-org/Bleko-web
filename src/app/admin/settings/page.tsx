"use client";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEFAULT_SETTINGS } from "@/lib/data";
import type { SiteSettings } from "@/lib/types";

export default function AdminSettings() {
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase().from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (error) toast.error(`Could not load settings: ${error.message}`);
      else if (data) setForm({ ...DEFAULT_SETTINGS, ...(data as Partial<SiteSettings>) });
      setLoading(false);
    }
    load();
  }, []);

  const set = <K extends keyof SiteSettings>(key: K, val: SiteSettings[K]) =>
    setForm((s) => ({ ...s, [key]: val }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured) return toast.error("Connect Supabase in .env.local to save settings");
    setSaving(true);
    const { error } = await supabase()
      .from("site_settings")
      .upsert({ ...form, id: 1 }, { onConflict: "id" });
    setSaving(false);
    if (error) return toast.error(`Save failed: ${error.message}`);
    toast.success("Store settings saved");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">Configuration</p>
        <h1 className="font-serif text-3xl font-semibold text-ink">Store Settings</h1>
        <p className="mt-1 text-sm text-ink/60">Manage store contact details, social links, announcements, and footer bio.</p>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-sm text-ink/60 ring-1 ring-maroon/8">Loading settings…</div>
      ) : (
        <form onSubmit={save} className="max-w-3xl space-y-6">
          <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-maroon/8 md:p-6">
            <h2 className="font-serif text-lg font-semibold text-ink">Brand Identity</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Store Name</span>
                <input className="input" value={form.site_name} onChange={(e) => set("site_name", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Tagline</span>
                <input className="input" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
              </label>
            </div>
            <label className="block space-y-1.5 text-sm">
              <span className="text-xs font-medium text-ink/65">Footer Description</span>
              <textarea rows={2} className="input" value={form.footer_about} onChange={(e) => set("footer_about", e.target.value)} />
            </label>
          </section>

          <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-maroon/8 md:p-6">
            <h2 className="font-serif text-lg font-semibold text-ink">Contact &amp; Social</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Phone Number</span>
                <input className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">WhatsApp Number (with country code)</span>
                <input className="input" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Support Email</span>
                <input type="email" className="input" value={form.email} onChange={(e) => set("email", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Location / Address</span>
                <input className="input" value={form.address} onChange={(e) => set("address", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Instagram URL</span>
                <input className="input" value={form.instagram} onChange={(e) => set("instagram", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Instagram Handle</span>
                <input className="input" value={form.instagram_handle} onChange={(e) => set("instagram_handle", e.target.value)} />
              </label>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-maroon/8 md:p-6">
            <h2 className="font-serif text-lg font-semibold text-ink">Top Announcement Bar</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Highlight 1</span>
                <input className="input" value={form.announcement_1} onChange={(e) => set("announcement_1", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Highlight 2</span>
                <input className="input" value={form.announcement_2} onChange={(e) => set("announcement_2", e.target.value)} />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Highlight 3</span>
                <input className="input" value={form.announcement_3} onChange={(e) => set("announcement_3", e.target.value)} />
              </label>
            </div>
          </section>

          <div className="flex justify-end">
            <button className="btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
