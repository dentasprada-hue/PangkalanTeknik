export const STATUS_LABELS = [
  'Pesanan Dibuat',
  'Pesanan Dikemas',
  'Paket Diterima Kurir',
  'Paket Dalam Perjalanan',
  'Paket Sampai Tujuan',
]

export const STATUS_CODES = [
  'DIBUAT',
  'DIKEMAS',
  'DITERIMA_KURIR',
  'DALAM_PERJALANAN',
  'TERKIRIM',
]

export const clampStatus = (value) => {
  const status = Number(value)
  if (!Number.isFinite(status)) return 0
  return Math.min(STATUS_LABELS.length - 1, Math.max(0, Math.trunc(status)))
}

export const statusLabel = (value) => STATUS_LABELS[clampStatus(value)]
