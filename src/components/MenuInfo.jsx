import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import { useLingua } from '../i18n/Lingua.jsx'
import './MenuInfo.css'

// Le voci del menu "Info utili" (navbar sul computer, barra in basso sui telefoni)
export const VOCI_INFO = [
  { to: '/meteo', icona: ICONE.meteo, testo: 'nav.meteo', desc: 'nav.meteo.desc' },
  { to: '/come-muoversi', icona: ICONE.bus, testo: 'nav.viaggi', desc: 'nav.viaggi.desc' },
  { to: '/salute', icona: ICONE.salute, testo: 'nav.salute', desc: 'nav.salute.desc' },
  { to: '/operatori', icona: ICONE.operatori, testo: 'nav.operatori', desc: 'nav.operatori.desc' }
]

// Pulsante "Info utili" con menu a tendina. Il JS di Bootstrap è spento, quindi il menu è
// fatto qui: si chiude cliccando fuori, con Esc o scegliendo una voce.
//   variante "navbar": sembra un link della navbar, il menu si apre sotto
//   variante "barra":  voce della barra in basso dei telefoni, il menu si apre sopra
export default function MenuInfo({ variante = 'navbar' }) {
  const { t } = useLingua()
  const { pathname } = useLocation()
  const [aperto, setAperto] = useState(false)
  const contenitore = useRef(null)
  const attivo = VOCI_INFO.some((v) => pathname.startsWith(v.to))

  useEffect(() => setAperto(false), [pathname])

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

  const classePulsante = variante === 'barra'
    ? `barra-mobile-voce menu-info-pulsante ${attivo ? 'active' : ''}`
    : `nav-link menu-info-pulsante ${attivo ? 'active' : ''}`

  return (
    <div className={`menu-info menu-info-${variante}`} ref={contenitore}>
      <button
        type="button"
        className={classePulsante}
        aria-haspopup="true"
        aria-expanded={aperto}
        onClick={() => setAperto((v) => !v)}
      >
        <Icona svg={ICONE.info} />
        <span>{t('nav.info')}</span>
      </button>

      {aperto && (
        <ul className="menu-info-elenco" aria-label={t('nav.info')}>
          {VOCI_INFO.map((v) => (
            <li key={v.to}>
              <Link to={v.to} className={pathname.startsWith(v.to) ? 'attiva' : ''} onClick={() => setAperto(false)}>
                <span className="menu-info-icona"><Icona svg={v.icona} /></span>
                <span>
                  <span className="menu-info-titolo">{t(v.testo)}</span>
                  <span className="menu-info-desc">{t(v.desc)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
