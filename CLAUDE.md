# SiciliaTurismo – PWA turistica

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
src/pages/        Home.jsx (+Home.css: carosello; scheda di benvenuto col logo sopra il bordo dell'hero con
                  4 accessi rapidi Oggi/Weekend/Vicino a te/Destinazioni; eventi in striscia a scorrimento;
                  "Che Sicilia cerchi?" per categoria; mosaico di 5 mete; fascia con la carta di Ortelius,
                  la rosa dei venti grande e i numeri; chiusura. I link preimpostano i filtri di Eventi e
                  Destinazioni scrivendo in sessionStorage le chiavi di useStatoSessione), Destinazioni.jsx,
                  Destinazione.jsx (/destinazioni/:id), Eventi.jsx, Mappa.jsx, Articolo.jsx
                  (/articolo/:id). Mappa, Articolo e Destinazione caricate con React.lazy (Leaflet a parte)
src/components/   Navbar (+.css, flottante a vetro), MenuPulsante (+.css: pulsante a pillola con
                  menu a tendina e spunta) usato da SwitchLingua e SwitchTema (circle-half, Chiaro/Scuro),
                  Hero (+.css, carosello: IMMAGINI con titolo, luogo, testo, meta -> pulsante "Scopri",
                  fuoco = object-position, credito {autore, licenza, url} per le foto Commons CC BY-SA
                  (13 foto: Etna, Palermo, Taormina, Eolie, Catania, Siracusa, Ragusa, Agrigento, Erice,
                  Marsala, Pantelleria, Alcantara, Calanchi; quelle da Commons hanno il credito);
                  nomi sotto le barre solo da 1400px (sotto: tooltip);
                  NIENTE zoom (tolto su richiesta): dissolvenza incrociata con leggera messa a fuoco;
                  barre di avanzamento coi nomi:
                  il cambio foto avviene a fine animazione della barra, quindi la pausa al passaggio del
                  mouse la ferma; frecce, tasti freccia, swipe; niente cambio automatico con reduced-motion),
                  Trinacria (logo SVG originale), MetaCard, ArticoloCard,
                  SchedaEvento (+.css, scheda del pin), ZoomConCtrl (Ctrl+rotella sulla mappa),
                  FiltroCategorie, CercaVicino (Mappa: GPS o località + raggio 5-30 km),
                  FiltroTema + FiltroPeriodo (menu a discesa a pillola, stile in index.css con le variabili --bs-control-*, classi .filtri/.filtro; Eventi e Mappa:
                  oggi/domani/weekend/7 giorni/date a scelta;
                  logica in quando.js `intervalloPeriodo`/`nelPeriodo`: gli articoli SENZA data restano sempre,
                  un evento di più giorni basta che tocchi il periodo)
                  ConsoleFiltri (+.css): contenitore dei filtri di Eventi e Mappa; sui telefoni (<768px)
                  diventa un pulsante "Filtri" (numero dei filtri attivi) che apre un pannello dal basso
                  con Azzera e "Mostra N risultati". Eventi ha anche il filtro Comune (`a.comune`, solo
                  della provincia scelta; cambiando provincia si azzera)
                  PulsantePreferito (cuore heart/heart-fill), segnalino.js (pin geo-alt-fill,
                  per tutte le mappe; pallino giallo col numero se più articoli nello stesso punto),
                  GruppiMappa (Mappa: sotto lo zoom 11 cerchio col totale in DM Serif Display se gli articoli sono più di 1;
                  scritto a mano, senza leaflet.markercluster)
