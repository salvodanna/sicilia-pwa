import { useMemo, useState } from 'react'
import { useArticoli } from '../hooks/useArticoli.js'
import ArticoloCard from '../components/ArticoloCard.jsx'

const ARTICOLI_PER_PAGINA = 24

export default function Notizie() {
  const { caricamento, errore, dati } = useArticoli()
  const [tema, setTema] = useState('Tutti')
  const [provincia, setProvincia] = useState('Tutte')
  const [quanti, setQuanti] = useState(ARTICOLI_PER_PAGINA)

  const articoli = dati?.articoli ?? []

  // Temi e province presenti davvero negli articoli
  const temi = useMemo(() => ['Tutti', ...(dati?.temi ?? [])], [dati])
  const province = useMemo(
    () => ['Tutte', ...new Set(articoli.map((a) => a.provincia).filter((p) => p !== 'Sicilia').sort())],
    [articoli]
  )

  const filtrati = useMemo(
    () =>
      articoli.filter(
        (a) => (tema === 'Tutti' || a.tema === tema) && (provincia === 'Tutte' || a.provincia === provincia)
      ),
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
          <h1 className="text-3xl fw-bold mb-1">Notizie dalla Sicilia</h1>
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

      {caricamento && <p>Caricamento delle notizie…</p>}

      {errore && (
        <div className="alert theme-warning">
          Non è stato possibile caricare le notizie. Se sei offline, riprova quando torni connesso.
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
                Mostra altre notizie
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
