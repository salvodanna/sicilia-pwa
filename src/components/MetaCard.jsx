import { categorie } from '../data/mete.js'

const nomeCategoria = (id) => categorie.find((c) => c.id === id)?.nome ?? id

export default function MetaCard({ meta, preferito, onTogglePreferito }) {
  return (
    <article className="card h-100 shadow-sm">
      <div className="meta-cover" style={{ background: meta.colore }} aria-hidden="true">
        {meta.emoji}
      </div>
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div>
            <h2 className="text-xl fw-bold mb-1">{meta.nome}</h2>
            <span className="badge badge-subtle theme-primary">{nomeCategoria(meta.categoria)}</span>
            <span className="badge ms-1">{meta.provincia}</span>
          </div>
          <button
            type="button"
            className="preferito"
            onClick={() => onTogglePreferito(meta.id)}
            aria-pressed={preferito}
            aria-label={preferito ? `Rimuovi ${meta.nome} dai preferiti` : `Aggiungi ${meta.nome} ai preferiti`}
          >
            {preferito ? '❤️' : '🤍'}
          </button>
        </div>
        <p className="mb-3">{meta.descrizione}</p>
        <p className="fw-semibold mb-1 text-sm">Da non perdere</p>
        <ul className="text-sm mb-0 ps-4">
          {meta.daNonPerdere.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}
