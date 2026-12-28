import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// IMPORTANTE: deve coincidere con il nome del repository GitHub.
// Se il repo si chiama "sicilia-pwa", il sito sarà su
// https://TUO-UTENTE.github.io/sicilia-pwa/
const REPO_NAME = 'sicilia-pwa'

const CACHE_OFFLINE = false

export default defineConfig(({ mode }) => ({
  // In sviluppo (npm run dev) serve dalla radice; build e preview usano il sottopercorso
  base: mode === 'production' ? `/${REPO_NAME}/` : '/',
  plugins: [
    react(),
    VitePWA({
      selfDestroying: !CACHE_OFFLINE,
      registerType: 'autoUpdate',
      includeAssets: ['icons/favicon.ico', 'icons/favicon-96.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'SiciliaTurismo',
        short_name: 'SiciliaTurismo',
        description: 'Guida turistica alla Sicilia: mete, borghi, mare e sapori.',
        lang: 'it',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#fff7ea',
        theme_color: '#c2410c',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          // maskable: con più margine, perché Android ritaglia l'icona a cerchio o "squircle"
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Tutti i file generati dalla build vengono messi in cache: l'app funziona offline
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,woff2,webp,jpg,jpeg}'],
        // Le notizie cambiano spesso: non vanno "congelate" nella cache dell'app...
        globIgnores: ['**/data/**'],
        runtimeCaching: [
          {
            // ...ma si leggono prima dalla rete e, se manca la connessione, dall'ultima copia salvata
            urlPattern: ({ url }) => /\/data\/(articoli|bandi)\.json$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'notizie',
              networkTimeoutSeconds: 6
            }
          },
          {
            // Le immagini degli articoli (su altri siti) vengono salvate man mano che si vedono
            urlPattern: ({ request, url, sameOrigin }) =>
              request.destination === 'image' && !sameOrigin && !url.hostname.endsWith('openstreetmap.org'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'immagini-notizie',
              expiration: { maxEntries: 150, maxAgeSeconds: 14 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] }
            }
          }
        ]
      }
    })
  ]
}))
