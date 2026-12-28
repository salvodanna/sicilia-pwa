import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import SwitchTema from './SwitchTema.jsx'
import SwitchLingua from './SwitchLingua.jsx'
import LogoApp from './LogoApp.jsx'
import Icona from './Icona.jsx'
import { VOCI_MENU } from './BarraMobile.jsx'
import MenuInfo from './MenuInfo.jsx'
import { useLingua } from '../i18n/Lingua.jsx'
import './Navbar.css'

// true finché la navbar sta sopra l'immagine dell'hero (in cima alla Home)
function useSopraHero() {
  const { pathname } = useLocation()
  const [sopra, setSopra] = useState(false)

  useEffect(() => {
    const hero = document.querySelector('.hero')
    if (!hero) {
      setSopra(false)
      return
    }
    const aggiorna = () => setSopra(hero.getBoundingClientRect().bottom > 80)
    aggiorna()
    window.addEventListener('scroll', aggiorna, { passive: true })
    return () => window.removeEventListener('scroll', aggiorna)
  }, [pathname])

  return sopra
}

export default function Navbar() {
  const sopraHero = useSopraHero()
  const { t } = useLingua()

  return (
    <nav className={`navbar navbar-expand navbar-vetro ${sopraHero ? 'sopra-hero' : ''}`}>
      {/* tre colonne: nome | logo al centro | link e controlli */}
      <div className="container navbar-griglia">
        <NavLink to="/" className="navbar-brand fw-bold fg-primary" aria-label={t('nav.marchio')}>
          {/* tablet (768-1199 px): il logo dell'app sta qui, accanto allo stemma */}
          <LogoApp className="logo-app-marchio" />
          <span className="navbar-nome">SiciliaTurismo</span>
        </NavLink>

        {/* logo dell'app (rosa dei venti con la Trinacria) al centro: computer e telefoni */}
        <LogoApp className="logo-app-centro" />

        <div className="navbar-destra">
          {/* sui telefoni i link passano nella barra in basso (BarraMobile) */}
          <ul className="navbar-nav navbar-link">
            {VOCI_MENU.map((v) => (
              <li key={v.to} className="nav-item">
                <NavLink to={v.to} end={v.end} className="nav-link">
                  <Icona svg={v.icona} />
                  {t(v.testo)}
                </NavLink>
              </li>
            ))}
            <li className="nav-item">
              <MenuInfo variante="navbar" />
            </li>
          </ul>

          <SwitchLingua />
          <SwitchTema />
        </div>
      </div>
    </nav>
  )
}