"use client";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { catEmoji, money } from "@/lib/site";
import { useStore } from "./StoreProvider";

export function Thumb({ p, className = "" }: { p: Pick<Product, "images" | "category" | "name">; className?: string }) {
  return p.images?.[0]
    ? (
      <div className="flex h-full w-full items-center justify-center bg-[#fbf6f4] p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.images[0]}
          alt={p.name}
          loading="lazy"
          decoding="async"
          className={`max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105 ${className}`}
        />
      </div>
    )
    : <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-blush to-[#efd0cc] text-5xl ${className}`}>{catEmoji(p.category)}</div>;
}

export default function ProductCard({ p }: { p: Product }) {
  const { addToCart, toggleFavorite, isFavorite } = useStore();
  const fav = isFavorite(p.id);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-maroon/5">
      <div className="relative aspect-square overflow-hidden bg-[#fbf6f4]">
        <Link href={`/product/${p.id}`} className="block h-full w-full"><Thumb p={p} /></Link>
        <button
          type="button"
          aria-label={fav ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={fav}
          onClick={() => toggleFavorite(p)}
          className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-maroon transition hover:scale-105 active:scale-95"
        >
          <Heart size={16} fill={fav ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link href={`/product/${p.id}`} className="line-clamp-2 min-h-[2.5rem] text-[13px] leading-snug">{p.name}</Link>
        <p className="font-semibold text-maroon">
          {money(p.price)}{" "}
          {p.old_price && <span className="ml-1 text-xs font-normal text-ink/40 line-through">{money(p.old_price)}</span>}
        </p>
        <button
          type="button"
          onClick={() => addToCart(p)}
          className="btn-primary mt-auto !rounded-lg !py-2 text-xs"
        >
          <ShoppingBag size={14} />Add to Bag
        </button>
      </div>
    </div>
  );
}
