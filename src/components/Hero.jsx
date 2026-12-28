import { useRef, useState } from 'react'
import { Link } from 'react-router'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import './Hero.css'

// 1) Metti le tue foto in src/assets/hero/ e importale qui.
//    Vite le ottimizza e sistema da solo il percorso per GitHub Pages.
import foto1 from '/src/assets/hero/johnny_fotografico-mountain-7113572_1920.webp'
import foto2 from '/src/assets/hero/tomek999-italia-2692938.webp'
import foto3 from '/src/assets/hero/eolie-stromboli.webp'
import foto4 from '/src/assets/hero/nicolagiordano-ragusa-4956823_1920.webp'
import foto5 from '/src/assets/hero/stukiss-temple-7491330_1920.webp'
import foto6 from '/src/assets/hero/marsala-saline-infersa.webp'
import foto7 from '/src/assets/hero/tiburi-volcanic-4729279_1920.webp'
import foto8 from '/src/assets/hero/ahmetyuksek-badlands-10572441_1920.webp'
import fotoCatania from '/src/assets/hero/catania-piazza-duomo.webp'
import fotoSiracusa from '/src/assets/hero/siracusa-ortigia.webp'
import fotoErice from '/src/assets/hero/erice-castello.webp'
import fotoPantelleria from '/src/assets/hero/pantelleria-arco-elefante.webp'
import fotoTaormina from '/src/assets/hero/taormina-isola-bella.webp'

