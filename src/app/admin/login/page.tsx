"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Logo from "@/components/Logo";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { isAdminEmail } from "@/lib/site";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured) { toast.info("Supabase not configured. Opening preview."); return router.push("/admin"); }
    setBusy(true);
    const { data, error } = await supabase().auth.signInWithPassword({ email, password });
    if (error) {
      setBusy(false);
      return toast.error(error.message);
    }
    if (!isAdminEmail(data.user?.email)) {
      await supabase().auth.signOut();
      setBusy(false);
      return toast.error("Access denied. Only the admin account can sign in.");
    }
    setBusy(false);
    toast.success("Welcome back!");
    router.replace("/admin");
    router.refresh();
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f7e8df] to-[#f1d9d3] p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-xl">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="text-center font-serif text-2xl">Admin login</h1>
        <input className="input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
