import { lazy, Suspense } from 'react'
import { HashRouter, Routes, Route } from 'react-router'
import { useOnline } from './hooks/useOnline.js'
import { useLingua } from './i18n/Lingua.jsx'
import Navbar from './components/Navbar.jsx'
import BarraMobile from './components/BarraMobile.jsx'
import logoRegione from './assets/hero/logo-regione.png'
import Icona from './components/Icona.jsx'
import { ICONE } from './data/icone.js'
import Home from './pages/Home.jsx'
import Eventi from './pages/Eventi.jsx'
import Destinazioni from './pages/Destinazioni.jsx'

// Le pagine con una mappa (Leaflet) si scaricano solo quando si aprono:
// la Home e le altre pagine partono più leggere
const Mappa = lazy(() => import('./pages/Mappa.jsx'))
const Articolo = lazy(() => import('./pages/Articolo.jsx'))
const Destinazione = lazy(() => import('./pages/Destinazione.jsx'))

export default function App() {
  const online = useOnline()
  const { t } = useLingua()

  return (
    <HashRouter>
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
      </Routes>
      </Suspense>

      <footer className="footer-sito text-sm">
        <div className="container">
          {/* intestazione come una carta intestata: stemma, ente, assessorato e indirizzo
              (indirizzo dal sito regione.sicilia.it, verificato il 2026-12-28) */}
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

          <div className="footer-crediti">
            <span className="footer-nome">SiciliaTurismo · PWA</span>
            <p className="text-xs mb-0">{t('footer.mappa')}</p>
          </div>
        </div>
      </footer>

      <BarraMobile />
    </HashRouter>
  )
}
