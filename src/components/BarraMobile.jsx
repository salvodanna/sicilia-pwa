import { NavLink } from 'react-router'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import { useLingua } from '../i18n/Lingua.jsx'
import MenuInfo from './MenuInfo.jsx'
import './BarraMobile.css'

// Le pagine principali con la loro icona: le usano sia la navbar (computer) sia la barra in basso
export const VOCI_MENU = [
  { to: '/', end: true, icona: ICONE.casa, testo: 'nav.home' },
  { to: '/destinazioni', icona: ICONE.mete, testo: 'nav.destinazioni' },
  { to: '/eventi', icona: ICONE.calendarioPieno, testo: 'nav.eventi' },
  { to: '/mappa', icona: ICONE.mappa, testo: 'nav.mappa' }
]

// Barra di navigazione in basso, solo sui telefoni (sotto i 768 px, vedi BarraMobile.css):
// i link stanno qui, vicino al pollice, e la navbar in alto resta libera per nome e logo.

export default function BarraMobile() {
  const { t } = useLingua()
  return (
    <nav className="barra-mobile" aria-label={t('nav.menu')}>
      {VOCI_MENU.map((v) => (
        <NavLink key={v.to} to={v.to} end={v.end} className="barra-mobile-voce">
          <Icona svg={v.icona} />
          <span>{t(v.testo)}</span>
        </NavLink>
      ))}
      <MenuInfo variante="barra" />
    </nav>
  )
}
