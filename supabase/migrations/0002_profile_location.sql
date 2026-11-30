-- Migrasi lanjutan: titik lokasi dan detail alamat wajib.
-- Jalankan lewat Supabase SQL Editor atau Management API (postgres role).

alter table public.profiles
  add column if not exists address_detail text not null default '',
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;
