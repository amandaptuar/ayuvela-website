-- ============================================================================
-- AYUVELA AYURVEDA — SUPABASE DATABASE & STORAGE SCHEMA (NO SEED DATA)
-- Paste into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. CATEGORIES TABLE (Dynamic Product Categories for Filtering)
-- ============================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text unique not null,
  description text default '',
  image text default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. PRODUCTS TABLE
-- ============================================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category_id uuid references public.categories(id) on delete set null,
  category text not null default 'general',
  category_label text not null default 'General',
  badge text default '',
  rating numeric(2,1) not null default 0.0,
  reviews_count integer not null default 0,
  short_desc text not null,
  ingredients jsonb not null default '[]'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  usage text not null default '',
  variants jsonb not null default '[]'::jsonb,
  image text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products alter column rating set default 0.0;
alter table public.products add column if not exists gallery jsonb not null default '[]'::jsonb;

create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_category_slug on public.products(category);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create or replace function public.sync_product_category_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  cat_slug text;
  cat_name text;
begin
  if new.category_id is not null then
    select slug, name into cat_slug, cat_name
    from public.categories
    where id = new.category_id;

    if cat_slug is not null then
      new.category := cat_slug;
      new.category_label := cat_name;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_product_category on public.products;
create trigger trg_sync_product_category
before insert or update of category_id on public.products
for each row execute function public.sync_product_category_fields();

create or replace function public.sync_category_to_products()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
  set category = new.slug,
      category_label = new.name
  where category_id = new.id;
  return null;
end;
$$;

drop trigger if exists trg_sync_category_to_products on public.categories;
create trigger trg_sync_category_to_products
after update of slug, name on public.categories
for each row execute function public.sync_category_to_products();

-- ============================================================================
-- 3. ORDERS TABLE
-- ============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text default '',
  shipping_address text not null,
  city text not null,
  state text not null default '',
  pincode text not null,
  payment_method text not null default 'COD',
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'refunded')),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null default 0,
  shipping_fee integer not null default 0,
  total_amount integer not null default 0,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. ENQUIRIES TABLE
-- ============================================================================
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text default '',
  interest text not null default 'General Enquiry',
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
before update on public.enquiries
for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. PRODUCT REVIEWS & RATINGS TABLE (CUSTOMER-SUBMITTED PER PRODUCT)
-- ============================================================================
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  reviewer_name text not null,
  reviewer_city text default '',
  rating integer not null check (rating >= 1 and rating <= 5),
  title text default '',
  comment text not null,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_reviews_product_id on public.product_reviews(product_id);
create index if not exists idx_orders_order_number on public.orders(order_number);

create or replace function public.sync_product_rating_stats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_product_id uuid;
  avg_rating numeric(2,1);
  total_reviews integer;
begin
  target_product_id := coalesce(new.product_id, old.product_id);

  select
    coalesce(round(avg(rating)::numeric, 1), 0.0),
    count(*)::integer
  into avg_rating, total_reviews
  from public.product_reviews
  where product_id = target_product_id
    and is_approved = true;

  update public.products
  set rating = avg_rating,
      reviews_count = total_reviews
  where id = target_product_id;

  return null;
end;
$$;

drop trigger if exists trg_sync_product_rating on public.product_reviews;
create trigger trg_sync_product_rating
after insert or update or delete on public.product_reviews
for each row execute function public.sync_product_rating_stats();

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.enquiries enable row level security;
alter table public.product_reviews enable row level security;

-- CATEGORIES POLICIES
drop policy if exists "Public can view active categories" on public.categories;
create policy "Public can view active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Admin can manage categories" on public.categories;
create policy "Admin can manage categories"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

-- PRODUCTS POLICIES
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Admin can view all products" on public.products;
create policy "Admin can view all products"
  on public.products for select
  to authenticated
  using (true);

drop policy if exists "Admin can insert products" on public.products;
create policy "Admin can insert products"
  on public.products for insert
  to authenticated
  with check (true);

drop policy if exists "Admin can update products" on public.products;
create policy "Admin can update products"
  on public.products for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin can delete products" on public.products;
create policy "Admin can delete products"
  on public.products for delete
  to authenticated
  using (true);

-- ORDERS POLICIES
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can manage orders" on public.orders;
create policy "Admin can manage orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

-- ENQUIRIES POLICIES
drop policy if exists "Public can submit enquiries" on public.enquiries;
create policy "Public can submit enquiries"
  on public.enquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can manage enquiries" on public.enquiries;
create policy "Admin can manage enquiries"
  on public.enquiries for all
  to authenticated
  using (true)
  with check (true);

-- PRODUCT REVIEWS POLICIES
drop policy if exists "Public can view approved reviews" on public.product_reviews;
create policy "Public can view approved reviews"
  on public.product_reviews for select
  to anon, authenticated
  using (is_approved = true);

drop policy if exists "Public can submit product reviews" on public.product_reviews;
create policy "Public can submit product reviews"
  on public.product_reviews for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can manage all product reviews" on public.product_reviews;
create policy "Admin can manage all product reviews"
  on public.product_reviews for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================================
-- 6B. PUBLIC ORDER TRACKING RPC (BY UNIQUE ORDER ID, NO SENSITIVE PII)
-- ============================================================================
create or replace function public.track_order(p_order_number text)
returns table (
  order_number text,
  customer_name text,
  city text,
  payment_method text,
  payment_status text,
  order_status text,
  items jsonb,
  subtotal integer,
  shipping_fee integer,
  total_amount integer,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    o.order_number,
    o.customer_name,
    o.city,
    o.payment_method,
    o.payment_status,
    o.order_status,
    o.items,
    o.subtotal,
    o.shipping_fee,
    o.total_amount,
    o.created_at,
    o.updated_at
  from public.orders o
  where lower(trim(o.order_number)) = lower(trim(p_order_number))
  limit 1;
$$;

grant execute on function public.track_order(text) to anon, authenticated;

-- ============================================================================
-- 7. STORAGE BUCKET FOR PRODUCT & CATEGORY IMAGES
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Admin can upload product images" on storage.objects;
create policy "Admin can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Admin can update product images" on storage.objects;
create policy "Admin can update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Admin can delete product images" on storage.objects;
create policy "Admin can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
