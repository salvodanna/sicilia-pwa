import { useEffect, useState } from 'react'
import './Hero.css'

// 1) Metti le tue foto in src/assets/hero/ e importale qui.
//    Vite le ottimizza e sistema da solo il percorso per GitHub Pages.
import foto1 from '/src/assets/hero/johnny_fotografico-mountain-7113572_1920.webp'
import foto2 from '/src/assets/hero/tomek999-italia-2692938.webp'
import foto3 from '/src/assets/hero/gianniciu10-sicily-4559417_1280.webp'
import foto4 from '/src/assets/hero/nicolagiordano-ragusa-4956823_1920.webp'
import foto5 from '/src/assets/hero/stukiss-temple-7491330_1920.webp'
import foto6 from '/src/assets/hero/tamino54-sunset-595490_1920.webp'
import foto7 from '/src/assets/hero/tiburi-volcanic-4729279_1920.webp'
import foto8 from '/src/assets/hero/ahmetyuksek-badlands-10572441_1920.webp'

// 2) Elenca le immagini, ciascuna con la SUA scritta:
//    - titolo: la frase grande
//    - testo:  la riga sotto (facoltativa: se manca, non compare)
//    - descrizione: cosa mostra la foto, per chi usa lo screen reader
//    Con UNA sola immagine diventa uno sfondo fisso, con due o più un carosello.
const IMMAGINI = [
  
  {
    src: foto1,
    titolo: 'Etna',
    testo: 'Le Eolie tra mare cristallino, terme naturali e lo spettacolo di Stromboli.',
    descrizione: 'Isole Eolie'
  },
  {
    src: foto2,
    titolo: 'Palermo',
    testo: 'Dalle spiagge di San Vito Lo Capo alle calette della riserva dello Zingaro.',
    descrizione: 'Costa siciliana'
  },
  {
    src: foto3,
    titolo: "Isole Eolie",
    testo: "Escursioni ai crateri, boschi e cantine sulle pendici del vulcano più alto d'Europa.",
    descrizione: 'Etna al crepuscolo'
  },  
  {
    src: foto4,
    titolo: 'Ragusa',
    testo: "Città d'arte, vulcani, isole e borghi barocchi: scegli la tua prossima meta.",
    descrizione: 'Tramonto sul mare'
  },
  {
    src: foto5,
    titolo: 'Agrigento',
    testo: 'Dalle spiagge di San Vito Lo Capo alle calette della riserva dello Zingaro.',
    descrizione: 'Costa siciliana'
  },
  {
    src: foto6,
    titolo: "Marsala",
    testo: "Escursioni ai crateri, boschi e cantine sulle pendici del vulcano più alto d'Europa.",
    descrizione: 'Etna al crepuscolo'
  },
  {
    src: foto7,
    titolo: 'Gole dell\'Alcantara',
    testo: 'Le Eolie tra mare cristallino, terme naturali e lo spettacolo di Stromboli.',
    descrizione: 'Isole Eolie'
  },
  {
    src: foto8,
    titolo: 'Calanchi del Cannizzola',    
    testo: 'Le Eolie tra mare cristallino, terme naturali e lo spettacolo di Stromboli.',
    descrizione: 'Isole Eolie'
  }
]

const INTERVALLO_MS = 6000 // ogni quanto cambia immagine

export default function Hero({ cerca, onCerca }) {
  const [attiva, setAttiva] = useState(0)
  const [inPausa, setInPausa] = useState(false)
  const carosello = IMMAGINI.length > 1

  useEffect(() => {
    if (!carosello || inPausa) return
    // Rispetta chi ha chiesto al sistema di ridurre le animazioni
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = setTimeout(
      () => setAttiva((i) => (i + 1) % IMMAGINI.length),
      INTERVALLO_MS
    )
    return () => clearTimeout(timer)
  }, [attiva, inPausa, carosello])

  return (
    <header
      className="hero"
      onMouseEnter={() => setInPausa(true)}
      onMouseLeave={() => setInPausa(false)}
      onFocus={() => setInPausa(true)}
      onBlur={() => setInPausa(false)}
    >
      {/* Immagini di sfondo, sovrapposte: è visibile solo quella "attiva" */}
      {IMMAGINI.map((img, i) => (
        <img
          key={img.src}
          src={img.src}
          alt=""
          className={`hero-img ${i === attiva ? 'attiva' : ''}`}
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}
      {/* Velo scuro per rendere leggibile il testo bianco */}
      <div className="hero-velo" />

      <div className="container hero-contenuto py-10">
        {/* Le scritte di tutte le immagini stanno una sopra l'altra: è visibile solo
            quella dell'immagine attiva, e l'altezza non "salta" cambiando immagine */}
        {/* titolo della pagina per motori di ricerca e screen reader (non si vede) */}
        <h1 className="visually-hidden">Scopri la Sicilia</h1>
        <div className="hero-scritte mb-6">
          {IMMAGINI.map((img, i) => (
            <div key={img.src} className={`hero-scritta ${i === attiva ? 'attiva' : ''}`} aria-hidden={i !== attiva}>
              <p className="hero-titolo text-4xl fw-bold mb-3">{img.titolo}</p>
              {img.testo && <p className="text-lg mb-0">{img.testo}</p>}
            </div>
          ))}
        </div>
        <input
          type="search"
          className="form-control form-control-lg"
          style={{ maxWidth: '32rem' }}
          placeholder="Cerca una meta, es. Taormina…"
          value={cerca}
          onChange={(e) => onCerca(e.target.value)}
          aria-label="Cerca una meta"
        />

        {carosello && (
          <div className="hero-punti mt-6" role="group" aria-label="Scegli immagine">
            {IMMAGINI.map((img, i) => (
              <button
                key={img.src}
                type="button"
                className={i === attiva ? 'attivo' : ''}
                aria-label={`Immagine ${i + 1} di ${IMMAGINI.length}: ${img.descrizione}`}
                aria-current={i === attiva}
                onClick={() => setAttiva(i)}
              />
            ))}
          </div>
        )}
      </div>
    </header>
  )
}