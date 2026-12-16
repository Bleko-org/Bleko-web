"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import Logo from "./Logo";
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from "@/lib/data";
import type { Category, SiteSettings } from "@/lib/types";

function FooterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-white/10 pt-4 md:border-0 md:pt-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left font-serif text-lg text-white md:pointer-events-none md:mb-3"
      >
        <span>{title}</span>
        <ChevronDown size={18} className={`transition-transform md:hidden ${open ? "rotate-180" : ""}`} />
      </button>
      <ul className={`space-y-2 overflow-hidden ${open ? "mt-3 block" : "hidden"} md:mt-0 md:block`}>{children}</ul>
    </div>
  );
}

export default function Footer({
  categories = DEFAULT_CATEGORIES,
  settings = DEFAULT_SETTINGS,
}: {
  categories?: Category[];
  settings?: SiteSettings;
}) {
  return (
    <footer className="mt-16 bg-maroon-dark text-sm text-white/80">
      <div className="container-x grid gap-6 py-10 md:grid-cols-4 md:gap-10 md:py-12">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm">
            {settings.tagline} {settings.footer_about}
          </p>
        </div>
        <FooterSection title="Shop">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}`} className="hover:text-white">{c.label}</Link>
            </li>
          ))}
        </FooterSection>
        <FooterSection title="Reach us">
          <li><Link href="/about" className="hover:text-white">About Us</Link></li>
          <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          <li><a href={`tel:${settings.phone}`} className="hover:text-white">+91 {settings.phone}</a></li>
          <li><a href={settings.instagram} target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a></li>
        </FooterSection>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © {new Date().getFullYear()} {settings.site_name}. All rights reserved.
      </div>
    </footer>
  );
}
