import { useCallback, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useArticoli } from '../hooks/useArticoli.js'
import { useOnline } from '../hooks/useOnline.js'
import ZoomConCtrl from '../components/ZoomConCtrl.jsx'
import SchedaEvento from '../components/SchedaEvento.jsx'

// Vista iniziale: la Sicilia, con lo zoom adatto alla larghezza dello schermo
const SICILIA = [
  [36.65, 12.4], // sud-ovest
  [38.3, 15.65] //  nord-est
]
// Recinto largo attorno alla Sicilia: impedisce di "perdersi" spostando la mappa, ma lascia
// spazio intorno perché le schede dei luoghi sulla costa (Palermo, Eolie...) entrino sempre,
// anche sui telefoni dove la mappa è stretta
const LIMITI = [
  [32.5, 8.5], //  sud-ovest
  [42.5, 19.5] //  nord-est
]

// Segnaposto rotondo con il numero di articoli: più articoli, cerchio più grande
function icona(numero) {
  const lato = Math.round(28 + Math.min(numero, 20) * 1.5)
  return L.divIcon({
    className: 'pin-mappa',
    html: `<span>${numero}</span>`,
    iconSize: [lato, lato]
  })
}

// Popup con la scheda. Leaflet sposta la mappa per far entrare il popup quando si apre, ma
// il contenuto React arriva un attimo dopo (e cambia altezza passando da un articolo
// all'altro): qui si misura la scheda già disegnata e, se esce dalla mappa, si sposta la mappa.
const MARGINE = 16

function PopupScheda({ luogo }) {
  const popup = useRef(null)
  const map = useMap()

  const mostraTutta = useCallback(() => {
    const el = popup.current?.getElement()
    if (!el) return
    const p = el.getBoundingClientRect()
    const m = map.getContainer().getBoundingClientRect()
    // sugli schermi piccoli il margine si riduce, se no la scheda non entrerebbe
    const mx = Math.max(0, Math.min(MARGINE, (m.width - p.width) / 2))
    const my = Math.max(0, Math.min(MARGINE, (m.height - p.height) / 2))
    let dx = 0
    let dy = 0
    if (p.top - my < m.top) dy = p.top - my - m.top
    else if (p.bottom + my > m.bottom) dy = p.bottom + my - m.bottom
    if (p.left - mx < m.left) dx = p.left - mx - m.left
    else if (p.right + mx > m.right) dx = p.right + mx - m.right
    if (dx || dy) map.panBy([dx, dy])
  }, [map])

  return (
    <Popup ref={popup} className="popup-scheda" minWidth={260} maxWidth={280} autoPan={false}>
      <SchedaEvento luogo={luogo} onCambio={mostraTutta} />
    </Popup>
  )
}

export default function Mappa() {
  const { caricamento, errore, dati } = useArticoli()
  const online = useOnline()
  const [tema, setTema] = useState('Eventi')

  const articoli = dati?.articoli ?? []
  const temi = ['Tutti', ...(dati?.temi ?? [])]

  // Un segnaposto per luogo, con tutti gli articoli che ne parlano
  const luoghi = useMemo(() => {
    const perLuogo = new Map()
    for (const a of articoli) {
      if (a.lat == null || (tema !== 'Tutti' && a.tema !== tema)) continue
      const chiave = `${a.lat},${a.lon}`
      if (!perLuogo.has(chiave)) {
        perLuogo.set(chiave, { nome: a.luogo, comune: a.comune, lat: a.lat, lon: a.lon, articoli: [] })
      }
      perLuogo.get(chiave).articoli.push(a)
    }
    return [...perLuogo.values()]
  }, [articoli, tema])

  const sullaMappa = luoghi.reduce((tot, l) => tot + l.articoli.length, 0)

  return (
    <main className="container py-8">
      <h1 className="text-3xl fw-bold mb-1">Mappa degli eventi</h1>
      <p className="fg-secondary mb-4">
        Gli eventi collocati nel comune o nella località di cui parlano. Tocca un cerchio per aprire la scheda;
        per lo zoom usa i pulsanti + e −, Ctrl + rotella del mouse o, sul telefono, due dita.
      </p>

      <div className="d-flex flex-wrap gap-2 mb-4" role="group" aria-label="Filtra per tema">
        {temi.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip ${tema === t ? 'active' : ''}`}
            aria-pressed={tema === t}
            onClick={() => setTema(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {caricamento && <p>Caricamento…</p>}
      {errore && <div className="alert theme-warning">Non è stato possibile caricare gli articoli.</div>}
      {!online && (
        <div className="alert theme-warning">
          Sei offline: i segnaposto ci sono, ma lo sfondo della mappa richiede la connessione.
        </div>
      )}

      <div className="mappa-contenitore">
        <MapContainer
          bounds={SICILIA}
          boundsOptions={{ padding: [10, 10] }}
          zoomSnap={0.5}
          minZoom={6}
          maxBounds={LIMITI}
          maxBoundsViscosity={0.8}
          scrollWheelZoom={false}
          className="mappa"
        >
          <ZoomConCtrl />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {luoghi.map((l) => (
            <Marker key={`${l.lat},${l.lon}`} position={[l.lat, l.lon]} icon={icona(l.articoli.length)}>
              <PopupScheda luogo={l} />
            </Marker>
          ))}
        </MapContainer>
      </div>

      {dati && (
        <p className="text-sm fg-secondary mt-3 mb-0">
          {sullaMappa} articoli in {luoghi.length} luoghi. Gli articoli in cui non è citato un comune
          siciliano non compaiono sulla mappa, ma restano nella pagina Notizie.
        </p>
      )}
    </main>
  )
}