import { useEffect, useRef, useState } from 'react'
import iconaTraduci from 'bootstrap-icons/icons/translate.svg?raw'
import { LINGUE } from '../i18n/testi.js'
import { useLingua } from '../i18n/Lingua.jsx'
import './SwitchLingua.css'

// Pulsante della lingua (icona + sigla) con un piccolo menu: Italiano, English, Français, Deutsch.
// Il JS di Bootstrap è disattivato, quindi il menu è fatto qui: si chiude cliccando fuori,
// con Esc o dopo aver scelto.
export default function SwitchLingua() {
  const { lingua, setLingua, t } = useLingua()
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

  const scegli = (codice) => {
    setLingua(codice)
    setAperto(false)
  }

  return (
    <div className="switch-lingua" ref={contenitore}>
      <button
        type="button"
        className="switch-lingua-pulsante"
        aria-haspopup="true"
        aria-expanded={aperto}
        aria-label={`${t('lingua.scegli')}: ${LINGUE.find((l) => l.codice === lingua)?.nome}`}
        title={t('lingua.scegli')}
        onClick={() => setAperto((v) => !v)}
      >
        <span className="icona" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconaTraduci }} />
        <span className="sigla">{lingua.toUpperCase()}</span>
      </button>

      {aperto && (
        <ul className="switch-lingua-menu" aria-label={t('lingua.scegli')}>
          {LINGUE.map((l) => (
            <li key={l.codice}>
              <button
                type="button"
                lang={l.codice}
                aria-current={l.codice === lingua}
                className={l.codice === lingua ? 'attiva' : ''}
                onClick={() => scegli(l.codice)}
              >
                <span className="sigla">{l.codice.toUpperCase()}</span> {l.nome}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
