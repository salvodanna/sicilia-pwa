import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import SwitchTema from './SwitchTema.jsx'
import SwitchLingua from './SwitchLingua.jsx'
import Bussola from './Bussola.jsx'
import { useLingua } from '../i18n/Lingua.jsx'
import './Navbar.css'
import logoRegione from '../assets/hero/logo-regione.png'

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
      {/* tre colonne: marchio | bussola al centro | link e controlli */}
      <div className="container navbar-griglia">
        <NavLink to="/" className="navbar-brand fw-bold fg-primary" aria-label={t('nav.marchio')}>
          {/* stemma della Regione Siciliana (file 78x96 px, mostrato alto 28 px);
              su telefono resta solo lo stemma, per lasciare spazio ai link */}
          <img src={logoRegione} alt="" className="logo-marchio" width="23" height="28" />
          <span className="d-none sm:d-inline">SICILY COMPASS</span>
        </NavLink>

        <Bussola className="navbar-bussola" />

        <div className="navbar-destra">
          <ul className="navbar-nav">
            <li className="nav-item">
              <NavLink to="/" end className="nav-link">{t('nav.home')}</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/destinazioni" className="nav-link">{t('nav.destinazioni')}</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/eventi" className="nav-link">{t('nav.eventi')}</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/mappa" className="nav-link">{t('nav.mappa')}</NavLink>
            </li>
          </ul>

          <SwitchLingua />
          <SwitchTema />
        </div>
      </div>
    </nav>
  )
}