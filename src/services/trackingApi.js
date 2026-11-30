/**
 * API LACAK PESANAN - MODE SIMULASI
 * ---------------------------------
 * Fungsi ini sengaja dibuat mirip lapisan API: menerima resi, mengembalikan
 * Promise dengan struktur data yang rapi. Nanti bisa diganti dengan fetch()
 * ke backend / provider asli tanpa mengubah komponen React.
 *
 * Lihat docs/API-TRACKING.md untuk daftar API asli dan cara pasangnya.
 */

import { fullAddress } from '../utils/profile.js'

export const STAGE_MS = 12_000 // tiap 12 detik status naik 1 tahap (khusus demo)

export const stages = [
  {
    code: 'DIBUAT',
    label: 'Pesanan Dibuat',
    description: 'Pesanan berhasil dibuat dan sedang diverifikasi toko.',
    location: 'Pangkalan Teknik, Jakarta Pusat',
  },
  {
    code: 'DIKEMAS',
    label: 'Pesanan Dikemas',
    description: 'Barang sedang dikemas oleh tim toko.',
    location: 'Gudang Pangkalan Teknik',
  },
  {
    code: 'DITERIMA_KURIR',
    label: 'Paket Diterima Kurir',
    description: 'Paket sudah diserahkan ke kurir ekspedisi.',
    location: 'Hub Jakarta Pusat',
  },
  {
    code: 'DALAM_PERJALANAN',
    label: 'Paket Dalam Perjalanan',
    description: 'Paket sedang transit menuju kota tujuan.',
    location: 'Hub Transit',
  },
  {
    code: 'TERKIRIM',
    label: 'Paket Sampai Tujuan',
    description: 'Paket telah diterima oleh penerima. Terima kasih sudah belanja!',
    location: 'Alamat tujuan',
  },
]

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const formatTime = (value) =>
  new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

/** Hitung tahap berdasarkan waktu pesanan + offset simulasi. */
export function getStage(order) {
  if (!order) return 0
  const elapsed = Date.now() - new Date(order.createdAt).getTime()
  return Math.min(stages.length - 1, Math.floor(Math.max(0, elapsed) / STAGE_MS) + (order.stageOffset || 0))
}

/** Susun data lacak untuk pesanan yang ada, atau resi acak sebagai demo. */
export function buildTrackingResult(resi, orders = []) {
  const trimmed = String(resi || '').trim().toUpperCase()
  if (!trimmed) {
    throw new Error('Nomor resi pesanan belum tersedia.')
  }

  const order = orders.find(
    (item) =>
      item.resi.toUpperCase() === trimmed || item.id.toUpperCase() === trimmed,
  )

  if (order) {
    const stage = getStage(order)
    const start = new Date(order.createdAt).getTime()
    const step = Math.max(STAGE_MS, (Date.now() - start) / Math.max(stage, 1))

    return {
      resi: order.resi,
      courier: order.courier,
      receiver: order.customer.name,
      destination: fullAddress(order.customer) || order.customer.address,
      stage,
      status: stages[stage].label,
      isDemo: true,
      order,
      history: stages.slice(0, stage + 1).map((item, index) => ({
        ...item,
        done: true,
        time: formatTime(start + index * step),
      })),
    }
  }

  // Resi tidak dikenal -> tetap tampilkan timelines demo yang deterministik.
  let hash = 0
  for (let i = 0; i < trimmed.length; i += 1) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) % 997
  }
  const stage = hash % stages.length
  const start = Date.now() - stage * 60 * 60 * 1000

  return {
    resi: trimmed,
    courier: 'JNE Regular (simulasi)',
    receiver: 'Penerima',
    destination: 'Alamat tujuan',
    stage,
    status: stages[stage].label,
    isDemo: true,
    order: null,
    history: stages.slice(0, stage + 1).map((item, index) => ({
      ...item,
      done: true,
      time: formatTime(start + index * 60 * 60 * 1000),
    })),
  }
}

/** Versi async dipakai jika nanti lacak diambil dari API asli. */
export async function trackShipment(resi, orders = []) {
  await delay(450)
  return buildTrackingResult(resi, orders)
}
