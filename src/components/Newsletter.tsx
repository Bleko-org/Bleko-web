"use client";
import { useState } from "react";
import { toast } from "sonner";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!/\S+@\S+\.\S+/.test(cleaned)) {
      return toast.error("Enter a valid email address");
    }
    setBusy(true);
    if (isSupabaseConfigured) {
      const { error } = await supabase().from("newsletter_subscribers").insert({ email: cleaned });
      if (error && error.code !== "23505") {
        setBusy(false);
        return toast.error(`Could not subscribe: ${error.message}`);
      }
    }
    setBusy(false);
    setEmail("");
    toast.success("You're subscribed!");
  }

  return (
    <form onSubmit={subscribe} className="mx-auto mt-4 flex max-w-md flex-col gap-2 sm:flex-row">
      <input
        type="email"
        placeholder="Enter your email"
        className="input min-w-0 flex-1"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button className="btn-primary shrink-0" disabled={busy}>
        {busy ? "Subscribing…" : "Subscribe"}
      </button>
    </form>
  );
}
