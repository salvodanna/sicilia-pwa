import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/nunito-sans'
import '@fontsource-variable/urbanist'
import '@fontsource/dm-serif-display'
import '@fontsource-variable/dm-sans'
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
