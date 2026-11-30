-- Migrasi awal Pangkalan Teknik
-- Jalankan lewat Supabase SQL Editor atau Management API (postgres role).

create extension if not exists pgcrypto with schema extensions;

-- ---------- Helper ----------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ---------- Tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  province text not null default '',
  postal_code text not null default '',
  label text not null default 'Rumah',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id integer primary key,
  name text not null,
  category text not null,
  price numeric(12, 2) not null,
  old_price numeric(12, 2),
  sold integer not null default 0,
  rating numeric(2, 1) not null default 0,
  stock integer not null default 0,
  location text not null default 'Jakarta Pusat',
  image text not null,
  badge text,
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_number text not null unique,
  resi text not null,
  courier text not null,
  payment text not null,
  subtotal numeric(12, 2) not null,
  shipping numeric(12, 2) not null,
  total numeric(12, 2) not null,
  status smallint not null default 0,
  stage_offset integer not null default 0,
  customer_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id integer references public.products(id),
  name text not null,
  price numeric(12, 2) not null,
  qty integer not null check (qty > 0),
  image text,
  created_at timestamptz not null default now()
);

-- ---------- Indexes ----------
create index if not exists orders_user_id_created_at_idx on public.orders (user_id, created_at desc);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists products_category_idx on public.products (category);

-- ---------- Triggers ----------
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;

drop policy if exists "Profiles own row" on public.profiles;
create policy "Profiles own row" on public.profiles
  for all to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Products are public" on public.products;
create policy "Products are public" on public.products
  for select to anon, authenticated
  using (true);

drop policy if exists "Orders own rows" on public.orders;
create policy "Orders own rows" on public.orders
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Order items own order" on public.order_items;
create policy "Order items own order" on public.order_items
  for all to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- ---------- Seed katalog ----------
insert into public.products
  (id, name, category, price, old_price, sold, rating, stock, location, image, badge, description, specs)
values
  (1, 'Handle Pintu Bus Stainless Tipe Panjang', 'Eksterior', 185000, 225000, 128, 4.9, 24, 'Jakarta Pusat', 'images/handle-pintu.jpg', 'Terlaris',
   'Handle pintu bus berbahan stainless steel anti karat. Cocok untuk bus patroli, bus kota, dan bus pariwisata. Mudah dipasang dan nyaman digenggam.',
   '["Bahan: Stainless steel 304","Panjang: 32 cm","Warna: Silver","Garansi: 3 bulan"]'::jsonb),
  (2, 'Spion Bus Besar Anti Silau 2 Pcs', 'Eksterior', 320000, 375000, 96, 4.8, 15, 'Jakarta Pusat', 'images/spion-bus.jpg', 'Promo',
   'Set spion bus ukuran besar dengan kaca anti silau. Memberikan pandangan lebih luas untuk sopir bus dan truk. Termasuk bracket pemasangan.',
   '["Isi: 2 pcs (kanan & kiri)","Diameter: 24 cm","Kaca: Anti silau","Cocok: Bus & truk"]'::jsonb),
  (3, 'Lampu Depan Bus LED 12V 24V', 'Kelistrikan', 275000, null, 211, 4.9, 38, 'Jakarta Pusat', 'images/lampu-depan.jpg', 'Terlaris',
   'Lampu depan bus LED hemat daya dengan cahaya terang dan fokus. Mendukung tegangan 12V sampai 24V sehingga fleksibel untuk berbagai jenis kendaraan.',
   '["Daya: 30W","Tegangan: 12-24V","Warna: Putih 6000K","Umur pakai: 30.000 jam"]'::jsonb),
  (4, 'Kursi Bus Reclining Sandaran Kulit', 'Interior', 1250000, 1450000, 42, 4.7, 8, 'Jakarta Pusat', 'images/kursi-bus.jpg', 'Promo',
   'Kursi bus dengan sandaran bisa direbahkan (reclining). Dilengkapi bantalan tebal dan bahan kulit sintetis yang mudah dibersihkan.',
   '["Bahan: Kulit sintetis + busa tebal","Sandaran: Reclining","Warna: Hitam / Coklat","Pemasangan: Baut standar"]'::jsonb),
  (5, 'Seatbelt Bus 3 Poin Adjustable', 'Interior', 165000, 195000, 176, 4.8, 52, 'Jakarta Pusat', 'images/seatbelt-bus.jpg', 'Terlaris',
   'Sabuk pengaman bus model 3 poin dengan panjang yang bisa disesuaikan. Penting untuk keselamatan penumpang dan memenuhi standar kelayakan kendaraan.',
   '["Model: 3 poin","Panjang: hingga 120 cm","Bahan: Polyester kuat","Warna: Hitam"]'::jsonb),
  (6, 'Handrail Bus Stainless Pipa 25mm', 'Interior', 210000, null, 83, 4.6, 20, 'Jakarta Pusat', 'images/handrail-bus.jpg', 'Baru',
   'Pipa pegangan penumpang berbahan stainless steel. Cocok untuk lorong bus kota dan bus pariwisata, tahan karat dan kuat menahan beban.',
   '["Diameter: 25 mm","Panjang: 100 cm","Bahan: Stainless 201","Finishing: Pole"]'::jsonb),
  (7, 'Wiper Arm Bus Heavy Duty 2 Pcs', 'Eksterior', 245000, 280000, 74, 4.7, 18, 'Jakarta Pusat', 'images/wiper-bus.jpg', 'Promo',
   'Lengan wiper bus tugas berat yang kuat dan stabil saat menyapu kaca. Cocok untuk kaca depan bus besar dengan ukuran panjang.',
   '["Isi: 2 pcs","Panjang: 70 cm","Bahan: Besi + plastik ABS","Cocok: Bus 12V / 24V"]'::jsonb),
  (8, 'Kaca Jendela Bus Tempered 90x50cm', 'Eksterior', 480000, null, 35, 4.5, 11, 'Jakarta Pusat', 'images/kaca-jendela.jpg', 'Baru',
   'Kaca jendela bus berbahan tempered glass yang lebih aman karena pecah menjadi butiran kecil. Siap pasang untuk jendela samping bus.',
   '["Ukuran: 90 x 50 cm","Tebal: 5 mm","Jenis: Tempered glass","Warna: Bening"]'::jsonb),
  (9, 'Tuas Gear Bus / Persneling Set', 'Mesin', 195000, 230000, 67, 4.6, 16, 'Jakarta Pusat', 'images/tuas-gear.jpg', 'Promo',
   'Tuas persneling bus lengkap dengan gagang dan mekanisme perpindahan gigi. Presisi dan awet untuk pemakaian harian armada bus.',
   '["Model: Manual 5 speed","Bahan: Besi + gagang plastik","Panjang: 28 cm","Termasuk: Handle & linkage"]'::jsonb),
  (10, 'Engsel Pintu Bus Tiga Siku Heavy Duty', 'Eksterior', 135000, 160000, 119, 4.8, 30, 'Jakarta Pusat', 'images/engsel-pintu.jpg', 'Terlaris',
   'Engsel pintu bus model tiga siku dengan daya tahan tinggi. Cocok untuk pintu penumpang yang sering dibuka tutup setiap hari.',
   '["Model: 3 siku","Bahan: Besi tebal galvanis","Ukuran: 10 cm","Isi: 1 set (atas & bawah)"]'::jsonb)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  old_price = excluded.old_price,
  sold = excluded.sold,
  rating = excluded.rating,
  stock = excluded.stock,
  location = excluded.location,
  image = excluded.image,
  badge = excluded.badge,
  description = excluded.description,
  specs = excluded.specs;
