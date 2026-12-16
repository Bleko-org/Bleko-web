"use client";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreProvider";

export default function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, setCartOpen, toggleFavorite, isFavorite } = useStore();
  const fav = isFavorite(product.id);

  function buyNow() {
    addToCart(product, 1);
    setCartOpen(false);
    router.push("/checkout");
  }

  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        className="btn-outline flex-1 font-semibold"
        onClick={() => addToCart(product)}
      >
        Add to Bag
      </button>
      <button
        type="button"
        className="btn-primary flex-1 font-semibold"
        onClick={buyNow}
      >
        Buy Now
      </button>
      <button
        type="button"
        aria-label={fav ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={fav}
        onClick={() => toggleFavorite(product)}
        className={`btn-outline !px-4 ${fav ? "!bg-blush" : ""}`}
      >
        <Heart size={18} fill={fav ? "currentColor" : "none"} />
      </button>
    </div>
  );
}
