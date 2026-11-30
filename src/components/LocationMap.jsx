import { MapPin } from 'lucide-react'
import { getMapTiles } from '../services/locationApi.js'

export default function LocationMap({ latitude, longitude }) {
  const map = getMapTiles(latitude, longitude)
  if (!map) return null

  return (
    <div className="mini-map" role="img" aria-label={`Titik lokasi ${latitude}, ${longitude}`}>
      <div className="mini-map-tiles" style={{ left: map.left, top: map.top }}>
        {map.tiles.map((tile) => (
          <img
            key={`${tile.x}-${tile.y}`}
            src={`https://tile.openstreetmap.org/${map.zoom}/${tile.x}/${tile.y}.png`}
            style={{ left: tile.left, top: tile.top }}
            alt=""
            loading="eager"
            draggable="false"
          />
        ))}
      </div>
      <MapPin className="mini-map-pin" size={34} strokeWidth={2.4} fill="currentColor" />
    </div>
  )
}
