"use client";
import { useState } from "react";
import { MessageSquarePlus, Star } from "lucide-react";
import { toast } from "sonner";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { ProductReview } from "@/lib/types";

export default function ProductReviews({
  productId,
  reviews,
  onAdded,
}: {
  productId: string;
  reviews: ProductReview[];
  onAdded: (review: ProductReview) => void;
}) {
  const [openForm, setOpenForm] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1)
      : null;

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error("Please enter your name");
    if (!comment.trim()) return toast.error("Please write a short review");
    setBusy(true);

    if (isSupabaseConfigured) {
      const { data, error } = await supabase()
        .from("product_reviews")
        .insert({
          product_id: productId,
          customer_name: name.trim(),
          rating,
          comment: comment.trim(),
        })
        .select()
        .single();
      setBusy(false);
      if (error) return toast.error(`Could not submit review: ${error.message}`);
      onAdded(data as ProductReview);
    } else {
      setBusy(false);
      onAdded({
        id: `local-${Date.now()}`,
        product_id: productId,
        customer_name: name.trim(),
        rating,
        comment: comment.trim(),
        created_at: new Date().toISOString(),
      });
    }

    setName("");
    setRating(5);
    setComment("");
    setOpenForm(false);
    toast.success("Thank you! Your review has been posted.");
  }

  return (
    <section id="reviews" className="mt-10 scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-maroon/8 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-maroon/10 pb-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-ink">Customer Reviews</h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-ink/65">
            {avg ? (
              <>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {avg} <Star size={12} fill="currentColor" />
                </span>
                <span>Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span>
              </>
            ) : (
              <span>No reviews yet — be the first to share your experience!</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpenForm((v) => !v)}
          className="btn-outline !py-2 text-xs"
        >
          <MessageSquarePlus size={15} />
          {openForm ? "Cancel" : "Write a Review"}
        </button>
      </div>

      {/* Add Review Form */}
      {openForm && (
        <form onSubmit={submitReview} className="mt-5 space-y-3 rounded-2xl bg-cream/70 p-4 ring-1 ring-maroon/10">
          <div>
            <p className="mb-1.5 text-xs font-medium text-ink/70">Your Rating</p>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`Rate ${star} stars`}
                  onClick={() => setRating(star)}
                  className="p-0.5 transition hover:scale-110"
                >
                  <Star
                    size={24}
                    className={star <= rating ? "text-amber-500" : "text-ink/20"}
                    fill={star <= rating ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
          </div>

          <input
            className="input"
            placeholder="Your name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <textarea
            rows={3}
            className="input"
            placeholder="How was the quality, finish, and delivery? *"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="flex justify-end">
            <button className="btn-primary !py-2 text-xs" disabled={busy}>
              {busy ? "Posting…" : "Submit Review"}
            </button>
          </div>
        </form>
      )}

      {/* Review List */}
      {reviews.length > 0 && (
        <div className="mt-5 divide-y divide-maroon/8">
          {reviews.map((r) => (
            <div key={r.id} className="py-4 first:pt-1 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-xs font-semibold text-maroon">
                    {r.customer_name.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{r.customer_name}</p>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          className={s <= r.rating ? "text-amber-500" : "text-ink/15"}
                          fill={s <= r.rating ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] text-ink/45">
                  {new Date(r.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink/80">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
