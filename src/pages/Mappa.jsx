import { useCallback, useEffect, useMemo, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useArticoli } from '../hooks/useArticoli.js'
import { useStatoSessione } from '../hooks/useStatoSessione.js'
import { useOnline } from '../hooks/useOnline.js'
import ZoomConCtrl from '../components/ZoomConCtrl.jsx'
import SchedaEvento from '../components/SchedaEvento.jsx'
import CercaVicino from '../components/CercaVicino.jsx'
import ArticoloCard from '../components/ArticoloCard.jsx'
import { distanzaKm, testoDistanza } from '../data/luoghi.js'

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

// Sposta la mappa sul cerchio della ricerca; togliendo la ricerca torna su tutta la Sicilia
function Inquadra({ centro, raggio }) {
  const map = useMap()
  const primaVolta = useRef(true)

  useEffect(() => {
    if (primaVolta.current) {
      primaVolta.current = false
      if (!centro) return // all'apertura la vista iniziale la decide MapContainer
    }
    if (!centro) map.flyToBounds(SICILIA, { padding: [10, 10], duration: 0.8 })
    else if (L.latLngBounds(LIMITI).contains([centro.lat, centro.lon])) {
      // toBounds vuole il lato del quadrato in metri: il doppio del raggio
      map.flyToBounds(L.latLng(centro.lat, centro.lon).toBounds(raggio * 2000), { padding: [20, 20], duration: 0.8 })
    }
  }, [map, centro, raggio])

  return null
}

const COLORE_MARE = '#0e7490'

export default function Mappa() {
  const { caricamento, errore, dati } = useArticoli()
  const online = useOnline()
  // Restano uguali tornando indietro dalla scheda di un articolo (solo finché la scheda del
  // browser è aperta: la posizione non viene conservata oltre)
  const [tema, setTema] = useStatoSessione('mappa-tema', 'Tutti')
  const [centro, setCentro] = useStatoSessione('mappa-centro', null) // { lat, lon, nome, gps }
  const [raggio, setRaggio] = useStatoSessione('mappa-raggio', 15)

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
    // Nella scheda di ogni luogo, gli articoli in evidenza (es. Visit Sicily) vengono per primi
    for (const l of perLuogo.values()) {
      l.articoli.sort((a, b) => Boolean(b.in_evidenza) - Boolean(a.in_evidenza))
    }
    return [...perLuogo.values()]
  }, [articoli, tema])

  const sullaMappa = luoghi.reduce((tot, l) => tot + l.articoli.length, 0)

  // Con una ricerca attiva: gli articoli dentro il raggio, dal più vicino
  // (a pari distanza prima quelli in evidenza, poi i più recenti)
  const vicini = useMemo(() => {
    if (!centro) return null
    return luoghi
      .map((l) => ({ ...l, km: distanzaKm(centro, l) }))
      .sort((a, b) => a.km - b.km)
  }, [luoghi, centro])
  const dentro = vicini?.filter((l) => l.km <= raggio) ?? []
  const articoliVicini = dentro.flatMap((l) => l.articoli.map((a) => ({ a, km: l.km })))
  const luoghiDentro = new Set(dentro.map((l) => `${l.lat},${l.lon}`))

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

      <CercaVicino centro={centro} raggio={raggio} onCentro={setCentro} onRaggio={setRaggio} />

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
          <Inquadra centro={centro} raggio={raggio} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {centro && (
            <>
              <Circle
                center={[centro.lat, centro.lon]}
                radius={raggio * 1000}
                pathOptions={{ color: COLORE_MARE, weight: 2, fillOpacity: 0.08 }}
                interactive={false}
              />
              <CircleMarker
                center={[centro.lat, centro.lon]}
                radius={8}
                pathOptions={{ color: '#fff', weight: 3, fillColor: COLORE_MARE, fillOpacity: 1 }}
              >
                <Tooltip direction="top" offset={[0, -8]}>
                  {centro.gps ? 'Sei qui' : centro.nome}
                </Tooltip>
              </CircleMarker>
            </>
          )}

          {luoghi.map((l) => {
            const chiave = `${l.lat},${l.lon}`
            // con una ricerca attiva, i luoghi fuori dal raggio restano ma sbiaditi
            const fuori = centro && !luoghiDentro.has(chiave)
            return (
              <Marker key={chiave} position={[l.lat, l.lon]} icon={icona(l.articoli.length)} opacity={fuori ? 0.35 : 1}>
                <PopupScheda luogo={l} />
              </Marker>
            )
          })}
        </MapContainer>
      </div>

      {dati && (
        <p className="text-sm fg-secondary mt-3 mb-0">
          {sullaMappa} articoli in {luoghi.length} luoghi. Gli articoli in cui non è citato un comune
          siciliano non compaiono sulla mappa, ma restano nella pagina Notizie.
        </p>
      )}

      {dati && centro && (
        <section className="mt-6" aria-live="polite">
          <h2 className="text-2xl fw-bold mb-1">
            {articoliVicini.length > 0
              ? `${articoliVicini.length} ${articoliVicini.length === 1 ? 'articolo' : 'articoli'} entro ${raggio} km`
              : `Nessun articolo entro ${raggio} km`}
          </h2>
          <p className="fg-secondary mb-4">
            Da {centro.gps ? 'la tua posizione' : centro.nome}
            {centro.gps && centro.vicinoA && (
              <> ({centro.vicinoA.km < 2 ? 'a ' : 'vicino a '}{centro.vicinoA.nome})</>
            )}
            {tema !== 'Tutti' && <>, tema «{tema}»</>}.
            {articoliVicini.length === 0 && vicini?.length > 0 && (
              <> Il più vicino è {testoDistanza(vicini[0].km)}, a {vicini[0].nome}: prova un raggio più ampio
              {tema !== 'Tutti' && ' o il tema «Tutti»'}.</>
            )}
            {!L.latLngBounds(LIMITI).contains([centro.lat, centro.lon]) && (
              <> Sembra che tu sia lontano dalla Sicilia.</>
            )}
          </p>
          {articoliVicini.length > 0 && (
            <div className="row g-4">
              {articoliVicini.map(({ a, km }) => (
                <div key={a.id} className="col-12 md:col-6 lg:col-4">
                  <ArticoloCard articolo={a} distanza={km} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  )
}