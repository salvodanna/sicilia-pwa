import { useMemo } from 'react'
import { mete } from '../data/mete.js'
import { articoliDellaMeta, eventoInArrivo } from '../data/destinazioni.js'
import { usePreferiti } from '../hooks/usePreferiti.js'
import { useArticoli } from '../hooks/useArticoli.js'
import { useStatoSessione } from '../hooks/useStatoSessione.js'
import { useRipristinaScroll } from '../hooks/useRipristinaScroll.js'
import FiltroCategorie from '../components/FiltroCategorie.jsx'
import MetaCard from '../components/MetaCard.jsx'
import iconaCuorePieno from 'bootstrap-icons/icons/heart-fill.svg?raw'

export default function Destinazioni() {
  // Ricerca e filtri restano uguali tornando indietro dalla scheda di una città
  const [categoria, setCategoria] = useStatoSessione('destinazioni-categoria', 'tutte')
  const [cerca, setCerca] = useStatoSessione('destinazioni-cerca', '')
  const [soloPreferiti, setSoloPreferiti] = useStatoSessione('destinazioni-preferiti', false)
  const { preferiti, toggle } = usePreferiti()
  const { dati } = useArticoli()
  useRipristinaScroll('destinazioni-scroll')

  const risultati = useMemo(() => {
    const q = cerca.trim().toLowerCase()
    return mete.filter(
      (m) =>
        (categoria === 'tutte' || m.categoria === categoria) &&
        (!soloPreferiti || preferiti.includes(m.id)) &&
        (q === '' ||
          m.nome.toLowerCase().includes(q) ||
          m.descrizione.toLowerCase().includes(q) ||
          m.comuni.some((c) => c.toLowerCase().includes(q)))
    )
  }, [categoria, cerca, soloPreferiti, preferiti])

  // Quanti eventi in corso o in arrivo per meta, per il contatore sulle card
  const conteggi = useMemo(() => {
    const articoli = dati?.articoli ?? []
    return Object.fromEntries(
      mete.map((m) => [m.id, articoliDellaMeta(m, articoli).filter(eventoInArrivo).length])
    )
  }, [dati])

  return (
    <main className="container py-8">
      <h1 className="text-3xl fw-bold mb-1">Destinazioni</h1>
      <p className="fg-secondary mb-6">Città, borghi e luoghi della Sicilia: una vista panoramica.</p>

      <div className="ricerca-mete mb-6">
        <input
          type="search"
          className="form-control form-control-lg"
          placeholder="Cerca una meta, es. Taormina…"
          value={cerca}
          onChange={(e) => setCerca(e.target.value)}
          aria-label="Cerca una meta"
        />
      </div>

      <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
        <FiltroCategorie attiva={categoria} onCambia={setCategoria} />
        <button
          type="button"
          className={`btn btn-sm theme-primary d-inline-flex align-items-center gap-1 ${soloPreferiti ? 'btn-solid' : 'btn-outline'}`}
          onClick={() => setSoloPreferiti((v) => !v)}
          aria-pressed={soloPreferiti}
        >
          <span className="icona icona-cuore" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconaCuorePieno }} />
          Solo preferiti <span className="badge ms-1">{preferiti.length}</span>
        </button>
      </div>

      {risultati.length === 0 ? (
        <p className="text-lg">Nessuna meta trovata. Prova a cambiare filtro o ricerca.</p>
      ) : (
        <div className="row g-4">
          {risultati.map((m) => (
            <div key={m.id} className="col-12 md:col-6 lg:col-4">
              <MetaCard
                meta={m}
                preferito={preferiti.includes(m.id)}
                onTogglePreferito={toggle}
                numeroEventi={conteggi[m.id]}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
