-- FlipPH database schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Every business table is owned by a user_id and locked down with RLS
-- so a user can only ever see and modify their own data.

create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────

create type product_condition as enum (
  'brand_new', 'like_new', 'good', 'fair', 'for_repair'
);

create type inventory_status as enum (
  'available', 'listed', 'reserved', 'sold', 'archived'
);

create type listing_status as enum (
  'active', 'reserved', 'sold', 'removed'
);

create type inquiry_status as enum (
  'new_inquiry', 'negotiating', 'reserved', 'completed', 'cancelled'
);

create type payment_method as enum (
  'cash', 'gcash', 'maya', 'bank_transfer', 'cod'
);

create type delivery_method as enum (
  'meetup', 'lalamove', 'jt_express', 'flash_express', 'other'
);

create type order_status as enum (
  'pending', 'completed', 'cancelled'
);

-- ─────────────────────────────────────────────────────────────────
-- profiles (1:1 with auth.users)
-- ─────────────────────────────────────────────────────────────────

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  business_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────
-- products
-- ─────────────────────────────────────────────────────────────────

create table products (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  category text,
  condition product_condition not null default 'good',
  purchase_price numeric(12, 2) not null default 0,
  selling_price numeric(12, 2) not null default 0,
  quantity integer not null default 1,
  status inventory_status not null default 'available',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_user_id_idx on products(user_id);
create index products_status_idx on products(user_id, status);

create table product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_id_idx on product_images(product_id);

-- ─────────────────────────────────────────────────────────────────
-- listings (manual Facebook Marketplace tracking)
-- ─────────────────────────────────────────────────────────────────

create table listings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  title text not null,
  description text,
  marketplace_url text,
  listed_price numeric(12, 2) not null,
  status listing_status not null default 'active',
  listed_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index listings_user_id_idx on listings(user_id);
create index listings_product_id_idx on listings(product_id);

-- ─────────────────────────────────────────────────────────────────
-- customers + inquiries
-- ─────────────────────────────────────────────────────────────────

create table customers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  contact_number text,
  facebook_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index customers_user_id_idx on customers(user_id);

create table inquiries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references customers(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  status inquiry_status not null default 'new_inquiry',
  negotiated_price numeric(12, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index inquiries_user_id_idx on inquiries(user_id);
create index inquiries_customer_id_idx on inquiries(customer_id);

-- ─────────────────────────────────────────────────────────────────
-- sales + sale_items
-- ─────────────────────────────────────────────────────────────────

create table sales (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  payment_method payment_method not null default 'cash',
  delivery_method delivery_method not null default 'meetup',
  delivery_fee numeric(12, 2) not null default 0,
  other_expenses numeric(12, 2) not null default 0,
  status order_status not null default 'pending',
  transaction_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sales_user_id_idx on sales(user_id);
create index sales_customer_id_idx on sales(customer_id);

create table sale_items (
  id uuid primary key default uuid_generate_v4(),
  sale_id uuid not null references sales(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  quantity integer not null default 1,
  unit_price numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

create index sale_items_sale_id_idx on sale_items(sale_id);
create index sale_items_product_id_idx on sale_items(product_id);

-- ─────────────────────────────────────────────────────────────────
-- expenses
-- ─────────────────────────────────────────────────────────────────

create table expenses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sale_id uuid references sales(id) on delete set null,
  category text not null, -- acquisition, shipping, packaging, transport, marketing, other
  description text,
  amount numeric(12, 2) not null,
  expense_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index expenses_user_id_idx on expenses(user_id);
create index expenses_sale_id_idx on expenses(sale_id);

-- ─────────────────────────────────────────────────────────────────
-- payments (receipts against a sale; supports partial/COD tracking)
-- ─────────────────────────────────────────────────────────────────

create table payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sale_id uuid not null references sales(id) on delete cascade,
  amount numeric(12, 2) not null,
  method payment_method not null,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index payments_sale_id_idx on payments(sale_id);

-- ─────────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────────

alter table profiles enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table listings enable row level security;
alter table customers enable row level security;
alter table inquiries enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table expenses enable row level security;
alter table payments enable row level security;

create policy "Users manage their own profile"
  on profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users manage their own products"
  on products for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own product images"
  on product_images for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own listings"
  on listings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own customers"
  on customers for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own inquiries"
  on inquiries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own sales"
  on sales for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own sale items"
  on sale_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own expenses"
  on expenses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own payments"
  on payments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────
-- Storage bucket for product images (run once)
-- ─────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Users upload to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users manage their own storage objects"
  on storage.objects for all
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Product images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'product-images');
