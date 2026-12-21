# Scopri la Sicilia – PWA turistica

Contesto del progetto per Claude Code. Rispondi in **italiano**: l'autore lavora su Windows
(PowerShell) e sta imparando React, Vite e GitHub Pages: spiega i passaggi in modo semplice.

## Stack
- **React 19 + Vite 8** (motore rolldown), **React Router 8** con `HashRouter`
  (indirizzi con `#`: necessario su GitHub Pages, evita i 404 ricaricando le pagine).
- **Bootstrap 6 alpha** (`6.0.0-alpha.2`): le classi sono DIVERSE dalla v5. Prima di usare una
  classe, verifica che esista in `node_modules/bootstrap/dist/css/bootstrap.css`.
  Esempi: `btn-solid theme-primary` (non `btn btn-primary`), `btn-outline theme-primary`,
  `md:col-6` (non `col-md-6`), `fg-primary` (non `text-primary`), `text-xl`/`text-4xl`
  (non `fs-*`), `form-control` anche per le select (non esiste `form-select`), `chip`,
  `badge badge-subtle theme-primary`, `switch`, `drawer` (ex offcanvas), `dialog` (ex modal).
  Il JS di Bootstrap è disattivato (`import 'bootstrap'` commentato in `src/main.jsx`).
- **Bootstrap Icons** importate una per una come SVG (`?raw`). Elenco unico in `src/data/icone.js`
  (`ICONE`, `iconaTema`, `iconaCategoria`), disegnate con `<Icona svg={ICONE.calendario} />`
  (`src/components/Icona.jsx`, alta 1em, colore del testo). Niente emoji come icone.
- **vite-plugin-pwa 2** per manifest e service worker.
- **Leaflet + react-leaflet 5** per la mappa (tessere OpenStreetMap).
- Colori: `--sicilia-arancio: #c2410c`, mare `#0e7490`; tema chiaro/scuro con `data-bs-theme`
  su `<html>` (default chiaro), salvato in localStorage (`sicilia-tema`). Le regole CSS del
  progetto stanno fuori dai `@layer` di Bootstrap, quindi vincono senza `!important`.

## Pubblicazione
- GitHub Pages con **GitHub Actions** (Settings → Pages → Source: GitHub Actions).
- `vite.config.js`: `REPO_NAME` deve coincidere col nome del repository (base `/sicilia-pwa/`).
- `vite.config.js`: **`CACHE_OFFLINE`**. `false` = sito normale, il service worker si
  autodistrugge (`selfDestroying`) e cancella la cache; `true` = PWA completa offline.
  Durante lo sviluppo resta `false`.
- `.github/workflows/deploy.yml`: a ogni push su `main`, a orario (cron, UTC, minuto 23) e a
  mano (con la casella "Riparti da zero" → `AZZERA_ARCHIVIO=1`). Esegue lo script Python,
  poi `npm ci` + build. Le esecuzioni programmate di GitHub possono ritardare di ore:
  per puntualità si valuta un cron esterno che chiami l'API `workflow_dispatch`.
- `.github/workflows/verifica-feed.yml`: verifica manuale dei feed, senza pubblicare.
- Problema già visto su Windows: "Cannot find native binding" di rolldown → cancellare
  `node_modules` e `package-lock.json`, `npm install`. Serve Node ≥ 20.19 (usa 22/24 LTS).
- Errore SSL "CERTIFICATE_VERIFY_FAILED" solo in locale (es. ilSicilia, radice DigiCert G5):
  Windows non ha ancora la radice. Si risolve con `Invoke-WebRequest https://sito` in PowerShell
  (Windows la scarica da solo). Su GitHub Actions non succede.

