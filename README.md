# Pangkalan Teknik — E-Commerce Sparepart Bus

Website jualan sparepart bus & truk untuk usaha **Pangkalan Teknik**. Alurnya terinspirasi marketplace (pencarian, keranjang, checkout, pesanan, dan lacak paket), dengan tema warna biru, UI simpel, dan responsif di HP.

## Fitur

- 🏠 **Beranda**: banner promo, kategori, pencarian, pengurutan, 10 produk sparepart bus.
- 🛒 **Keranjang**: tambah/kurangi/hapus item, subtitle otomatis.
- 🔐 **Akun**: login/register pakai Gmail/email yang dipakai sehari-hari, langsung masuk tanpa verifikasi email. Password bisa ditampilkan/disembunyikan. Checkout hanya bisa setelah nama, HP, alamat, detail alamat, dan kota terisi.
- 📍 **Lokasi**: tombol **Gunakan Lokasi Saya** mengambil titik asli user, mengisi wilayah sekitar otomatis, dan menampilkan pratinjau peta dengan pin. Detail alamat (nomor rumah/patokan) tetap wajib diisi manual. Alamat tersimpan per akun dan tampil di header ("Dikirim ke ...").
- 💳 **Checkout**: alamat dari akun, pilih ekspedisi (JNE / J&T / SiCepat), pilih pembayaran (Transfer, QRIS, COD).
- 📦 **Pesanan Saya**: riwayat pesanan tersimpan di Supabase dan terpisah otomatis per akun (RLS).
- 📍 **Lacak per Pesanan**: tombol **Lacak Paket** di tiap kartu pesanan membuka rute, progress, riwayat perjalanan, dan tombol **Simulasikan Update Status** langsung di halaman Pesanan — tanpa halaman lacak terpisah.
- 📱 **Responsif**: navigasi bawah khusus mobile, grid produk 2 kolom di HP, tanpa horizontal scroll/swipe.
- 🧰 **Admin APK terpisah**: kelola produk, harga, foto, dan status pesanan lewat Expo; website tetap khusus pelanggan. Lihat [`docs/ADMIN-APK.md`](docs/ADMIN-APK.md).
- 🖼️ **Foto produk asli**: 10 foto stok disimpan lokal di `public/images/` (kredit ada di [`docs/PHOTO-CREDITS.md`](docs/PHOTO-CREDITS.md)); foto baru dari admin memakai Supabase Storage.
- 🔧 **Ikon SVG**: semua ikon UI memakai `lucide-react`, bukan emoji.

Daftar 10 produk: handle pintu, spion, lampu LED, kursi bus, seatbelt, handrail, wiper arm, kaca jendela, tuas gear, dan engsel pintu.

## Cara menjalankan

Butuh Node.js 18+ (disarankan 20+).

```bash
npm install
npm run dev
```

Buka URL yang muncul di terminal (biasanya `http://localhost:5173`).

Build untuk produksi:

```bash
npm run build
npm run preview
```

## Supabase (database & akun)

Project yang dipakai: `https://fnjtlujdqatbyxckfysh.supabase.co`.

