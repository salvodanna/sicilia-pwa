import { lazy, Suspense } from 'react'
import { HashRouter, Routes, Route, Link } from 'react-router'
import { useOnline } from './hooks/useOnline.js'
import { useLingua } from './i18n/Lingua.jsx'
import Navbar from './components/Navbar.jsx'
import ScrollInCima from './components/ScrollInCima.jsx'
import BarraMobile from './components/BarraMobile.jsx'
import logoRegione from './assets/hero/logo-regione.png'
import Icona from './components/Icona.jsx'
import Accessibilita from './components/Accessibilita.jsx'
import { ICONE } from './data/icone.js'
import Home from './pages/Home.jsx'
import Eventi from './pages/Eventi.jsx'
import Destinazioni from './pages/Destinazioni.jsx'
// Salute non è caricata a parte: se l'app è già aperta si legge anche dopo aver perso la rete
import Salute from './pages/Salute.jsx'

// Le pagine con una mappa (Leaflet) si scaricano solo quando si aprono:
// la Home e le altre pagine partono più leggere
const Mappa = lazy(() => import('./pages/Mappa.jsx'))
const Articolo = lazy(() => import('./pages/Articolo.jsx'))
const Destinazione = lazy(() => import('./pages/Destinazione.jsx'))
const Operatori = lazy(() => import('./pages/Operatori.jsx'))
const Meteo = lazy(() => import('./pages/Meteo.jsx'))
const ComeMuoversi = lazy(() => import('./pages/ComeMuoversi.jsx'))

export default function App() {
  const online = useOnline()
  const { t } = useLingua()

  return (
    <HashRouter>
      <ScrollInCima />
      {!online && (
        <div className="offline-banner alert theme-warning rounded-0 mb-0 text-center py-2">
          Sei offline: stai vedendo i contenuti salvati sul dispositivo.
        </div>
      )}

      <Navbar />

      <Suspense fallback={<main className="container py-8">Caricamento…</main>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/destinazioni" element={<Destinazioni />} />
        <Route path="/destinazioni/:id" element={<Destinazione />} />
        <Route path="/eventi" element={<Eventi />} />
        <Route path="/mappa" element={<Mappa />} />
        <Route path="/articolo/:id" element={<Articolo />} />
        <Route path="/operatori" element={<Operatori />} />
        <Route path="/meteo" element={<Meteo />} />
        <Route path="/salute" element={<Salute />} />
        <Route path="/come-muoversi" element={<ComeMuoversi />} />
      </Routes>
      </Suspense>

      <footer className="footer-sito text-sm">
        <div className="container">
          {/* intestazione come una carta intestata: stemma, ente, assessorato e indirizzo
              (indirizzo dal sito regione.sicilia.it, verificato il 2026-12-28) */}
          <div className="footer-alto">
          <address className="footer-intestazione">
            <img src={logoRegione} alt="" width="52" height="64" />
            <div>
              <strong className="footer-ente">Regione Siciliana</strong>
              <span className="footer-assessorato">Assessorato del Turismo, dello Sport e dello Spettacolo</span>
              <span className="footer-indirizzo">Via Notarbartolo, 9 · 90141 Palermo</span>
              <a className="footer-email" href="mailto:assessore.turismo@regione.sicilia.it">
                <Icona svg={ICONE.email} />assessore.turismo@regione.sicilia.it
              </a>
            </div>
          </address>

          {/* Area operatori: bandi e strumenti per le imprese turistiche */}
          <Link to="/operatori" className="footer-operatori">
            <Icona svg={ICONE.operatori} />
            <span>
              <strong>Sei un operatore turistico?</strong>
              <span>Bandi, contributi e strumenti per la tua attività</span>
            </span>
            <Icona svg={ICONE.avanti} />
          </Link>
          </div>

          <div className="footer-crediti">
            {/* pannello Accessibilità: testo più grande, alto contrasto, link, carattere, colori */}
            <div className="mb-3"><Accessibilita /></div>
            <span className="footer-nome">SiciliaTurismo · PWA</span>
            <p className="text-xs mb-0">{t('footer.mappa')}</p>
          </div>
        </div>
      </footer>

      <BarraMobile />
    </HashRouter>
  )
}
