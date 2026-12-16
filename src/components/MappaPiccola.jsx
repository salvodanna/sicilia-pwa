import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { segnalino } from './segnalino.js'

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
          <Marker key={`${p.lat},${p.lon}`} position={[p.lat, p.lon]} icon={segnalino()}>
            {p.nome && punti.length > 1 && <Tooltip direction="top">{p.nome}</Tooltip>}
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
