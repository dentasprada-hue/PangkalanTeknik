# Aplikasi Admin Expo (APK)

Admin **hanya** ada di APK Expo. Website tetap menjadi aplikasi pelanggan.

## Alur singkat

1. Jalankan migrasi [`supabase/migrations/0003_admin_app.sql`](../supabase/migrations/0003_admin_app.sql) di Supabase SQL Editor / Management API. Migrasi ini membuat:
   - tabel `public.admin_users` + fungsi `public.is_admin()`;
   - kolom `profiles.role`, `products.image_url`, `products.is_active`, `products.updated_at`;
   - kolom `orders.tracking_provider`, `orders.tracking_history`, `orders.tracking_synced_at`;
   - RLS admin untuk produk, order, item order, dan profil;
   - bucket Storage publik `product-images`.
2. Buat satu akun admin di Supabase Auth (Email + password, tanpa verifikasi email).
3. Beri hak admin dengan SQL berikut (ganti email sebelum dijalankan):

   ```sql
   with target as (
     select id from auth.users where lower(email) = lower('EMAIL_ADMIN@MAIL.COM')
   )
   insert into public.admin_users (user_id)
   select id from target
   on conflict (user_id) do nothing;

   update public.profiles
      set role = 'admin', updated_at = now()
     where id in (select id from target);

   -- Supaya APK langsung masuk tanpa menunggu pengecekan role ke server,
   -- simpan juga role di JWT claim app_metadata.
   update auth.users
      set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
    where id in (select id from target);
   ```

4. Jalankan APK dan masuk dengan akun tersebut. Akun bukan admin akan dibawa ke halaman **Akses Ditolak**.

## Menjalankan dengan Expo Go

```bash
cd admin-app
npm install
npx expo start
```

- Buka QR di aplikasi Expo Go (Android).
- Pastikan perangkat dan komputer berada di jaringan yang sama, atau pakai tunnel: `npx expo start --tunnel`.
- Environment opsional: `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Ada fallback publishable key di `src/lib/supabase.js`.

## Build APK

```bash
cd admin-app
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

`preview` menghasilkan APK. `production` menghasilkan AAB untuk Play Store. Jangan pernah menaruh secret key Supabase atau API key ekspedisi di `app.json`, `eas.json`, atau kode aplikasi.

## Fitur APK

- Login email/password, password bisa ditampilkan/disembunyikan.
- Dashboard ringkasan produk, pesanan, stok menipis, dan omzet.
- Produk: tambah/edit, harga & harga lama, stok, kategori, badge, deskripsi, spesifikasi, aktif/nonaktif, hapus.
- Foto produk: pilih dari galeri → unggah ke bucket `product-images` → URL disimpan di `products.image_url`; website otomatis memakai URL tersebut.
- Pesanan: daftar + detail, ubah status 0–4, ubah resi/ekspedisi, lihat riwayat status.
- Tracking: tombol **Coba Lacak Otomatis** memanggil Edge Function `sync-tracking`. Karena provider belum ada, function mengembalikan fallback dan admin tetap memakai status manual.

## Status pesanan

Status memakai kolom `orders.status` yang sudah ada:

| Nilai | Label |
| --- | --- |
| 0 | Pesanan Dibuat |
| 1 | Pesanan Dikemas |
| 2 | Paket Diterima Kurir |
| 3 | Paket Dalam Perjalanan |
| 4 | Paket Sampai Tujuan |

Saat admin menyimpan status, APK mengisi `tracking_synced_at`, `tracking_provider = 'manual'`, dan menambah entri `tracking_history`. Website membaca nilai ini dan berhenti memakai simulasi untuk pesanan tersebut.

## Tracking adapter (belum ada API ekspedisi)

- Klien APK: [`src/services/trackingProvider.js`](../admin-app/src/services/trackingProvider.js) — hanya memanggil Edge Function, tidak menyimpan kredensial.
- Edge Function: [`supabase/functions/sync-tracking/index.ts`](../supabase/functions/sync-tracking/index.ts) — auth admin + placeholder fallback.
- Deploy nanti:

  ```bash
  supabase functions deploy sync-tracking
  ```

- Setelah provider dipilih, ubah **hanya Edge Function**. Simpan kredensial sebagai Supabase Secrets, lalu mapping hasil provider menjadi `status` 0–4 dan `history`.

## Keamanan

- Publishable key aman di browser/APK; RLS yang memisahkan akun dan memberi akses admin.
- `sb_secret_...` yang pernah tampil di chat harus di-rotate dan tidak boleh masuk repo.
- Token Management API juga harus di-rotate.
- Satu akun admin dulu; tambah admin lain dengan mengulangi SQL grant di atas.
