"use client";
import { useEffect, useState } from "react";
import { Gift, Info, Mail, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import ImageUpload from "@/components/ImageUpload";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEFAULT_CMS } from "@/lib/data";
import type { CmsContentMap } from "@/lib/types";

type Tab = keyof CmsContentMap;

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { key: "hero", label: "Hero Section", icon: Sparkles },
  { key: "gift_banner", label: "Gift Banner", icon: Gift },
  { key: "newsletter", label: "Newsletter", icon: Mail },
  { key: "about", label: "About Page", icon: Info },
];

export default function AdminContent() {
  const [cms, setCms] = useState<CmsContentMap>(DEFAULT_CMS);
  const [tab, setTab] = useState<Tab>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase().from("cms_content").select("section, data");
      if (error) {
        toast.error(`Could not load CMS content: ${error.message}`);
      } else if (data) {
        const merged = { ...DEFAULT_CMS };
        for (const row of data as { section: Tab; data: Record<string, unknown> }[]) {
          if (row.section in merged && row.data) {
            merged[row.section] = { ...merged[row.section], ...row.data } as never;
          }
        }
        setCms(merged);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function saveSection(section: Tab) {
    if (!isSupabaseConfigured) return toast.error("Connect Supabase in .env.local to save CMS content");
    setSaving(true);
    const { error } = await supabase()
      .from("cms_content")
      .upsert({ section, data: cms[section] }, { onConflict: "section" });
    setSaving(false);
    if (error) return toast.error(`Save failed: ${error.message}`);
    toast.success(`${TABS.find((t) => t.key === section)?.label} updated`);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">CMS</p>
        <h1 className="font-serif text-3xl font-semibold text-ink">Storefront Content</h1>
        <p className="mt-1 text-sm text-ink/60">Edit homepage sections and the About Us page in real time.</p>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
              tab === key
                ? "bg-maroon text-white shadow-xs"
                : "bg-white text-ink/75 ring-1 ring-maroon/12 hover:text-maroon"
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-sm text-ink/60 ring-1 ring-maroon/8">Loading content…</div>
      ) : (
        <div className="max-w-2xl rounded-2xl bg-white p-5 ring-1 ring-maroon/8 md:p-8">
          {tab === "hero" && (
            <div className="space-y-4">
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Eyebrow Label</span>
                <input
                  className="input"
                  value={cms.hero.eyebrow}
                  onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, eyebrow: e.target.value } }))}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Main Headline</span>
                <input
                  className="input"
                  value={cms.hero.title}
                  onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, title: e.target.value } }))}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Subtitle</span>
                <textarea
                  rows={3}
                  className="input"
                  value={cms.hero.subtitle}
                  onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, subtitle: e.target.value } }))}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-ink/65">Button Text</span>
                  <input
                    className="input"
                    value={cms.hero.cta_text}
                    onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, cta_text: e.target.value } }))}
                  />
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-ink/65">Button Link</span>
                  <input
                    className="input"
                    value={cms.hero.cta_href}
                    onChange={(e) => setCms((c) => ({ ...c, hero: { ...c.hero, cta_href: e.target.value } }))}
                  />
                </label>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-medium text-ink/65">Desktop Hero Banner (WebP)</p>
                  <ImageUpload
                    value={cms.hero.image_url ? [cms.hero.image_url] : []}
                    onChange={(urls) => setCms((c) => ({ ...c, hero: { ...c.hero, image_url: urls[0] ?? "" } }))}
                    maxFiles={1}
                    folder="bleko-gallery/cms"
                    hint="Recommended: 1920 × 700 px (landscape)"
                  />
                </div>
                <div>
                  <p className="mb-1.5 text-xs font-medium text-ink/65">Mobile Hero Banner (optional, WebP)</p>
                  <ImageUpload
                    value={cms.hero.mobile_image_url ? [cms.hero.mobile_image_url] : []}
                    onChange={(urls) => setCms((c) => ({ ...c, hero: { ...c.hero, mobile_image_url: urls[0] ?? "" } }))}
                    maxFiles={1}
                    folder="bleko-gallery/cms"
                    hint="Recommended: 900 × 1100 px (portrait)"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "gift_banner" && (
            <div className="space-y-4">
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Banner Title</span>
                <input
                  className="input"
                  value={cms.gift_banner.title}
                  onChange={(e) => setCms((c) => ({ ...c, gift_banner: { ...c.gift_banner, title: e.target.value } }))}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Banner Subtitle</span>
                <input
                  className="input"
                  value={cms.gift_banner.subtitle}
                  onChange={(e) => setCms((c) => ({ ...c, gift_banner: { ...c.gift_banner, subtitle: e.target.value } }))}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-ink/65">Button Text</span>
                  <input
                    className="input"
                    value={cms.gift_banner.cta_text}
                    onChange={(e) => setCms((c) => ({ ...c, gift_banner: { ...c.gift_banner, cta_text: e.target.value } }))}
                  />
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-ink/65">Button Link</span>
                  <input
                    className="input"
                    value={cms.gift_banner.cta_href}
                    onChange={(e) => setCms((c) => ({ ...c, gift_banner: { ...c.gift_banner, cta_href: e.target.value } }))}
                  />
                </label>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-ink/65">Banner Image (optional — uploaded as WebP)</p>
                <ImageUpload
                  value={cms.gift_banner.image_url ? [cms.gift_banner.image_url] : []}
                  onChange={(urls) => setCms((c) => ({ ...c, gift_banner: { ...c.gift_banner, image_url: urls[0] ?? "" } }))}
                  maxFiles={1}
                  folder="bleko-gallery/cms"
                  hint="Recommended: 1400 × 450 px (wide landscape)"
                />
              </div>
            </div>
          )}

          {tab === "newsletter" && (
            <div className="space-y-4">
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Heading</span>
                <input
                  className="input"
                  value={cms.newsletter.title}
                  onChange={(e) => setCms((c) => ({ ...c, newsletter: { ...c.newsletter, title: e.target.value } }))}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Subtitle</span>
                <input
                  className="input"
                  value={cms.newsletter.subtitle}
                  onChange={(e) => setCms((c) => ({ ...c, newsletter: { ...c.newsletter, subtitle: e.target.value } }))}
                />
              </label>
            </div>
          )}

          {tab === "about" && (
            <div className="space-y-4">
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Page Heading</span>
                <input
                  className="input"
                  value={cms.about.heading}
                  onChange={(e) => setCms((c) => ({ ...c, about: { ...c.about, heading: e.target.value } }))}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Story Paragraphs (separate paragraphs with a blank line)</span>
                <textarea
                  rows={8}
                  className="input"
                  value={cms.about.paragraphs.join("\n\n")}
                  onChange={(e) =>
                    setCms((c) => ({
                      ...c,
                      about: {
                        ...c.about,
                        paragraphs: e.target.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
                      },
                    }))
                  }
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-medium text-ink/65">Closing Tagline</span>
                <input
                  className="input"
                  value={cms.about.closing}
                  onChange={(e) => setCms((c) => ({ ...c, about: { ...c.about, closing: e.target.value } }))}
                />
              </label>
            </div>
          )}

          <div className="mt-6 flex justify-end border-t border-maroon/10 pt-5">
            <button
              type="button"
              onClick={() => saveSection(tab)}
              disabled={saving}
              className="btn-primary"
            >
              <Save size={16} />
              {saving ? "Saving…" : "Save Section"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
