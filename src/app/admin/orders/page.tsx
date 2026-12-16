"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "@/components/ConfirmModal";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { money } from "@/lib/site";
import type { Order } from "@/lib/types";

const ORDER_STATUSES: Order["order_status"][] = [
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [del, setDel] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase()
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) toast.error(`Could not load orders: ${error.message}`);
      else setOrders((data as Order[]) ?? []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter && o.order_status !== statusFilter) return false;
      if (q && !`${o.order_number} ${o.customer_name} ${o.phone} ${o.city}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [orders, query, statusFilter]);

  async function updateStatus(order: Order, next: Order["order_status"]) {
    if (isSupabaseConfigured) {
      const { error } = await supabase().from("orders").update({ order_status: next }).eq("id", order.id);
      if (error) return toast.error(`Update failed: ${error.message}`);
    }
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, order_status: next } : o)));
    toast.success(`${order.order_number} marked as ${next}`);
  }

  async function confirmDelete() {
    if (!del) return;
    setBusy(true);
    if (isSupabaseConfigured) {
      const { error } = await supabase().from("orders").delete().eq("id", del.id);
      if (error) {
        setBusy(false);
        return toast.error(`Delete failed: ${error.message}`);
      }
    }
    setOrders((list) => list.filter((o) => o.id !== del.id));
    toast.success(`Order ${del.order_number} deleted`);
    setDel(null);
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">Sales</p>
        <h1 className="font-serif text-3xl font-semibold text-ink">Orders</h1>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-maroon/8 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by order ID, customer name, phone or city..."
            className="input pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input sm:w-48"
        >
          <option value="">All Statuses ({orders.length})</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st} className="capitalize">
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-ink/60 ring-1 ring-maroon/8">
            Loading orders…
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-maroon/8">
            <ShoppingBag size={28} className="mx-auto mb-2 text-maroon/40" />
            <p className="text-sm text-ink/60">No orders yet.</p>
          </div>
        ) : (
          filtered.map((o) => (
            <div key={o.id} className="rounded-2xl bg-white p-5 ring-1 ring-maroon/8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-maroon/8 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-lg font-semibold text-ink">{o.order_number}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        o.payment_status === "paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {o.payment_status === "paid" ? "Paid (Razorpay)" : "COD"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink/55">
                    {new Date(o.created_at).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={o.order_status}
                    onChange={(e) => updateStatus(o, e.target.value as Order["order_status"])}
                    className="rounded-xl border border-maroon/20 bg-cream px-3 py-1.5 text-xs font-medium capitalize text-ink outline-none focus:border-maroon"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.charAt(0).toUpperCase() + st.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Delete order"
                    onClick={() => setDel(o)}
                    className="rounded-xl p-2 text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-4 text-sm md:grid-cols-2">
                <div>
                  <p className="font-semibold text-ink">{o.customer_name}</p>
                  <p className="text-xs text-ink/70">+91 {o.phone}{o.email ? ` · ${o.email}` : ""}</p>
                  <p className="mt-1 text-xs text-ink/65">
                    {o.address}, {o.city}, {o.state} - {o.pincode}
                  </p>
                </div>
                <div className="space-y-1">
                  {o.items.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="flex justify-between text-xs text-ink/75">
                      <span>{item.name} × {item.qty}</span>
                      <span className="font-medium">{money(item.price * item.qty)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-maroon/8 pt-1.5 text-sm font-semibold text-maroon">
                    <span>Total</span>
                    <span>{money(o.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={!!del}
        title="Delete Order?"
        message={`Permanently delete order ${del?.order_number} from ${del?.customer_name}?`}
        confirmText="Delete Order"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}
