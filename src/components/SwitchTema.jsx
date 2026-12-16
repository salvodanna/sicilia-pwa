import { useTema } from '../hooks/useTema.js'
import { useLingua } from '../i18n/Lingua.jsx'
import './SwitchTema.css'

// Icone ufficiali di Bootstrap Icons, importate come SVG: entra nel progetto solo il
// codice di queste due icone e il colore si regola dal CSS (fill="currentColor").
import iconaSole from 'bootstrap-icons/icons/sun-fill.svg?raw'
import iconaLuna from 'bootstrap-icons/icons/moon-stars-fill.svg?raw'

// Interruttore on/off in stile iOS: il pallino scorre e mostra il sole (chiaro) o la luna (scuro).
export default function SwitchTema() {
  const { tema, toggle } = useTema()
  const { t } = useLingua()
  const scuro = tema === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={scuro}
      aria-label={t('tema.scuro')}
      title={scuro ? t('tema.passaChiaro') : t('tema.passaScuro')}
      className={`switch-tema ${scuro ? 'scuro' : ''}`}
      onClick={toggle}
    >
      <span className="pallino" aria-hidden="true">
        <span className="icona sole" dangerouslySetInnerHTML={{ __html: iconaSole }} />
        <span className="icona luna" dangerouslySetInnerHTML={{ __html: iconaLuna }} />
      </span>
    </button>
  )
}