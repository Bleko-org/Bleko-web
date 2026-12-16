import { createClient } from "@supabase/supabase-js";
import { SEED_PRODUCTS } from "./seed";
import { CATEGORIES, SITE } from "./site";
import type { Category, CmsContentMap, Product, ProductReview, SiteSettings } from "./types";

const configured = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);

export const DEFAULT_CATEGORIES: Category[] = CATEGORIES.map((c, idx) => ({
  slug: c.slug,
  label: c.label,
  nav_label: c.nav,
  emoji: c.emoji,
  sort_order: idx + 1,
  is_active: true,
}));

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  site_name: SITE.name,
  tagline: SITE.tagline,
  phone: SITE.phone,
  whatsapp: SITE.whatsapp,
  email: SITE.email,
  instagram: SITE.instagram,
  instagram_handle: "@bleko.0",
  address: "Kerala, India",
  announcement_1: "Fast Delivery",
  announcement_2: "Secure Payment",
  announcement_3: "Easy Returns",
  footer_about: "Imitation jewellery, beauty, hair accessories, crafts and gifts at affordable prices.",
};

export const DEFAULT_CMS: CmsContentMap = {
  hero: {
    eyebrow: "BLEKO GALLERY",
    title: "Beauty, Accessories & More",
    subtitle: "Imitation Jewellery, Beauty Essentials, Hair Accessories, Craft Materials, Trendy Accessories & Gifts",
    cta_text: "Shop Now",
    cta_href: "/shop",
  },
  gift_banner: {
    title: "Looking for a Perfect Gift?",
    subtitle: "Explore our curated gift collection",
    cta_text: "Explore Gifts",
    cta_href: "/category/gifts",
  },
  newsletter: {
    title: "Stay in the Loop",
    subtitle: "Get updates on new arrivals, offers & more",
  },
  about: {
    heading: "Where Beauty Meets Creativity.",
    paragraphs: [
      "BLEKO GALLERY is your one-stop destination for fashion, beauty, creativity and everyday elegance. We bring together a carefully curated collection of imitation jewellery, cosmetics, hair accessories, fancy items, trendy stationery, craft materials, DIY essentials and beautiful gifts.",
      "Our mission is to make style, quality and creativity accessible to everyone at affordable prices. From everyday essentials to special occasions, we offer something for every age, personality and style.",
      "At BLEKO GALLERY, we believe little things can make life more beautiful. We aim to create an inspiring shopping experience filled with happiness, discovery and endless possibilities.",
    ],
    closing: "BLEKO GALLERY – Discover More. Express Yourself.",
  },
};

export async function getProducts(opts: { category?: string; featured?: boolean; limit?: number } = {}): Promise<Product[]> {
  if (!configured) {
    let r = SEED_PRODUCTS;
    if (opts.category) r = r.filter((p) => p.category === opts.category);
    if (opts.featured) r = r.filter((p) => p.featured);
    return r.slice(0, opts.limit ?? 100);
  }
  let q = db().from("products").select("*").order("created_at", { ascending: false });
  if (opts.category) q = q.eq("category", opts.category);
  if (opts.featured) q = q.eq("featured", true);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error || !data) return [];
  return data as Product[];
}

export async function getProduct(id: string): Promise<Product | null> {
  if (!configured) return SEED_PRODUCTS.find((p) => p.id === id) ?? null;
  const { data } = await db().from("products").select("*").eq("id", id).maybeSingle();
  return (data as Product) ?? null;
}

export async function getProductReviews(productId: string): Promise<ProductReview[]> {
  if (!configured) return [];
  const { data, error } = await db()
    .from("product_reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as ProductReview[];
}

export async function getCategories(includeInactive = false): Promise<Category[]> {
  if (!configured) return DEFAULT_CATEGORIES;
  let q = db().from("categories").select("*").order("sort_order", { ascending: true });
  if (!includeInactive) q = q.eq("is_active", true);
  const { data, error } = await q;
  if (error || !data || data.length === 0) return DEFAULT_CATEGORIES;
  return data as Category[];
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!configured) return DEFAULT_SETTINGS;
  const { data, error } = await db().from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error || !data) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...(data as Partial<SiteSettings>) };
}

export async function getCmsContent(): Promise<CmsContentMap> {
  if (!configured) return DEFAULT_CMS;
  const { data, error } = await db().from("cms_content").select("section, data");
  if (error || !data) return DEFAULT_CMS;
  const map = { ...DEFAULT_CMS };
  for (const row of data as { section: keyof CmsContentMap; data: Record<string, unknown> }[]) {
    if (row.section in map && row.data) {
      map[row.section] = { ...map[row.section], ...row.data } as never;
    }
  }
  return map;
}
