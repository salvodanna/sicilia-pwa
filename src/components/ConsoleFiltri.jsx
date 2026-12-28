import { useEffect, useState } from 'react'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import './ConsoleFiltri.css'

// Contenitore dei filtri delle pagine Eventi e Mappa.
// - Computer e tablet: i filtri stanno in riga, come sempre (pulsante e pannello non si vedono).
// - Telefoni (sotto i 768 px): al loro posto c'è un solo pulsante "Filtri" (con il numero dei
//   filtri attivi); toccandolo si apre dal basso una "console" con tutti i filtri uno sotto
//   l'altro, il tasto "Azzera" e il tasto che mostra i risultati e chiude.
// I filtri (children) sono disegnati una sola volta: cambia solo il CSS (ConsoleFiltri.css).
export default function ConsoleFiltri({ children, nota, attivi = 0, risultati, onAzzera }) {
  const [aperta, setAperta] = useState(false)

  // Con la console aperta: Esc la chiude e la pagina sotto non scorre
  useEffect(() => {
    if (!aperta) return
    const tasto = (e) => e.key === 'Escape' && setAperta(false)
    document.addEventListener('keydown', tasto)
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tasto)
      document.body.style.overflow = prima
    }
  }, [aperta])

  return (
    <div className="console-filtri-zona">
      <button type="button" className="console-filtri-apri" onClick={() => setAperta(true)} aria-expanded={aperta}>
        <Icona svg={ICONE.filtri} />
        Filtri
        {attivi > 0 && <span className="console-filtri-numero">{attivi}</span>}
      </button>

      {aperta && <div className="console-filtri-velo" onClick={() => setAperta(false)} aria-hidden="true" />}

      <div className={`console-filtri ${aperta ? 'aperta' : ''}`} role="dialog" aria-label="Filtri">
        <div className="console-filtri-testa">
          <span className="console-filtri-titolo">Filtri</span>
          <button type="button" className="console-filtri-chiudi" onClick={() => setAperta(false)} aria-label="Chiudi">
            <Icona svg={ICONE.chiudi} />
          </button>
        </div>

        <div className="filtri">{children}</div>
        {nota}

        <div className="console-filtri-piede">
          <button type="button" className="btn-outline theme-primary" onClick={onAzzera} disabled={attivi === 0}>
            Azzera
          </button>
          <button type="button" className="btn-solid theme-primary" onClick={() => setAperta(false)}>
            {risultati === undefined ? 'Mostra i risultati' : `Mostra ${risultati} ${risultati === 1 ? 'risultato' : 'risultati'}`}
          </button>
        </div>
      </div>
    </div>
  )
}
