import { NavLink } from 'react-router'
import SwitchTema from './SwitchTema.jsx'

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand border-bottom">
      <div className="container">
        <NavLink to="/" className="navbar-brand fw-bold fg-primary" aria-label="Scopri la Sicilia, pagina iniziale">
          {/* su telefono resta solo il sole, per lasciare spazio ai link */}
          ☀️<span className="d-none sm:d-inline"> Scopri la Sicilia</span>
        </NavLink>

        <ul className="navbar-nav ms-auto me-1">
          <li className="nav-item">
            <NavLink to="/" end className="nav-link">Mete</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/notizie" className="nav-link">Notizie</NavLink>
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
