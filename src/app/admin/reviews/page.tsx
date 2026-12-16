"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "@/components/ConfirmModal";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Product, ProductReview } from "@/lib/types";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [del, setDel] = useState<ProductReview | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      const client = supabase();
      const [revRes, prodRes] = await Promise.all([
        client
          .from("product_reviews")
          .select("*, products(name)")
          .order("created_at", { ascending: false }),
        client.from("products").select("id, name").order("name", { ascending: true }),
      ]);
      if (revRes.error) toast.error(`Could not load reviews: ${revRes.error.message}`);
      else setReviews((revRes.data as ProductReview[]) ?? []);
      if (!prodRes.error && prodRes.data) setProducts(prodRes.data as Product[]);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter((r) => {
      if (productFilter && r.product_id !== productFilter) return false;
      if (
        q &&
        !`${r.customer_name} ${r.comment} ${r.products?.name ?? ""}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, query, productFilter]);

  async function confirmDelete() {
    if (!del) return;
    setBusy(true);
    if (isSupabaseConfigured) {
      const { error } = await supabase().from("product_reviews").delete().eq("id", del.id);
      if (error) {
        setBusy(false);
        return toast.error(`Delete failed: ${error.message}`);
      }
    }
    setReviews((list) => list.filter((r) => r.id !== del.id));
    toast.success("Review deleted");
    setDel(null);
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">Moderation</p>
        <h1 className="font-serif text-3xl font-semibold text-ink">Product Reviews</h1>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-maroon/8 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by customer, comment or product..."
            className="input pl-10"
          />
        </div>
        <select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="input sm:w-60"
        >
          <option value="">All Products ({reviews.length})</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Review List */}
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-maroon/8">
        {loading ? (
          <p className="p-8 text-center text-sm text-ink/60">Loading reviews…</p>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Star size={28} className="mx-auto mb-2 text-maroon/35" />
            <p className="text-sm text-ink/60">No reviews found.</p>
          </div>
        ) : (
          <div className="divide-y divide-maroon/6">
            {filtered.map((r) => (
              <div key={r.id} className="flex items-start justify-between gap-4 p-4 transition hover:bg-cream/40">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink">{r.customer_name}</p>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                      {r.rating} <Star size={11} fill="currentColor" />
                    </span>
                    {r.products?.name && (
                      <Link
                        href={`/product/${r.product_id}`}
                        target="_blank"
                        className="rounded-full bg-blush px-2.5 py-0.5 text-[11px] font-medium text-maroon hover:underline"
                      >
                        {r.products.name}
                      </Link>
                    )}
                  </div>
                  <p className="text-sm text-ink/75">{r.comment}</p>
                  <p className="text-[11px] text-ink/45">
                    {new Date(r.created_at).toLocaleString("en-IN")}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Delete review"
                  onClick={() => setDel(r)}
                  className="shrink-0 rounded-xl p-2 text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!del}
        title="Delete Review?"
        message={`Remove the ${del?.rating}-star review by "${del?.customer_name}"?`}
        confirmText="Delete Review"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}
