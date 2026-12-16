"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "@/components/ConfirmModal";
import { Thumb } from "@/components/ProductCard";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEFAULT_CATEGORIES } from "@/lib/data";
import { money } from "@/lib/site";
import type { Category, Product } from "@/lib/types";
import { SEED_PRODUCTS } from "@/lib/seed";

export default function AdminProducts() {
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [del, setDel] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setItems(SEED_PRODUCTS);
        setLoading(false);
        return;
      }
      const client = supabase();
      const [prodRes, catRes] = await Promise.all([
        client.from("products").select("*").order("created_at", { ascending: false }),
        client.from("categories").select("*").order("sort_order", { ascending: true }),
      ]);
      if (prodRes.error) toast.error(`Could not load products: ${prodRes.error.message}`);
      else setItems((prodRes.data as Product[]) ?? []);
      if (!catRes.error && catRes.data && catRes.data.length > 0) {
        setCategories(catRes.data as Category[]);
      }
      setLoading(false);
    }
    load();
  }, []);

  const catName = (slug: string) => categories.find((c) => c.slug === slug)?.nav_label ?? slug;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      if (catFilter && p.category !== catFilter) return false;
      if (q && !`${p.name} ${p.description} ${catName(p.category)}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, query, catFilter, categories]);

  async function toggleFeatured(p: Product) {
    const next = !p.featured;
    if (isSupabaseConfigured) {
      const { error } = await supabase().from("products").update({ featured: next }).eq("id", p.id);
      if (error) return toast.error(`Update failed: ${error.message}`);
    }
    setItems((list) => list.map((x) => (x.id === p.id ? { ...x, featured: next } : x)));
    toast.success(next ? `"${p.name}" marked as Trending` : `"${p.name}" removed from Trending`);
  }

  async function confirmDelete() {
    if (!del) return;
    setBusy(true);
    if (isSupabaseConfigured) {
      const { error } = await supabase().from("products").delete().eq("id", del.id);
      if (error) {
        setBusy(false);
        return toast.error(`Delete failed: ${error.message}`);
      }
    }
    setItems((l) => l.filter((i) => i.id !== del.id));
    toast.success(`"${del.name}" deleted`);
    setDel(null);
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">Catalog</p>
          <h1 className="font-serif text-3xl font-semibold text-ink">Products</h1>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-maroon/8 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products by name or description..."
            className="input pl-10"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="input sm:w-52"
        >
          <option value="">All Categories ({items.length})</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.emoji} {c.nav_label}
            </option>
          ))}
        </select>
      </div>

      {/* Product List */}
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-maroon/8">
        {loading ? (
          <p className="p-8 text-center text-sm text-ink/60">Loading products…</p>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-ink/60">
              {items.length === 0 ? "No products yet. Add your first product." : "No products match your search."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-maroon/6">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 p-3.5 transition hover:bg-cream/40 sm:gap-4 sm:p-4"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-maroon/10">
                  <Thumb p={p} className="!text-2xl" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                    {p.featured && (
                      <span className="rounded-full bg-blush px-2 py-0.5 text-[10px] font-semibold text-maroon">
                        Trending
                      </span>
                    )}
                    {p.in_stock === false && (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                        Out of Stock
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink/60">
                    {catName(p.category)} · <span className="font-semibold text-maroon">{money(p.price)}</span>
                    {p.old_price && (
                      <span className="ml-1.5 text-ink/40 line-through">{money(p.old_price)}</span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Toggle featured"
                    title={p.featured ? "Remove from Trending" : "Mark as Trending"}
                    onClick={() => toggleFeatured(p)}
                    className={`rounded-xl p-2 transition ${
                      p.featured
                        ? "bg-amber-50 text-amber-500 hover:bg-amber-100"
                        : "text-ink/35 hover:bg-blush hover:text-maroon"
                    }`}
                  >
                    <Star size={17} fill={p.featured ? "currentColor" : "none"} />
                  </button>
                  <Link
                    href={`/admin/products/${p.id}`}
                    aria-label="Edit"
                    className="rounded-xl p-2 text-maroon transition hover:bg-blush"
                  >
                    <Pencil size={17} />
                  </Link>
                  <button
                    type="button"
                    aria-label="Delete"
                    onClick={() => setDel(p)}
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

      <ConfirmModal
        open={!!del}
        title="Delete Product?"
        message={`Are you sure you want to delete "${del?.name}"? It will be permanently removed from your storefront.`}
        confirmText="Delete Product"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}
