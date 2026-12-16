import { useState } from 'react'
import { Link } from 'react-router'
import iconaPuntina from 'bootstrap-icons/icons/pin-angle-fill.svg?raw'
import { iconaTema } from '../data/iconeTemi.js'
import { testoDistanza } from '../data/luoghi.js'
import { quandoBreve, statoEvento } from '../data/quando.js'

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

// distanza (facoltativa): km dal luogo cercato nella Mappa
export default function ArticoloCard({ articolo, distanza }) {
  const { id, titolo, fonte, data, desc, img, tema, provincia, luogo, in_evidenza, quando: q } = articolo
  const stato = q && statoEvento(q)
  const [immagineRotta, setImmagineRotta] = useState(false)

  return (
    <article className={`card h-100 shadow-sm articolo ${in_evidenza ? 'articolo-evidenza' : ''}`}>
      {in_evidenza && (
        // in_evidenza contiene il testo del badge (deciso in FONTI nello script Python)
        <span className="badge-evidenza">
          <span className="icona" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconaPuntina }} />
          {in_evidenza}
        </span>
      )}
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
          {iconaTema(tema)}
        </div>
      )}
      <div className="card-body d-flex flex-column">
        <div className="d-flex flex-wrap gap-1 mb-2">
          <span className="badge badge-subtle theme-primary">{tema}</span>
          {luogo ? (
            <span className="badge">📍 {luogo}{distanza != null && ` · ${testoDistanza(distanza)}`}</span>
          ) : (
            provincia !== 'Sicilia' && <span className="badge">{provincia}</span>
          )}
        </div>

        {q && (
          <p className="text-sm fw-semibold fg-primary mb-1">
            📅 {quandoBreve(q)}
            {stato && stato !== 'Concluso' && <span className="badge stato-evento ms-2">{stato}</span>}
          </p>
        )}

        <h2 className="text-lg fw-bold mb-2">
          {/* stretched-link: tutta la card apre la scheda dell'articolo */}
          <Link to={`/articolo/${id}`} className="stretched-link text-decoration-none" style={{ color: 'inherit' }}>
            {titolo}
          </Link>
        </h2>

        {desc && <p className="text-sm mb-3">{desc}</p>}

        <p className="text-xs mt-auto mb-0 fg-secondary">
          <span className="fw-semibold">{fonte}</span> · {quando(data)}
        </p>
      </div>
    </article>
  )
}