import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import { useLingua } from '../i18n/Lingua.jsx'
import { useAccessibilita, DIMENSIONI_TESTO, FILTRI_COLORE } from '../hooks/useAccessibilita.js'
import './Accessibilita.css'

// Pulsante "Accessibilità" nel footer + pannello (finestra <dialog> nativa del browser:
// tiene il focus dentro, si chiude con Esc, senza il JS di Bootstrap).
// Le scelte sono in useAccessibilita.js, le regole CSS in fondo ad Accessibilita.css.
export default function Accessibilita() {
  const { t } = useLingua()
  const { scelte, cambia, ripristina, attive } = useAccessibilita()
  const dialogo = useRef(null)
  const id = useId()

  const apri = () => dialogo.current?.showModal()
  const chiudi = () => dialogo.current?.close()

  const interruttore = (chiave) => (
    <div className="a11y-riga">
      <span className="switch">
        <input
          type="checkbox"
          role="switch"
          id={`${id}-${chiave}`}
          checked={scelte[chiave]}
          onChange={(e) => cambia(chiave, e.target.checked)}
          aria-describedby={`${id}-${chiave}-desc`}
        />
      </span>
      <label htmlFor={`${id}-${chiave}`}>
        <strong>{t(`a11y.${chiave}`)}</strong>
        <span id={`${id}-${chiave}-desc`}>{t(`a11y.${chiave}.desc`)}</span>
      </label>
    </div>
  )

  return (
    <>
      <button type="button" className="footer-a11y" onClick={apri} aria-haspopup="dialog">
        <Icona svg={ICONE.accessibilita} />
        {t('a11y.titolo')}
        {attive > 0 && <span className="footer-a11y-numero" aria-label={t('a11y.attive')}>{attive}</span>}
      </button>

      {/* il pannello va in fondo a <body>, fuori dal footer: così non eredita i suoi stili */}
      {createPortal(
      <dialog
        ref={dialogo}
        className="a11y-dialogo"
        aria-labelledby={`${id}-titolo`}
        // un clic sullo sfondo scuro (fuori dal pannello) chiude
        onClick={(e) => e.target === dialogo.current && chiudi()}
      >
        <div className="a11y-pannello">
          <header className="a11y-testa">
            <h2 id={`${id}-titolo`} className="text-xl fw-bold mb-0">
              <Icona svg={ICONE.accessibilita} /> {t('a11y.titolo')}
            </h2>
            <button type="button" className="a11y-chiudi" onClick={chiudi} aria-label={t('a11y.chiudi')}>
              <Icona svg={ICONE.chiudi} />
            </button>
          </header>
          <p className="text-sm fg-secondary">{t('a11y.intro')}</p>

          <fieldset className="a11y-gruppo">
            <legend>{t('a11y.testo')}</legend>
            <div className="a11y-dimensioni">
              {DIMENSIONI_TESTO.map((percento, i) => (
                <button
                  key={percento}
                  type="button"
                  className="a11y-dimensione"
                  aria-pressed={scelte.testo === i}
                  onClick={() => cambia('testo', i)}
                >
                  <span aria-hidden="true" style={{ fontSize: `${0.9 + i * 0.2}rem` }}>A</span>
                  <small>{t(`a11y.testo.${i}`)}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="a11y-gruppo">
            {interruttore('contrasto')}
            {interruttore('link')}
            {interruttore('leggibile')}
          </div>

          <fieldset className="a11y-gruppo">
            <legend>{t('a11y.colori')}</legend>
            <p className="text-sm fg-secondary mb-2">{t('a11y.colori.desc')}</p>
            <div className="a11y-colori">
              {FILTRI_COLORE.map((f) => (
                <label key={f || 'nessuno'} className="a11y-colore">
                  <input
                    type="radio"
                    name={`${id}-colori`}
                    value={f}
                    checked={scelte.colori === f}
                    onChange={() => cambia('colori', f)}
                  />
                  {t(`a11y.colori.${f || 'nessuno'}`)}
                </label>
              ))}
            </div>
          </fieldset>

          <footer className="a11y-piede">
            <button type="button" className="btn-outline theme-primary" onClick={ripristina} disabled={attive === 0}>
              {t('a11y.ripristina')}
            </button>
            <button type="button" className="btn-solid theme-primary" onClick={chiudi}>
              {t('a11y.chiudi')}
            </button>
          </footer>
        </div>
      </dialog>,
      document.body
      )}
    </>
  )
}
