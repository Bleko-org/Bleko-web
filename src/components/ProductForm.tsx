"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ImageUpload from "./ImageUpload";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEFAULT_CATEGORIES } from "@/lib/data";
import type { Category, Product } from "@/lib/types";

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [f, setF] = useState({
    name: product?.name ?? "",
    category: product?.category ?? DEFAULT_CATEGORIES[0].slug,
    price: product?.price?.toString() ?? "",
    old_price: product?.old_price?.toString() ?? "",
    description: product?.description ?? "",
    specs: (product?.specs ?? []).join("\n"),
    featured: product?.featured ?? false,
    in_stock: product?.in_stock ?? true,
    images: product?.images ?? [],
  });
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase()
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) setCategories(data as Category[]);
      });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return toast.error("Enter a product name");
    if (!f.price || Number(f.price) <= 0) return toast.error("Enter a valid price");
    if (!isSupabaseConfigured) return toast.error("Connect Supabase in .env.local to save products");
    setBusy(true);
    const row = {
      name: f.name.trim(),
      category: f.category,
      price: Number(f.price),
      old_price: f.old_price ? Number(f.old_price) : null,
      description: f.description.trim(),
      specs: f.specs
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      featured: f.featured,
      in_stock: f.in_stock,
      images: f.images,
    };
    const q = product
      ? supabase().from("products").update(row).eq("id", product.id)
      : supabase().from("products").insert(row);
    const { error } = await q;
    setBusy(false);
    if (error) return toast.error(`Save failed: ${error.message}`);
    toast.success(product ? "Product updated successfully" : "Product added successfully");
    router.push("/admin/products");
    router.refresh();
  }

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <label className="block space-y-1.5 text-sm">
      <span className="text-xs font-medium text-ink/65">{label}</span>
      {children}
    </label>
  );

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5 rounded-2xl bg-white p-5 ring-1 ring-maroon/8 md:p-8">
      <Field label="Product Name">
        <input
          className="input"
          placeholder="e.g. Pearl Jhumka Earrings"
          value={f.name}
          onChange={(e) => set("name", e.target.value)}
        />
      </Field>

      <Field label="Category">
        <select className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.emoji} {c.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Selling Price (₹)">
          <input
            type="number"
            min="0"
            step="any"
            className="input"
            placeholder="599"
            value={f.price}
            onChange={(e) => set("price", e.target.value)}
          />
        </Field>
        <Field label="Original / MRP Price (₹, optional)">
          <input
            type="number"
            min="0"
            step="any"
            className="input"
            placeholder="799"
            value={f.old_price}
            onChange={(e) => set("old_price", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Description">
        <textarea
          rows={3}
          className="input"
          placeholder="Short description of the product..."
          value={f.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </Field>

      <Field label="Specifications (one per line)">
        <textarea
          rows={4}
          className="input"
          placeholder={"Material: Alloy\nFinish: Gold plated\nWeight: 18g"}
          value={f.specs}
          onChange={(e) => set("specs", e.target.value)}
        />
      </Field>

      <div>
        <p className="mb-1.5 text-xs font-medium text-ink/65">Product Images</p>
        <ImageUpload
          value={f.images}
          onChange={(v) => set("images", v)}
          folder="bleko-gallery/products"
          hint="Recommended: 1000 × 1000 px (1:1 square, PNG without background or studio photo)"
        />
      </div>

      <div className="flex flex-wrap gap-6 rounded-xl bg-cream/70 p-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 accent-maroon"
            checked={f.featured}
            onChange={(e) => set("featured", e.target.checked)}
          />
          Show in Trending Now
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 accent-maroon"
            checked={f.in_stock}
            onChange={(e) => set("in_stock", e.target.checked)}
          />
          In Stock
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving…" : product ? "Save Changes" : "Add Product"}
        </button>
        <button type="button" className="btn-outline" onClick={() => router.back()}>
          Cancel
        </button>
      </div>
    </form>
  );
}