## Struttura
```
src/pages/        Home.jsx (carosello, prossimi eventi, mete in evidenza), Destinazioni.jsx,
                  Destinazione.jsx (/destinazioni/:id), Eventi.jsx, Mappa.jsx, Articolo.jsx
                  (/articolo/:id). Mappa, Articolo e Destinazione caricate con React.lazy (Leaflet a parte)
src/components/   Navbar (+.css, flottante a vetro), MenuPulsante (+.css: pulsante a pillola con
                  menu a tendina e spunta) usato da SwitchLingua e SwitchTema (circle-half, Chiaro/Scuro),
                  Hero (+.css, carosello: IMMAGINI con titolo/testo per immagine),
                  Trinacria (logo SVG originale), MetaCard, ArticoloCard,
                  SchedaEvento (+.css, scheda del pin), ZoomConCtrl (Ctrl+rotella sulla mappa),
                  FiltroCategorie, CercaVicino (Mappa: GPS o località + raggio 5-30 km),
                  FiltroTema + FiltroPeriodo (menu a discesa, classi .filtri/.filtro; Eventi e Mappa:
                  oggi/domani/weekend/7 giorni/date a scelta;
                  logica in quando.js `intervalloPeriodo`/`nelPeriodo`: gli articoli SENZA data restano sempre,
                  un evento di più giorni basta che tocchi il periodo)
                  PulsantePreferito (cuore heart/heart-fill), segnalino.js (pin geo-alt-fill,
                  per tutte le mappe; pallino giallo col numero se più articoli nello stesso punto),
                  GruppiMappa (Mappa: sotto lo zoom 11 cerchio col totale se gli articoli sono più di 1;
                  scritto a mano, senza leaflet.markercluster)
src/hooks/        useArticoli (scaricato una volta), useStatoSessione (filtri che restano tornando
                  indietro), useTema, usePreferiti, useOnline
src/data/         mete.js (23 mete: comuni, wiki, foto), destinazioni.js (foto, eventi della meta),
                  fotoMete.json (crediti delle foto), icone.js, quando.js (date degli eventi in italiano), luoghi.js (comuni da scripts/comuni_sicilia.json,
                  ricerca per nome, distanza in km; nessun servizio esterno)
src/assets/hero/  foto del carosello (importate, non in public/)
scripts/          raccogli_articoli.py, dettagli_evento.py, comuni_sicilia.json,
                  foto_mete.py (a mano: foto da Wikimedia -> src/assets/mete/*.webp, serve Pillow)
public/data/      articoli.json (GENERATO, escluso da git)
```

## Notizie: scripts/raccogli_articoli.py (solo libreria standard Python)
- Legge i feed RSS/Atom in `FONTI` (per fonte: `filtra`, `escludi_categorie`, `solo_categorie`,
  `in_evidenza`). `in_evidenza: "Visit Sicily"` = testo del badge; l'articolo riceve il campo
  `in_evidenza`, va in cima nella pagina Eventi e vince sui doppioni delle altre fonti.
- `ignora_categorie_escluse: True` (ilSicilia): il sito mette "Cronaca" su tutti gli articoli,
  quindi decidono solo le parole. Di ilSicilia si leggono le sezioni /cultura/feed/ e
  /turismo/feed/ (il feed generale è quasi solo cronaca e politica).
- `pagine: N`: legge anche ?paged=2..N del feed (WordPress ne dà 10 per pagina). Visit Sicily
  Eventi usa 4 pagine: eventi pubblicati da più giorni (es. Castelbuono Jazz) stanno oltre la prima.
  Per le fonti senza filtro gli eventi già conclusi vengono tolti dopo la lettura delle pagine.
- `nessun_filtro: True` (Visit Sicily e Visit Sicily Eventi): si tiene TUTTO, senza filtri di
  parole/categorie, senza il limite dei 10 giorni e fuori dal tetto dei 300. Un articolo resta
  finché è nel feed, finché l'evento non è finito, o per `GIORNI_SENZA_FILTRO` (90) giorni.
- Filtri in ordine: `ESCLUDI_SEMPRE` (una parola basta) → `CATEGORIE_ESCLUSE` (tag `<category>`)
  → parole turistiche `TEMI` → `ESCLUDI` (a peso, parole ambigue come "morti", "assessore").
- Unisce gli articoli dei giri precedenti scaricandoli dal sito online
  (`ARTICOLI_PRECEDENTI`) e li **ripassa dai filtri attuali**; tiene 10 giorni, max 300.
