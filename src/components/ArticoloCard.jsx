import { useState } from 'react'

const formatoData = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit'
})

// "2 ore fa", "ieri", oppure la data completa
function quando(iso) {
  const data = new Date(iso)
  const ore = (Date.now() - data) / 36e5
  if (ore < 1) return 'meno di un\'ora fa'
  if (ore < 24) return `${Math.floor(ore)} ${Math.floor(ore) === 1 ? 'ora' : 'ore'} fa`
  if (ore < 48) return 'ieri'
  return formatoData.format(data)
}

// Copertina di riserva quando l'articolo non ha foto (o non si carica)
const ICONE = {
  Eventi: '🎭',
  'Arte e cultura': '🏛️',
  'Natura e mare': '🌊',
  'Cibo e vino': '🍷',
  'Viaggi e turismo': '🧭'
}

export default function ArticoloCard({ articolo }) {
  const { titolo, link, fonte, data, desc, img, tema, provincia, luogo } = articolo
  const [immagineRotta, setImmagineRotta] = useState(false)

  return (
    <article className="card h-100 shadow-sm articolo">
      {img && !immagineRotta ? (
        <img
          src={img}
          alt=""
          className="articolo-img"
          loading="lazy"
          // alcuni siti bloccano le immagini richieste da altri domini se c'è il "referrer"
          referrerPolicy="no-referrer"
          // se l'immagine non si carica, mostriamo la copertina di riserva
          onError={() => setImmagineRotta(true)}
        />
      ) : (
        <div className="articolo-img articolo-segnaposto" aria-hidden="true">
          {ICONE[tema] ?? '📰'}
        </div>
      )}
      <div className="card-body d-flex flex-column">
        <div className="d-flex flex-wrap gap-1 mb-2">
          <span className="badge badge-subtle theme-primary">{tema}</span>
          {luogo ? (
            <span className="badge">📍 {luogo}</span>
          ) : (
            provincia !== 'Sicilia' && <span className="badge">{provincia}</span>
          )}
        </div>

        <h2 className="text-lg fw-bold mb-2">
          {/* stretched-link: tutta la card apre l'articolo sul sito della testata */}
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="stretched-link text-decoration-none"
            style={{ color: 'inherit' }}
          >
            {titolo}
          </a>
        </h2>

        {desc && <p className="text-sm mb-3">{desc}</p>}

        <p className="text-xs mt-auto mb-0 fg-secondary">
          <span className="fw-semibold">{fonte}</span> · {quando(data)} ↗
        </p>
      </div>
    </article>
  )
}
