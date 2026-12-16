"use client";
import { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "./StoreProvider";
import { Thumb } from "./ProductCard";
import { money } from "@/lib/site";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

const INDIAN_STATES = [
  "Kerala",
  "Tamil Nadu",
  "Karnataka",
  "Maharashtra",
  "Delhi",
  "Gujarat",
  "Telangana",
  "Andhra Pradesh",
  "West Bengal",
  "Uttar Pradesh",
  "Rajasthan",
  "Punjab",
  "Haryana",
  "Madhya Pradesh",
  "Bihar",
  "Odisha",
  "Assam",
  "Goa",
  "Jharkhand",
  "Chhattisgarh",
  "Uttarakhand",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Puducherry",
  "Chandigarh",
  "Other",
];

const FREE_SHIPPING_MIN = 499;
const SHIPPING_FEE = 49;

type OrderSuccess = {
  orderNumber: string;
  paymentMethod: "razorpay" | "cod";
  paymentId?: string;
  total: number;
  customerName: string;
  demo?: boolean;
};

export default function CheckoutClient() {
  const { cart, cartCount, cartSubtotal, clearCart } = useStore();
  const [razorpayReady, setRazorpayReady] = useState(false);

  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "Kerala",
    pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<OrderSuccess | null>(null);

  const shipping = cartSubtotal >= FREE_SHIPPING_MIN || cartSubtotal === 0 ? 0 : SHIPPING_FEE;
  const total = cartSubtotal + shipping;
  const set = (k: keyof typeof form, v: string) => setForm((s) => ({ ...s, [k]: v }));

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return toast.error("Your bag is empty");

    const cleanPhone = form.phone.replace(/\D/g, "").slice(-10);
    if (!form.customer_name.trim()) return toast.error("Enter your full name");
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) return toast.error("Enter a valid 10-digit Indian mobile number");
    if (!form.address.trim() || !form.city.trim()) return toast.error("Enter your delivery address and city");
    if (!/^\d{6}$/.test(form.pincode.trim())) return toast.error("Enter a valid 6-digit PIN code");

    setBusy(true);
    const items = cart.map(({ product, qty }) => ({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      qty,
      image: product.images?.[0] ?? "",
    }));

    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          phone: cleanPhone,
          items,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBusy(false);
        return toast.error(data.error || "Could not start checkout");
      }

      // Cash on Delivery
      if (data.mode === "cod") {
        clearCart();
        setSuccess({
          orderNumber: data.orderNumber,
          paymentMethod: "cod",
          total: data.total,
          customerName: form.customer_name.trim(),
        });
        toast.success("Order placed successfully!");
        setBusy(false);
        return;
      }

      // Demo mode (when Razorpay keys are not yet added to .env.local)
      if (data.mode === "demo") {
        const verifyRes = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            demo: true,
            order_number: data.orderNumber,
            ...form,
            phone: cleanPhone,
            items,
            subtotal: data.subtotal,
            shipping: data.shipping,
            total: data.total,
          }),
        });
        const verifyJson = await verifyRes.json();
        setBusy(false);
        if (!verifyRes.ok) return toast.error(verifyJson.error || "Order failed");
        clearCart();
        setSuccess({
          orderNumber: data.orderNumber,
          paymentMethod: "razorpay",
          paymentId: verifyJson.paymentId,
          total: data.total,
          customerName: form.customer_name.trim(),
          demo: true,
        });
        toast.success("Test order confirmed!");
        return;
      }

      // Live / Test Razorpay Checkout Popup
      if (!window.Razorpay) {
        setBusy(false);
        return toast.error("Razorpay is still loading. Please try again in a second.");
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "BLEKO GALLERY",
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: form.customer_name.trim(),
          email: form.email.trim() || undefined,
          contact: cleanPhone,
        },
        theme: { color: "#6b1d3a" },
        modal: {
          ondismiss: () => {
            setBusy(false);
            toast.info("Payment cancelled");
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...response,
              order_number: data.orderNumber,
              ...form,
              phone: cleanPhone,
              items,
              subtotal: data.subtotal,
              shipping: data.shipping,
              total: data.total,
            }),
          });
          const verifyJson = await verifyRes.json();
          setBusy(false);
          if (!verifyRes.ok) {
            return toast.error(verifyJson.error || "Payment verification failed");
          }
          clearCart();
          setSuccess({
            orderNumber: data.orderNumber,
            paymentMethod: "razorpay",
            paymentId: response.razorpay_payment_id,
            total: data.total,
            customerName: form.customer_name.trim(),
          });
          toast.success("Payment successful! Order confirmed.");
        },
      });

      rzp.on("payment.failed", (resp) => {
        setBusy(false);
        toast.error(resp?.error?.description || "Payment failed. Please try again.");
      });

      rzp.open();
    } catch {
      setBusy(false);
      toast.error("Network error. Please try again.");
    }
  }

  if (success) {
    return (
      <div className="container-x py-10 md:py-16">
        <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-maroon/10">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={34} />
          </div>
          <p className="text-xs font-semibold tracking-widest text-maroon uppercase">Order Confirmed</p>
          <h1 className="mt-2 font-serif text-3xl text-ink">Thank you, {success.customerName}!</h1>
          <p className="mt-2 text-sm text-ink/65">
            Your order <span className="font-semibold text-ink">{success.orderNumber}</span> has been received.
          </p>

          <div className="mt-6 space-y-2 rounded-2xl bg-cream p-4 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-ink/60">Order ID</span>
              <span className="font-semibold text-ink">{success.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/60">Payment</span>
              <span className="font-semibold text-ink">
                {success.paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online (Razorpay)"}
              </span>
            </div>
            {success.paymentId && (
              <div className="flex justify-between">
                <span className="text-ink/60">Payment Ref</span>
                <span className="font-mono text-xs text-ink/80">{success.paymentId}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-maroon/10 pt-2">
              <span className="font-medium text-ink">Total</span>
              <span className="font-serif text-lg font-semibold text-maroon">{money(success.total)}</span>
            </div>
          </div>

          {success.demo && (
            <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Demo Payment Mode: Add your free Razorpay Test Keys to <code>.env.local</code> to open the live Razorpay UPI/Card popup.
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="btn-primary flex-1">
              Continue Shopping
            </Link>
            <Link href="/" className="btn-outline flex-1">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container-x py-12">
        <div className="mx-auto max-w-md rounded-3xl bg-white p-10 text-center ring-1 ring-maroon/8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-maroon">
            <ShoppingBag size={28} />
          </div>
          <h1 className="font-serif text-2xl text-ink">Your bag is empty</h1>
          <p className="mt-2 text-sm text-ink/60">Add items to your bag before checking out.</p>
          <Link href="/shop" className="btn-primary mt-6">
            Explore Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayReady(true)}
      />

      <div className="container-x py-5 pb-28 md:py-10 md:pb-12">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-ink/60">
          <Link href="/" className="hover:text-maroon">Home</Link>
          <span>/</span>
          <Link href="/cart" className="hover:text-maroon">Bag</Link>
          <span>/</span>
          <span className="font-medium text-ink">Checkout</span>
        </nav>

        <h1 className="mb-6 font-serif text-3xl text-ink">Fast Checkout</h1>

        <form onSubmit={handleCheckout} className="grid gap-6 lg:grid-cols-12">
          {/* Left: Delivery & Payment */}
          <div className="space-y-5 lg:col-span-7">
            {/* Contact */}
            <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-maroon/8">
              <h2 className="font-serif text-xl text-ink">1. Contact Details</h2>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block space-y-1 text-sm">
                  <span className="text-xs font-medium text-ink/65">Full Name *</span>
                  <input
                    required
                    className="input"
                    placeholder="e.g. Ananya Nair"
                    value={form.customer_name}
                    onChange={(e) => set("customer_name", e.target.value)}
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="text-xs font-medium text-ink/65">Mobile Number (+91) *</span>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className="input"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                  />
                </label>
              </div>
              <label className="block space-y-1 text-sm">
                <span className="text-xs font-medium text-ink/65">Email (for order receipt, optional)</span>
                <input
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              </label>
            </section>

            {/* Delivery Address */}
            <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-maroon/8">
              <h2 className="font-serif text-xl text-ink">2. Delivery Address</h2>
              <label className="block space-y-1 text-sm">
                <span className="text-xs font-medium text-ink/65">House / Flat, Street, Landmark *</span>
                <textarea
                  required
                  rows={2}
                  className="input"
                  placeholder="House no., building, street, area"
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                />
              </label>
              <div className="grid gap-3.5 sm:grid-cols-3">
                <label className="block space-y-1 text-sm">
                  <span className="text-xs font-medium text-ink/65">PIN Code *</span>
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    className="input"
                    placeholder="682001"
                    value={form.pincode}
                    onChange={(e) => set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="text-xs font-medium text-ink/65">City / Town *</span>
                  <input
                    required
                    className="input"
                    placeholder="Kochi"
                    value={form.city}
                    onChange={(e) => set("city", e.target.value)}
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="text-xs font-medium text-ink/65">State *</span>
                  <select
                    className="input"
                    value={form.state}
                    onChange={(e) => set("state", e.target.value)}
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* Payment Method */}
            <section className="space-y-3 rounded-2xl bg-white p-5 ring-1 ring-maroon/8">
              <h2 className="font-serif text-xl text-ink">3. Payment Method</h2>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "razorpay"
                    ? "border-maroon bg-blush/35 ring-1 ring-maroon"
                    : "border-maroon/15 hover:border-maroon/40"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "razorpay"}
                  onChange={() => setPaymentMethod("razorpay")}
                  className="mt-1 accent-maroon"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CreditCard size={17} className="text-maroon" />
                    <span className="text-sm font-semibold text-ink">UPI / Cards / Netbanking (Razorpay)</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Instant
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink/60">
                    Pay securely with GPay, PhonePe, Paytm UPI, Debit/Credit Cards, or Netbanking.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "cod"
                    ? "border-maroon bg-blush/35 ring-1 ring-maroon"
                    : "border-maroon/15 hover:border-maroon/40"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-maroon"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Wallet size={17} className="text-maroon" />
                    <span className="text-sm font-semibold text-ink">Cash on Delivery (COD)</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/60">Pay in cash or UPI when your order is delivered.</p>
                </div>
              </label>
            </section>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4 rounded-3xl bg-white p-5 ring-1 ring-maroon/8 md:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-ink">Order Summary</h2>
                <span className="text-xs text-ink/55">{cartCount} items</span>
              </div>

              <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                {cart.map(({ product, qty }) => (
                  <div key={product.id} className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-maroon/8">
                      <Thumb p={product} className="!text-xl" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                      <p className="text-xs text-ink/55">Qty {qty} × {money(product.price)}</p>
                    </div>
                    <p className="text-sm font-semibold text-maroon">
                      {money(Number(product.price) * qty)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-maroon/10 pt-4 text-sm">
                <div className="flex justify-between text-ink/70">
                  <span>Subtotal</span>
                  <span>{money(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-ink/70">
                  <span>Shipping</span>
                  {shipping === 0 ? (
                    <span className="font-medium text-emerald-700">FREE</span>
                  ) : (
                    <span>{money(shipping)}</span>
                  )}
                </div>
                {shipping > 0 && (
                  <p className="rounded-xl bg-blush/50 px-3 py-1.5 text-[11px] text-maroon">
                    Add {money(FREE_SHIPPING_MIN - cartSubtotal)} more for FREE delivery!
                  </p>
                )}
                <div className="flex items-center justify-between border-t border-maroon/10 pt-3">
                  <span className="font-semibold text-ink">Total Payable</span>
                  <span className="font-serif text-2xl font-semibold text-maroon">{money(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="btn-primary hidden w-full py-3.5 text-sm md:inline-flex"
              >
                {busy ? <Loader2 size={17} className="animate-spin" /> : <Lock size={16} />}
                {busy
                  ? "Processing…"
                  : paymentMethod === "cod"
                  ? `Place COD Order · ${money(total)}`
                  : `Pay ${money(total)} Securely`}
              </button>

              <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-ink/55">
                <span className="flex items-center gap-1"><ShieldCheck size={13} className="text-maroon" />100% Secure</span>
                <span className="flex items-center gap-1"><Truck size={13} className="text-maroon" />Fast Pan-India Delivery</span>
              </div>
              {razorpayReady && <span className="sr-only">Razorpay ready</span>}
            </div>
          </div>

          {/* Sticky Mobile Pay Bar */}
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-maroon/10 bg-white/95 p-3 backdrop-blur md:hidden">
            <div className="container-x flex items-center justify-between gap-3 !px-1">
              <div>
                <p className="text-[11px] text-ink/55">Total Payable</p>
                <p className="font-serif text-xl font-semibold text-maroon">{money(total)}</p>
              </div>
              <button type="submit" disabled={busy} className="btn-primary flex-1 py-3">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
                {busy
                  ? "Processing…"
                  : paymentMethod === "cod"
                  ? "Place Order"
                  : "Pay Securely"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
