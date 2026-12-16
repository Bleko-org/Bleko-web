"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "./StoreProvider";
import { Thumb } from "./ProductCard";
import { money } from "@/lib/site";

export default function CartPageClient() {
  const { cart, cartCount, cartSubtotal, updateQty, removeFromCart, clearCart } = useStore();
  const shipping = cartSubtotal >= 499 || cartSubtotal === 0 ? 0 : 49;
  const total = cartSubtotal + shipping;

  return (
    <div className="container-x py-6 md:py-10">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-ink/60">
        <Link href="/" className="hover:text-maroon">Home</Link>
        <span>/</span>
        <span className="font-medium text-ink">Shopping Bag</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold text-ink">
          Shopping Bag <span className="font-sans text-base font-normal text-ink/55">({cartCount} items)</span>
        </h1>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-red-600 hover:underline"
          >
            Clear bag
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-maroon/8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-maroon">
            <ShoppingBag size={28} />
          </div>
          <h2 className="font-serif text-2xl text-ink">Your bag is empty</h2>
          <p className="mt-2 text-sm text-ink/60">Looks like you haven&apos;t added anything to your bag yet.</p>
          <Link href="/shop" className="btn-primary mt-6">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.map(({ product, qty }) => (
              <div
                key={product.id}
                className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-maroon/8"
              >
                <Link
                  href={`/product/${product.id}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream"
                >
                  <Thumb p={product} className="!text-3xl" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/product/${product.id}`}
                        className="text-sm font-semibold text-ink hover:text-maroon sm:text-base"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink/55">
                        {money(product.price)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => removeFromCart(product.id)}
                      className="rounded-xl p-2 text-ink/40 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full bg-cream ring-1 ring-maroon/15">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQty(product.id, qty - 1)}
                        className="p-2 text-ink/70 hover:text-maroon"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-ink">{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQty(product.id, qty + 1)}
                        className="p-2 text-ink/70 hover:text-maroon"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="text-base font-semibold text-maroon">
                      {money(Number(product.price) * qty)}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-maroon hover:underline">
              <ArrowLeft size={16} />
              Continue Shopping
            </Link>
          </div>

          {/* Summary */}
          <div className="h-fit rounded-3xl bg-white p-6 ring-1 ring-maroon/8">
            <h2 className="font-serif text-xl font-semibold text-ink">Order Summary</h2>
            <div className="mt-4 space-y-2.5 border-b border-maroon/10 pb-4 text-sm">
              <div className="flex justify-between text-ink/70">
                <span>Items ({cartCount})</span>
                <span>{money(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-ink/70">
                <span>Delivery</span>
                {shipping === 0 ? (
                  <span className="font-medium text-emerald-700">FREE</span>
                ) : (
                  <span>{money(shipping)}</span>
                )}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Total</span>
              <span className="font-serif text-2xl font-semibold text-maroon">{money(total)}</span>
            </div>
            <Link href="/checkout" className="btn-primary mt-6 w-full py-3">
              Proceed to Checkout
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
