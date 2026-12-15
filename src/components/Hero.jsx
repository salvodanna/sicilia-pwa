import { useEffect, useState } from 'react'
import './Hero.css'

// 1) Metti le tue foto in src/assets/hero/ e importale qui.
//    Vite le ottimizza e sistema da solo il percorso per GitHub Pages.
import foto1 from '../assets/hero/foto1.webp'
import foto2 from '../assets/hero/foto2.webp'
import foto3 from '../assets/hero/foto3.webp'
import foto4 from '../assets/hero/foto4.webp'

// 2) Elenca le immagini. Con UNA sola immagine diventa uno sfondo fisso,
//    con due o più diventa un carosello.
const IMMAGINI = [
  { src: foto1, descrizione: 'Tramonto sul mare' },
  { src: foto2, descrizione: 'Costa siciliana' },
  { src: foto3, descrizione: 'Etna al crepuscolo' },
  { src: foto4, descrizione: 'Isole Eolie' }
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
        <h1 className="text-4xl fw-bold mb-3">Benvenuto in Sicilia</h1>
        <p className="text-lg mb-6" style={{ maxWidth: '40rem' }}>
          Città d'arte, vulcani, isole e borghi barocchi. Scegli la tua prossima meta,
          salvala tra i preferiti e consultala anche senza connessione.
        </p>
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
