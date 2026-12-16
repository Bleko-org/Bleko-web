"use client";
import { useEffect, useState } from "react";
import { Check, Copy, Mail, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "@/components/ConfirmModal";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Inquiry, NewsletterSubscriber } from "@/lib/types";

export default function AdminMessages() {
  const [tab, setTab] = useState<"inquiries" | "subscribers">("inquiries");
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [delTarget, setDelTarget] = useState<{ type: "inquiry" | "subscriber"; id: string; label: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      const client = supabase();
      const [inqRes, subRes] = await Promise.all([
        client.from("inquiries").select("*").order("created_at", { ascending: false }),
        client.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
      ]);
      if (inqRes.error) toast.error(`Inquiries: ${inqRes.error.message}`);
      else setInquiries((inqRes.data as Inquiry[]) ?? []);
      if (subRes.error) toast.error(`Subscribers: ${subRes.error.message}`);
      else setSubscribers((subRes.data as NewsletterSubscriber[]) ?? []);
      setLoading(false);
    }
    load();
  }, []);

  async function toggleRead(inq: Inquiry) {
    const next = !inq.is_read;
    if (isSupabaseConfigured) {
      const { error } = await supabase().from("inquiries").update({ is_read: next }).eq("id", inq.id);
      if (error) return toast.error(`Update failed: ${error.message}`);
    }
    setInquiries((list) => list.map((x) => (x.id === inq.id ? { ...x, is_read: next } : x)));
    toast.success(next ? "Marked as read" : "Marked as unread");
  }

  async function confirmDelete() {
    if (!delTarget) return;
    setBusy(true);
    const table = delTarget.type === "inquiry" ? "inquiries" : "newsletter_subscribers";
    if (isSupabaseConfigured) {
      const { error } = await supabase().from(table).delete().eq("id", delTarget.id);
      if (error) {
        setBusy(false);
        return toast.error(`Delete failed: ${error.message}`);
      }
    }
    if (delTarget.type === "inquiry") {
      setInquiries((list) => list.filter((x) => x.id !== delTarget.id));
    } else {
      setSubscribers((list) => list.filter((x) => x.id !== delTarget.id));
    }
    toast.success("Deleted successfully");
    setDelTarget(null);
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">Inbox</p>
        <h1 className="font-serif text-3xl font-semibold text-ink">Messages &amp; Subscribers</h1>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("inquiries")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
            tab === "inquiries" ? "bg-maroon text-white" : "bg-white text-ink/75 ring-1 ring-maroon/12 hover:text-maroon"
          }`}
        >
          <Mail size={15} />
          Contact Inquiries ({inquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("subscribers")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
            tab === "subscribers" ? "bg-maroon text-white" : "bg-white text-ink/75 ring-1 ring-maroon/12 hover:text-maroon"
          }`}
        >
          <Users size={15} />
          Newsletter ({subscribers.length})
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-sm text-ink/60 ring-1 ring-maroon/8">Loading…</div>
      ) : tab === "inquiries" ? (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-maroon/8">
          {inquiries.length === 0 ? (
            <p className="p-10 text-center text-sm text-ink/60">No contact inquiries yet.</p>
          ) : (
            <div className="divide-y divide-maroon/6">
              {inquiries.map((inq) => (
                <div key={inq.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{inq.name}</p>
                      {!inq.is_read && (
                        <span className="rounded-full bg-maroon px-2 py-0.5 text-[10px] font-semibold text-white">
                          New
                        </span>
                      )}
                      <span className="text-xs text-ink/50">{inq.email}</span>
                    </div>
                    <p className="text-sm text-ink/75">{inq.message}</p>
                    <p className="text-[11px] text-ink/45">
                      {new Date(inq.created_at).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleRead(inq)}
                      title={inq.is_read ? "Mark unread" : "Mark read"}
                      className={`rounded-xl p-2 transition ${
                        inq.is_read ? "text-emerald-600 hover:bg-emerald-50" : "text-ink/50 hover:bg-blush hover:text-maroon"
                      }`}
                    >
                      <Check size={17} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete inquiry"
                      onClick={() => setDelTarget({ type: "inquiry", id: inq.id, label: `message from ${inq.name}` })}
                      className="rounded-xl p-2 text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-maroon/8">
          {subscribers.length === 0 ? (
            <p className="p-10 text-center text-sm text-ink/60">No newsletter subscribers yet.</p>
          ) : (
            <div className="divide-y divide-maroon/6">
              {subscribers.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm font-medium text-ink">{sub.email}</p>
                    <p className="text-[11px] text-ink/45">
                      Joined {new Date(sub.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Copy email"
                      onClick={() => {
                        navigator.clipboard.writeText(sub.email);
                        toast.success("Email copied");
                      }}
                      className="rounded-xl p-2 text-ink/55 transition hover:bg-blush hover:text-maroon"
                    >
                      <Copy size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove subscriber"
                      onClick={() => setDelTarget({ type: "subscriber", id: sub.id, label: sub.email })}
                      className="rounded-xl p-2 text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={!!delTarget}
        title="Delete Entry?"
        message={`Are you sure you want to permanently remove "${delTarget?.label}"?`}
        confirmText="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDelTarget(null)}
      />
    </div>
  );
}
