import { PERIODI } from '../data/quando.js'

// Filtro "Quando" delle pagine Eventi e Mappa: menu a discesa con i periodi pronti, e con
// "Scegli le date" due caselle Dal / al. valore = { tipo, dal?, al? } (vedi quando.js).
// Gli articoli senza data restano sempre visibili.
export default function FiltroPeriodo({ valore, onCambia }) {
  return (
    <>
      <label className="filtro">
        <span className="filtro-etichetta">Quando</span>
        <select
          className="form-control"
          value={valore.tipo}
          onChange={(e) => onCambia(e.target.value === 'date' ? { ...valore, tipo: 'date' } : { tipo: e.target.value })}
        >
          {PERIODI.map((p) => (
            <option key={p.tipo} value={p.tipo}>{p.nome}</option>
          ))}
        </select>
      </label>

      {valore.tipo === 'date' && (
        <>
          <label className="filtro">
            <span className="filtro-etichetta">Dal</span>
            <input
              type="date"
              className="form-control"
              value={valore.dal ?? ''}
              onChange={(e) => onCambia({ ...valore, dal: e.target.value || undefined })}
            />
          </label>
          <label className="filtro">
            <span className="filtro-etichetta">Al</span>
            <input
              type="date"
              className="form-control"
              value={valore.al ?? ''}
              min={valore.dal}
              onChange={(e) => onCambia({ ...valore, al: e.target.value || undefined })}
            />
          </label>
        </>
      )}
    </>
  )
}

// Nota da mostrare sotto i filtri quando il periodo è attivo
export function NotaPeriodo({ valore }) {
  if (valore.tipo === 'tutte') return null
  return <p className="text-xs fg-secondary mt-2 mb-0">Restano visibili anche gli articoli di cui non si conosce la data.</p>
}
