# Kredit Foto Produk

Foto produk memakai stok gratis dari [Pexels](https://www.pexels.com/license/) dan disimpan lokal di `public/images/` agar tetap tampil tanpa koneksi internet.

| File | Produk | URL gambar sumber |
| --- | --- | --- |
| `handle-pintu.jpg` | Handle Pintu Bus Stainless | https://images.pexels.com/photos/17324352/pexels-photo-17324352/free-photo-of-close-up-of-a-bus-grab-handle.jpeg |
| `spion-bus.jpg` | Spion Bus Besar Anti Silau | https://images.pexels.com/photos/19517993/pexels-photo-19517993/free-photo-of-close-up-of-taxi-mirror.jpeg |
| `lampu-depan.jpg` | Lampu Depan Bus LED | https://images.pexels.com/photos/33466821/pexels-photo-33466821.jpeg |
| `kursi-bus.jpg` | Kursi Bus Reclining | https://images.pexels.com/photos/2817468/pexels-photo-2817468.jpeg |
| `seatbelt-bus.jpg` | Seatbelt Bus 3 Poin | https://images.pexels.com/photos/12959476/pexels-photo-12959476.jpeg |
| `handrail-bus.jpg` | Handrail Bus Stainless | https://images.pexels.com/photos/7251088/pexels-photo-7251088.jpeg |
| `wiper-bus.jpg` | Wiper Arm Bus Heavy Duty | https://images.pexels.com/photos/7409799/pexels-photo-7409799.jpeg |
| `kaca-jendela.jpg` | Kaca Jendela Bus Tempered | https://images.pexels.com/photos/14028104/pexels-photo-14028104.jpeg |
| `tuas-gear.jpg` | Tuas Gear Bus / Persneling | https://images.pexels.com/photos/38056721/pexels-photo-38056721/free-photo-of-close-up-of-a-manual-gear-shift-knob-in-car.jpeg |
| `engsel-pintu.jpg` | Engsel Pintu Bus Tiga Siku | https://images.pexels.com/photos/11891393/pexels-photo-11891393.jpeg |

Foto dipanggil lewat helper `productImage()` di `src/data/products.js` supaya path-nya otomatis mengikuti `BASE_URL` saat di-deploy ke GitHub Pages.
