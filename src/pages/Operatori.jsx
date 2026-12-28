import { useEffect, useMemo } from 'react'
import { useBandi } from '../hooks/useBandi.js'
import { useStatoSessione } from '../hooks/useStatoSessione.js'
import ConsoleFiltri from '../components/ConsoleFiltri.jsx'
import BandoCard from '../components/BandoCard.jsx'
import FotoTestata from '../components/FotoTestata.jsx'
import Icona from '../components/Icona.jsx'
import { ICONE } from '../data/icone.js'
import { SETTORI, statoBando, GIORNI_IN_SCADENZA } from '../data/bandi.js'
import './Operatori.css'

// Le fonti, con il link alla pagina che si consulta (in ordine di come compaiono)
const FONTI = [
  { nome: 'Regione Siciliana – Dipartimento del Turismo', url: 'https://www.regione.sicilia.it/istituzioni/servizi-informativi/bandi' },
  { nome: 'EuroInfoSicilia – Avvisi attivi PR FESR 2021-2027', url: 'https://www.euroinfosicilia.it/elenco-degli-avvisi-attivi-nellambito-del-pr-fesr-2021-2027/' },
  { nome: 'IRFIS FinSicilia – Misure aperte', url: 'https://www.irfis.it/category/articoli-misure-aperte/' },
  { nome: 'Ministero del Turismo – Avvisi pubblici', url: 'https://www.ministeroturismo.gov.it/' },
  { nome: 'Portale operatori italia.it – Servizi', url: 'https://portaleoperatori.italia.it/services/' }
]

const STATI = [
  { valore: 'attivi', nome: 'Aperti e da verificare' },
  { valore: 'in-scadenza', nome: `In scadenza (${GIORNI_IN_SCADENZA} giorni)` },
  { valore: 'tutti', nome: 'Tutti, anche scaduti' }
]

const dataOra = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short' })

