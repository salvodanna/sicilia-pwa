import { HashRouter, Routes, Route } from 'react-router'
import { useOnline } from './hooks/useOnline.js'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Notizie from './pages/Notizie.jsx'
import Mappa from './pages/Mappa.jsx'

export default function App() {
  const online = useOnline()

  return (
    <HashRouter>
      {!online && (
        <div className="offline-banner alert theme-warning rounded-0 mb-0 text-center py-2">
          Sei offline: stai vedendo i contenuti salvati sul dispositivo.
        </div>
      )}

      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/notizie" element={<Notizie />} />
        <Route path="/mappa" element={<Mappa />} />
      </Routes>

      <footer className="border-top py-6 text-center text-sm">
        Scopri la Sicilia · PWA di esempio con React e Bootstrap 6
      </footer>
    </HashRouter>
  )
}