src/hooks/        useDatiJson (legge un file di public/data/ una volta sola) -> useArticoli, useBandi, useStatoSessione (filtri che restano tornando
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

## Area operatori: bandi (scripts/raccogli_bandi.py -> public/data/bandi.json)
- Pagina `#/operatori` (Operatori.jsx + .css, BandoCard.jsx; colore blu mare: le variabili
  `--bs-primary-*` sono ridefinite su `.area-operatori`). Link nel footer ("Sei un operatore
  turistico?"), niente schermata iniziale col ruolo (scelta discussa: rallenterebbe i turisti e i link condivisi).
- Fonti (`FONTI_BANDI`, tipi): Regione Siciliana bandi filtrati per Dipartimento Turismo
  (`regione`, HTML, group 18); EuroInfoSicilia tabelle avvisi attivi PR FESR (`fesr`, API WP
  pagina 154912; il server non invia i certificati intermedi -> `scripts/certificati/euroinfosicilia.pem`);
  IRFIS categoria 46 "Misure aperte" (`wp_api`); Ministero del Turismo feed, solo categoria
  "Avvisi pubblici" (`feed`, con `browser: True`: Radware blocca i nomi da robot e anche chi fa
  troppe richieste); Portale operatori italia.it = 7 servizi digitali -> `strumenti` (non bandi).
  Il link IRFIS "incentivisicilia" è lo sportello SPID per le domande, non un elenco.
- `settore`: turismo (parole/dipartimento) o imprese (incentivi per tutte le imprese); `ESCLUDI`
  scarta prima casa, sanità, interpelli, graduatorie... Scadenza: dalla fonte o dal testo
  (date dopo "scadenza/entro/termine…", la più lontana) con `scadenza_da: 'testo'`.
- Archivio: `BANDI_PRECEDENTI` (file online); scaduti visibili 30 giorni, senza scadenza 180.
- Prova: `python scripts/raccogli_bandi.py --prova [--fonte NOME]`. Nel workflow dopo gli articoli.
- Ogni bando: "Vai al bando" e scadenza in calendario (Google o .ics, riusa azioniEvento.js).

## Info utili (menu nella navbar e nella barra in basso)
- `MenuInfo.jsx` (+.css): voce "Info utili" (info-circle-fill) con tendina; elenco `VOCI_INFO`
  (/meteo, /come-muoversi, /salute, /operatori). Varianti `navbar` (si apre sotto) e `barra` (5ª voce della
  barra mobile, si apre verso l'alto). Testi `nav.info`, `nav.meteo(.desc)`, `nav.viaggi(.desc)`,
  `nav.operatori(.desc)` in testi.js. Navbar 768-991px: nome nascosto e link più stretti, sennò
  in tedesco gli interruttori uscivano dallo schermo.
- Testate con foto: `FotoTestata.jsx` + `src/data/fotoSezioni.js` (foto in src/assets/sezioni/,
  Commons con credito nell'angolo): aliscafo (Come muoversi), kitesurf (Meteo), torretta del
  bagnino (Salute), terrazza a Salina (Operatori). Classe `con-foto` sull'header; velo nel colore
  della pagina con `--testata-rgb` (regole in index.css).
- `ScrollInCima.jsx` (in App.jsx): cambiando pagina si torna in cima, tranne col tasto Indietro (POP).
- `CampoLocalita.jsx`: campo con suggerimenti dei comuni (LUOGHI) + GPS opzionale (comune più vicino, max 25 km).
- Posizione dell'utente: `src/data/posizione.js` (`chiediPosizione`, `messaggioPosizione`), usato da
  CercaVicino e CampoLocalita. Due tentativi: prima approssimata (10 s, accetta quella di 10 min fa),
  se va in timeout di nuovo col GPS (enableHighAccuracy, 25 s): nella PWA installata la prima a volte
  non arrivava mai. Se il permesso è già negato (Permissions API) si avvisa subito; nell'app installata
  i messaggi indicano le impostazioni del telefono. "Vicino a te" anche in Eventi (`eventi-centro`,
  `eventi-raggio`): solo articoli con coordinate dentro il raggio, dal più vicino, insieme agli altri filtri.
- Meteo (`Meteo.jsx` + .css, `src/data/meteo.js`): Open-Meteo (gratis, senza chiave, CC BY 4.0
  da citare): previsioni per località (ora, mare, sole, 7 giorni; `meteo-luogo` in sessionStorage)
  e "Vento e mare": 21 spiagge in `SPIAGGE` con `esposizione` (gradi verso cui guarda il mare),
  vento orario di oggi/domani/dopodomani alle 10/13/16. `valutaSpiaggia`: vento da terra = mare
  calmo, dal mare = onde; con onda alta e poco vento segnala l'"onda lunga"; avvisi per i
  materassini (vento da terra forte) e per le correnti. Striscia dei 7 giorni: `contain: paint`,
  senza Chrome allargava la pagina sui telefoni.
- Come muoversi (`ComeMuoversi.jsx` + .css, `src/data/trasporti.js`): partenza/arrivo
  (`viaggi-partenza`/`viaggi-arrivo`), distanza, link Google Maps (mezzi pubblici / auto) e
  compagnie per zona: bus (`COMPAGNIE_BUS` per provincia, FlixBus oltre 80 km), treni, navi
  e aerei per le isole (`isolaDi`). Siti verificati a mano. Più avanti: scraping degli orari.
  Porti e aeroporti sceglibili (`PORTI_AEROPORTI`: tipo, `cerca` per Google Maps, `comune` per le
  isole, `sito`, `navette` Prestia e Comandè / Alibus); CampoLocalita riceve `luoghi` (comuni +
  scali). Aeroporto scelto -> scheda con sito e navette; porto scelto -> sezione Nave.
  Link agli orari (`linkOrari`): campo `orari` (pagina generale) e `orariLocalita` {comune: url}
  (Interbus e Segesta: partenze da ogni località; Cuffaro: una pagina per tratta da Palermo).
  AST: motore orari solo in http (porta 8080). Etna Trasporti ora rimanda a Interbus (unita),
  Siremar a Caronte & Tourist Isole Minori. Lumia: orari nella ricerca del negozio online
  (le pagine per località mostrano solo le fermate). FlixBus: nessuna pagina orari.
- Salute ed emergenze (`Salute.jsx` + .css, `src/data/salute.js`, /salute): 112 (NUE attivo in
  tutta la Sicilia), 1530 Guardia Costiera, Centro antiveleni Niguarda; guardia medica (notti e
  festivi) e guardia medica turistica estiva (sedi pubblicate ogni anno dalle 9 ASP, link in `ASP`);
  farmacie di turno (consigli senza rete + farmaciediturno.org, Federfarma, Google Maps).
  Testi tutti nel codice e pagina importata SENZA lazy: se l'app è già aperta si legge anche
  dopo aver perso la rete. Offline vero (app chiusa) solo con `CACHE_OFFLINE = true`.
  Il 116117 in Sicilia è ancora sperimentale (2026): non indicato.

## Scelte già discusse (non riproporre)
- Lingue: IT (default), EN, FR, DE. `src/i18n/testi.js` (chiavi per lingua, ripiego sull'italiano)
  + `LinguaProvider`/`useLingua()` in `src/i18n/Lingua.jsx` (in main.jsx), scelta in localStorage
  `sicilia-lingua`, aggiorna `<html lang>`. Tradotti per ora: navbar, interruttore tema, footer.
  Gli articoli dei feed restano in italiano.
- Footer arancione (`.footer-sito`) in entrambi i temi, sempre in fondo (`#root` flex a colonna).
- Badge di stato evento: classe da `classeStato()` in `quando.js` (stessi colori in card e scheda).
- Nome dell'app: **SiciliaTurismo** (prima "Sicily Compass"; deciso il 2026-12-28): navbar, <title>,
  manifest (name e short_name), Hero, footer, `nav.marchio` in testi.js.
- Navbar: griglia a 3 colonne (nome | logo dell'app | link + SwitchLingua + SwitchTema), larga
  max 1320px, alta 6.25rem (`--altezza-navbar`): il logo (5.5rem) sta tutto dentro, senza sbordare. `grid-template-rows: 100%`:
  nome, logo e link restano sulla linea di mezzo.
  Link con icona Bootstrap solo da 1200px in su (sui tablet non ci starebbero, in tedesco);
  elenco unico `VOCI_MENU` in BarraMobile.jsx, usato anche dalla navbar.
- Footer: `padding-block: 3.5rem` in index.css (non le classi py-*).
- Accessibilità (pulsante nel footer, `Accessibilita.jsx` + .css, `useAccessibilita.js`): finestra
  `<dialog>` nativa (createPortal su body, fuori dal footer). Scelte in localStorage
  `sicilia-accessibilita`, applicate come attributi su `<html>` (anche da index.html prima di React):
  `data-testo` 1-3 (115/130/150%: il sito è in rem), `data-contrasto="alto"`, `data-link="sottolineati"`,
  `data-carattere="leggibile"` (Atkinson Hyperlegible, @fontsource, OFL), `data-colori`
  protanopia/deuteranopia/tritanopia (filtri SVG feColorMatrix "daltonize" in index.html) o grigi.
  Il filtro sta sulla radice: su altri elementi navbar e barra in basso (fixed) non resterebbero ferme.
  Testo al 130-150% sui telefoni: nome nella navbar nascosto. Nelle griglie usare
  `minmax(min(Xrem, 100%), 1fr)`, sennò col testo grande escono dallo schermo. Testi `a11y.*` in 4 lingue.
- Footer: intestazione `<address class="footer-intestazione">` (stemma | Regione Siciliana, Assessorato
  del Turismo, dello Sport e dello Spettacolo, Via Notarbartolo 9, 90141 Palermo,
  assessore.turismo@regione.sicilia.it: dal sito regione.sicilia.it), sotto una linea e i crediti. Lo stemma non è più nella navbar.
  Logo dell'app = disegno dell'autore (rosa dei venti con Trinacria), originale
  `Logo_Turismo_Sicilia.png` 1920x1080 su crema #fff7ea. `scripts/crea_logo.py` (Pillow+numpy, a mano)
  genera `src/assets/logo/` (logo-completo.png con N/S/E/W, non usato; logo-navbar.png e
  logo-navbar-scuro.png = rosa SENZA lettere e SENZA sfondo, solo il disco della Trinacria resta crema
  e più contrastato) + logo-grande.webp e logo-grande-scuro.webp (640 px, per la Home: `<LogoApp grande />`)
  e `public/icons/` (favicon.ico 16/32/48, favicon-96, apple-touch-icon,
  icon-192/512 e icon-maskable-512 con margine, su crema).
  `LogoApp.jsx` mette le due versioni; il CSS mostra quella schiarita in tema scuro e sopra l'hero.
  Logo al centro sopra i 1200px (5.5rem), accanto allo stemma 768-1199px,
  di nuovo al centro sotto i 768px.
- Schermata di avvio (`#avvio` in index.html, tolta da main.jsx dopo ~1 s): logo + "SiciliaTurismo"
  su crema #fff7ea, SOLO in display-mode standalone (app installata). Android 12+ di suo mostra
  solo l'icona (niente nome, non si cambia dal manifest), iPhone uno schermo vuoto.
- Home sotto i 768px: la scheda di benvenuto NON sale sul carosello (margine negativo solo da tablet in su).
- Telefoni (sotto i 768px): `BarraMobile.jsx` (+.css) = barra fissa in basso con Home, Destinazioni,
  Eventi, Mappa (icone house-door, signpost-split, calendar-date, map); i link in alto si nascondono
  (`.navbar-link`). Il footer ha più spazio sotto per non finire dietro la barra.
  Prove da telefono: Chrome headless non scende sotto ~526px di larghezza, usare un iframe largo 390.
- Filigrana di sfondo: carta "Siciliae Veteris Typus" di Ortelius (BnF via Commons, pubblico
  dominio, originale BnF btv1b59639181 da 6016 px) in `src/assets/sfondo/`: PNG a 4 toni di
  grigio, 2400 px, ~560 KB (grana della carta tolta: più nitida e leggera di un JPEG), su `body::before`
  con mix-blend-mode multiply (screen + invert nel tema scuro). Intensità: `--filigrana-opacita`.
- Destinazioni: gli eventi di una meta sono gli articoli con `comune` ESATTAMENTE in
  `meta.comuni` (città = un comune; Etna, Eolie, Madonie = elenco di comuni).
  Foto da Wikimedia Commons con licenza libera: autore e licenza sempre citati nella scheda.
- Stemma della Regione Siciliana nel footer (`src/assets/hero/logo-regione.png`): l'autore
  lavora per la Regione Siciliana e l'app è per la Regione (deciso il 2026-12-16). Registrare un marchio con la parola "Sicilia" richiede
  l'autorizzazione della Regione.
- Contenuti delle testate: titolo, anteprima dal feed, estratto breve dalla pagina
  (`LUNGHEZZA_ESTRATTO` = 500 caratteri in dettagli_evento.py), immagine e link all'originale.
  Mai il testo intero: la scheda rimanda sempre all'articolo completo.
- Scheda articolo, azioni (`src/data/azioniEvento.js` + `AzioniEvento.jsx`): "Indicazioni" su Google
  Maps per NOME, mai coordinate (Google le aggancia al bar più vicino): all'indirizzo se `dove`
  contiene via/piazza/corso/lungomare…, altrimenti al comune. "Condividi" (navigator.share, se
  manca copia il link) e "Aggiungi al calendario" (se c'è la data e l'evento non è concluso):
  Google Calendar (link già compilato) o file .ics (Apple, Outlook; fuso Europe/Rome; senza orario
  = tutto il giorno, con orario senza fine = 2 ore).
- Tessere mappa: OpenStreetMap (non salvate in cache). Alternativa valutata: CARTO (chiave
  gratuita). Google Maps richiede account Cloud con fatturazione e riscrittura della pagina.
- Nomi candidati per l'app: Talè, Unni Vaju, Taliàmu, Trepunte, Viaggiu, Isolìa;
  in inglese Sicily Unfolded, Sicilyscope (da verificare sui registri dei marchi).
