import { useMemo } from 'react'
import { Link } from 'react-router'
import { mete } from '../data/mete.js'
import { eventoInArrivo } from '../data/destinazioni.js'
import { useArticoli } from '../hooks/useArticoli.js'
import { usePreferiti } from '../hooks/usePreferiti.js'
import Hero from '../components/Hero.jsx'
import MetaCard from '../components/MetaCard.jsx'
import ArticoloCard from '../components/ArticoloCard.jsx'
import Icona from '../components/Icona.jsx'
import { ICONE } from '../data/icone.js'

// Destinazioni mostrate in Home (le altre sono nella sezione Destinazioni)
const METE_IN_HOME = ['palermo', 'catania', 'siracusa', 'taormina', 'cefalu', 'agrigento']
const EVENTI_IN_HOME = 6

export default function Home() {
  const { dati } = useArticoli()
  const { preferiti, toggle } = usePreferiti()

  // I prossimi eventi con una data: prima quelli già in corso o che iniziano prima
  const prossimi = useMemo(
    () =>
      (dati?.articoli ?? [])
        .filter(eventoInArrivo)
        .sort((a, b) => a.quando.inizio.localeCompare(b.quando.inizio))
        .slice(0, EVENTI_IN_HOME),
    [dati]
  )
  const meteInHome = METE_IN_HOME.map((id) => mete.find((m) => m.id === id)).filter(Boolean)

  return (
    <>
      <Hero />

      <main className="container py-8">
        {prossimi.length > 0 && (
          <section className="mb-10" aria-labelledby="home-eventi">
            <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
              <div>
                <h2 id="home-eventi" className="text-3xl fw-bold mb-1">Prossimi eventi</h2>
                <p className="fg-secondary mb-0">Feste, concerti, mostre e sagre in programma in Sicilia.</p>
              </div>
              <Link to="/eventi" className="btn-outline theme-primary">Tutti gli eventi <Icona svg={ICONE.avanti} /></Link>
            </div>
            <div className="row g-4">
              {prossimi.map((a) => (
                <div key={a.id} className="col-12 md:col-6 lg:col-4">
                  <ArticoloCard articolo={a} />
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mb-10" aria-labelledby="home-mete">
          <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
            <div>
              <h2 id="home-mete" className="text-3xl fw-bold mb-1">Scopri le destinazioni</h2>
              <p className="fg-secondary mb-0">Città d'arte, borghi, mare e natura: ogni scheda con i suoi eventi.</p>
            </div>
            <Link to="/destinazioni" className="btn-outline theme-primary">Tutte le destinazioni <Icona svg={ICONE.avanti} /></Link>
          </div>
          <div className="row g-4">
            {meteInHome.map((m) => (
              <div key={m.id} className="col-12 md:col-6 lg:col-4">
                <MetaCard meta={m} preferito={preferiti.includes(m.id)} onTogglePreferito={toggle} />
              </div>
            ))}
          </div>
        </section>

        <section className="card home-mappa" aria-labelledby="home-mappa">
          <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-4">
            <div>
              <h2 id="home-mappa" className="text-2xl fw-bold mb-1">Cosa c'è vicino a te?</h2>
              <p className="mb-0">
                Sulla mappa trovi gli eventi intorno alla tua posizione o a una località, nel raggio che scegli.
              </p>
            </div>
            <Link to="/mappa" className="btn-solid theme-primary btn-lg">Apri la mappa</Link>
          </div>
        </section>
      </main>
    </>
  )
}
