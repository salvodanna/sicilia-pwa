import { categorie } from '../data/mete.js'

// Usa i "chip", un componente nuovo di Bootstrap 6.
export default function FiltroCategorie({ attiva, onCambia }) {
  return (
    <div className="d-flex flex-wrap gap-2 mb-6" role="group" aria-label="Filtra per categoria">
      {categorie.map((c) => (
        <button
          key={c.id}
          type="button"
          className={`chip ${attiva === c.id ? 'active' : ''}`}
          aria-pressed={attiva === c.id}
          onClick={() => onCambia(c.id)}
        >
          {c.nome}
        </button>
      ))}
    </div>
  )
}
