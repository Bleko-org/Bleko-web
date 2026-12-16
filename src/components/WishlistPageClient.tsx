"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "./StoreProvider";
import ProductGrid from "./ProductGrid";

export default function WishlistPageClient() {
  const { favorites } = useStore();

  return (
    <div className="container-x py-6 md:py-10">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-ink/60">
        <Link href="/" className="hover:text-maroon">Home</Link>
        <span>/</span>
        <span className="font-medium text-ink">Favorites</span>
      </nav>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-ink">
          Favorites <span className="font-sans text-base font-normal text-ink/55">({favorites.length})</span>
        </h1>
      </div>

      {favorites.length === 0 ? (
        <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-maroon/8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-maroon">
            <Heart size={28} />
          </div>
          <h2 className="font-serif text-2xl text-ink">No favorites yet</h2>
          <p className="mt-2 text-sm text-ink/60">Tap the heart icon on any product to save it here.</p>
          <Link href="/shop" className="btn-primary mt-6">
            Browse Collection
          </Link>
        </div>
      ) : (
        <ProductGrid products={favorites} />
      )}
    </div>
  );
}
