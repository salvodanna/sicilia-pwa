import { useMemo } from 'react'
import { useArticoli } from '../hooks/useArticoli.js'
import { useStatoSessione } from '../hooks/useStatoSessione.js'
import { useRipristinaScroll } from '../hooks/useRipristinaScroll.js'
import ArticoloCard from '../components/ArticoloCard.jsx'

const ARTICOLI_PER_PAGINA = 24

export default function Eventi() {
  const { caricamento, errore, dati } = useArticoli()
  // Filtri e "mostra altri" restano uguali tornando indietro dalla scheda di un articolo
  const [tema, setTema] = useStatoSessione('eventi-tema', 'Tutti')
  const [provincia, setProvincia] = useStatoSessione('eventi-provincia', 'Tutte')
  const [quanti, setQuanti] = useStatoSessione('eventi-quanti', ARTICOLI_PER_PAGINA)

  // ...e anche il punto della pagina in cui si era
  useRipristinaScroll('eventi-scroll', Boolean(dati))

  const articoli = dati?.articoli ?? []

  // Temi e province presenti davvero negli articoli
  const temi = useMemo(() => ['Tutti', ...(dati?.temi ?? [])], [dati])
  const province = useMemo(
    () => ['Tutte', ...new Set(articoli.map((a) => a.provincia).filter((p) => p !== 'Sicilia').sort())],
    [articoli]
  )

  // Gli articoli "in evidenza" (es. Visit Sicily) stanno in cima; per il resto l'ordine
  // resta quello del file, dal più recente (sort di JavaScript non cambia l'ordine dei pari)
  const filtrati = useMemo(
    () =>
      articoli
        .filter((a) => (tema === 'Tutti' || a.tema === tema) && (provincia === 'Tutte' || a.provincia === provincia))
        .sort((a, b) => Boolean(b.in_evidenza) - Boolean(a.in_evidenza)),
    [articoli, tema, provincia]
  )

  const cambiaFiltro = (fn) => (valore) => {
    fn(valore)
    setQuanti(ARTICOLI_PER_PAGINA)
  }

  return (
    <main className="container py-8">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl fw-bold mb-1">Eventi in Sicilia</h1>
          <p className="mb-0 fg-secondary">
            Eventi, cultura, natura e sapori dalle testate siciliane.
            {dati?.aggiornato && (
              <> Aggiornato {new Date(dati.aggiornato).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' })}.</>
            )}
          </p>
        </div>
        {province.length > 1 && (
          <select
            className="form-control"
            style={{ maxWidth: '14rem' }}
            value={provincia}
            onChange={(e) => cambiaFiltro(setProvincia)(e.target.value)}
            aria-label="Filtra per provincia"
          >
            {province.map((p) => (
              <option key={p} value={p}>{p === 'Tutte' ? 'Tutte le province' : p}</option>
            ))}
          </select>
        )}
      </div>

      {caricamento && <p>Caricamento degli eventi…</p>}

      {errore && (
        <div className="alert theme-warning">
          Non è stato possibile caricare gli eventi . Se sei offline, riprova quando torni connesso.
        </div>
      )}

      {dati && (
        <>
          <div className="d-flex flex-wrap gap-2 mb-6" role="group" aria-label="Filtra per tema">
            {temi.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip ${tema === t ? 'active' : ''}`}
                aria-pressed={tema === t}
                onClick={() => cambiaFiltro(setTema)(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {filtrati.length === 0 ? (
            <p className="text-lg">Nessuna notizia per questo filtro.</p>
          ) : (
            <div className="row g-4">
              {filtrati.slice(0, quanti).map((a) => (
                <div key={a.id} className="col-12 md:col-6 lg:col-4">
                  <ArticoloCard articolo={a} />
                </div>
              ))}
            </div>
          )}

          {quanti < filtrati.length && (
            <div className="text-center mt-8">
              <button
                type="button"
                className="btn-outline theme-primary"
                onClick={() => setQuanti((q) => q + ARTICOLI_PER_PAGINA)}
              >
                Mostra altri eventi
              </button>
            </div>
          )}

          <p className="text-xs text-center mt-8 mb-0 fg-secondary">
            Titoli e anteprime dai feed RSS pubblici delle testate. Ogni articolo si apre sul sito originale.
          </p>
        </>
      )}
    </main>
  )
}
