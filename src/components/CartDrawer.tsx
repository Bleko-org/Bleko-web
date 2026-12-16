"use client";
import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import { Thumb } from "./ProductCard";
import { money } from "@/lib/site";

export default function CartDrawer() {
  const { cart, cartCount, cartSubtotal, cartOpen, setCartOpen, updateQty, removeFromCart } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-ink/45 backdrop-blur-[1px] touch-none"
      onClick={() => setCartOpen(false)}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-[85%] max-w-md flex-col rounded-l-3xl bg-white shadow-2xl touch-auto sm:rounded-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-maroon/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag size={19} className="text-maroon" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              Your Bag <span className="text-sm font-sans font-normal text-ink/55">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={() => setCartOpen(false)}
            className="rounded-full p-1.5 text-ink/60 transition hover:bg-blush hover:text-maroon"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-maroon">
                <ShoppingBag size={28} />
              </div>
              <p className="font-serif text-lg font-semibold text-ink">Your bag is empty</p>
              <p className="mt-1 text-xs text-ink/60">Add your favourite jewellery, beauty &amp; gifts to get started.</p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-primary mt-5">
                Explore Shop
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="flex gap-3 rounded-2xl bg-cream/60 p-3 ring-1 ring-maroon/8"
                >
                  <Link
                    href={`/product/${product.id}`}
                    onClick={() => setCartOpen(false)}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white"
                  >
                    <Thumb p={product} className="!text-3xl" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${product.id}`}
                        onClick={() => setCartOpen(false)}
                        className="line-clamp-2 text-sm font-medium leading-snug text-ink hover:text-maroon"
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => removeFromCart(product.id)}
                        className="shrink-0 rounded-lg p-1 text-ink/40 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-sm font-semibold text-maroon">
                        {money(Number(product.price) * qty)}
                      </p>
                      <div className="inline-flex items-center rounded-full bg-white ring-1 ring-maroon/15">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateQty(product.id, qty - 1)}
                          className="p-1.5 text-ink/70 hover:text-maroon"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold text-ink">{qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQty(product.id, qty + 1)}
                          className="p-1.5 text-ink/70 hover:text-maroon"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="space-y-3 border-t border-maroon/10 bg-white p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink/70">Subtotal</span>
              <span className="font-serif text-xl font-semibold text-maroon">{money(cartSubtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="btn-outline w-full text-center"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="btn-primary w-full"
              >
                Checkout
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
