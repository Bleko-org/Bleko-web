"use client";
import { useState } from "react";
import { toast } from "sonner";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      return toast.error("Fill in your name, email and message");
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      return toast.error("Enter a valid email address");
    }
    setBusy(true);
    if (isSupabaseConfigured) {
      const { error } = await supabase()
        .from("inquiries")
        .insert({ name: name.trim(), email: email.trim(), message: message.trim() });
      if (error) {
        setBusy(false);
        return toast.error(`Could not send message: ${error.message}`);
      }
    }
    setBusy(false);
    setName("");
    setEmail("");
    setMessage("");
    toast.success("Message sent. We'll reply soon.");
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl bg-white p-6 ring-1 ring-maroon/5">
      <input className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      <input className="input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <textarea className="input" rows={4} placeholder="How can we help?" value={message} onChange={(e) => setMessage(e.target.value)} />
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
