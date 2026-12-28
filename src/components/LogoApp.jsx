import logoChiaro from '../assets/logo/logo-navbar.png'
import logoScuro from '../assets/logo/logo-navbar-scuro.png'
import grandeChiaro from '../assets/logo/logo-grande.webp'
import grandeScuro from '../assets/logo/logo-grande-scuro.webp'

// Logo dell'app (rosa dei venti con la Trinacria, disegno dell'autore), senza sfondo.
// Due versioni: colori originali per gli sfondi chiari, tratti schiariti per il tema scuro
// e per la navbar sopra le foto del carosello. Quale si vede lo decide il CSS (Navbar.css).
// grande: versione da 640 px (Home), caricata solo quando serve (loading="lazy": quella
// nascosta dal CSS non viene scaricata).
// File generati da scripts/crea_logo.py.
export default function LogoApp({ className = '', grande = false }) {
  const [chiaro, scuro, lato] = grande ? [grandeChiaro, grandeScuro, 640] : [logoChiaro, logoScuro, 256]
  const lazy = grande ? 'lazy' : undefined
  return (
    <span className={`logo-app ${className}`} aria-hidden="true">
      <img src={chiaro} alt="" className="logo-app-chiaro" width={lato} height={lato} loading={lazy} />
      <img src={scuro} alt="" className="logo-app-scuro" width={lato} height={lato} loading={lazy} />
    </span>
  )
}
