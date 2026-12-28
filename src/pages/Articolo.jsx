import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import Icona from '../components/Icona.jsx'
import { ICONE, iconaTema } from '../data/icone.js'
import { useArticoli } from '../hooks/useArticoli.js'
import { useIndietro } from '../hooks/useIndietro.js'
import MappaPiccola from '../components/MappaPiccola.jsx'
import AzioniEvento from '../components/AzioniEvento.jsx'
import { destinazione, linkIndicazioni } from '../data/azioniEvento.js'
import { quandoEsteso, statoEvento, classeStato } from '../data/quando.js'

const formatoPubblicazione = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short' })


// Scheda riassuntiva di un articolo: titolo, immagine, quando e dove, estratto del testo
// e il link all'articolo completo sul sito della testata.
export default function Articolo() {
  const { id } = useParams()
  const { caricamento, errore, dati } = useArticoli()
  const [immagineRotta, setImmagineRotta] = useState(false)

  // Una scheda nuova si apre dall'inizio, non a metà pagina.
  // Le graffe servono: un effetto può restituire solo una funzione di pulizia, e nei browser
  // recenti scrollTo restituisce una Promise (senza graffe React va in errore: pagina bianca)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  const indietro = useIndietro('/eventi')

  const a = dati?.articoli.find((x) => x.id === id)

  if (caricamento) return <main className="container py-8">Caricamento…</main>
  if (errore || !a) {
    return (
      <main className="container py-8 scheda-articolo">
        <h1 className="text-2xl fw-bold mb-3">Articolo non disponibile</h1>
        <p className="mb-4">
          {errore
            ? 'Non è stato possibile caricare gli articoli. Se sei offline, riprova quando torni connesso.'
            : "L'app conserva gli articoli degli ultimi giorni: questo non c'è più."}
        </p>
        <Link to="/eventi" className="btn-solid theme-primary">Vai agli eventi</Link>
      </main>
    )
  }

  const { titolo, link, fonte, data, desc, img, tema, provincia, luogo, comune, lat, lon, quando, dove, estratto, in_evidenza } = a
  const q = quando && quandoEsteso(quando)
  const stato = quando && statoEvento(quando)
  const testo = estratto || desc
  // Il comune si aggiunge al posto, se non è già scritto ("Teatro Politeama Garibaldi" + "Palermo")
  const nomeLuogo = luogo ? (comune && comune !== luogo ? `${luogo} (${comune})` : luogo) : null
  const posto = dove && nomeLuogo && !dove.toLowerCase().includes((comune || luogo).toLowerCase())
    ? `${dove}, ${comune || luogo}`
    : dove || nomeLuogo
  // Indicazioni: all'indirizzo, se l'articolo ne indica uno; altrimenti al comune (azioniEvento.js)
  const meta = destinazione(a)
  // Luogo per il calendario: l'indirizzo completo, oppure il posto come lo mostriamo
  const luogoCalendario = meta?.indirizzo ? meta.testo : posto ? `${posto}, Sicilia` : meta?.testo
  const conCalendario = Boolean(q) && stato !== 'Concluso'

  return (
    <main className="container py-6 scheda-articolo">
      <button type="button" className="btn-text theme-primary mb-4 px-0" onClick={indietro}>
        <Icona svg={ICONE.indietro} className="me-1" />Indietro
      </button>

      <article>
        <div className="scheda-articolo-copertina mb-5">
          {img && !immagineRotta ? (
            <img src={img} alt="" referrerPolicy="no-referrer" onError={() => setImmagineRotta(true)} />
          ) : (
            <div className="articolo-segnaposto h-100" aria-hidden="true"><Icona svg={iconaTema(tema)} /></div>
          )}
          {in_evidenza && (
            <span className="badge-evidenza">
              <Icona svg={ICONE.puntina} />
              {in_evidenza}
            </span>
          )}
        </div>

        <div className="d-flex flex-wrap gap-1 mb-3">
          <span className="badge badge-subtle theme-primary">{tema}</span>
          {provincia !== 'Sicilia' && <span className="badge">Provincia di {provincia}</span>}
          {stato && <span className={`badge stato-evento ${classeStato(stato)}`}>{stato}</span>}
        </div>

        <h1 className="text-3xl fw-bold mb-5">{titolo}</h1>

        {/* Quando e dove: le informazioni pratiche, sempre presenti */}
        <section className="card mb-5 info-evento" aria-label="Quando e dove">
          <div className="card-body">
            <div className="info-riga">
              <Icona svg={ICONE.calendario} />
              <div>
                <p className="info-etichetta">Quando</p>
                {q ? (
                  <>
                    <p className="info-valore">{q.data}</p>
                    {q.ora && <p className="mb-0">{q.ora}</p>}
                    {quando.da === 'testo' && (
                      <p className="text-xs fg-secondary mt-1 mb-0">
                        Ricavato dal testo dell'articolo: prima di partire, verifica sul sito originale.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mb-0 fg-secondary">
                    Data non indicata. Controlla l'articolo originale per date e orari.
                  </p>
                )}
              </div>
            </div>

            <div className="info-riga">
              <Icona svg={ICONE.luogo} />
              <div>
                <p className="info-etichetta">Dove</p>
                {posto ? (
                  <p className="info-valore">{posto}</p>
                ) : (
                  <p className="mb-0 fg-secondary">
                    {provincia !== 'Sicilia' ? `Provincia di ${provincia}. ` : ''}
                    Luogo preciso non indicato: controlla l'articolo originale.
                  </p>
                )}
                {meta && (
                  <a
                    className="text-sm link-indicazioni"
                    href={linkIndicazioni(meta)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icona svg={ICONE.indicazioni} />
                    {meta.indirizzo ? "Indicazioni per l'indirizzo" : `Indicazioni per ${comune || luogo || "il luogo"}`}
                    <Icona svg={ICONE.esterno} />
                  </a>
                )}
              </div>
            </div>

            {lat != null && <MappaPiccola punti={[{ lat, lon }]} />}
          </div>
        </section>

        <AzioniEvento a={a} luogo={luogoCalendario} calendario={conCalendario} />

        {testo && <p className="text-lg scheda-articolo-testo mb-5">{testo}</p>}

        <a href={link} target="_blank" rel="noopener noreferrer" className="btn-solid theme-primary btn-lg mb-4">
          Leggi l'articolo completo su {fonte} <Icona svg={ICONE.esterno} className="ms-1" />
        </a>
        <p className="text-sm fg-secondary mb-0">
          Pubblicato da <span className="fw-semibold">{fonte}</span> il {formatoPubblicazione.format(new Date(data))}.
          Il testo completo e i diritti sono della testata.
        </p>
      </article>
    </main>
  )
}
