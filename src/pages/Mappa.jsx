import { useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useArticoli } from '../hooks/useArticoli.js'
import { useOnline } from '../hooks/useOnline.js'
import ZoomConCtrl from '../components/ZoomConCtrl.jsx'

// Vista iniziale: la Sicilia, con lo zoom adatto alla larghezza dello schermo
const SICILIA = [
  [36.65, 12.4], // sud-ovest
  [38.3, 15.65] //  nord-est
]
// Oltre questi limiti non si può spostare la mappa (isole minori comprese)
const LIMITI = [
  [35.3, 11.6], // sud-ovest (Lampedusa)
  [39.0, 15.9] //  nord-est (Stromboli)
]

const formatoData = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' })

// Segnaposto rotondo con il numero di articoli: più articoli, cerchio più grande
function icona(numero) {
  const lato = Math.round(28 + Math.min(numero, 20) * 1.5)
  return L.divIcon({
    className: 'pin-mappa',
    html: `<span>${numero}</span>`,
    iconSize: [lato, lato]
  })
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
      <h1 className="text-3xl fw-bold mb-1">Mappa degli Eventi</h1>
      <p className="fg-secondary mb-4">
        Gli articoli collocati nel comune o nella località di cui parlano. Tocca un cerchio per vederli.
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
              <Popup maxWidth={300}>
                <p className="fw-bold mb-1">
                  📍 {l.nome}
                  {l.comune !== l.nome && <span className="fw-normal"> ({l.comune})</span>}
                </p>
                <ul className="lista-popup">
                  {l.articoli.slice(0, 6).map((a) => (
                    <li key={a.id}>
                      <a href={a.link} target="_blank" rel="noopener noreferrer">{a.titolo}</a>
                      <small>
                        {a.fonte} · {formatoData.format(new Date(a.data))}
                      </small>
                    </li>
                  ))}
                </ul>
                {l.articoli.length > 6 && <small>e altri {l.articoli.length - 6}…</small>}
              </Popup>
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
