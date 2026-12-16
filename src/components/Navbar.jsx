import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import SwitchTema from './SwitchTema.jsx'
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

  return (
    <nav className={`navbar navbar-expand navbar-vetro ${sopraHero ? 'sopra-hero' : ''}`}>
      <div className="container">
        <NavLink to="/" className="navbar-brand fw-bold fg-primary" aria-label="Scopri la Sicilia, pagina iniziale">
          {/* su telefono resta solo il sole, per lasciare spazio ai link */}
          ☀️<span className="d-none sm:d-inline"> SICILY COMPASS</span>
        </NavLink>

        <ul className="navbar-nav ms-auto me-1">
          <li className="nav-item">
            <NavLink to="/" end className="nav-link">Destinazioni</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/eventi" className="nav-link">Eventi</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/mappa" className="nav-link">Mappa</NavLink>
          </li>
        </ul>

        <SwitchTema />
      </div>
    </nav>
  )
}