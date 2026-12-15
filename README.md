# Scopri la Sicilia – PWA

PWA turistica sulla Sicilia, fatta con **React 19**, **Vite 8**, **Bootstrap 6 (alpha)** e **vite-plugin-pwa**.
Funziona offline, si installa su telefono e computer e si pubblica su GitHub Pages in automatico.

## Requisiti

- [Node.js](https://nodejs.org/) 20 o superiore (consigliato 22 LTS)
- Un account GitHub

## Avvio in locale

```bash
npm install       # installa le dipendenze (solo la prima volta)
npm run dev       # sviluppo con ricarica automatica → http://localhost:5173
```

Per provare la versione finale, con il service worker attivo:

```bash
npm run build
npm run preview   # → http://localhost:4173/sicilia-pwa/
```

> In modalità `dev` il service worker non è attivo. Per testare l'offline e l'installazione usa `build` + `preview`.

## Pubblicazione su GitHub Pages

1. Crea su GitHub un repository **pubblico** chiamato `sicilia-pwa`.
   Se scegli un altro nome, cambia `REPO_NAME` in `vite.config.js`.
2. Carica il progetto (la cartella `node_modules` non va caricata, è già esclusa da `.gitignore`):
   ```bash
   git init
   git add .
   git commit -m "Prima versione"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/sicilia-pwa.git
   git push -u origin main
   ```
3. Su GitHub apri **Settings → Pages** e in **Source** scegli **GitHub Actions**.
4. Apri la scheda **Actions**: il workflow "Deploy su GitHub Pages" compila e pubblica il sito.
   Se è partito prima del passo 3 ed è fallito, clicca **Re-run all jobs**.
5. Il sito sarà su `https://TUO-UTENTE.github.io/sicilia-pwa/`

Da quel momento ogni `git push` sul branch `main` ripubblica il sito da solo.

## Notizie dalle testate siciliane

La pagina **Notizie** (`#/notizie`) mostra articoli a tema turismo (eventi, cultura, natura,
cibo, viaggi) presi dai feed RSS di Balarm, PalermoToday, CataniaToday e altre testate.
Lo schema è ripreso da [Rassegna Sicilia](https://github.com/Ghostbiter/rassegna-sicilia).

- `scripts/raccogli_articoli.py` legge i feed, scarta cronaca/politica/sport, assegna tema e
  provincia, elimina i doppioni e scrive `public/data/articoli.json`. Usa solo Python standard.
- Il workflow lo esegue **ogni 3 ore** prima della build, poi ripubblica il sito.
  Gli articoli dei giri precedenti vengono recuperati dal sito online e conservati per 10 giorni.
- Fonti, parole chiave dei temi e parole da escludere sono in cima allo script.

Per vedere le notizie in locale (serve Python 3.9 o superiore):

```bash
python scripts/raccogli_articoli.py
npm run dev
```

Il file `public/data/articoli.json` è escluso da git: viene generato ogni volta.

### Mappa

La pagina **Mappa** (`#/mappa`) mostra gli articoli sul comune o sulla località di cui parlano
(Leaflet + OpenStreetMap). Lo script riconosce nel titolo e nella descrizione:

- i **391 comuni siciliani** e una cinquantina di **località turistiche** (Mondello, Ortigia,
  Stromboli, Valle dei Templi, Eolie…), elencati in `scripts/comuni_sicilia.json`
- per i nomi che sono anche cognomi o parole comuni (Noto, Ribera, Ficarra, Patti, Vittoria…)
  serve un indizio: "a Ribera", "in Patti", oppure "Noto, …" a inizio titolo.
  L'elenco è `SERVE_CONTESTO` nello script.

Per aggiungere una località basta una riga nella sezione `localita` del file JSON, con il
comune di riferimento e, se serve, coordinate proprie:
`{"nome": "Cala Rossa", "comune": "Favignana", "lat": 37.93, "lon": 12.37}`

Fonti dei dati geografici: database comuni di [Garda Informatica](https://www.gardainformatica.it/database-comuni-italiani)
(MIT, tramite il pacchetto npm `@marlenesco/italian-cap-comuni-province`); confini comunali
[openpolis/geojson-italy](https://github.com/openpolis/geojson-italy) (CC-BY 4.0, dati ISTAT), usati
per verificare le coordinate e per il centro delle isole minori.

## Struttura

```
├── .github/workflows/deploy.yml   # raccolta notizie, build e pubblicazione automatica
├── scripts/raccogli_articoli.py   # raccolta articoli dai feed RSS
├── scripts/comuni_sicilia.json    # comuni e località con coordinate
├── public/icons/                  # icone dell'app (favicon, 192, 512, Apple)
├── src/
│   ├── components/                # Navbar, Hero, MetaCard, ArticoloCard, SwitchTema…
│   ├── pages/                     # Home (mete), Notizie e Mappa
│   ├── data/mete.js               # le mete turistiche: modifica qui i contenuti
│   ├── hooks/                     # preferiti, tema, stato online, articoli
│   ├── App.jsx                    # pagina principale
│   ├── index.css                  # colori e stili personalizzati
│   └── main.jsx                   # punto di ingresso
├── index.html
└── vite.config.js                 # configurazione Vite + manifest PWA
```

## Note su Bootstrap 6

Bootstrap 6 è ancora in **alpha** (`6.0.0-alpha.2`): alcune classi potrebbero cambiare prima della versione stabile.
Rispetto alla v5 cambiano soprattutto:

| Bootstrap 5               | Bootstrap 6                    |
|---------------------------|--------------------------------|
| `btn btn-primary`         | `btn-solid theme-primary`      |
| `btn btn-outline-primary` | `btn-outline theme-primary`    |
| `col-md-6`                | `md:col-6`                     |
| `text-primary`            | `fg-primary`                   |
| `fs-1`, `display-4`       | `text-4xl`, `text-xl`, …       |
| `offcanvas`               | `drawer`                       |
| `modal`                   | `dialog`                       |

Il JavaScript di Bootstrap (necessario per dialog, drawer, menu a tendina) è disattivato per alleggerire l'app.
Per attivarlo, togli il commento da `import 'bootstrap'` in `src/main.jsx`.
