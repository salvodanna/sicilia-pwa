import { Link } from 'react-router'
import { categorie } from '../data/mete.js'
import { fotoMeta } from '../data/destinazioni.js'

const nomeCategoria = (id) => categorie.find((c) => c.id === id)?.nome ?? id

// Card di una destinazione: tutta la card apre la scheda della città.
// numeroEventi (facoltativo): quanti articoli ci sono su quella meta.
export default function MetaCard({ meta, preferito, onTogglePreferito, numeroEventi }) {
  const foto = fotoMeta(meta.id)

  return (
    <article className="card h-100 shadow-sm meta-card">
      {foto ? (
        <img src={foto.card} alt="" className="meta-cover" loading="lazy" />
      ) : (
        <div className="meta-cover meta-cover-emoji" style={{ background: meta.colore }} aria-hidden="true">
          {meta.emoji}
        </div>
      )}
      {numeroEventi > 0 && (
        <span className="meta-eventi">
          📅 {numeroEventi} {numeroEventi === 1 ? 'evento' : 'eventi'}
        </span>
      )}
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div>
            <h2 className="text-xl fw-bold mb-1">
              {/* stretched-link: tutta la card apre la scheda */}
              <Link to={`/destinazioni/${meta.id}`} className="stretched-link text-decoration-none" style={{ color: 'inherit' }}>
                {meta.nome}
              </Link>
            </h2>
            <span className="badge badge-subtle theme-primary">{nomeCategoria(meta.categoria)}</span>
            <span className="badge ms-1">{meta.provincia}</span>
          </div>
          {onTogglePreferito && (
            <button
              type="button"
              className="preferito"
              onClick={() => onTogglePreferito(meta.id)}
              aria-pressed={preferito}
              aria-label={preferito ? `Rimuovi ${meta.nome} dai preferiti` : `Aggiungi ${meta.nome} ai preferiti`}
            >
              {preferito ? '❤️' : '🤍'}
            </button>
          )}
        </div>
        <p className="mb-0">{meta.descrizione}</p>
      </div>
    </article>
  )
}
