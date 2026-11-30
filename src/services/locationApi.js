const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client'
const TILE_SIZE = 256
const MAP_WIDTH = 480
const MAP_HEIGHT = 300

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

const lonToPixel = (lon, zoom) => ((lon + 180) / 360) * 2 ** zoom * TILE_SIZE
const latToPixel = (lat, zoom) => {
  const sin = Math.sin((lat * Math.PI) / 180)
  return (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * 2 ** zoom * TILE_SIZE
}

/**
 * Susun 3x3 ubin peta di sekitar titik. Pin akan ditempatkan di tengah
 * container oleh komponen LocationMap, tanpa kontrol/attribusi dari iframe.
 */
export function getMapTiles(latitude, longitude, zoom = 16) {
  const lat = Number(latitude)
  const lon = Number(longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null

  const count = 2 ** zoom
  const centerX = lonToPixel(lon, zoom)
  const centerY = latToPixel(lat, zoom)
  const tileX = Math.floor(centerX / TILE_SIZE)
  const tileY = Math.floor(centerY / TILE_SIZE)
  const offsetX = centerX - tileX * TILE_SIZE
  const offsetY = centerY - tileY * TILE_SIZE

  const tiles = []
  for (let row = -1; row <= 1; row += 1) {
    for (let column = -1; column <= 1; column += 1) {
      const x = (tileX + column + count) % count
      const y = Math.max(0, Math.min(count - 1, tileY + row))
      tiles.push({ x, y, left: column * TILE_SIZE, top: row * TILE_SIZE })
    }
  }

  return {
    zoom,
    tiles,
    left: MAP_WIDTH / 2 - offsetX,
    top: MAP_HEIGHT / 2 - offsetY,
  }
}
