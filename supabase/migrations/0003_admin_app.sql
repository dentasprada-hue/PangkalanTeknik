-- Migrasi untuk aplikasi admin Expo.
-- Jalankan lewat Supabase SQL Editor atau Management API (postgres role).

-- ---------- Role admin ----------
-- Daftar admin disimpan terpisah supaya helper is_admin() tidak menyebabkan
-- rekursi RLS ketika membaca tabel profiles.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to authenticated;

alter table public.profiles
  add column if not exists role text not null default 'customer';

-- ---------- Kolom produk & order tambahan ----------
alter table public.products
  add column if not exists image_url text not null default '',
  add column if not exists is_active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

alter table public.orders
  add column if not exists tracking_provider text not null default '',
  add column if not exists tracking_history jsonb not null default '[]'::jsonb,
  add column if not exists tracking_synced_at timestamptz;

create index if not exists products_active_idx on public.products (is_active);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

-- ---------- Hak tabel ----------
grant select, insert, update, delete on public.products to authenticated;
grant select, update on public.orders to authenticated;
grant select, update on public.order_items to authenticated;

-- ---------- RLS admin ----------
drop policy if exists "Admin lihat profil" on public.profiles;
create policy "Admin lihat profil" on public.profiles
  for select to authenticated
  using (public.is_admin());

drop policy if exists "Admin kelola produk" on public.products;
create policy "Admin kelola produk" on public.products
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin lihat dan ubah order" on public.orders;
create policy "Admin lihat dan ubah order" on public.orders
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin lihat item order" on public.order_items;
create policy "Admin lihat item order" on public.order_items
  for all to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and public.is_admin()
    )
  )
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and public.is_admin()
    )
  );

-- ---------- Storage gambar produk ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Gambar produk dilihat publik" on storage.objects;
create policy "Gambar produk dilihat publik" on storage.objects
  for select
  using (bucket_id = 'product-images');

drop policy if exists "Admin unggah gambar produk" on storage.objects;
create policy "Admin unggah gambar produk" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admin ubah gambar produk" on storage.objects;
create policy "Admin ubah gambar produk" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admin hapus gambar produk" on storage.objects;
create policy "Admin hapus gambar produk" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
