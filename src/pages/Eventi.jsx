import { useMemo } from 'react'
import { useArticoli } from '../hooks/useArticoli.js'
import { useStatoSessione } from '../hooks/useStatoSessione.js'
import { useRipristinaScroll } from '../hooks/useRipristinaScroll.js'
import ArticoloCard from '../components/ArticoloCard.jsx'
import FiltroPeriodo, { NotaPeriodo } from '../components/FiltroPeriodo.jsx'
import FiltroTema from '../components/FiltroTema.jsx'
import ConsoleFiltri from '../components/ConsoleFiltri.jsx'
import { PERIODO_INIZIALE, intervalloPeriodo, nelPeriodo } from '../data/quando.js'

const ARTICOLI_PER_PAGINA = 24

export default function Eventi() {
  const { caricamento, errore, dati } = useArticoli()
  // Filtri e "mostra altri" restano uguali tornando indietro dalla scheda di un articolo
  const [tema, setTema] = useStatoSessione('eventi-tema', 'Tutti')
  const [provincia, setProvincia] = useStatoSessione('eventi-provincia', 'Tutte')
  const [periodo, setPeriodo] = useStatoSessione('eventi-periodo', PERIODO_INIZIALE)
  const [comune, setComune] = useStatoSessione('eventi-comune', 'Tutti')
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
  // Comuni degli articoli (con quanti articoli ne parlano), solo della provincia scelta
  const comuni = useMemo(() => {
    const conta = new Map()
    for (const a of articoli) {
      if (!a.comune || (provincia !== 'Tutte' && a.provincia !== provincia)) continue
      conta.set(a.comune, (conta.get(a.comune) ?? 0) + 1)
    }
    return [...conta].sort((x, y) => x[0].localeCompare(y[0], 'it'))
  }, [articoli, provincia])

  // Gli articoli "in evidenza" (es. Visit Sicily) stanno in cima; per il resto l'ordine
  // resta quello del file, dal più recente (sort di JavaScript non cambia l'ordine dei pari)
  // Filtro per data: gli articoli senza data restano sempre (vedi nelPeriodo in quando.js)
  const filtrati = useMemo(() => {
    const intervallo = intervalloPeriodo(periodo)
    return articoli
      .filter(
        (a) =>
          (tema === 'Tutti' || a.tema === tema) &&
          (provincia === 'Tutte' || a.provincia === provincia) &&
          (comune === 'Tutti' || a.comune === comune) &&
          nelPeriodo(a, intervallo)
      )
      .sort((a, b) => Boolean(b.in_evidenza) - Boolean(a.in_evidenza))
  }, [articoli, tema, provincia, comune, periodo])

  const cambiaFiltro = (fn) => (valore) => {
    fn(valore)
    setQuanti(ARTICOLI_PER_PAGINA)
  }
  // cambiando provincia il comune scelto (di un'altra provincia) non ha più senso
  const cambiaProvincia = (valore) => {
    setProvincia(valore)
    setComune('Tutti')
    setQuanti(ARTICOLI_PER_PAGINA)
  }
  const attivi =
    (tema !== 'Tutti') + (periodo.tipo !== 'tutte') + (provincia !== 'Tutte') + (comune !== 'Tutti')
  const azzera = () => {
    setTema('Tutti')
    setPeriodo(PERIODO_INIZIALE)
    setProvincia('Tutte')
    setComune('Tutti')
    setQuanti(ARTICOLI_PER_PAGINA)
  }

  return (
    <main className="container py-8">
      <div className="mb-5">
        <div>
          <h1 className="text-3xl fw-bold mb-1">Eventi in Sicilia</h1>
          <p className="mb-0 fg-secondary">
            Eventi, cultura, natura e sapori dalle testate siciliane.
            {dati?.aggiornato && (
              <> Aggiornato {new Date(dati.aggiornato).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' })}.</>
            )}
          </p>
        </div>
      </div>

      {caricamento && <p>Caricamento degli eventi…</p>}

      {errore && (
        <div className="alert theme-warning">
          Non è stato possibile caricare gli eventi . Se sei offline, riprova quando torni connesso.
        </div>
      )}

      {dati && (
        <>
          <div className="mb-6">
            <ConsoleFiltri
              attivi={attivi}
              risultati={filtrati.length}
              onAzzera={azzera}
              nota={<NotaPeriodo valore={periodo} />}
            >
              <FiltroTema temi={temi} valore={tema} onCambia={cambiaFiltro(setTema)} />
              <FiltroPeriodo valore={periodo} onCambia={cambiaFiltro(setPeriodo)} />
              {province.length > 1 && (
                <label className="filtro">
                  <span className="filtro-etichetta">Provincia</span>
                  <select
                    className="form-control"
                    value={provincia}
                    onChange={(e) => cambiaProvincia(e.target.value)}
                  >
                    {province.map((p) => (
                      <option key={p} value={p}>{p === 'Tutte' ? 'Tutte le province' : p}</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="filtro">
                <span className="filtro-etichetta">Comune</span>
                <select
                  className="form-control"
                  value={comune}
                  onChange={(e) => cambiaFiltro(setComune)(e.target.value)}
                >
                  <option value="Tutti">Tutti i comuni</option>
                  {/* il comune scelto resta nell'elenco anche se gli altri filtri lo svuotano */}
                  {comune !== 'Tutti' && !comuni.some(([c]) => c === comune) && <option value={comune}>{comune}</option>}
                  {comuni.map(([c, n]) => (
                    <option key={c} value={c}>{c} ({n})</option>
                  ))}
                </select>
              </label>
            </ConsoleFiltri>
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
