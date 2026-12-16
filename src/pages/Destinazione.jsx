import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { categorie, PROVINCE } from '../data/mete.js'
import { trovaMeta, fotoMeta, puntiMeta, articoliDellaMeta } from '../data/destinazioni.js'
import { useArticoli } from '../hooks/useArticoli.js'
import { usePreferiti } from '../hooks/usePreferiti.js'
import { useIndietro } from '../hooks/useIndietro.js'
import { useRipristinaScroll } from '../hooks/useRipristinaScroll.js'
import ArticoloCard from '../components/ArticoloCard.jsx'
import MappaPiccola from '../components/MappaPiccola.jsx'

const nomeCategoria = (id) => categorie.find((c) => c.id === id)?.nome ?? id

// Scheda di una destinazione: foto, descrizione, cosa vedere, mappa e gli eventi che si
// svolgono esattamente nei suoi comuni.
export default function Destinazione() {
  const { id } = useParams()
  const meta = trovaMeta(id)
  const indietro = useIndietro('/destinazioni')
  const { caricamento, errore, dati } = useArticoli()
  const { preferiti, toggle } = usePreferiti()

  // Una scheda nuova si apre dall'inizio; tornando da un articolo, dal punto di prima
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])
  useRipristinaScroll(`destinazione-${id}-scroll`, Boolean(dati))

  const articoli = useMemo(() => (meta ? articoliDellaMeta(meta, dati?.articoli ?? []) : []), [meta, dati])

  if (!meta) {
    return (
      <main className="container py-8">
        <h1 className="text-2xl fw-bold mb-3">Destinazione non trovata</h1>
        <Link to="/destinazioni" className="btn-solid theme-primary">Tutte le destinazioni</Link>
      </main>
    )
  }

  const foto = fotoMeta(meta.id)
  const punti = puntiMeta(meta)
  const preferito = preferiti.includes(meta.id)
  const zona = meta.comuni.length > 1
  const credito = foto?.credito

  return (
    <main className="container py-6 scheda-destinazione">
      <button type="button" className="btn-text theme-primary mb-4 px-0" onClick={indietro}>
        ← Indietro
      </button>

      <div className="destinazione-copertina mb-5">
        {foto ? (
          <img src={foto.grande} alt={`${meta.nome}`} />
        ) : (
          <div className="meta-cover-emoji h-100" style={{ background: meta.colore }} aria-hidden="true">{meta.emoji}</div>
        )}
        <div className="destinazione-titolo">
          <p className="mb-1">
            {nomeCategoria(meta.categoria)} · Provincia di {PROVINCE[meta.provincia] ?? meta.provincia}
          </p>
          <h1 className="text-4xl fw-bold mb-0">{meta.nome}</h1>
        </div>
        {credito && (
          // Le licenze Creative Commons chiedono di citare autore e licenza
          <a className="destinazione-credito" href={credito.pagina} target="_blank" rel="noopener noreferrer">
            Foto: {credito.autore} · {credito.licenza}
          </a>
        )}
      </div>

      <div className="row g-5 mb-8">
        <div className="col-12 lg:col-7">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <p className="text-lg mb-0">{meta.descrizione}</p>
            <button
              type="button"
              className="preferito"
              onClick={() => toggle(meta.id)}
              aria-pressed={preferito}
              aria-label={preferito ? `Rimuovi ${meta.nome} dai preferiti` : `Aggiungi ${meta.nome} ai preferiti`}
            >
              {preferito ? '❤️' : '🤍'}
            </button>
          </div>
          <h2 className="text-lg fw-bold mb-2">Da non perdere</h2>
          <ul className="mb-4 ps-4">
            {meta.daNonPerdere.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {zona && (
            <p className="text-sm fg-secondary mb-0">
              <span className="fw-semibold">Comuni della zona:</span> {meta.comuni.join(', ')}.
            </p>
          )}
        </div>
        <div className="col-12 lg:col-5">
          <MappaPiccola punti={punti} zoom={12} />
        </div>
      </div>

      <section aria-labelledby="eventi-meta">
        <h2 id="eventi-meta" className="text-2xl fw-bold mb-1">
          Eventi e notizie {zona ? 'nella zona' : `a ${meta.nome}`}
        </h2>
        <p className="fg-secondary mb-4">
          Gli articoli che parlano di {zona ? 'uno dei comuni della zona' : `${meta.nome}`}: prima gli eventi in
          arrivo, poi le notizie più recenti.
        </p>

        {caricamento && <p>Caricamento…</p>}
        {errore && <div className="alert theme-warning">Non è stato possibile caricare gli eventi.</div>}
        {dati && articoli.length === 0 && (
          <div className="alert theme-info">
            In questo momento non ci sono eventi o notizie {zona ? 'nella zona' : `su ${meta.nome}`}.{' '}
            <Link to="/eventi">Guarda tutti gli eventi in Sicilia</Link>.
          </div>
        )}
        {articoli.length > 0 && (
          <div className="row g-4">
            {articoli.map((a) => (
              <div key={a.id} className="col-12 md:col-6 lg:col-4">
                <ArticoloCard articolo={a} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
