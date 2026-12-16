-- ============================================================================
-- BLEKO GALLERY — Full Production Schema (Products, Categories, CMS, Settings,
-- Contact Inquiries & Newsletter Subscribers)
-- Safe to run / re-run in Supabase SQL Editor.
-- ============================================================================

-- 1. Shared updated_at trigger & admin helper function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select
    lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'admin@bleko.in'
    or coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- ============================================================================
-- 2. CATEGORIES
-- ============================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  nav_label text not null,
  emoji text not null default '✨',
  image_url text default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_active_order
  on public.categories (is_active, sort_order);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;

drop policy if exists "Categories public read" on public.categories;
create policy "Categories public read"
  on public.categories for select using (true);

drop policy if exists "Categories admin insert" on public.categories;
create policy "Categories admin insert"
  on public.categories for insert to authenticated with check (public.is_admin());

drop policy if exists "Categories admin update" on public.categories;
create policy "Categories admin update"
  on public.categories for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Categories admin delete" on public.categories;
create policy "Categories admin delete"
  on public.categories for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 3. PRODUCTS
-- ============================================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(10, 2) not null check (price >= 0),
  old_price numeric(10, 2) check (old_price is null or old_price >= 0),
  description text not null default '',
  specs text[] not null default '{}',
  images text[] not null default '{}',
  featured boolean not null default false,
  in_stock boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add columns if upgrading an existing products table
alter table public.products add column if not exists in_stock boolean not null default true;
alter table public.products add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_featured on public.products (featured) where featured = true;
create index if not exists idx_products_created_at on public.products (created_at desc);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;

drop policy if exists "Public read" on public.products;
drop policy if exists "Products public read" on public.products;
create policy "Products public read"
  on public.products for select using (true);

drop policy if exists "Admin insert" on public.products;
drop policy if exists "Products admin insert" on public.products;
create policy "Products admin insert"
  on public.products for insert to authenticated with check (public.is_admin());

drop policy if exists "Admin update" on public.products;
drop policy if exists "Products admin update" on public.products;
create policy "Products admin update"
  on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin delete" on public.products;
drop policy if exists "Products admin delete" on public.products;
create policy "Products admin delete"
  on public.products for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 4. SITE SETTINGS (singleton row id = 1)
-- ============================================================================
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  site_name text not null default 'BLEKO GALLERY',
  tagline text not null default 'Discover More. Express Yourself.',
  phone text not null default '8304020916',
  whatsapp text not null default '918304020916',
  email text not null default 'hello@blekogallery.com',
  instagram text not null default 'https://www.instagram.com/bleko.0',
  instagram_handle text not null default '@bleko.0',
  address text not null default 'Kerala, India',
  announcement_1 text not null default 'Fast Delivery',
  announcement_2 text not null default 'Secure Payment',
  announcement_3 text not null default 'Easy Returns',
  footer_about text not null default 'Imitation jewellery, beauty, hair accessories, crafts and gifts at affordable prices.',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Settings public read" on public.site_settings;
create policy "Settings public read"
  on public.site_settings for select using (true);

drop policy if exists "Settings admin insert" on public.site_settings;
create policy "Settings admin insert"
  on public.site_settings for insert to authenticated with check (public.is_admin());

drop policy if exists "Settings admin update" on public.site_settings;
create policy "Settings admin update"
  on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- 5. CMS CONTENT (section-keyed JSONB blocks)
