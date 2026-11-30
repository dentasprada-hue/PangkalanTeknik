import { supabase } from '../lib/supabase.js'
import { clampStatus } from '../lib/status.js'

const fallback = (message) => ({
  ok: false,
  fallback: true,
  message: message || 'Lacak otomatis belum tersedia. Status tetap bisa diubah manual.',
})

const normalizeHistory = (events = []) =>
  events
    .map((item) => ({
      code: item.code || item.status_code || '',
      label: item.label || item.status || item.description || 'Update ekspedisi',
      description: item.description || '',
      location: item.location || '',
      time: item.time || item.timestamp || new Date().toISOString(),
      source: item.source || 'provider',
    }))
    .filter((item) => item.label)

/**
 * Adapter tracking. Tidak ada API key di APK.
 *
 * Sekarang: memanggil Edge Function `sync-tracking`. Kalau function belum
 * dipasang/provider belum ada, hasilnya fallback dan admin memakai status manual.
 * Nanti: cukup ubah Edge Function saja, aplikasi tidak perlu diubah.
 */
export async function syncTracking({ resi, courier, order }) {
  if (!resi) return fallback('Nomor resi belum tersedia.')

  try {
    const { data, error } = await supabase.functions.invoke('sync-tracking', {
      body: {
        resi: String(resi).trim(),
        courier: String(courier || '').trim(),
        orderId: order?.id || null,
      },
    })
    if (error) return fallback('Sync tracking belum aktif. Gunakan update status manual.')
    if (!data?.ok || data?.fallback) {
      return fallback(data?.message || 'Provider ekspedisi belum dikonfigurasi.')
    }

    return {
      ok: true,
      provider: data.provider || 'ekspedisi',
      status: clampStatus(data.status),
      resi: data.resi || resi,
      courier: data.courier || courier,
      history: normalizeHistory(data.history),
      raw: data.raw || null,
    }
  } catch (err) {
    return fallback(err.message || 'Gagal menghubungi layanan tracking.')
  }
}