- Geolocalizza: comune o località citati (391 comuni + località in `comuni_sicilia.json`);
  nomi ambigui in `SERVE_CONTESTO` (Noto, Ribera, Ficarra, Patti…) solo con "a/in/per…"
  o a inizio titolo seguiti da virgola.
  Se titolo e anteprima non bastano: `luogo_da_dove()` usa il campo `dove` letto nella pagina
  ("Erice, Trapani" -> Erice; più comuni -> il capoluogo se c'è). La posizione si ricalcola
  anche dopo la lettura delle pagine, così i nuovi eventi vanno sulla mappa al primo giro.
- Pagina di ogni articolo aperta UNA volta (`dettagli_cercati`, max `MAX_PAGINE_PER_GIRO`):
  `dettagli_evento.py` ricava `quando` {inizio, fine?, in_corso?, da: strutturato|testo},
  `dove`, `estratto`, e l'immagine se manca. Ordine: campi `detail-*` di Visit Sicily →
  schema.org Event (Balarm, *Today, AgrigentoNotizie) → testo ("sabato 19 dicembre, alle 21"),
  valido solo se la frase parla di un evento (`R_CONTESTO_EVENTO`).
  Prova su una pagina: `python scripts/dettagli_evento.py URL`.
- Verifica senza salvare: `python scripts/raccogli_articoli.py --prova --dettagli`
  (anche `--fonte NOME`, `--feed URL [--non-filtrare]`). Riepilogo anche nel Summary di GitHub.

## Scelte già discusse (non riproporre)
- Lingue: IT (default), EN, FR, DE. `src/i18n/testi.js` (chiavi per lingua, ripiego sull'italiano)
  + `LinguaProvider`/`useLingua()` in `src/i18n/Lingua.jsx` (in main.jsx), scelta in localStorage
  `sicilia-lingua`, aggiorna `<html lang>`. Tradotti per ora: navbar, interruttore tema, footer.
  Gli articoli dei feed restano in italiano.
- Footer arancione (`.footer-sito`) in entrambi i temi, sempre in fondo (`#root` flex a colonna).
- Badge di stato evento: classe da `classeStato()` in `quando.js` (stessi colori in card e scheda).
- Navbar: griglia a 3 colonne (marchio | Bussola.jsx | link + SwitchLingua + SwitchTema), larga
  max 1320px; bussola nascosta sotto i 1200px.
- Filigrana di sfondo: carta "Siciliae Veteris Typus" di Ortelius (BnF via Commons, pubblico
  dominio, originale BnF btv1b59639181 da 6016 px) in `src/assets/sfondo/`: PNG a 4 toni di
  grigio, 2400 px, ~560 KB (grana della carta tolta: più nitida e leggera di un JPEG), su `body::before`
  con mix-blend-mode multiply (screen + invert nel tema scuro). Intensità: `--filigrana-opacita`.
- Destinazioni: gli eventi di una meta sono gli articoli con `comune` ESATTAMENTE in
  `meta.comuni` (città = un comune; Etna, Eolie, Madonie = elenco di comuni).
  Foto da Wikimedia Commons con licenza libera: autore e licenza sempre citati nella scheda.
- Stemma della Regione Siciliana nella navbar (`src/assets/hero/logo-regione.png`): l'autore
  lavora per la Regione Siciliana e l'app è per la Regione (deciso il 2026-12-16). Registrare un marchio con la parola "Sicilia" richiede
  l'autorizzazione della Regione.
- Contenuti delle testate: titolo, anteprima dal feed, estratto breve dalla pagina
  (`LUNGHEZZA_ESTRATTO` = 500 caratteri in dettagli_evento.py), immagine e link all'originale.
  Mai il testo intero: la scheda rimanda sempre all'articolo completo.
- Tessere mappa: OpenStreetMap (non salvate in cache). Alternativa valutata: CARTO (chiave
  gratuita). Google Maps richiede account Cloud con fatturazione e riscrittura della pagina.
- Nomi candidati per l'app: Talè, Unni Vaju, Taliàmu, Trepunte, Viaggiu, Isolìa;
  in inglese Sicily Unfolded, Sicilyscope (da verificare sui registri dei marchi).
