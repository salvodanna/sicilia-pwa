import { NavLink } from 'react-router'
import SwitchTema from './SwitchTema.jsx'

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand border-bottom">
      <div className="container">
        <NavLink to="/" className="navbar-brand fw-bold fg-primary">
          ☀️ <span className="d-none sm:d-inline">Scopri la </span>Sicilia
        </NavLink>

        <ul className="navbar-nav ms-auto me-3">
          <li className="nav-item">
            <NavLink to="/" end className="nav-link">Mete</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/notizie" className="nav-link">Notizie</NavLink>
          </li>
        </ul>

        <SwitchTema />
      </div>
    </nav>
  )
}
