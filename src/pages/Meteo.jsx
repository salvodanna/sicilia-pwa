import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import CampoLocalita from '../components/CampoLocalita.jsx'
import FotoTestata from '../components/FotoTestata.jsx'
import Icona from '../components/Icona.jsx'
import { ICONE, ICONE_CIELO } from '../data/icone.js'
import { trovaLuogo } from '../data/luoghi.js'
import { useStatoSessione } from '../hooks/useStatoSessione.js'
import {
  cielo, vento, forzaVento, statoMare, previsioni, ventoSpiagge, datiOra, SPIAGGE,
  valutaSpiaggia, NOMI_LIVELLO, confrontaLivello
} from '../data/meteo.js'
import './Meteo.css'

const giornoBreve = new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric' })
const ora = (iso) => iso?.slice(11, 16)
const intero = (n) => (n == null ? '–' : Math.round(n))
const decimale = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 })

// Freccia che indica VERSO DOVE va il vento (la direzione dei dati è quella da cui arriva)
function FrecciaVento({ gradi }) {
  return (
    <span className="freccia-vento" style={{ transform: `rotate(${gradi + 180}deg)` }} aria-hidden="true">
      <Icona svg={ICONE.freccia} />
    </span>
  )
}

// Giorni e fasce orarie per la balneazione
const GIORNI = ['Oggi', 'Domani', 'Dopodomani']
const FASCE = [
  { ora: '10:00', nome: 'Mattina (10)' },
  { ora: '13:00', nome: 'Mezzogiorno (13)' },
  { ora: '16:00', nome: 'Pomeriggio (16)' }
]
const COLORI_LIVELLO = { ottimo: '#15803d', buono: '#65a30d', mosso: '#d97706', sconsigliato: '#b91c1c' }

