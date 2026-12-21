import { useState } from 'react'
import iconaPosizione from 'bootstrap-icons/icons/crosshair.svg?raw'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import { LUOGHI, trovaLuogo, comunePiuVicino } from '../data/luoghi.js'

export const RAGGI = [5, 10, 15, 20, 25, 30]

// Messaggi per gli errori della geolocalizzazione (codici dello standard del browser)
const ERRORI_GPS = {
  1: 'Hai negato il permesso alla posizione. Puoi riattivarlo dalle impostazioni del sito nel browser, oppure scrivere una località.',
  2: 'Il dispositivo non riesce a capire dove ti trovi. Riprova all\'aperto o scrivi una località.',
  3: 'La posizione ci sta mettendo troppo. Riprova o scrivi una località.'
}

// Pannello sopra la mappa: "usa la mia posizione" oppure una località scritta a mano,
// più la scelta del raggio. Non salva la posizione: resta solo nella pagina aperta.
// centro = { lat, lon, nome, gps } oppure null
export default function CercaVicino({ centro, raggio, onCentro, onRaggio }) {
  const [testo, setTesto] = useState('')
  const [cercando, setCercando] = useState(false)
  const [messaggio, setMessaggio] = useState(null)

  const usaPosizione = () => {
    setMessaggio(null)
    // La geolocalizzazione funziona solo su https (GitHub Pages) o su localhost
    if (!('geolocation' in navigator) || !window.isSecureContext) {
      setMessaggio('Questo browser non può condividere la posizione qui. Scrivi una località.')
      return
    }
    setCercando(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCercando(false)
        const punto = { lat: coords.latitude, lon: coords.longitude }
        const vicino = comunePiuVicino(punto)
        setTesto('')
        onCentro({ ...punto, gps: true, nome: 'la tua posizione', vicinoA: vicino })
      },
      (err) => {
        setCercando(false)
        setMessaggio(ERRORI_GPS[err.code] ?? 'Non è stato possibile trovare la posizione.')
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 }
    )
  }

  const scegli = (valore) => {
    const luogo = trovaLuogo(valore)
    if (luogo) {
      setMessaggio(null)
      setTesto(luogo.nome)
      onCentro({ lat: luogo.lat, lon: luogo.lon, nome: luogo.nome, gps: false })
    }
    return luogo
  }

  const invia = (e) => {
    e.preventDefault()
    if (!testo.trim()) return
    if (!scegli(testo)) setMessaggio(`Non trovo «${testo.trim()}» tra i comuni e le località siciliane.`)
  }

  // Scegliendo un suggerimento dall'elenco, la ricerca parte subito
  const scrivi = (valore) => {
    setTesto(valore)
    if (LUOGHI.some((l) => l.nome === valore)) scegli(valore)
  }

  const rimuovi = () => {
    setTesto('')
    setMessaggio(null)
    onCentro(null)
  }

  return (
    <section className="cerca-vicino card mb-4" aria-label="Eventi vicino a un luogo">
      <div className="card-body">
        <h2 className="text-lg fw-bold mb-3">Eventi vicino a te</h2>

        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <button
            type="button"
            className="btn-solid theme-primary d-inline-flex align-items-center gap-2"
            onClick={usaPosizione}
            disabled={cercando}
          >
            <span className="icona" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconaPosizione }} />
            {cercando ? 'Cerco la posizione…' : 'Usa la mia posizione'}
          </button>

          <span className="fg-secondary">oppure</span>

          <form className="d-flex gap-2 cerca-vicino-form" onSubmit={invia} role="search">
            <input
              type="search"
              className="form-control"
              list="luoghi-sicilia"
              placeholder="Scrivi un comune o una località"
              aria-label="Comune o località"
              value={testo}
              onChange={(e) => scrivi(e.target.value)}
              autoComplete="off"
            />
            <button type="submit" className="btn-outline theme-primary">Cerca</button>
          </form>
          <datalist id="luoghi-sicilia">
            {LUOGHI.map((l) => (
              <option key={l.nome} value={l.nome}>{l.provincia}</option>
            ))}
          </datalist>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2" role="group" aria-label="Raggio della ricerca">
          <span className="text-sm fw-semibold me-1">Raggio:</span>
          {RAGGI.map((km) => (
            <button
              key={km}
              type="button"
              className={`chip ${raggio === km ? 'active' : ''}`}
              aria-pressed={raggio === km}
              onClick={() => onRaggio(km)}
            >
              {km} km
            </button>
          ))}
          {centro && (
            <button type="button" className="btn-text theme-primary ms-auto" onClick={rimuovi}>
              <Icona svg={ICONE.chiudi} className="me-1" />Rimuovi
            </button>
          )}
        </div>

        {messaggio && <div className="alert theme-warning mt-3 mb-0">{messaggio}</div>}
      </div>
    </section>
  )
}
