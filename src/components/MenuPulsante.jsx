import { useEffect, useRef, useState } from 'react'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import './MenuPulsante.css'

// Pulsante a pillola della navbar con un piccolo menu a tendina (usato per lingua e tema).
// Il JS di Bootstrap è disattivato, quindi il menu è fatto qui: si chiude cliccando fuori,
// con Esc o dopo aver scelto. La voce scelta ha la spunta.
//   icona    SVG di Bootstrap Icons mostrato nel pulsante
//   sigla    (facoltativa) testo breve accanto all'icona, es. "IT"
//   titolo   nome del menu (per i lettori di schermo e il suggerimento al passaggio del mouse)
//   voci     [{ valore, testo, icona?, sigla?, lang? }]
//   valore   la voce scelta adesso;  onScegli(valore)
export default function MenuPulsante({ icona, sigla, titolo, voci, valore, onScegli }) {
  const [aperto, setAperto] = useState(false)
  const contenitore = useRef(null)

  useEffect(() => {
    if (!aperto) return
    const fuori = (e) => !contenitore.current?.contains(e.target) && setAperto(false)
    const esc = (e) => e.key === 'Escape' && setAperto(false)
    document.addEventListener('pointerdown', fuori)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', fuori)
      document.removeEventListener('keydown', esc)
    }
  }, [aperto])

  const scelta = voci.find((v) => v.valore === valore)

  return (
    <div className="menu-pulsante" ref={contenitore}>
      <button
        type="button"
        className={`menu-pulsante-bottone ${sigla ? '' : 'solo-icona'}`}
        aria-haspopup="true"
        aria-expanded={aperto}
        aria-label={`${titolo}: ${scelta?.testo ?? ''}`}
        title={titolo}
        onClick={() => setAperto((v) => !v)}
      >
        <Icona svg={icona} />
        {sigla && <span className="sigla">{sigla}</span>}
      </button>

      {aperto && (
        <ul className="menu-pulsante-elenco" aria-label={titolo}>
          {voci.map((v) => {
            const attiva = v.valore === valore
            return (
              <li key={v.valore}>
                <button
                  type="button"
                  lang={v.lang}
                  aria-current={attiva}
                  className={attiva ? 'attiva' : ''}
                  onClick={() => {
                    onScegli(v.valore)
                    setAperto(false)
                  }}
                >
                  {v.icona && <Icona svg={v.icona} className="voce-icona" />}
                  {v.sigla && <span className="sigla">{v.sigla}</span>}
                  <span className="voce-testo">{v.testo}</span>
                  {attiva && <Icona svg={ICONE.spunta} className="spunta" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
