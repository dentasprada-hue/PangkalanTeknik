# Pangkalan Teknik — E-Commerce Sparepart Bus

Website jualan sparepart bus & truk untuk usaha **Pangkalan Teknik**. Tampilan dan alurnya dibuat menyerupai Shopee (warna oranye, pencarian, keranjang, checkout, pesanan, dan lacak paket), dengan UI yang simpel dan responsif di HP.

## Fitur

- 🏠 **Beranda**: banner promo, kategori, pencarian, pengurutan, 10 produk sparepart bus.
- 🛒 **Keranjang**: tambah/kurangi/hapus item, subtitle otomatis.
- 💳 **Checkout**: form alamat, pilih ekspedisi (JNE / J&T / SiCepat), pilih pembayaran (Transfer, QRIS, COD).
- 📦 **Pesanan Saya**: riwayat pesanan yang tersimpan di browser (`localStorage`).
- 📍 **Lacak Paket**: input resi/ID pesanan, timeline perjalanan paket mirip Shopee, progress bar, dan tombol **Simulasikan Update Status**.
- 📱 **Responsif**: navigasi bawah khusus mobile, grid produk 2 kolom di HP, tanpa horizontal scroll/swipe.
- 🖼️ **Foto produk asli**: 10 foto stok disimpan lokal di `public/images/` (kredit ada di [`docs/PHOTO-CREDITS.md`](docs/PHOTO-CREDITS.md)).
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

## Cara kerja fitur lacak paket

Fitur lacak berjalan dalam **mode simulasi**:

- Setiap pesanan baru otomatis mendapat nomor resi.
- Status naik satu tahap setiap ~12 detik sejak pesanan dibuat: **Dibuat → Dikemas → Diterima Kurir → Dalam Perjalanan → Sampai Tujuan**.
- Tombol **Simulasikan Update Status** mempercepat simulasi tanpa menunggu.
- Data pesanan disimpan di `localStorage`, jadi tetap ada saat halaman di-refresh (namun tidak sinkron antar-perangkat/browser).

Logika simulasi ada di `src/services/trackingApi.js`. Komponen React hanya memanggil `trackShipment(resi, orders)`, sehingga nanti bisa diganti ke API asli tanpa mengubah tampilan.

Detail riset API tracking asli (dan alasan kenapa tetap pakai simulasi) ada di [`docs/API-TRACKING.md`](docs/API-TRACKING.md).

## Struktur folder

```text
src/
  App.jsx                 # state utama: keranjang, pesanan, navigasi
  styles.css              # seluruh styling (tema oranye ala Shopee)
  data/products.js        # 10 produk + helper path foto lokal
  services/trackingApi.js # API lacak paket (simulasi, siap diganti API asli)
  utils/format.js         # format rupiah, tanggal, ID & resi
  components/
    Header.jsx, CategoryBar.jsx, Banner.jsx
    ProductGrid.jsx, ProductCard.jsx, ProductDetail.jsx
    CartDrawer.jsx, Checkout.jsx, Orders.jsx
    Tracking.jsx, BottomNav.jsx, Footer.jsx
docs/API-TRACKING.md      # perbandingan API tracking + cara pasang
docs/PHOTO-CREDITS.md     # sumber foto produk (Pexels)
```

## Catatan sebelum dipakai sungguhan

Ini adalah **demo front-end**. Untuk operasional usaha sehari-hari, tambahkan:

1. Backend + database (MySQL/PostgreSQL/Firebase/Supabase) agar pesanan tidak hanya tersimpan di browser.
2. Payment gateway sungguhan (Midtrans / QRIS static + verifikasi manual).
3. API tracking berbayar atau workspace ekspedisi untuk resi asli.
4. Halaman admin untuk mengelola stok, harga, dan status pesanan.

## Deploy gratis ke GitHub Pages

Website sudah otomatis di-deploy oleh GitHub Actions setiap kali ada push ke `main`.

- Source GitHub Pages harus diset ke **GitHub Actions** (repo → **Settings → Pages → Build and deployment → Source**).
- Workflow-nya ada di `.github/workflows/deploy.yml`.
- `vite.config.js` sudah memakai `base: '/PangkalanTeknik/'` agar path asset benar di URL `https://dentasprada-hue.github.io/PangkalanTeknik/`.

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
