import type { Product } from "./types";
const p = (id: string, name: string, category: string, price: number, old_price: number | null, featured = false): Product => ({
  id, name, category, price, old_price, featured, images: [], created_at: new Date(Date.now() - Number(id) * 864e5).toISOString(),
  description: "Carefully curated, affordable and made to be loved every day. Perfect for gifting or treating yourself.",
  specs: ["Premium quality finish", "Lightweight & comfortable", "Ideal for daily & occasion wear"],
});
// Used automatically when Supabase env vars are not set (design preview).
export const SEED_PRODUCTS: Product[] = [
  p("1", "Pearl Jhumka Earrings", "jewellery", 599, 799, true),
  p("2", "Matte Lipstick (Long Stay)", "beauty", 349, 449, true),
  p("3", "Satin Scrunchie Set (3 Pcs)", "hair", 199, 299, true),
  p("4", "Kundan Choker Necklace", "jewellery", 899, 1199, true),
  p("5", "Pearl Hair Clip", "hair", 249, null),
  p("6", "Body Mist (Floral)", "beauty", 399, null),
  p("7", "Washi Tape Set (5)", "craft", 199, null),
  p("8", "Cute Bunny Keychain", "accessories", 149, 199),
  p("9", "Maroon Gift Box Set", "gifts", 799, 999, true),
  p("10", "DIY Bead Making Kit", "craft", 449, null),
  p("11", "Claw Clip Pastel Pink", "hair", 179, null),
  p("12", "Glossy Lip Tint Duo", "beauty", 299, 399),
];