- Migration lengkap (tabel `profiles`, `products`, `orders`, `order_items`, trigger, dan RLS) ada di [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). Kolom titik lokasi dan detail alamat ada di [`supabase/migrations/0002_profile_location.sql`](supabase/migrations/0002_profile_location.sql). Dukungan admin APK ada di [`supabase/migrations/0003_admin_app.sql`](supabase/migrations/0003_admin_app.sql).
- Tabel sudah aktif dengan **Row Level Security**: user hanya bisa membaca/menulis profil dan pesanannya sendiri. Katalog produk bisa dibaca publik. Admin APK memakai `public.is_admin()` untuk mengelola data tanpa membuka akses ke akun biasa.
- File `.env` berisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY`. Publishable key **aman di browser** selama RLS aktif. Salin `.env.example` sebagai contoh.
- Nilai di `.env` juga punya fallback di `src/lib/supabase.js`, jadi GitHub Pages tetap berfungsi walau secrets belum diset. Opsi secrets: `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` di repo → Settings → Secrets and variables → Actions.
- Auth sudah diset `mailer_autoconfirm = true` (tanpa email verifikasi) dan redirect URLs Vercel/GitHub Pages/localhost terdaftar. Kalau dibuat project baru, ulangi pengaturan di Auth → Providers → Email dan Auth → URL Configuration.
- **Secret key (`sb_secret_...`) tidak pernah dipakai di frontend dan tidak boleh committed.** Karena pernah ditempel di chat, sebaiknya di-rotate di dashboard Supabase.

Alur akun:

1. Klik **Masuk / Daftar** di header (atau saat checkout) untuk buat akun.
2. Setelah masuk, buka **Alamat Pengiriman**, tekan **Gunakan Lokasi Saya**, lalu isi detail alamat (nomor rumah/patokan). Kelurahan, kota, dan provinsi diisi otomatis; kode pos diisi jika tersedia. Semua tetap bisa diubah manual.
3. Keranjang dan pesanan tersimpan per akun, tidak campur dengan akun lain.

## Cara kerja fitur lacak paket

Fitur lacak berjalan dalam **mode simulasi** dan diakses dari **Pesanan Saya**:

- Setiap pesanan baru otomatis mendapat nomor resi.
- Tekan **Lacak Paket** pada kartu pesanan untuk membuka panel lacak di tempat itu saja.
- Status naik satu tahap setiap ~12 detik sejak pesanan dibuat: **Dibuat → Dikemas → Diterima Kurir → Dalam Perjalanan → Sampai Tujuan**.
- Tombol **Simulasikan Update Status** mempercepat simulasi tanpa menunggu.
- Data pesanan disimpan di Supabase, jadi tetap ada saat refresh dan bisa diakses dari perangkat lain dengan akun yang sama.
- Kalau admin APK sudah menyimpan status/manual sync, website memakai status tersebut dan simulasi dimatikan untuk pesanan itu.
- Tidak ada halaman atau menu **Lacak Paket** terpisah.

Logika simulasi ada di `src/services/trackingApi.js`. Panel inline memakai `buildTrackingResult(resi, orders)` untuk langsung merender data pesanan, sedangkan `trackShipment(resi, orders)` tetap disediakan sebagai versi async kalau nanti diganti API asli. Tampilannya ada di `src/components/OrderTracking.jsx`. Adapter dan fallback ekspedisi ada di [`docs/ADMIN-APK.md`](docs/ADMIN-APK.md).

Detail riset API tracking asli (dan alasan kenapa tetap pakai simulasi) ada di [`docs/API-TRACKING.md`](docs/API-TRACKING.md).

## Struktur folder

```text
src/
  App.jsx                 # state utama: auth, profil, keranjang, pesanan, navigasi
  styles.css              # seluruh styling (tema biru)
  lib/supabase.js         # client Supabase (publishable key)
  services/storeApi.js    # query products/profiles/orders ke Supabase
  services/locationApi.js # reverse geocode + ubin peta pratinjau tanpa API key
  services/trackingApi.js # API lacak paket (simulasi + status manual admin)
  utils/format.js         # format rupiah, tanggal, ID & resi
  utils/profile.js        # validasi kelengkapan profil
  data/products.js        # fallback katalog + helper path foto lokal
  components/
    Header.jsx, CategoryBar.jsx, Banner.jsx
    ProductGrid.jsx, ProductCard.jsx, ProductDetail.jsx
    CartDrawer.jsx, Checkout.jsx, Orders.jsx, OrderTracking.jsx
    BottomNav.jsx, Footer.jsx
    AuthModal.jsx, ProfileModal.jsx, LocationMap.jsx
supabase/migrations/0001_init.sql # schema + RLS + seed produk
supabase/migrations/0002_profile_location.sql # titik lokasi & detail alamat
supabase/migrations/0003_admin_app.sql # role admin, Storage, kolom tracking
supabase/functions/sync-tracking/ # adapter ekspedisi (fallback dulu)
admin-app/                # project Expo untuk APK admin
docs/ADMIN-APK.md         # cara grant admin, Expo Go, build APK
docs/API-TRACKING.md      # perbandingan API tracking + cara pasang
docs/PHOTO-CREDITS.md     # sumber foto produk (Pexels)
```

## Catatan sebelum dipakai sungguhan

Database dan akun sudah memakai Supabase. Untuk operasional usaha sehari-hari, tambahkan:

1. Payment gateway sungguhan (Midtrans / QRIS static + verifikasi manual), karena checkout saat ini hanya membuat pesanan tanpa pembayaran.
2. Admin sudah tersedia sebagai APK Expo; berikan akses admin ke satu email via `admin_users` (lihat [`docs/ADMIN-APK.md`](docs/ADMIN-APK.md)).
3. API tracking berbayar atau workspace ekspedisi untuk resi asli. Sementara itu, status diubah manual dari APK dan adapter fallback sudah disiapkan.

## Deploy gratis ke GitHub Pages

Website sudah otomatis di-deploy oleh GitHub Actions setiap kali ada push ke `main`.

- Source GitHub Pages harus diset ke **GitHub Actions** (repo → **Settings → Pages → Build and deployment → Source**).
- Workflow-nya ada di `.github/workflows/deploy.yml`.
- `vite.config.js` otomatis memakai `base: '/PangkalanTeknik/'` di GitHub Pages dan `base: '/'` di Vercel (terdeteksi dari env `VERCEL`). Bisa ditimpa dengan `VITE_BASE_PATH`.
- Untuk Vercel, import repo ini dengan framework Vite, build command `npm run build`, output directory `dist`, lalu isi env `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY`.

Untuk cek manual: jalankan `npm run build`, lalu lihat hasil di folder `dist`.

## Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: Pangkalan Teknik e-commerce"
git remote add origin https://github.com/dentasprada-hue/PangkalanTeknik.git
git branch -M main
git push -u origin main
```
