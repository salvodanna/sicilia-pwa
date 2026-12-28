import { useMemo, useRef } from 'react'
import { Link } from 'react-router'
import { mete, categorie, PROVINCE } from '../data/mete.js'
import { eventoInArrivo, fotoMeta, articoliDellaMeta } from '../data/destinazioni.js'
import { intervalloPeriodo, nelPeriodo, PERIODO_INIZIALE } from '../data/quando.js'
import { useArticoli } from '../hooks/useArticoli.js'
import Hero from '../components/Hero.jsx'
import ArticoloCard from '../components/ArticoloCard.jsx'
import LogoApp from '../components/LogoApp.jsx'
import Icona from '../components/Icona.jsx'
import { ICONE } from '../data/icone.js'
import mappaAntica from '../assets/sfondo/mappa-sicilia-ortelius.png'
import './Home.css'

// Mete del mosaico in Home: la prima è la più grande (le altre sono in Destinazioni)
const METE_IN_HOME = ['palermo', 'taormina', 'siracusa', 'cefalu', 'agrigento']
const EVENTI_IN_HOME = 10

// "Che Sicilia cerchi?": una foto per tipo di viaggio (le categorie di mete.js)
const VIAGGI = [
  { categoria: 'citta', foto: 'palermo', testo: 'Cattedrali, palazzi e mercati storici' },
  { categoria: 'mare', foto: 'san-vito', testo: 'Spiagge, isole e acque trasparenti' },
  { categoria: 'borghi', foto: 'noto', testo: 'Barocco, pietra e vicoli antichi' },
  { categoria: 'natura', foto: 'etna', testo: "Vulcani, boschi e parchi dell'isola" }
]

// Prima di aprire Eventi o Destinazioni dalla Home si scelgono già i filtri: le pagine
// li leggono da sessionStorage (useStatoSessione), come quando si torna indietro.
function preimposta(valori) {
  try {
    for (const [chiave, valore] of Object.entries(valori)) sessionStorage.setItem(chiave, JSON.stringify(valore))
  } catch {
    // navigazione privata: la pagina si apre senza filtri, pazienza
  }
}
const eventiConPeriodo = (tipo) => () =>
  preimposta({
    'eventi-periodo': { tipo }, 'eventi-tema': 'Tutti', 'eventi-provincia': 'Tutte', 'eventi-comune': 'Tutti'
  })
const metePerCategoria = (categoria) => () =>
  preimposta({ 'destinazioni-categoria': categoria, 'destinazioni-cerca': '', 'destinazioni-preferiti': false })

