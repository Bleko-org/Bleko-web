# BLEKO GALLERY

Next.js (latest, App Router) · Tailwind CSS v4 · Supabase · Cloudinary · Sonner toasts (top-right)

## Setup
1. `npm install`
2. Copy `.env.example` → `.env.local` and fill in Supabase + Cloudinary keys.
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. Supabase → Authentication → Users → **Add user** (this is your admin login).
5. `npm run dev` → site at `/`, admin at `/admin`.

Without env keys the site runs in **preview mode** with dummy products (src/lib/seed.ts).

## Reusable pieces
- `ConfirmModal` – delete/confirm dialog · `ImageUpload` – Cloudinary uploader · `ProductCard` / `ProductGrid` · `ProductForm`
