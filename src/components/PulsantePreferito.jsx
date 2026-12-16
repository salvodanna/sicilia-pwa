import iconaCuore from 'bootstrap-icons/icons/heart.svg?raw'
import iconaCuorePieno from 'bootstrap-icons/icons/heart-fill.svg?raw'

// Cuore dei preferiti (Bootstrap Icons): vuoto se la meta non è tra i preferiti, pieno e rosso se c'è
export default function PulsantePreferito({ preferito, nome, onToggle }) {
  return (
    <button
      type="button"
      className={`preferito ${preferito ? 'attivo' : ''}`}
      onClick={onToggle}
      aria-pressed={preferito}
      aria-label={preferito ? `Rimuovi ${nome} dai preferiti` : `Aggiungi ${nome} ai preferiti`}
      title={preferito ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
    >
      <span
        className="icona"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: preferito ? iconaCuorePieno : iconaCuore }}
      />
    </button>
  )
}