const nomeCategoria = (id) => categorie.find((c) => c.id === id)?.nome ?? id
const plurale = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`

export default function Home() {
  const { dati } = useArticoli()
  const articoli = useMemo(() => dati?.articoli ?? [], [dati])
  const striscia = useRef(null)

  // Gli eventi veri in arrivo, dal più vicino
  const inArrivo = useMemo(
    () => articoli.filter(eventoInArrivo).sort((a, b) => a.quando.inizio.localeCompare(b.quando.inizio)),
    [articoli]
  )
  const conta = (tipo) => {
    const periodo = intervalloPeriodo({ tipo })
    return inArrivo.filter((a) => nelPeriodo(a, periodo)).length
  }
  const oggi = conta('oggi')
  const weekend = conta('weekend')
  const sullaMappa = articoli.filter((a) => a.lat != null).length
  const comuniConEventi = new Set(inArrivo.map((a) => a.comune).filter(Boolean)).size

  const meteInHome = METE_IN_HOME.map((id) => mete.find((m) => m.id === id)).filter(Boolean)

  const scorri = (verso) =>
    striscia.current?.scrollBy({ left: verso * striscia.current.clientWidth * 0.8, behavior: 'smooth' })

  const accessi = [
    { to: '/eventi', icona: ICONE.calendarioPieno, titolo: 'Oggi', dato: plurale(oggi, 'evento', 'eventi'), onClick: eventiConPeriodo('oggi') },
    { to: '/eventi', icona: ICONE.calendario, titolo: 'Questo weekend', dato: plurale(weekend, 'evento', 'eventi'), onClick: eventiConPeriodo('weekend') },
    { to: '/mappa', icona: ICONE.luogo, titolo: 'Vicino a te', dato: 'Cerca sulla mappa' },
    { to: '/destinazioni', icona: ICONE.mete, titolo: 'Destinazioni', dato: plurale(mete.length, 'meta', 'mete'), onClick: metePerCategoria('tutte') }
  ]

  return (
    <>
      <Hero />

      <main className="home">
        {/* ---------- Benvenuto: logo dell'app e accessi rapidi, sopra il bordo dell'hero ---------- */}
        <section className="container home-benvenuto-contenitore" aria-labelledby="home-benvenuto">
          <div className="home-benvenuto">
            <div className="home-benvenuto-intro">
              <LogoApp className="home-benvenuto-logo" />
              <div>
                <p className="home-occhiello">Benvenuto in Sicilia</p>
                <h2 id="home-benvenuto" className="home-titolo">La tua bussola per scoprire l'isola</h2>
                <p className="mb-0 fg-secondary">
                  Eventi, feste e sagre aggiornati ogni giorno, le mete più belle e una mappa per
                  trovare cosa c'è intorno a te.
                </p>
              </div>
            </div>
            <nav className="home-accessi" aria-label="Accessi rapidi">
              {accessi.map((x) => (
                <Link key={x.titolo} to={x.to} className="home-accesso" onClick={x.onClick}>
                  <span className="home-accesso-icona"><Icona svg={x.icona} /></span>
                  <span>
                    <span className="home-accesso-titolo">{x.titolo}</span>
                    <span className="home-accesso-dato">{x.dato}</span>
                  </span>
                </Link>
              ))}
            </nav>
          </div>
        </section>

        {/* ---------- Prossimi eventi: striscia che scorre di lato ---------- */}
        {inArrivo.length > 0 && (
          <section className="container home-sezione" aria-labelledby="home-eventi">
            <div className="home-intestazione">
              <div>
                <p className="home-occhiello">In programma</p>
                <h2 id="home-eventi" className="home-titolo">Prossimi eventi</h2>
              </div>
              <div className="home-intestazione-azioni">
                <button type="button" className="home-freccia" onClick={() => scorri(-1)} aria-label="Eventi precedenti">
                  <Icona svg={ICONE.precedente} />
                </button>
                <button type="button" className="home-freccia" onClick={() => scorri(1)} aria-label="Eventi successivi">
                  <Icona svg={ICONE.successivo} />
                </button>
                <Link to="/eventi" className="btn-outline theme-primary home-tutti" onClick={eventiConPeriodo('tutte')}>
                  Tutti <Icona svg={ICONE.avanti} />
                </Link>
              </div>
            </div>
            <div className="home-striscia" ref={striscia}>
              {inArrivo.slice(0, EVENTI_IN_HOME).map((a) => (
                <div key={a.id} className="home-striscia-voce">
                  <ArticoloCard articolo={a} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ---------- Che Sicilia cerchi? Un riquadro per tipo di viaggio ---------- */}
        <section className="container home-sezione" aria-labelledby="home-viaggi">
          <div className="home-intestazione">
            <div>
              <p className="home-occhiello">Il tuo viaggio</p>
              <h2 id="home-viaggi" className="home-titolo">Che Sicilia cerchi?</h2>
            </div>
          </div>
          <div className="home-viaggi">
            {VIAGGI.map((v) => {
              const quante = mete.filter((m) => m.categoria === v.categoria).length
              return (
                <Link
                  key={v.categoria}
                  to="/destinazioni"
                  className="home-viaggio"
                  onClick={metePerCategoria(v.categoria)}
                >
                  <img src={fotoMeta(v.foto)?.card} alt="" loading="lazy" />
                  <span className="home-viaggio-testo">
                    <span className="home-viaggio-nome">{nomeCategoria(v.categoria)}</span>
                    <span className="home-viaggio-desc">{v.testo}</span>
                    <span className="home-viaggio-quante">
                      {plurale(quante, 'meta', 'mete')} <Icona svg={ICONE.avanti} />
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* ---------- Mete in evidenza: mosaico di foto ---------- */}
        <section className="container home-sezione" aria-labelledby="home-mete">
          <div className="home-intestazione">
            <div>
              <p className="home-occhiello">Da non perdere</p>
              <h2 id="home-mete" className="home-titolo">Mete in evidenza</h2>
            </div>
            <Link to="/destinazioni" className="btn-outline theme-primary home-tutti" onClick={metePerCategoria('tutte')}>
              Tutte <Icona svg={ICONE.avanti} />
            </Link>
          </div>
          <div className="home-mosaico">
            {meteInHome.map((m, i) => {
              const foto = fotoMeta(m.id)
              const eventi = articoliDellaMeta(m, articoli).filter(eventoInArrivo).length
              return (
                <Link key={m.id} to={`/destinazioni/${m.id}`} className={`home-tessera ${i === 0 ? 'grande' : ''}`}>
                  {foto && <img src={i === 0 ? foto.grande : foto.card} alt="" loading="lazy" />}
                  {eventi > 0 && (
                    <span className="meta-eventi">
                      <Icona svg={ICONE.calendario} /> {plurale(eventi, 'evento', 'eventi')}
                    </span>
                  )}
                  <span className="home-tessera-testo">
                    <span className="home-tessera-provincia">
                      {nomeCategoria(m.categoria)} · {PROVINCE[m.provincia]}
                    </span>
                    <span className="home-tessera-nome">{m.nome}</span>
                    {i === 0 && <span className="home-tessera-desc">{m.descrizione}</span>}
                  </span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* ---------- La carta antica: mappa, numeri dell'app e rosa dei venti ---------- */}
        <section className="home-carta" aria-labelledby="home-mappa">
          <img src={mappaAntica} alt="" className="home-carta-sfondo" loading="lazy" />
          <LogoApp className="home-carta-rosa" grande />
          <div className="container home-carta-contenuto">
            <div className="home-carta-testo">
              <p className="home-occhiello">Esplora</p>
              <h2 id="home-mappa" className="home-titolo">Cosa c'è vicino a te?</h2>
              <p className="text-lg">
                Sulla mappa trovi gli eventi intorno alla tua posizione o a una località, nel raggio
                che scegli: dal concerto in piazza alla sagra nel borgo vicino.
              </p>
              <Link to="/mappa" className="btn-solid theme-primary btn-lg">
                <Icona svg={ICONE.mappa} className="me-2" />Apri la mappa
              </Link>
            </div>
            <dl className="home-numeri">
              <div><dt>Eventi in programma</dt><dd>{inArrivo.length || '…'}</dd></div>
              <div><dt>Luoghi sulla mappa</dt><dd>{sullaMappa || '…'}</dd></div>
              <div><dt>Comuni con eventi</dt><dd>{comuniConEventi || '…'}</dd></div>
              <div><dt>Province</dt><dd>9</dd></div>
            </dl>
          </div>
          <p className="home-carta-credito">Abraham Ortelius, <i>Siciliae Veteris Typus</i>, 1584</p>
        </section>

        {/* ---------- Chiusura ---------- */}
        <section className="container home-sezione home-chiusura" aria-labelledby="home-chiusura">
          <p className="home-occhiello">Buon viaggio</p>
          <h2 id="home-chiusura" className="home-titolo">Pronto a partire?</h2>
          <p className="fg-secondary mx-auto">
            Salva le mete preferite con il cuore, controlla gli eventi del weekend e, prima di
            partire, apri l'articolo originale per orari e biglietti.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to="/eventi" className="btn-solid theme-primary btn-lg" onClick={eventiConPeriodo(PERIODO_INIZIALE.tipo)}>
              Scopri gli eventi
            </Link>
            <Link to="/destinazioni" className="btn-outline theme-primary btn-lg" onClick={metePerCategoria('tutte')}>
              Scegli una meta
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
