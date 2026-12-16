-- ============================================================================
-- Migration 002: Product Reviews (Customer Reviews + Admin Moderation)
-- Run this in Supabase Dashboard > SQL Editor
-- ============================================================================

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_product_reviews_product_created
  on public.product_reviews (product_id, created_at desc);

alter table public.product_reviews enable row level security;

drop policy if exists "Reviews public read" on public.product_reviews;
create policy "Reviews public read"

  on public.product_reviews for select using (true);

drop policy if exists "Reviews public insert" on public.product_reviews;
create policy "Reviews public insert"
  on public.product_reviews for insert with check (true);

drop policy if exists "Reviews admin delete" on public.product_reviews;
create policy "Reviews admin delete"
  on public.product_reviews for delete to authenticated using (public.is_admin());

grant select, insert on public.product_reviews to anon, authenticated;
grant all on public.product_reviews to authenticated;
