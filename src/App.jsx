import { lazy, Suspense } from 'react'
import { HashRouter, Routes, Route } from 'react-router'
import { useOnline } from './hooks/useOnline.js'
import { useLingua } from './i18n/Lingua.jsx'
import Navbar from './components/Navbar.jsx'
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

      <footer className="border-top py-6 text-center text-sm">
        Sicily Compass · PWA
        <p className="text-xs fg-secondary mt-2 mb-0">{t('footer.mappa')}</p>
      </footer>
    </HashRouter>
  )
}
