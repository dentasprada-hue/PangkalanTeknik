const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client'

/**
 * Ambil perkiraan wilayah dari titik koordinat.
 * Memakai endpoint publik BigDataCloud (tanpa API key, CORS diizinkan),
 * jadi tidak perlu menyimpan secret key di browser.
 */
export async function reverseGeocode(latitude, longitude) {
  const url = `${REVERSE_GEOCODE_URL}?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&localityLanguage=id`
  const response = await fetch(url)
  if (!response.ok) throw new Error('Gagal membaca alamat dari titik lokasi.')

  const data = await response.json()
  const administrative = Array.isArray(data.localityInfo?.administrative)
    ? data.localityInfo.administrative
    : []
  const nameAt = (level) => administrative.find((item) => item.adminLevel === level)?.name || ''

  const kelurahan = data.locality || nameAt(6)
  const kota = nameAt(5) || data.city || kelurahan
  const provinsi = nameAt(4) || data.principalSubdivision || ''

  return {
    address: [kelurahan, kota, provinsi].filter(Boolean).join(', '),
    city: kota,
    province: provinsi,
    postalCode: data.postcode || '',
  }
}

/** Embed peta OpenStreetMap dengan penanda di titik user. */
export function getMapEmbedUrl(latitude, longitude) {
  const lat = Number(latitude)
  const lon = Number(longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return ''

  const delta = 0.006
  const bbox = `${lon - delta},${lat - delta},${lon + delta},${lat + delta}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lon}`)}`
}