// 2) Elenca le immagini, ciascuna con la SUA scritta:
//    - titolo: la frase grande
//    - luogo:  la riga piccola sopra il titolo (zona o provincia)
//    - testo:  la riga sotto (facoltativa: se manca, non compare)
//    - meta:   id della destinazione (src/data/mete.js): mostra il pulsante "Scopri"
//    - descrizione: cosa mostra la foto, per chi usa lo screen reader
//    - fuoco:  il punto della foto da tenere al centro nel ritaglio (CSS object-position)
//    - credito: { autore, licenza, url } per le foto con licenza che chiede di citare l'autore
//      (es. Wikimedia Commons, CC BY-SA); le foto di Pixabay non lo richiedono
//    Con UNA sola immagine diventa uno sfondo fisso, con due o più un carosello.
const IMMAGINI = [
  {
    src: foto1,
    titolo: 'Etna',
    luogo: 'Provincia di Catania',
    testo: "Escursioni ai crateri, boschi e cantine sulle pendici del vulcano più alto d'Europa.",
    meta: 'etna',
    descrizione: "L'Etna innevato sopra campagne e vigneti"
  },
  {
    src: foto2,
    titolo: 'Palermo',
    luogo: 'Provincia di Palermo',
    testo: 'Dalle spiagge al centro storico, la splendida Cattedrale e le innumerevoli bellezze artistiche.',
    meta: 'palermo',
    descrizione: 'Decorazioni barocche scolpite in una chiesa di Palermo'
  },
  {
    src: fotoTaormina,
    titolo: 'Taormina',
    luogo: 'Riviera ionica',
    testo: 'Il Teatro Antico con l’Etna sullo sfondo e, giù in basso, l’Isola Bella: la perla dello Ionio.',
    meta: 'taormina',
    descrizione: 'La baia dell’Isola Bella a Taormina vista dall’alto',
    credito: {
      autore: 'Diego Delso',
      licenza: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Costa_de_Taormina,_Sicilia,_Italia,_2025-04-06,_DD_19.jpg'
    }
  },
  {
    src: foto3,
    titolo: 'Isole Eolie',
    luogo: 'Provincia di Messina',
    testo: 'Sette isole vulcaniche nel mare blu: Stromboli che si accende di notte, Lipari, Salina, Panarea, Vulcano.',
    meta: 'eolie',
    descrizione: 'Stromboli e Strombolicchio visti dall’alto, con Panarea, Salina e Lipari all’orizzonte',
    fuoco: '50% 45%',
    credito: {
      autore: 'Carsten Steger',
      licenza: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Aerial_image_of_Stromboli_and_Strombolicchio_(view_from_the_northeast).jpg'
    }
  },
  {
    src: fotoCatania,
    titolo: 'Catania',
    luogo: 'Ai piedi dell’Etna',
    testo: 'Il Liotru, l’elefante di pietra lavica, veglia sul Duomo di Sant’Agata: barocco bianco e nero, mercati e mare.',
    meta: 'catania',
    descrizione: 'Piazza Duomo a Catania con la Cattedrale di Sant’Agata e la Fontana dell’Elefante',
    credito: {
      autore: 'Luca Aless',
      licenza: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Catania_-_Piazza_Duomo_03.jpg'
    }
  },
  {
    src: fotoSiracusa,
    titolo: 'Siracusa',
    luogo: 'Isola di Ortigia',
    testo: 'Ortigia sul mare: la Fonte Aretusa, il Duomo nato da un tempio greco e il Teatro della Neapolis.',
    meta: 'siracusa',
    descrizione: 'Il lungomare di Levante di Ortigia, a Siracusa, sul mare limpido',
    credito: {
      autore: 'Ввласенко',
      licenza: 'CC BY-SA 3.0',
      url: 'https://commons.wikimedia.org/wiki/File:Lungomare_di_Levante_Ortigia._Syracuse,_Italy.jpg'
    }
  },
  {
    src: foto4,
    titolo: 'Ragusa',
    luogo: 'Val di Noto',
    testo: 'Il barocco di Ragusa Ibla, tra scalinate, chiese e palazzi patrimonio UNESCO.',
    meta: 'ragusa',
    descrizione: 'Il Duomo di San Giorgio a Ragusa Ibla',
    fuoco: '50% 30%'
  },
  {
    src: foto5,
    titolo: 'Agrigento',
    luogo: 'Valle dei Templi',
    testo: 'La storia passa da qui: i templi greci tra mandorli e ulivi, affacciati sul mare.',
    meta: 'agrigento',
    descrizione: 'Il Tempio della Concordia nella Valle dei Templi'
  },
  {
    src: fotoErice,
    titolo: 'Erice',
    luogo: 'Monte Erice · Trapani',
    testo: 'Il borgo medievale in cima al monte, il Castello di Venere e una vista che arriva fino alle Egadi.',
    meta: 'erice',
    descrizione: 'Il Castello di Venere a Erice illuminato dal sole del tramonto',
    fuoco: '50% 35%',
    credito: {
      autore: 'xorge',
      licenza: 'CC BY-SA 2.0',
      url: 'https://commons.wikimedia.org/wiki/File:6_erice_(35)_(12880685424).jpg'
    }
  },
  {
    src: foto6,
    titolo: 'Marsala',
    luogo: 'Provincia di Trapani',
    testo: 'Saline e mulini a vento sullo Stagnone, i tramonti più rossi dell’isola e il vino che porta il suo nome.',
    meta: 'marsala',
    descrizione: 'Il mulino a vento e i cumuli di sale delle Saline Ettore e Infersa, riflessi nell’acqua rosa',
    fuoco: '50% 12%',
    credito: {
      autore: 'Matteo Pappadopoli',
      licenza: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:B3A3580.jpg'
    }
  },
  {
    src: fotoPantelleria,
    titolo: 'Pantelleria',
    luogo: 'Tra Sicilia e Africa',
    testo: 'L’isola nera: dammusi, capperi, passito e l’Arco dell’Elefante, scolpito nella lava a picco sul mare.',
    descrizione: 'L’Arco dell’Elefante a Pantelleria, con fiori selvatici in primo piano',
    fuoco: '70% 50%',
    credito: {
      autore: 'Nathill2512',
      licenza: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Arco_dell%27Elefante.jpg'
    }
  },
  {
    src: foto7,
    titolo: "Gole dell'Alcantara",
    luogo: 'Tra Etna e Nebrodi',
    testo: 'Un canyon di colonne di lava scolpite dal fiume: da percorrere a piedi nell’acqua gelida, d’estate.',
    descrizione: "Pareti di basalto a colonne nelle Gole dell'Alcantara, con escursionisti nel fiume",
    fuoco: '50% 80%'
  },
  {
    src: foto8,
    titolo: 'Calanchi del Cannizzola',
    luogo: 'Centuripe · Valle del Simeto',
    testo: 'Il "deserto" di Sicilia: colline d’argilla incise dalla pioggia, uno scenario da film western.',
    descrizione: 'Colline di argilla dei Calanchi del Cannizzola viste dall’alto'
  }
]

const INTERVALLO_MS = 7000 // ogni quanto cambia immagine
const SOGLIA_SWIPE = 50     // pixel di trascinamento per cambiare foto col dito

const dueCifre = (n) => String(n).padStart(2, '0')

