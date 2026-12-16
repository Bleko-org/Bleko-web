"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  FolderKanban,
  Mail,
  Users,
  Plus,
  FileText,
  Settings,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEFAULT_CATEGORIES } from "@/lib/data";
import type { Category, Product } from "@/lib/types";
import { SEED_PRODUCTS } from "@/lib/seed";

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [unreadInquiries, setUnreadInquiries] = useState(0);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setProducts(SEED_PRODUCTS);
        setCategories(DEFAULT_CATEGORIES);
        setLoading(false);
        return;
      }
      const client = supabase();
      const [prodRes, catRes, inqRes, subRes] = await Promise.all([
        client.from("products").select("*"),
        client.from("categories").select("*").order("sort_order", { ascending: true }),
        client.from("inquiries").select("id", { count: "exact", head: true }).eq("is_read", false),
        client.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
      ]);
      if (prodRes.error) toast.error(`Products: ${prodRes.error.message}`);
      else setProducts((prodRes.data as Product[]) ?? []);

      if (!catRes.error && catRes.data && catRes.data.length > 0) {
        setCategories(catRes.data as Category[]);
      }
      if (!inqRes.error) setUnreadInquiries(inqRes.count ?? 0);
      if (!subRes.error) setSubscriberCount(subRes.count ?? 0);
      setLoading(false);
    }
    load();
  }, []);

  const featuredCount = products.filter((p) => p.featured).length;

  const stats = [
    { label: "Total Products", value: products.length, sub: `${featuredCount} featured`, icon: Package, href: "/admin/products" },
    { label: "Categories", value: categories.length, sub: `${categories.filter((c) => c.is_active).length} active`, icon: FolderKanban, href: "/admin/categories" },
    { label: "Unread Messages", value: unreadInquiries, sub: "Contact inquiries", icon: Mail, href: "/admin/messages" },
    { label: "Subscribers", value: subscriberCount, sub: "Newsletter list", icon: Users, href: "/admin/messages" },
  ];

  const quickActions = [
    { title: "Add New Product", desc: "Upload images, pricing & specs", href: "/admin/products/new", icon: Plus },
    { title: "Manage Categories", desc: "Create, reorder or toggle categories", href: "/admin/categories", icon: FolderKanban },
    { title: "Edit Storefront CMS", desc: "Update Hero, Gift Banner & About Us", href: "/admin/content", icon: FileText },
    { title: "Store Settings", desc: "Phone, WhatsApp, Instagram & bar", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-maroon/70 uppercase">Overview</p>
          <h1 className="font-serif text-3xl font-semibold text-ink">Dashboard</h1>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, sub, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl bg-white p-5 shadow-xs ring-1 ring-maroon/8 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-maroon/20"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink/60">{label}</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-maroon transition group-hover:bg-maroon group-hover:text-white">
                <Icon size={18} />
              </span>
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-ink">
              {loading ? "—" : value}
            </p>
            <p className="mt-1 text-xs text-ink/50">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions + Category Distribution */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-maroon/8 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold">Products by Category</h2>
            <Link href="/admin/categories" className="text-xs font-medium text-maroon hover:underline">
              Manage →
            </Link>
          </div>
          <div className="space-y-3">
            {categories.map((c) => {
              const count = products.filter((p) => p.category === c.slug).length;
              const pct = products.length ? Math.round((count / products.length) * 100) : 0;
              return (
                <div key={c.slug} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium text-ink">
                      <span>{c.emoji}</span>
                      <span>{c.label}</span>
                    </span>
                    <span className="text-xs font-semibold text-maroon">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-blush/70">
                    <div
                      className="h-full rounded-full bg-maroon transition-all"
                      style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 ring-1 ring-maroon/8 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles size={18} className="text-maroon" />
            <h2 className="font-serif text-xl font-semibold">Quick Actions</h2>
          </div>
          <div className="space-y-2.5">
            {quickActions.map(({ title, desc, href, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className="group flex items-center gap-3 rounded-xl border border-maroon/10 p-3 transition hover:border-maroon/30 hover:bg-cream/60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush text-maroon">
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{title}</p>
                  <p className="truncate text-xs text-ink/55">{desc}</p>
                </div>
                <ArrowRight size={15} className="text-ink/35 transition group-hover:translate-x-0.5 group-hover:text-maroon" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
