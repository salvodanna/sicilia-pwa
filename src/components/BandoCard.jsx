import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import { SETTORI, NOMI_STATO, statoBando, fraseScadenza, formatoData, formatoEuro } from '../data/bandi.js'
import { linkGoogleCalendar, scaricaIcs } from '../data/azioniEvento.js'

// Un bando dell'Area operatori: stato e scadenza ben visibili a sinistra, poi titolo,
// ente, importo, descrizione e i pulsanti "Vai al bando" e "Scadenza in calendario".
export default function BandoCard({ bando: b }) {
  const stato = statoBando(b)
  const conCalendario = stato === 'aperto' || stato === 'in-scadenza'
  // Per il calendario la scadenza diventa un evento di "tutto il giorno" (azioniEvento.js)
  const evento = {
    id: `bando-${b.id}`,
    titolo: `Scadenza: ${b.titolo}`,
    link: b.link,
    desc: [b.ente, b.descrizione].filter(Boolean).join(' – '),
    quando: { inizio: b.scadenza }
  }
  const urlArea = window.location.href

  return (
    <article className={`bando bando-${stato}`}>
      <div className="bando-scadenza">
        <span className={`bando-stato stato-${stato}`}>{NOMI_STATO[stato]}</span>
        {b.scadenza ? (
          <>
            <span className="bando-data">{formatoData(b.scadenza)}</span>
            {b.ora_scadenza && <span className="bando-ora">ore {b.ora_scadenza}</span>}
            <span className="bando-mancano">{fraseScadenza(b)}</span>
            {b.scadenza_da === 'testo' && <span className="bando-nota">ricavata dal testo</span>}
          </>
        ) : (
          <span className="bando-mancano">Controlla la scadenza sul bando</span>
        )}
      </div>

      <div className="bando-corpo">
        <div className="d-flex flex-wrap gap-1 mb-2">
          <span className={`badge bando-settore settore-${b.settore}`}>{SETTORI[b.settore] ?? b.settore}</span>
          {b.tipo && <span className="badge">{b.tipo}</span>}
        </div>
        <h3 className="bando-titolo">
          <a href={b.link} target="_blank" rel="noopener noreferrer">{b.titolo}</a>
        </h3>
        <p className="bando-ente">{b.ente}</p>
        {b.dotazione > 0 && (
          <p className="bando-dotazione">Dotazione: <strong>{formatoEuro(b.dotazione)}</strong></p>
        )}
        {b.descrizione && <p className="bando-desc">{b.descrizione}</p>}

        <div className="bando-azioni">
          <a className="btn-solid theme-primary btn-sm" href={b.link} target="_blank" rel="noopener noreferrer">
            Vai al bando <Icona svg={ICONE.esterno} />
          </a>
          {conCalendario && (
            <>
              <a
                className="btn-outline theme-primary btn-sm"
                href={linkGoogleCalendar(evento, b.ente, urlArea)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icona svg={ICONE.google} /> Google Calendar
              </a>
              <button
                type="button"
                className="btn-outline theme-primary btn-sm"
                onClick={() => scaricaIcs(evento, b.ente, urlArea)}
                title="File .ics per Apple Calendario, Outlook e gli altri calendari"
              >
                <Icona svg={ICONE.calendarioAggiungi} /> Apple / Outlook
              </button>
            </>
          )}
          <span className="bando-fonte">Fonte: {b.fonte}</span>
        </div>
      </div>
    </article>
  )
}
