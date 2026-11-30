# Riset API Lacak Paket (per 30 November 2026)

Kesimpulan penting: **belum ada API tracking resi Indonesia yang benar-benar gratis untuk produksi tanpa API key**. Paket gratis biasanya hanya mencakup cek ongkir, dashboard, atau trial API. Karena itu proyek ini menggunakan simulasi dulu, dengan struktur yang mudah diganti ke API asli.

Update terbaru: status bisa diubah manual dari **APK admin**. Bila admin menyimpan status, kolom `orders.tracking_synced_at` diisi dan website berhenti memakai simulasi untuk pesanan itu. Jadi aplikasi tetap bisa dipakai operasional walau provider ekspedisi belum ada.

## Perbandingan penyedia

| Penyedia | Paket gratis | API tracking | Cocok untuk |
| --- | --- | --- | --- |
| [RajaOngkir / Komerce](https://rajaongkir.com/pricing) | Starter Rp0: 100 hit/hari **cek ongkir**, Payment Service, QRISLY | Tracking ada di paket **Enterprise** (Rp249.000/bulan) | Cek ongkir gratis + tracking saat usaha sudah ramai |
| [Biteship](https://biteship.com/pricing) | Starter Rp0: 100 shipment/bulan, real-time tracking di dashboard | Tracking API **Rp10/request** (tidak termasuk kuota gratis Starter; kuota 2.000 mulai paket Grow Rp149.000/bulan) | Rekomendasi termurah untuk tracking asli |
| [Ship24](https://www.ship24.com/pricing) | Free: 10 shipment/bulan (dashboard & tracking page) | Tracking API baru di paket **Pro ($59/bulan)** | Paket internasional, bukan fokus kurir lokal |
| [TrackingMore](https://www.trackingmore.com/pricing.html) | Free: dashboard, 1 tracking page, **0 credit** | API key mulai paket **Basic** | Perlu cek trial/credit berbayar |

Catatan tambahan: ada paket komunitas seperti [`resi-jne`](https://www.npmjs.com/package/resi-jne) yang membaca data resi tanpa API key, tetapi hanya untuk satu ekspedisi, tidak resmi, dan bisa berhenti berfungsi kapan saja jika website ekspedisi berubah. Tidak disarankan untuk usaha yang diandalkan.

## Rekomendasi untuk Pangkalan Teknik

1. **Sekarang**: pakai simulasi di `src/services/trackingApi.js` (gratis, tidak perlu key, tampilan sudah mirip Shopee).
2. **Mau resi asli dengan biaya terendah**: daftar Biteship Starter (Rp0). Tracking lewat dashboard already included; jika perlu API di website, siapkan Rp10/request atau paket Grow.
3. **Mau semua dari satu vendor Indonesia**: RajaOngkir Enterprise (cek ongkir + buat AWB + tracking + payment).
4. **Paket dikirim ke luar negeri**: Ship24 Pro.

## Cara pasang API asli nanti

Jangan pernah menaruh API key di kode React (`VITE_...`) karena akan terlihat oleh semua pengunjung. Buat endpoint backend sendiri, lalu frontend memanggil endpoint tersebut.

Contoh alur:

```text
Browser (React)  →  /api/track?resi=JNE1234567890  →  Backend  →  Provider tracking
```

Contoh backend (Express, skema umum — sesuaikan endpoint & header dengan dokumentasi provider terpilih):

```js
// server.js (contoh, tidak dipakai oleh demo ini)
import express from 'express'

const app = express()
const TRACKING_ENDPOINT = process.env.TRACKING_ENDPOINT // dari dokumentasi provider
const TRACKING_API_KEY = process.env.TRACKING_API_KEY

app.get('/api/track', async (req, res) => {
  const { resi, courier = 'jne' } = req.query

  const response = await fetch(
    `${TRACKING_ENDPOINT}/${encodeURIComponent(resi)}?courier_id=${courier}`,
    {
      headers: {
        Authorization: `Bearer ${TRACKING_API_KEY}`,
        // RajaOngkir memakai header: key: API_KEY
      },
    },
  )

  if (!response.ok) return res.status(502).json({ error: 'Gagal menghubungi provider' })
  return res.json(await response.json())
})

app.listen(3000)
```

Lalu di `src/services/trackingApi.js`, ganti isi `trackShipment` dengan:

```js
export async function trackShipment(resi) {
  const response = await fetch(`/api/track?resi=${encodeURIComponent(resi)}`)
  if (!response.ok) throw new Error('Gagal melacak paket')
  const data = await response.json()

  // Ubah bentuk respons provider ke bentuk yang dipakai panel OrderTracking.jsx:
  return {
    resi,
    courier: data.courier_name,
    destination: data.destination,
    stage: data.delivered ? 4 : 2,
    status: data.status,
    history: data.events.map((event) => ({
      label: event.description,
      description: event.description,
      location: event.location,
      time: event.time,
    })),
    isDemo: false,
    order: null,
  }
}
```

Dengan begitu, panel lacak di `OrderTracking.jsx` tidak perlu diubah.

## Adapter yang dipakai sekarang

Karena user memilih **adapter dulu**, kredensial provider belum dibeli dan belum ada API key:

1. APK admin memanggil Edge Function `supabase/functions/sync-tracking`.
2. Edge Function memverifikasi sesi + `public.is_admin()`.
3. Karena provider belum dikonfigurasi, function membalas `{ fallback: true }`.
4. APK menampilkan pesan fallback dan admin memakai tombol status manual (0–4).
5. Status manual tersimpan di `orders.status`, `tracking_provider = 'manual'`, `tracking_synced_at`, dan `tracking_history`.
6. Website membaca kolom tersebut lewat `getStage()` di `src/services/trackingApi.js`.

Saat provider tersedia, ubah **hanya Edge Function**: simpan API key sebagai Supabase Secret, panggil endpoint provider, lalu kembalikan `status` (0–4) dan `history`. APK dan website tidak perlu diubah. Detail lengkap ada di [`ADMIN-APK.md`](ADMIN-APK.md).
