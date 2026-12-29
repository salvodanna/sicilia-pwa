import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/nunito-sans'
import '@fontsource-variable/urbanist'
import '@fontsource/dm-serif-display'
import '@fontsource-variable/dm-sans'
// carattere ad alta leggibilità (pannello Accessibilità): si scarica solo quando si attiva
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './index.css'

// Bootstrap 6: CSS
import 'bootstrap/dist/css/bootstrap.min.css'
// Scommenta quando userai componenti interattivi (dialog, drawer, menu…):
// import 'bootstrap'

import './index.css'
import App from './App.jsx'
import { LinguaProvider } from './i18n/Lingua.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LinguaProvider>
      <App />
    </LinguaProvider>
  </StrictMode>
)

// Schermata di avvio (index.html, solo app installata): resta almeno ~1 secondo dall'apertura,
// così si legge il nome, poi sfuma e si toglie
const avvio = document.getElementById('avvio')
if (avvio) {
  const attesa = Math.max(0, 1000 - performance.now())
  setTimeout(() => {
    avvio.classList.add('nascosto')
    setTimeout(() => avvio.remove(), 500)
  }, attesa)
}
