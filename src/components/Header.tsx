"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X, Truck, ShieldCheck, RotateCcw, MessageCircle } from "lucide-react";
import Logo from "./Logo";
import { useStore } from "./StoreProvider";
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from "@/lib/data";
import type { Category, SiteSettings } from "@/lib/types";

export default function Header({
  categories = DEFAULT_CATEGORIES,
  settings = DEFAULT_SETTINGS,
}: {
  categories?: Category[];
  settings?: SiteSettings;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { cartCount, favoritesCount } = useStore();
  const links = [{ href: "/", label: "Home" }, ...categories.map((c) => ({ href: `/category/${c.slug}`, label: c.nav_label }))];
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-maroon text-[10px] text-white sm:text-[11px]">
        <div className="container-x flex h-8 items-center justify-center md:justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="flex items-center gap-1 whitespace-nowrap"><Truck size={12} />{settings.announcement_1}</span>
            <span className="flex items-center gap-1 whitespace-nowrap"><ShieldCheck size={12} />{settings.announcement_2}</span>
            <span className="flex items-center gap-1 whitespace-nowrap"><RotateCcw size={12} />{settings.announcement_3}</span>
          </div>
          <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" className="hidden items-center gap-1 md:flex">
            <MessageCircle size={12} />Need Help? WhatsApp Us
          </a>
        </div>
      </div>
      <div className="border-b border-maroon/10 bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-4 md:h-[72px]">
          <button aria-label="Menu" className="md:hidden" onClick={() => setOpen(true)}><Menu /></button>
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={`rounded-full px-4 py-1.5 text-[13px] ${active(l.href) ? "bg-maroon text-white" : "text-ink hover:text-maroon"}`}>{l.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 text-maroon">
            <Link href="/shop" aria-label="Search"><Search size={20} /></Link>
            <Link href="/wishlist" aria-label="Favorites" className="relative hidden sm:inline-flex">
              <Heart size={20} />
              {favoritesCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[10px] font-semibold text-white">
                  {favoritesCount}
                </span>
              )}
            </Link>
            <Link href="/admin" aria-label="Account" className="hidden sm:block"><User size={20} /></Link>
            <Link href="/cart" aria-label="Cart" className="relative inline-flex">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[10px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setOpen(false)}>
          <aside className="flex h-full w-72 flex-col bg-cream p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button aria-label="Close menu" onClick={() => setOpen(false)}><X /></button>
            </div>
            <nav className="flex flex-1 flex-col overflow-y-auto">
              {[...links, { href: "/about", label: "About Us" }, { href: "/contact", label: "Contact" }].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`border-b border-maroon/10 py-3 text-sm ${active(l.href) ? "font-semibold text-maroon" : ""}`}
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between border-b border-maroon/10 py-3 text-sm ${active("/wishlist") ? "font-semibold text-maroon" : ""}`}
              >
                <span className="flex items-center gap-2">
                  <Heart size={16} className="text-maroon" fill={favoritesCount > 0 ? "currentColor" : "none"} />
                  Favorites
                </span>
                {favoritesCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-maroon px-1.5 text-[11px] font-semibold text-white">
                    {favoritesCount}
                  </span>
                )}
              </Link>
            </nav>
          </aside>
        </div>
      )}
    </header>
  );
}