-- ============================================================================
create table if not exists public.cms_content (
  section text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_cms_content_updated_at on public.cms_content;
create trigger trg_cms_content_updated_at
  before update on public.cms_content
  for each row execute function public.set_updated_at();

alter table public.cms_content enable row level security;

drop policy if exists "CMS public read" on public.cms_content;
create policy "CMS public read"
  on public.cms_content for select using (true);

drop policy if exists "CMS admin insert" on public.cms_content;
create policy "CMS admin insert"
  on public.cms_content for insert to authenticated with check (public.is_admin());

drop policy if exists "CMS admin update" on public.cms_content;
create policy "CMS admin update"
  on public.cms_content for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "CMS admin delete" on public.cms_content;
create policy "CMS admin delete"
  on public.cms_content for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 6. CONTACT INQUIRIES
-- ============================================================================
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_created_at on public.inquiries (created_at desc);

alter table public.inquiries enable row level security;

drop policy if exists "Inquiries public insert" on public.inquiries;
create policy "Inquiries public insert"
  on public.inquiries for insert with check (true);

drop policy if exists "Inquiries admin read" on public.inquiries;
create policy "Inquiries admin read"
  on public.inquiries for select to authenticated using (public.is_admin());

drop policy if exists "Inquiries admin update" on public.inquiries;
create policy "Inquiries admin update"
  on public.inquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Inquiries admin delete" on public.inquiries;
create policy "Inquiries admin delete"
  on public.inquiries for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 7. NEWSLETTER SUBSCRIBERS
-- ============================================================================
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_newsletter_created_at on public.newsletter_subscribers (created_at desc);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Newsletter public insert" on public.newsletter_subscribers;
create policy "Newsletter public insert"
  on public.newsletter_subscribers for insert with check (true);

drop policy if exists "Newsletter admin read" on public.newsletter_subscribers;
create policy "Newsletter admin read"
  on public.newsletter_subscribers for select to authenticated using (public.is_admin());

drop policy if exists "Newsletter admin delete" on public.newsletter_subscribers;
create policy "Newsletter admin delete"
  on public.newsletter_subscribers for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 7b. ORDERS (Razorpay & COD Checkout)
-- ============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0,
  shipping numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  payment_method text not null default 'razorpay', -- razorpay | cod
  payment_status text not null default 'pending',  -- pending | paid | failed | cod
  order_status text not null default 'confirmed',  -- confirmed | packed | shipped | delivered | cancelled
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (order_status);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.orders enable row level security;

drop policy if exists "Orders public insert" on public.orders;
create policy "Orders public insert"
  on public.orders for insert with check (true);

drop policy if exists "Orders admin read" on public.orders;
create policy "Orders admin read"
  on public.orders for select to authenticated using (public.is_admin());

drop policy if exists "Orders admin update" on public.orders;
create policy "Orders admin update"
  on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Orders admin delete" on public.orders;
create policy "Orders admin delete"
  on public.orders for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 8. SEED DATA (idempotent — safe to re-run)
-- ============================================================================
insert into public.categories (slug, label, nav_label, emoji, sort_order) values
  ('jewellery', 'Imitation Jewellery', 'Jewellery', '💎', 1),
  ('beauty', 'Cosmetics & Beauty Products', 'Beauty', '💄', 2),
  ('hair', 'Hair Accessories', 'Hair Accessories', '🎀', 3),
  ('craft', 'Craft & DIY Materials', 'Craft & DIY', '🧶', 4),
  ('accessories', 'Cute & Trendy Accessories', 'Accessories', '🧸', 5),
  ('gifts', 'Gifts & Fancy Items', 'Gifts', '🎁', 6)
on conflict (slug) do nothing;

insert into public.site_settings (id) values (1)
on conflict (id) do nothing;

insert into public.cms_content (section, data) values
  ('hero', '{
    "eyebrow": "BLEKO GALLERY",
    "title": "Beauty, Accessories & More",
    "subtitle": "Imitation Jewellery, Beauty Essentials, Hair Accessories, Craft Materials, Trendy Accessories & Gifts",
    "cta_text": "Shop Now",
    "cta_href": "/shop",
    "image_url": "",
    "mobile_image_url": ""
  }'::jsonb),
  ('gift_banner', '{
    "title": "Looking for a Perfect Gift?",
    "subtitle": "Explore our curated gift collection",
    "cta_text": "Explore Gifts",
    "cta_href": "/category/gifts"
  }'::jsonb),
  ('newsletter', '{
    "title": "Stay in the Loop",
    "subtitle": "Get updates on new arrivals, offers & more"
  }'::jsonb),
  ('about', '{
    "heading": "Where Beauty Meets Creativity.",
    "paragraphs": [
      "BLEKO GALLERY is your one-stop destination for fashion, beauty, creativity and everyday elegance. We bring together a carefully curated collection of imitation jewellery, cosmetics, hair accessories, fancy items, trendy stationery, craft materials, DIY essentials and beautiful gifts.",
      "Our mission is to make style, quality and creativity accessible to everyone at affordable prices. From everyday essentials to special occasions, we offer something for every age, personality and style.",
      "At BLEKO GALLERY, we believe little things can make life more beautiful. We aim to create an inspiring shopping experience filled with happiness, discovery and endless possibilities."
    ],
    "closing": "BLEKO GALLERY – Discover More. Express Yourself."
  }'::jsonb)
on conflict (section) do nothing;

-- Seed sample products only if products table is empty
insert into public.products (name, category, price, old_price, description, specs, featured, in_stock)
select * from (values
  ('Pearl Jhumka Earrings', 'jewellery', 599::numeric, 799::numeric, 'Gold-tone jhumkas with pearl drops.', array['Material: Alloy','Finish: Gold plated','Weight: 18g'], true, true),
  ('Matte Lipstick (Long Stay)', 'beauty', 349::numeric, 449::numeric, 'Smooth matte finish that lasts all day.', array['Shade: Rosewood','Net wt: 3.5g'], true, true),
  ('Satin Scrunchie Set (3 Pcs)', 'hair', 199::numeric, 299::numeric, 'Soft satin scrunchies, gentle on hair.', array['Pack of 3','Material: Satin'], true, true)
) as v(name, category, price, old_price, description, specs, featured, in_stock)
where not exists (select 1 from public.products limit 1);

-- ============================================================================
-- 9. GRANT FULL ADMIN PERMISSION TO admin@bleko.in
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.site_settings, public.cms_content to anon, authenticated;
grant insert on public.inquiries, public.newsletter_subscribers, public.orders to anon, authenticated;
grant all on public.categories, public.products, public.site_settings, public.cms_content, public.inquiries, public.newsletter_subscribers, public.orders to authenticated;

update auth.users
set
  raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb,
  email_confirmed_at = coalesce(email_confirmed_at, now())
where lower(email) = 'admin@bleko.in';
