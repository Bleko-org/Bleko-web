"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Heart,
  RotateCcw,
  Share2,
  ShieldCheck,
  Star,
  Tag,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { Product, ProductReview } from "@/lib/types";
import { catEmoji, money } from "@/lib/site";
import { useStore } from "./StoreProvider";
import ProductReviews from "./ProductReviews";

export default function ProductDetailClient({
  product,
  categoryLabel,
  initialReviews,
}: {
  product: Product;
  categoryLabel: string;
  initialReviews: ProductReview[];
}) {
  const router = useRouter();
  const { addToCart, setCartOpen, toggleFavorite, isFavorite } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const inlineCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = inlineCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const fav = isFavorite(product.id);
  const images = product.images?.length ? product.images : [];
  const activeImg = images[activeIdx] ?? images[0];

  const price = Number(product.price);
  const oldPrice = product.old_price ? Number(product.old_price) : null;
  const hasDiscount = !!oldPrice && oldPrice > price;
  const discountPct = hasDiscount ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const savings = hasDiscount ? oldPrice - price : 0;

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1)
      : null;

  function buyNow() {
    addToCart(product, 1);
    setCartOpen(false);
    router.push("/checkout");
  }

  async function shareProduct() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Product link copied!");
    } catch {}
  }

  return (
    <>
      <div className="container-x pt-3 pb-6 md:py-8">
        {/* Compact Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-1.5 overflow-hidden text-xs text-ink/60"
        >
          <Link href="/" className="shrink-0 hover:text-maroon">Home</Link>
          <span>/</span>
          <Link href={`/category/${product.category}`} className="shrink-0 hover:text-maroon">
            {categoryLabel}
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-ink">{product.name}</span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid gap-6 md:grid-cols-12 md:gap-10">
          {/* Left: Product Image Gallery */}
          <div className="md:col-span-6 lg:col-span-6">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#fbf6f4] ring-1 ring-maroon/8 md:sticky md:top-24 md:rounded-3xl">
              {activeImg ? (
                <div className="flex h-full w-full items-center justify-center p-5 sm:p-8">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeImg}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush to-[#efd0cc] text-7xl">
                  {catEmoji(product.category)}
                </div>
              )}

              {/* Discount Pill (Top-Left) */}
              {hasDiscount && (
                <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                  {discountPct}% OFF
                </span>
              )}

              {/* Compact Favorite & Share Icons (Top-Right) */}
              <div className="absolute right-3 top-3 flex flex-col gap-2">
                <button
                  type="button"
                  aria-label={fav ? "Remove from favorites" : "Add to favorites"}
                  aria-pressed={fav}
                  onClick={() => toggleFavorite(product)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-maroon shadow-sm ring-1 ring-maroon/10 transition hover:scale-105 active:scale-95"
                >
                  <Heart size={18} fill={fav ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  aria-label="Share product"
                  onClick={shareProduct}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink/70 shadow-sm ring-1 ring-maroon/10 transition hover:text-maroon active:scale-95"
                >
                  <Share2 size={17} />
                </button>
              </div>
            </div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#fbf6f4] p-1.5 transition sm:h-20 sm:w-20 ${
                      activeIdx === i
                        ? "ring-2 ring-maroon"
                        : "ring-1 ring-maroon/10 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Price, Offers, Title, Trust Badges & Details */}
          <div className="space-y-4 md:col-span-6 lg:col-span-6">
            {/* Category + Rating Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/category/${product.category}`}
                className="rounded-full bg-blush px-3 py-1 text-[11px] font-medium text-maroon"
              >
                {categoryLabel}
              </Link>
              <a
                href="#reviews"
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-maroon/10 hover:ring-maroon/30"
              >
                <Star size={13} className="text-amber-500" fill="currentColor" />
                {avgRating ? (
                  <>
                    <span>{avgRating}</span>
                    <span className="text-ink/50">({reviews.length})</span>
                  </>
                ) : (
                  <span className="text-ink/60">Write a review</span>
                )}
              </a>
            </div>

            {/* Product Title (desktop only — mobile already shows name in top breadcrumb) */}
            <h1 className="hidden font-serif text-2xl font-semibold leading-snug text-ink sm:text-3xl md:block md:text-4xl">
              {product.name}
            </h1>

            {/* High-Priority Price & Offer Card */}
            <div className="rounded-2xl bg-white p-4 ring-1 ring-maroon/10">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-bold text-maroon sm:text-3xl">{money(price)}</span>
                {hasDiscount && oldPrice && (
                  <>
                    <span className="text-sm text-ink/45 line-through">MRP {money(oldPrice)}</span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      Save {money(savings)} ({discountPct}% OFF)
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-[11px] text-ink/55">Inclusive of all taxes · In stock &amp; ready to ship</p>

              {/* Indian Offer Strip */}
              <div className="mt-3 flex flex-wrap gap-2 border-t border-maroon/8 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-cream px-2.5 py-1 font-medium text-maroon">
                  <Tag size={13} />
                  Free Delivery above ₹499
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50/80 px-2.5 py-1 font-medium text-emerald-800">
                  <Wallet size={13} />
                  Cash on Delivery Available
                </span>
              </div>
            </div>

            {/* Inline Action Buttons (shown right below Price & Offer on both mobile and desktop) */}
            <div ref={inlineCtaRef} className="flex gap-2.5 pt-1 md:gap-3">
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="btn-outline flex-1 py-3 text-sm font-semibold md:py-3.5"
              >
                Add to Bag
              </button>
              <button
                type="button"
                onClick={buyNow}
                className="btn-primary flex-1 py-3 text-sm font-semibold md:py-3.5"
              >
                Buy Now
              </button>
            </div>

            {/* Trust Grid */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-3.5 text-center ring-1 ring-maroon/8">
              <div className="flex flex-col items-center gap-1">
                <Truck size={18} className="text-maroon" />
                <span className="text-[11px] font-medium text-ink">Fast Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1 border-x border-maroon/10">
                <RotateCcw size={18} className="text-maroon" />
                <span className="text-[11px] font-medium text-ink">Easy Returns</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck size={18} className="text-maroon" />
                <span className="text-[11px] font-medium text-ink">Quality Checked</span>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="rounded-2xl bg-white p-4 ring-1 ring-maroon/8">
                <h2 className="font-serif text-base font-semibold text-ink">About this item</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{product.description}</p>
              </div>
            )}

            {/* Specifications */}
            {product.specs?.length > 0 && (
              <div className="rounded-2xl bg-white p-4 ring-1 ring-maroon/8">
                <h2 className="font-serif text-base font-semibold text-ink">Highlights &amp; Details</h2>
                <ul className="mt-2 space-y-1.5 text-sm text-ink/80">
                  {product.specs.map((s) => (
                    <li key={s} className="flex items-start gap-2">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-maroon" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews Section */}
        <ProductReviews
          productId={product.id}
          reviews={reviews}
          onAdded={(r) => setReviews((prev) => [r, ...prev])}
        />
      </div>

      {/* Sticky Mobile Bottom CTA Bar (appears only when inline buttons scroll out of view) */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-maroon/12 bg-white/95 p-3 shadow-[0_-4px_20px_rgba(42,26,32,0.08)] backdrop-blur transition-all duration-200 md:hidden ${
          showStickyBar
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-full opacity-0"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="btn-outline flex-1 py-3 text-sm font-semibold"
          >
            Add to Bag
          </button>
          <button
            type="button"
            onClick={buyNow}
            className="btn-primary flex-1 py-3 text-sm font-semibold"
          >
            Buy Now
          </button>
        </div>
      </div>
    </>
  );
}