export default function Hero() {
  const [attiva, setAttiva] = useState(0)
  const [inPausa, setInPausa] = useState(false)
  const [ridotto] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const inizioTocco = useRef(null)
  const carosello = IMMAGINI.length > 1
  const n = IMMAGINI.length

  const vai = (i) => setAttiva(i)
  const avanti = () => setAttiva((i) => (i + 1) % n)
  const indietro = () => setAttiva((i) => (i - 1 + n) % n)

  // Il cambio automatico lo dà la barra di avanzamento (fine della sua animazione CSS):
  // si ferma da sola quando il carosello è in pausa. Chi ha chiesto al sistema di ridurre
  // le animazioni non ha il cambio automatico: usa frecce, barre o il dito.

  const tocco = {
    onTouchStart: (e) => { inizioTocco.current = e.touches[0].clientX },
    onTouchEnd: (e) => {
      if (inizioTocco.current == null) return
      const dx = e.changedTouches[0].clientX - inizioTocco.current
      inizioTocco.current = null
      if (Math.abs(dx) >= SOGLIA_SWIPE) (dx < 0 ? avanti : indietro)()
    }
  }

  return (
    <header
      className={`hero ${inPausa ? 'in-pausa' : ''}`}
      style={{ '--hero-durata': `${INTERVALLO_MS}ms` }}
      onMouseEnter={() => setInPausa(true)}
      onMouseLeave={() => setInPausa(false)}
      onFocus={() => setInPausa(true)}
      onBlur={() => setInPausa(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') avanti()
        if (e.key === 'ArrowLeft') indietro()
      }}
      aria-roledescription={carosello ? 'carosello' : undefined}
      {...(carosello ? tocco : {})}
    >
      {/* Immagini di sfondo, sovrapposte: è visibile solo quella "attiva".
          Il cambio è una dissolvenza incrociata (vedi Hero.css) */}
      {IMMAGINI.map((img, i) => (
        <img
          key={img.src}
          src={img.src}
          alt=""
          className={`hero-img ${i === attiva ? 'attiva' : ''}`}
          style={img.fuoco ? { objectPosition: img.fuoco } : undefined}
          loading={i === 0 ? 'eager' : 'lazy'}
          fetchPriority={i === 0 ? 'high' : undefined}
        />
      ))}
      {/* Velo scuro per rendere leggibile il testo bianco */}
      <div className="hero-velo" />

      <div className="container hero-contenuto">
        {/* titolo della pagina per motori di ricerca e screen reader (non si vede) */}
        <h1 className="visually-hidden">SiciliaTurismo</h1>

        {/* Le scritte di tutte le immagini stanno una sopra l'altra: è visibile solo
            quella dell'immagine attiva, e l'altezza non "salta" cambiando immagine */}
        <div className="hero-scritte" aria-live={inPausa ? 'polite' : 'off'}>
          {IMMAGINI.map((img, i) => (
            <div key={img.src} className={`hero-scritta ${i === attiva ? 'attiva' : ''}`} aria-hidden={i !== attiva}>
              {img.luogo && (
                <p className="hero-luogo"><Icona svg={ICONE.luogo} /> {img.luogo}</p>
              )}
              <p className="hero-titolo">{img.titolo}</p>
              {img.testo && <p className="hero-testo">{img.testo}</p>}
              {img.meta && (
                <Link to={`/destinazioni/${img.meta}`} className="hero-scopri" tabIndex={i === attiva ? 0 : -1}>
                  Scopri {img.titolo} <Icona svg={ICONE.avanti} />
                </Link>
              )}
              {img.credito && (
                <p className="hero-credito">
                  Foto:{' '}
                  <a href={img.credito.url} target="_blank" rel="noopener noreferrer" tabIndex={i === attiva ? 0 : -1}>
                    {img.credito.autore}
                  </a>
                  , {img.credito.licenza}
                </p>
              )}
            </div>
          ))}
        </div>

        {carosello && (
          <div className="hero-comandi">
            <span className="hero-contatore" aria-hidden="true">
              <strong>{dueCifre(attiva + 1)}</strong> / {dueCifre(n)}
            </span>
            {/* Barre di avanzamento: una per foto, col nome (sui computer).
                Quella attiva si riempie in INTERVALLO_MS, poi passa alla foto dopo. */}
            <div className="hero-barre" role="group" aria-label="Scegli immagine">
              {IMMAGINI.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  className={`hero-barra ${i === attiva ? 'attiva' : ''} ${i < attiva ? 'vista' : ''}`}
                  aria-label={`Immagine ${i + 1} di ${n}: ${img.titolo}. ${img.descrizione}`}
                  aria-current={i === attiva}
                  title={img.titolo}
                  onClick={() => vai(i)}
                >
                  <span className="hero-barra-traccia">
                    <span
                      className="hero-barra-riempimento"
                      onAnimationEnd={i === attiva && !ridotto ? avanti : undefined}
                    />
                  </span>
                  <span className="hero-barra-nome">{img.titolo}</span>
                </button>
              ))}
            </div>
            <div className="hero-frecce">
              <button type="button" onClick={indietro} aria-label="Immagine precedente">
                <Icona svg={ICONE.precedente} />
              </button>
              <button type="button" onClick={avanti} aria-label="Immagine successiva">
                <Icona svg={ICONE.successivo} />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