// Area operatori: i bandi per il turismo (Regione, FESR, IRFIS, Ministero) e gli strumenti
// digitali per le imprese turistiche. Pubblico diverso dai turisti: stile più sobrio,
// colore del mare al posto dell'arancione (Operatori.css).
export default function Operatori() {
  const { caricamento, errore, dati } = useBandi()
  const [stato, setStato] = useStatoSessione('bandi-stato', 'attivi')
  const [settore, setSettore] = useStatoSessione('bandi-settore', 'tutti')
  const [fonte, setFonte] = useStatoSessione('bandi-fonte', 'tutte')
  const [cerca, setCerca] = useStatoSessione('bandi-cerca', '')

  useEffect(() => {
    document.title = 'Area operatori – SiciliaTurismo'
    return () => {
      document.title = 'SiciliaTurismo'
    }
  }, [])

  const bandi = useMemo(() => dati?.bandi ?? [], [dati])
  const fonti = useMemo(() => [...new Set(bandi.map((b) => b.fonte))].sort(), [bandi])

  const filtrati = useMemo(() => {
    const q = cerca.trim().toLowerCase()
    return bandi.filter((b) => {
      const s = statoBando(b)
      if (stato === 'attivi' && s === 'scaduto') return false
      if (stato === 'in-scadenza' && s !== 'in-scadenza') return false
      if (settore !== 'tutti' && b.settore !== settore) return false
      if (fonte !== 'tutte' && b.fonte !== fonte) return false
      if (q && !`${b.titolo} ${b.descrizione ?? ''} ${b.ente}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [bandi, stato, settore, fonte, cerca])

  const conta = (s) => bandi.filter((b) => statoBando(b) === s).length
  const attivi = [stato !== 'attivi', settore !== 'tutti', fonte !== 'tutte', cerca.trim() !== ''].filter(Boolean).length
  const azzera = () => {
    setStato('attivi')
    setSettore('tutti')
    setFonte('tutte')
    setCerca('')
  }

  return (
    <main className="area-operatori">
      <header className="operatori-testata con-foto">
        <FotoTestata sezione="operatori" />
        <div className="container">
          <p className="operatori-occhiello"><Icona svg={ICONE.operatori} /> Area operatori</p>
          <h1 className="operatori-titolo">Bandi e opportunità per il turismo in Sicilia</h1>
          <p className="operatori-intro">
            Avvisi, contributi e agevolazioni per strutture ricettive, imprese turistiche, guide e
            organizzatori di eventi, raccolti ogni giorno dai siti ufficiali di Regione, IRFIS e
            Ministero del Turismo.
          </p>
          {dati && (
            <dl className="operatori-numeri">
              <div><dt>Bandi attivi</dt><dd>{bandi.length - conta('scaduto')}</dd></div>
              <div><dt>In scadenza entro {GIORNI_IN_SCADENZA} giorni</dt><dd>{conta('in-scadenza')}</dd></div>
              <div><dt>Fonti consultate</dt><dd>{FONTI.length}</dd></div>
              <div><dt>Strumenti digitali</dt><dd>{dati.strumenti?.length ?? 0}</dd></div>
            </dl>
          )}
        </div>
      </header>

      <div className="container py-6">
        {caricamento && <p>Caricamento dei bandi…</p>}
        {errore && (
          <div className="alert theme-warning">
            Non è stato possibile caricare i bandi. Se sei offline, riprova quando torni connesso.
          </div>
        )}

        {dati && (
          <>
            <section aria-labelledby="operatori-bandi">
              <div className="operatori-intestazione">
                <h2 id="operatori-bandi" className="operatori-sezione">Bandi e avvisi</h2>
                <p className="text-sm fg-secondary mb-0">
                  Aggiornato il {dataOra.format(new Date(dati.aggiornato))}
                </p>
              </div>

              <div className="mb-5">
                <ConsoleFiltri attivi={attivi} risultati={filtrati.length} onAzzera={azzera}>
                  <label className="filtro filtro-cerca">
                    <span className="filtro-etichetta">Cerca</span>
                    <input
                      type="search"
                      className="form-control"
                      placeholder="es. strutture ricettive, fiere…"
                      value={cerca}
                      onChange={(e) => setCerca(e.target.value)}
                    />
                  </label>
                  <label className="filtro">
                    <span className="filtro-etichetta">Stato</span>
                    <select className="form-control" value={stato} onChange={(e) => setStato(e.target.value)}>
                      {STATI.map((s) => <option key={s.valore} value={s.valore}>{s.nome}</option>)}
                    </select>
                  </label>
                  <label className="filtro">
                    <span className="filtro-etichetta">Destinatari</span>
                    <select className="form-control" value={settore} onChange={(e) => setSettore(e.target.value)}>
                      <option value="tutti">Turismo e tutte le imprese</option>
                      {Object.entries(SETTORI).map(([k, v]) => (
                        <option key={k} value={k}>{k === 'turismo' ? 'Solo turismo' : v}</option>
                      ))}
                    </select>
                  </label>
                  <label className="filtro">
                    <span className="filtro-etichetta">Fonte</span>
                    <select className="form-control" value={fonte} onChange={(e) => setFonte(e.target.value)}>
                      <option value="tutte">Tutte le fonti</option>
                      {fonti.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </label>
                </ConsoleFiltri>
              </div>

              {filtrati.length === 0 ? (
                <p className="text-lg">Nessun bando per questi filtri.</p>
              ) : (
                <div className="operatori-elenco">
                  {filtrati.map((b) => <BandoCard key={b.id} bando={b} />)}
                </div>
              )}
            </section>

            {dati.strumenti?.length > 0 && (
              <section className="mt-10" aria-labelledby="operatori-strumenti">
                <div className="operatori-intestazione">
                  <h2 id="operatori-strumenti" className="operatori-sezione">Strumenti digitali</h2>
                  <p className="text-sm fg-secondary mb-0">Servizi gratuiti del Ministero del Turismo per le imprese turistiche</p>
                </div>
                <div className="operatori-strumenti">
                  {dati.strumenti.map((s) => (
                    <a key={s.titolo} className="strumento" href={s.link} target="_blank" rel="noopener noreferrer">
                      {s.categoria && <span className="strumento-categoria">{s.categoria}</span>}
                      <span className="strumento-titolo">{s.titolo} <Icona svg={ICONE.esterno} /></span>
                      <span className="strumento-desc">{s.descrizione}</span>
                      {s.accesso && <span className="strumento-accesso">Richiede l'accesso al portale</span>}
                    </a>
                  ))}
                </div>
              </section>
            )}

            <section className="operatori-fonti mt-10" aria-labelledby="operatori-fonti">
              <h2 id="operatori-fonti" className="text-lg fw-bold mb-2">Fonti consultate</h2>
              <ul className="mb-3">
                {FONTI.map((f) => (
                  <li key={f.url}>
                    <a href={f.url} target="_blank" rel="noopener noreferrer">{f.nome}</a>
                  </li>
                ))}
              </ul>
              <p className="text-sm fg-secondary mb-0">
                Le informazioni sono un riepilogo automatico: scadenze, requisiti e importi vanno
                sempre verificati sul bando ufficiale, che fa fede. Le scadenze segnate "dal testo"
                sono ricavate leggendo la pagina e possono essere imprecise.
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
