import { useTema } from '../hooks/useTema.js'

// Interruttore chiaro/scuro con il componente "switch" di Bootstrap 6.
export default function SwitchTema() {
  const { tema, toggle } = useTema()
  const scuro = tema === 'dark'

  return (
    <div className="d-flex align-items-center gap-2">
      <div className="switch">
        <input
          type="checkbox"
          role="switch"
          id="switch-tema"
          checked={scuro}
          onChange={toggle}
        />
      </div>
      <label htmlFor="switch-tema" className="text-sm" style={{ cursor: 'pointer' }}>
        {scuro ? '🌙' : '☀️'}
        {/* su telefono resta solo l'icona, per non affollare la navbar */}
        <span className="d-none md:d-inline"> {scuro ? 'Scuro' : 'Chiaro'}</span>
      </label>
    </div>
  )
}
