import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Piccola mappa per le schede: uno o più punti [{ lat, lon, nome }].
// Con un punto si centra su quello, con più punti li inquadra tutti.
export default function MappaPiccola({ punti, zoom = 12 }) {
  if (!punti.length) return null
  const vista =
    punti.length === 1
      ? { center: [punti[0].lat, punti[0].lon], zoom }
      : { bounds: L.latLngBounds(punti.map((p) => [p.lat, p.lon])), boundsOptions: { padding: [24, 24] } }

  return (
    <div className="mappa-piccola">
      <MapContainer {...vista} scrollWheelZoom={false} className="h-100">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {punti.map((p) => (
          <CircleMarker
            key={`${p.lat},${p.lon}`}
            center={[p.lat, p.lon]}
            radius={punti.length === 1 ? 10 : 7}
            pathOptions={{ color: '#fff', weight: 3, fillColor: '#c2410c', fillOpacity: 1 }}
          >
            {p.nome && punti.length > 1 && <Tooltip>{p.nome}</Tooltip>}
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
