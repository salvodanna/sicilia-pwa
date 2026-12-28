import { useEffect, useRef, useState } from 'react'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import { linkGoogleCalendar, scaricaIcs } from '../data/azioniEvento.js'
import './AzioniEvento.css'

// Pulsanti sotto "Quando e dove" nella scheda di un articolo:
//  - Condividi: il menu di condivisione del telefono (WhatsApp, Telegram, email…);
//    dove non c'è (molti computer) si copia il link negli appunti.
//  - Aggiungi al calendario (solo se c'è una data e l'evento non è finito):
//    Google Calendar (si apre già compilato) oppure file .ics per Apple, Outlook e gli altri.
//   a      l'articolo;  luogo  testo del luogo per il calendario;  calendario  true/false
export default function AzioniEvento({ a, luogo, calendario }) {
  const [menu, setMenu] = useState(false)
  const [copiato, setCopiato] = useState(false)
  const contenitore = useRef(null)
  const urlScheda = window.location.href

  useEffect(() => {
    if (!menu) return
    const fuori = (e) => !contenitore.current?.contains(e.target) && setMenu(false)
    const esc = (e) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('pointerdown', fuori)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', fuori)
      document.removeEventListener('keydown', esc)
    }
  }, [menu])

  async function condividi() {
    const dati = { title: a.titolo, text: luogo ? `${a.titolo} – ${luogo}` : a.titolo, url: urlScheda }
    if (navigator.share) {
      try {
        await navigator.share(dati)
      } catch {
        // chiuso senza condividere: niente da fare
      }
      return
    }
    try {
      await navigator.clipboard.writeText(urlScheda)
      setCopiato(true)
      setTimeout(() => setCopiato(false), 2500)
    } catch {
      window.prompt('Copia il link:', urlScheda)
    }
  }

  return (
    <div className="azioni-evento">
      <button type="button" className="btn-outline theme-primary" onClick={condividi}>
        <Icona svg={copiato ? ICONE.copiato : ICONE.condividi} />
        {copiato ? 'Link copiato' : 'Condividi'}
      </button>

      {calendario && (
        <div className="azioni-calendario" ref={contenitore}>
          <button
            type="button"
            className="btn-outline theme-primary"
            aria-haspopup="true"
            aria-expanded={menu}
            onClick={() => setMenu((v) => !v)}
          >
            <Icona svg={ICONE.calendarioAggiungi} />
            Aggiungi al calendario
          </button>
          {menu && (
            <ul className="menu-pulsante-elenco azioni-calendario-elenco">
              <li>
                <a
                  href={linkGoogleCalendar(a, luogo, urlScheda)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenu(false)}
                >
                  <Icona svg={ICONE.google} className="voce-icona" />
                  <span className="voce-testo">Google Calendar</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    scaricaIcs(a, luogo, urlScheda)
                    setMenu(false)
                  }}
                >
                  <Icona svg={ICONE.apple} className="voce-icona" />
                  <span className="voce-testo">
                    Apple, Outlook e altri
                    <small>file .ics</small>
                  </span>
                  <Icona svg={ICONE.scarica} className="voce-icona" />
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