function isoGiorno(scarto) {
  const d = new Date()
  d.setDate(d.getDate() + scarto)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Meteo() {
  return (
    <main className="pagina-meteo">
      <header className="meteo-testata con-foto">
        <FotoTestata sezione="meteo" />
        <div className="container">
          <p className="meteo-occhiello"><Icona svg={ICONE.info} /> Info utili</p>
          <h1 className="meteo-titolo">Meteo e vento</h1>
          <p className="meteo-intro">
            Le previsioni per la tua meta e, per chi va al mare, le spiagge più riparate dal
            vento di oggi e dei prossimi due giorni.
          </p>
        </div>
      </header>

      <div className="container py-6">
        <PrevisioniLocalita />
        <VentoBalneazione />
        <p className="text-xs fg-secondary mt-8 mb-0">
          Dati meteo e mare: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a> (CC BY 4.0).
          Le previsioni sono indicative: per la sicurezza in mare segui sempre le indicazioni dei
          bagnini e gli avvisi della Capitaneria di Porto.
        </p>
      </div>
    </main>
  )
}

// ---------------------------------------------------------------------------
// 1) Previsioni per una località
// ---------------------------------------------------------------------------
function PrevisioniLocalita() {
  const [luogo, setLuogo] = useStatoSessione('meteo-luogo', trovaLuogo('Palermo'))
  const [stato, setStato] = useState({ caricamento: true, errore: null, dati: null })

  useEffect(() => {
    if (!luogo) return
    let annullato = false
    setStato((s) => ({ ...s, caricamento: true, errore: null }))
    previsioni(luogo)
      .then((dati) => !annullato && setStato({ caricamento: false, errore: null, dati }))
      .catch((errore) => !annullato && setStato({ caricamento: false, errore, dati: null }))
    return () => {
      annullato = true
    }
  }, [luogo])

  const { dati, caricamento, errore } = stato
  const ora_ = dati?.meteo.current
  const giorni = dati?.meteo.daily
  const mare = dati?.mare?.current
  const conMare = mare && mare.wave_height != null

  return (
    <section className="meteo-sezione" aria-labelledby="meteo-localita">
      <h2 id="meteo-localita" className="meteo-sezione-titolo">Previsioni per località</h2>
      <div className="meteo-cerca">
        <CampoLocalita etichetta="Località" valore={luogo} onScegli={setLuogo} gps />
      </div>

      {errore && (
        <div className="alert theme-warning">
          Non è stato possibile scaricare le previsioni. Se sei offline, riprova quando torni connesso.
        </div>
      )}
      {caricamento && !dati && <p>Caricamento delle previsioni…</p>}

      {dati && ora_ && (
        <div className={`meteo-scheda ${caricamento ? 'in-aggiornamento' : ''}`}>
          <div className="meteo-adesso">
            <div className="meteo-adesso-cielo">
              <Icona svg={ICONE_CIELO[cielo(ora_.weather_code).icona]} className="meteo-icona-grande" />
              <div>
                <p className="meteo-luogo">{luogo.nome} <span>· {luogo.provincia}</span></p>
                <p className="meteo-temperatura">{intero(ora_.temperature_2m)}°</p>
                <p className="meteo-descrizione">{cielo(ora_.weather_code).testo}</p>
              </div>
            </div>
            <dl className="meteo-dettagli">
              <div>
                <dt><Icona svg={ICONE.termometro} /> Percepita</dt>
                <dd>{intero(ora_.apparent_temperature)}°</dd>
              </div>
              <div>
                <dt><Icona svg={ICONE.goccia} /> Umidità</dt>
                <dd>{intero(ora_.relative_humidity_2m)}%</dd>
              </div>
              <div>
                <dt><Icona svg={ICONE.vento} /> Vento</dt>
                <dd>
                  <FrecciaVento gradi={ora_.wind_direction_10m} />
                  {vento(ora_.wind_direction_10m).nome} {intero(ora_.wind_speed_10m)} km/h
                  <small>{forzaVento(ora_.wind_speed_10m)}, raffiche {intero(ora_.wind_gusts_10m)}</small>
                </dd>
              </div>
              {conMare && (
                <div>
                  <dt><Icona svg={ICONE.onde} /> Mare</dt>
                  <dd>
                    {statoMare(mare.wave_height)}
                    <small>onda {decimale.format(mare.wave_height)} m{mare.sea_surface_temperature != null && `, acqua ${intero(mare.sea_surface_temperature)}°`}</small>
                  </dd>
                </div>
              )}
              {giorni && (
                <div>
                  <dt><Icona svg={ICONE.alba} /> Sole</dt>
                  <dd>
                    {ora(giorni.sunrise[0])} – {ora(giorni.sunset[0])}
                    <small>UV max {intero(giorni.uv_index_max[0])}</small>
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {giorni && (
            <ol className="meteo-giorni" aria-label="Prossimi 7 giorni">
              {giorni.time.map((g, i) => {
                const c = cielo(giorni.weather_code[i])
                const [a, m, d] = g.split('-').map(Number)
                return (
                  <li key={g}>
                    <span className="meteo-giorno-nome">{i === 0 ? 'Oggi' : giornoBreve.format(new Date(a, m - 1, d))}</span>
                    <Icona svg={ICONE_CIELO[c.icona]} className="meteo-giorno-icona" />
                    <span className="visually-hidden">{c.testo}</span>
                    <span className="meteo-giorno-temp">
                      <strong>{intero(giorni.temperature_2m_max[i])}°</strong> {intero(giorni.temperature_2m_min[i])}°
                    </span>
                    <span className="meteo-giorno-pioggia" title="Probabilità di pioggia">
                      <Icona svg={ICONE.goccia} /> {intero(giorni.precipitation_probability_max[i])}%
                    </span>
                    <span className="meteo-giorno-vento" title={`${vento(giorni.wind_direction_10m_dominant[i]).nome}`}>
                      <FrecciaVento gradi={giorni.wind_direction_10m_dominant[i]} />
                      {vento(giorni.wind_direction_10m_dominant[i]).sigla} {intero(giorni.wind_speed_10m_max[i])}
                    </span>
                    {dati.mare?.daily?.wave_height_max?.[i] != null && (
                      <span className="meteo-giorno-mare" title="Onda massima">
                        <Icona svg={ICONE.onde} /> {decimale.format(dati.mare.daily.wave_height_max[i])} m
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// 2) Vento e mare: le spiagge più riparate
// ---------------------------------------------------------------------------
function VentoBalneazione() {
  const [giorno, setGiorno] = useStatoSessione('meteo-giorno', 0)
  const [fascia, setFascia] = useStatoSessione('meteo-fascia', '13:00')
  const [stato, setStato] = useState({ caricamento: true, errore: null, dati: null })

  useEffect(() => {
    let annullato = false
    ventoSpiagge()
      .then((dati) => !annullato && setStato({ caricamento: false, errore: null, dati }))
      .catch((errore) => !annullato && setStato({ caricamento: false, errore, dati: null }))
    return () => {
      annullato = true
    }
  }, [])

  const quando = `${isoGiorno(giorno)}T${fascia}`

  const spiagge = useMemo(() => {
    if (!stato.dati) return []
    return SPIAGGE.map((s, i) => {
      const d = datiOra(stato.dati, i, quando)
      return d ? { ...s, ...d, ...valutaSpiaggia(s, d) } : null
    })
      .filter(Boolean)
      .sort((a, b) => confrontaLivello(a.livello, b.livello) || a.velocita - b.velocita)
  }, [stato.dati, quando])

  // Vento prevalente sull'isola: media dei vettori delle spiagge
  const prevalente = useMemo(() => {
    if (!spiagge.length) return null
    let x = 0
    let y = 0
    for (const s of spiagge) {
      x += s.velocita * Math.sin((s.direzione * Math.PI) / 180)
      y += s.velocita * Math.cos((s.direzione * Math.PI) / 180)
    }
    const gradi = ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360
    const velocita = spiagge.reduce((t, s) => t + s.velocita, 0) / spiagge.length
    // zone dove almeno metà delle spiagge è "ottimo" o "buono"
    const zone = {}
    for (const s of spiagge) {
      zone[s.zona] ??= { buone: 0, tutte: 0 }
      zone[s.zona].tutte += 1
      if (s.livello === 'ottimo' || s.livello === 'buono') zone[s.zona].buone += 1
    }
    const migliori = Object.entries(zone).filter(([, z]) => z.buone * 2 >= z.tutte).map(([nome]) => nome)
    return { gradi, velocita, migliori, tutte: migliori.length === Object.keys(zone).length }
  }, [spiagge])

  return (
    <section className="meteo-sezione mt-10" aria-labelledby="meteo-vento">
      <h2 id="meteo-vento" className="meteo-sezione-titolo">Vento e mare: dove fare il bagno</h2>
      <p className="fg-secondary">
        Quando il vento soffia da terra il mare sotto costa resta calmo; quando arriva dal mare
        porta le onde a riva. Scegli il giorno e l'ora: le spiagge sono ordinate dalla più riparata.
      </p>

      <div className="meteo-scelte">
        <div role="group" aria-label="Giorno" className="d-flex flex-wrap gap-2">
          {GIORNI.map((g, i) => (
            <button key={g} type="button" className={`chip ${giorno === i ? 'active' : ''}`} aria-pressed={giorno === i} onClick={() => setGiorno(i)}>
              {g}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Ora" className="d-flex flex-wrap gap-2">
          {FASCE.map((f) => (
            <button key={f.ora} type="button" className={`chip ${fascia === f.ora ? 'active' : ''}`} aria-pressed={fascia === f.ora} onClick={() => setFascia(f.ora)}>
              {f.nome}
            </button>
          ))}
        </div>
      </div>

      {stato.errore && (
        <div className="alert theme-warning">
          Non è stato possibile scaricare i dati del vento. Se sei offline, riprova quando torni connesso.
        </div>
      )}
      {stato.caricamento && <p>Caricamento dei dati del vento…</p>}

      {prevalente && (
        <div className="meteo-prevalente">
          <span className="meteo-prevalente-rosa"><FrecciaVento gradi={prevalente.gradi} /></span>
          <div>
            <p className="mb-0">
              Vento prevalente: <strong>{vento(prevalente.gradi).nome}</strong> ({vento(prevalente.gradi).sigla}),
              in media {intero(prevalente.velocita)} km/h – {forzaVento(prevalente.velocita)}.
            </p>
            <p className="mb-0 text-sm fg-secondary">
              {prevalente.tutte
                ? 'Buone condizioni su tutte le coste.'
                : prevalente.migliori.length
                  ? `Mare migliore: ${prevalente.migliori.join(', ').toLowerCase()}.`
                  : 'Mare mosso quasi ovunque: scegli le spiagge segnate in verde, se ci sono.'}
              {prevalente.velocita < 8 && !prevalente.tutte && ' Il vento è debole: dove il mare è mosso è per l\'onda lunga arrivata da lontano.'}
            </p>
          </div>
        </div>
      )}

      {spiagge.length > 0 && (
        <div className="meteo-vento-griglia">
          <div className="meteo-mappa">
            <MapContainer center={[37.6, 14.1]} zoom={7} scrollWheelZoom={false} className="h-100">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {spiagge.map((s) => (
                <CircleMarker
                  key={s.nome}
                  center={[s.lat, s.lon]}
                  radius={9}
                  pathOptions={{ color: '#fff', weight: 2, fillColor: COLORI_LIVELLO[s.livello], fillOpacity: 0.95 }}
                >
                  <Tooltip direction="top">
                    <strong>{s.nome}</strong> – {NOMI_LIVELLO[s.livello]}<br />{s.motivo}
                  </Tooltip>
                </CircleMarker>
              ))}
            </MapContainer>
            <ul className="meteo-legenda" aria-label="Legenda">
              {Object.entries(NOMI_LIVELLO).map(([k, v]) => (
                <li key={k}><span style={{ background: COLORI_LIVELLO[k] }} />{v}</li>
              ))}
            </ul>
          </div>

          <ol className="meteo-spiagge">
            {spiagge.map((s) => (
              <li key={s.nome} className={`spiaggia livello-${s.livello}`}>
                <span className="spiaggia-livello" style={{ background: COLORI_LIVELLO[s.livello] }}>
                  {NOMI_LIVELLO[s.livello]}
                </span>
                <div className="spiaggia-testo">
                  <p className="spiaggia-nome">{s.nome} <span>{s.zona}</span></p>
                  <p className="spiaggia-motivo">{s.motivo}</p>
                  {s.avviso && <p className="spiaggia-avviso"><Icona svg={ICONE.salvagente} /> {s.avviso}</p>}
                </div>
                <div className="spiaggia-dati">
                  <span><FrecciaVento gradi={s.direzione} /> {intero(s.velocita)} km/h</span>
                  {s.onda != null && <span><Icona svg={ICONE.onde} /> {decimale.format(s.onda)} m</span>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
