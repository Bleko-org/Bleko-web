"use client";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "@/components/ConfirmModal";
import ImageUpload from "@/components/ImageUpload";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEFAULT_CATEGORIES } from "@/lib/data";
import type { Category } from "@/lib/types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const EMPTY_FORM = {
  slug: "",
  label: "",
  nav_label: "",
  emoji: "✨",
  image_url: "",
  sort_order: 1,
  is_active: true,
};

export default function AdminCategories() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    if (!isSupabaseConfigured) {
      setItems(DEFAULT_CATEGORIES);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase()
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) toast.error(`Could not load categories: ${error.message}`);
    else setItems((data as Category[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sort_order: items.length + 1 });
    setModalOpen(true);
  }

  function openEdit(c: Category) {
    setEditing(c);
    setForm({
      slug: c.slug,
      label: c.label,
      nav_label: c.nav_label,
      emoji: c.emoji || "✨",
      image_url: c.image_url || "",
      sort_order: c.sort_order ?? 0,
      is_active: c.is_active ?? true,
    });
    setModalOpen(true);
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!form.label.trim()) return toast.error("Enter a category name");
    const slug = slugify(form.slug || form.nav_label || form.label);
    if (!slug) return toast.error("Enter a valid slug");
    if (!isSupabaseConfigured) return toast.error("Connect Supabase in .env.local to save");

    setSaving(true);
    const payload = {
      slug,
      label: form.label.trim(),
      nav_label: (form.nav_label || form.label).trim(),
      emoji: form.emoji.trim() || "✨",
      image_url: form.image_url.trim(),
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
    };

    const res = editing?.id
      ? await supabase().from("categories").update(payload).eq("id", editing.id).select().single()
      : await supabase().from("categories").insert(payload).select().single();

    setSaving(false);
    if (res.error) return toast.error(`Save failed: ${res.error.message}`);

    toast.success(editing ? "Category updated" : "Category created");
    setModalOpen(false);
    load();
  }

  async function toggleActive(c: Category) {
    const next = !c.is_active;
    if (isSupabaseConfigured && c.id) {
      const { error } = await supabase().from("categories").update({ is_active: next }).eq("id", c.id);
      if (error) return toast.error(`Update failed: ${error.message}`);
    }
    setItems((list) => list.map((x) => (x.slug === c.slug ? { ...x, is_active: next } : x)));
    toast.success(next ? `"${c.nav_label}" is now visible` : `"${c.nav_label}" hidden from storefront`);
  }

  async function confirmDelete() {
    if (!del) return;
    setDeleting(true);
    if (isSupabaseConfigured && del.id) {
      const { error } = await supabase().from("categories").delete().eq("id", del.id);
      if (error) {
        setDeleting(false);
        return toast.error(`Delete failed: ${error.message}`);
      }
    }
    setItems((list) => list.filter((x) => x.slug !== del.slug));
    toast.success(`"${del.label}" deleted`);
    setDel(null);
    setDeleting(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">Catalog</p>
          <h1 className="font-serif text-3xl font-semibold text-ink">Categories</h1>
        </div>
        <button type="button" onClick={openNew} className="btn-primary">
          <Plus size={16} />
          Add Category
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-maroon/8">
        {loading ? (
          <p className="p-8 text-center text-sm text-ink/60">Loading categories…</p>
        ) : items.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink/60">No categories yet. Add your first category.</p>
        ) : (
          <div className="divide-y divide-maroon/6">
            {items.map((c) => (
              <div
                key={c.id ?? c.slug}
                className="flex items-center gap-3 p-4 transition hover:bg-cream/40 sm:gap-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blush text-2xl">
                  {c.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image_url} alt={c.label} className="h-full w-full object-cover" />
                  ) : (
                    c.emoji
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-ink">{c.label}</p>
                    <span className="rounded-full bg-cream px-2 py-0.5 text-[11px] text-ink/60 ring-1 ring-maroon/10">
                      /{c.slug}
                    </span>
                    {!c.is_active && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink/55">
                    Nav label: {c.nav_label} · Order #{c.sort_order}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={c.is_active ? "Hide category" : "Show category"}
                    title={c.is_active ? "Hide from storefront" : "Show on storefront"}
                    onClick={() => toggleActive(c)}
                    className="rounded-xl p-2 text-ink/55 transition hover:bg-blush hover:text-maroon"
                  >
                    {c.is_active ? <Eye size={17} /> : <EyeOff size={17} />}
                  </button>
                  <button
                    type="button"
                    aria-label="Edit category"
                    onClick={() => openEdit(c)}
                    className="rounded-xl p-2 text-maroon transition hover:bg-blush"
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete category"
                    onClick={() => setDel(c)}
                    className="rounded-xl p-2 text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
          onClick={() => !saving && setModalOpen(false)}
        >
          <form
            onSubmit={saveCategory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-maroon/10"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-ink">
                {editing ? "Edit Category" : "New Category"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-ink/45 hover:bg-blush hover:text-maroon"
              >
                <X size={18} />
              </button>
            </div>

            <label className="block space-y-1 text-sm">
              <span className="text-xs font-medium text-ink/65">Full Label</span>
              <input
                className="input"
                placeholder="e.g. Imitation Jewellery"
                value={form.label}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({
                    ...f,
                    label: val,
                    slug: editing ? f.slug : slugify(val),
                    nav_label: editing ? f.nav_label : val,
                  }));
                }}
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-sm">
                <span className="text-xs font-medium text-ink/65">Short Nav Label</span>
                <input
                  className="input"
                  placeholder="Jewellery"
                  value={form.nav_label}
                  onChange={(e) => setForm((f) => ({ ...f, nav_label: e.target.value }))}
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="text-xs font-medium text-ink/65">URL Slug</span>
                <input
                  className="input"
                  placeholder="jewellery"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-sm">
                <span className="text-xs font-medium text-ink/65">Emoji Icon</span>
                <input
                  className="input text-center text-lg"
                  value={form.emoji}
                  onChange={(e) => setForm((f) => ({ ...f, emoji: e.target.value }))}
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="text-xs font-medium text-ink/65">Sort Order</span>
                <input
                  type="number"
                  className="input"
                  value={form.sort_order}
                  onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))}
                />
              </label>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-ink/65">Category Cover Image (optional, replaces emoji)</p>
              <ImageUpload
                value={form.image_url ? [form.image_url] : []}
                onChange={(urls) => setForm((f) => ({ ...f, image_url: urls[0] ?? "" }))}
                maxFiles={1}
                folder="bleko-gallery/categories"
                hint="Recommended: 800 × 800 px (transparent PNG centered in card)"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-cream/70 p-3 text-sm font-medium text-ink">
              <input
                type="checkbox"
                className="h-4 w-4 accent-maroon"
                checked={form.is_active}
                onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              />
              Visible on Storefront
            </label>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                className="btn-outline flex-1"
                onClick={() => setModalOpen(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button className="btn-primary flex-1" disabled={saving}>
                {saving ? "Saving…" : editing ? "Save Changes" : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={!!del}
        title="Delete Category?"
        message={`Delete "${del?.label}"? Existing products in this category won't be deleted, but the category will be removed from navigation.`}
        confirmText="Delete Category"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}
