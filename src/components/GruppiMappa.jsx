import { useMemo, useState } from 'react'
import { Marker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { segnalino } from './segnalino.js'

// Da questo zoom in su si vedono sempre i singoli segnalini
const ZOOM_SEGNALINI = 11
// Luoghi più vicini di così (in pixel sullo schermo) finiscono nello stesso gruppo
const DISTANZA_GRUPPO = 56

// Cerchio col numero di eventi della zona: più eventi, cerchio più grande
function iconaGruppo(numero) {
  const lato = Math.round(32 + Math.min(numero, 30) * 1.2)
  return L.divIcon({
    className: 'gruppo-mappa',
    html: `<span>${numero}</span>`,
    iconSize: [lato, lato]
  })
}

// Raggruppa i luoghi vicini tra loro alla scala attuale (metodo semplice: si parte dai
// luoghi con più articoli e ognuno si unisce al primo gruppo abbastanza vicino).
function raggruppa(map, luoghi, zoom) {
  if (zoom >= ZOOM_SEGNALINI) return luoghi.map((l) => ({ luoghi: [l] }))
  const ordinati = [...luoghi].sort((a, b) => b.articoli.length - a.articoli.length)
  const gruppi = []
  for (const l of ordinati) {
    const punto = map.project([l.lat, l.lon], zoom)
    const vicino = gruppi.find((g) => g.punto.distanceTo(punto) < DISTANZA_GRUPPO)
    if (vicino) vicino.luoghi.push(l)
    else gruppi.push({ punto, luoghi: [l] })
  }
  return gruppi
}

// luoghi: [{ lat, lon, articoli }]; fuori(l): true se il luogo va mostrato sbiadito;
// popup(l): il contenuto da aprire cliccando un segnalino singolo
export default function GruppiMappa({ luoghi, fuori, popup }) {
  const map = useMap()
  const [zoom, setZoom] = useState(() => map.getZoom())
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })

  const gruppi = useMemo(() => raggruppa(map, luoghi, zoom), [map, luoghi, zoom])

  return gruppi.map((g) => {
    // segnalino: da vicino sempre (col pallino giallo se nello stesso punto ci sono più
    // articoli); da lontano solo per un luogo con un solo articolo
    const vicino = zoom >= ZOOM_SEGNALINI
    if (vicino || (g.luoghi.length === 1 && g.luoghi[0].articoli.length === 1)) {
      const l = g.luoghi[0]
      return (
        <Marker
          key={`${l.lat},${l.lon}`}
          position={[l.lat, l.lon]}
          icon={segnalino(l.articoli.length)}
          opacity={fuori(l) ? 0.35 : 1}
        >
          {popup(l)}
        </Marker>
      )
    }
    // gruppo (o luogo con più articoli): al centro dei suoi luoghi; cliccando si zooma
    // fino a vedere i segnalini
    const confini = L.latLngBounds(g.luoghi.map((l) => [l.lat, l.lon]))
    const totale = g.luoghi.reduce((n, l) => n + l.articoli.length, 0)
    const tuttiFuori = g.luoghi.every(fuori)
    return (
      <Marker
        key={'gruppo:' + g.luoghi.map((l) => `${l.lat},${l.lon}`).sort().join('|')}
        position={confini.getCenter()}
        icon={iconaGruppo(totale)}
        opacity={tuttiFuori ? 0.35 : 1}
        title={
          g.luoghi.length === 1
            ? `${totale} articoli in questo luogo: clicca per avvicinarti`
            : `${totale} articoli in ${g.luoghi.length} luoghi: clicca per avvicinarti`
        }
        eventHandlers={{
          click: () =>
            g.luoghi.length === 1
              ? map.flyTo(confini.getCenter(), Math.max(ZOOM_SEGNALINI, zoom), { duration: 0.6 })
              : map.flyToBounds(confini, { padding: [60, 60], maxZoom: ZOOM_SEGNALINI, duration: 0.6 })
        }}
      />
    )
  })
}
