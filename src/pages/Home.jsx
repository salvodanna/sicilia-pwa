import { useMemo, useState } from 'react'
import { mete } from '../data/mete.js'
import { usePreferiti } from '../hooks/usePreferiti.js'
import Hero from '../components/Hero.jsx'
import FiltroCategorie from '../components/FiltroCategorie.jsx'
import MetaCard from '../components/MetaCard.jsx'

export default function Home() {
  const [categoria, setCategoria] = useState('tutte')
  const [cerca, setCerca] = useState('')
  const [soloPreferiti, setSoloPreferiti] = useState(false)
  const { preferiti, toggle } = usePreferiti()

  const risultati = useMemo(() => {
    const q = cerca.trim().toLowerCase()
    return mete.filter(
      (m) =>
        (categoria === 'tutte' || m.categoria === categoria) &&
        (!soloPreferiti || preferiti.includes(m.id)) &&
        (q === '' || m.nome.toLowerCase().includes(q) || m.descrizione.toLowerCase().includes(q))
    )
  }, [categoria, cerca, soloPreferiti, preferiti])

  return (
    <>
      <Hero cerca={cerca} onCerca={setCerca} />

      <main className="container py-8">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
          <FiltroCategorie attiva={categoria} onCambia={setCategoria} />
          <button
            type="button"
            className={`btn btn-sm theme-primary ${soloPreferiti ? 'btn-solid' : 'btn-outline'}`}
            onClick={() => setSoloPreferiti((v) => !v)}
            aria-pressed={soloPreferiti}
          >
            ❤️ Solo preferiti <span className="badge ms-1">{preferiti.length}</span>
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
                />
              </div>
            ))}
          </div>
        )}
      </main>

    </>
  )
}
