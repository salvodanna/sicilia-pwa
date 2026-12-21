// Menu a discesa del tema (Eventi e Mappa). temi = ['Tutti', 'Eventi', 'Arte e cultura', ...]
export default function FiltroTema({ temi, valore, onCambia }) {
  return (
    <label className="filtro">
      <span className="filtro-etichetta">Tema</span>
      <select className="form-control" value={valore} onChange={(e) => onCambia(e.target.value)}>
        {temi.map((t) => (
          <option key={t} value={t}>{t === 'Tutti' ? 'Tutti i temi' : t}</option>
        ))}
      </select>
    </label>
  )
}
