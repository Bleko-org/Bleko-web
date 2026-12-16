export const ADMIN_EMAIL = "admin@bleko.in";
export const isAdminEmail = (email?: string | null) =>
  (email ?? "").trim().toLowerCase() === ADMIN_EMAIL;

export const SITE = {
  name: "BLEKO GALLERY",
  tagline: "Discover More. Express Yourself.",
  phone: "8304020916",
  whatsapp: "918304020916",
  email: "hello@blekogallery.com",
  instagram: "https://www.instagram.com/bleko.0",
};
export const CATEGORIES = [
  { slug: "jewellery", label: "Imitation Jewellery", nav: "Jewellery", emoji: "💎" },
  { slug: "beauty", label: "Cosmetics & Beauty Products", nav: "Beauty", emoji: "💄" },
  { slug: "hair", label: "Hair Accessories", nav: "Hair Accessories", emoji: "🎀" },
  { slug: "craft", label: "Craft & DIY Materials", nav: "Craft & DIY", emoji: "🧶" },
  { slug: "accessories", label: "Cute & Trendy Accessories", nav: "Accessories", emoji: "🧸" },
  { slug: "gifts", label: "Gifts & Fancy Items", nav: "Gifts", emoji: "🎁" },
];
export const catLabel = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
export const catEmoji = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.emoji ?? "✨";
export const money = (n: number) => `₹${Number(n).toLocaleString("en-IN")}`;
