"use client";
import { use, useEffect, useState } from "react";
import { toast } from "sonner";
import ProductForm from "@/components/ProductForm";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { SEED_PRODUCTS } from "@/lib/seed";
import type { Product } from "@/lib/types";

export default function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [p, setP] = useState<Product | null>(null);
  useEffect(() => {
    if (!isSupabaseConfigured) return setP(SEED_PRODUCTS.find((x) => x.id === id) ?? null);
    supabase().from("products").select("*").eq("id", id).single().then(({ data, error }) => error ? toast.error("Product not found") : setP(data as Product));
  }, [id]);
  return <div className="space-y-5"><h1 className="font-serif text-3xl">Edit product</h1>{p ? <ProductForm product={p} /> : <p className="text-sm">Loading…</p>}</div>;
}
