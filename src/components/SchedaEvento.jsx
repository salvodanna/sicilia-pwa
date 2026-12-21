import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Icona from './Icona.jsx'
import { ICONE, iconaTema } from '../data/icone.js'
import { quandoBreve } from '../data/quando.js'
import './SchedaEvento.css'

const formatoData = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long' })

// Scheda riassuntiva che si apre cliccando un segnaposto della mappa.
// Se nello stesso luogo ci sono più articoli, si scorrono con le frecce.
// onCambio viene chiamato dopo ogni cambio di contenuto, per far rimisurare il popup.
export default function SchedaEvento({ luogo, onCambio }) {
  const { nome, comune, articoli } = luogo
  const [indice, setIndice] = useState(0)
  const [immaginiRotte, setImmaginiRotte] = useState({})

  const a = articoli[indice]
  const totale = articoli.length
  const vai = (passo) => setIndice((i) => (i + passo + totale) % totale)
  const conImmagine = a.img && !immaginiRotte[a.id]

  // Dopo che il contenuto è stato disegnato (all'apertura e a ogni cambio di articolo)
  useEffect(() => {
    onCambio?.()
  }, [indice, conImmagine, onCambio])

  return (
    <article className="scheda-evento">
      <div className="scheda-copertina">
        {conImmagine ? (
          <img
            key={a.id}
            src={a.img}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImmaginiRotte((r) => ({ ...r, [a.id]: true }))}
          />
        ) : (
          <span className="scheda-segnaposto" aria-hidden="true"><Icona svg={iconaTema(a.tema)} /></span>
        )}
        <span className="scheda-tema">{a.tema}</span>
        {a.in_evidenza && <span className="scheda-evidenza"><Icona svg={ICONE.puntina} /> {a.in_evidenza}</span>}
      </div>

      <div className="scheda-corpo">
        <p className="scheda-luogo riga-icona">
          <Icona svg={ICONE.luogo} /> {nome}
          {comune !== nome && <span> · {comune}</span>}
        </p>
        <h3 className="scheda-titolo">{a.titolo}</h3>
        {a.desc && <p className="scheda-desc">{a.desc}</p>}
        {a.quando && <p className="scheda-quando riga-icona"><Icona svg={ICONE.calendario} /> {quandoBreve(a.quando)}</p>}
        <p className="scheda-fonte">
          {a.fonte} · {formatoData.format(new Date(a.data))}
        </p>

        <div className="scheda-azioni">
          <Link to={`/articolo/${a.id}`} className="scheda-leggi">
            Apri la scheda <Icona svg={ICONE.avanti} />
          </Link>
          {totale > 1 && (
            <div className="scheda-nav" aria-label="Altri articoli in questo luogo">
              <button type="button" onClick={() => vai(-1)} aria-label="Articolo precedente"><Icona svg={ICONE.precedente} /></button>
              <span>{indice + 1} di {totale}</span>
              <button type="button" onClick={() => vai(1)} aria-label="Articolo successivo"><Icona svg={ICONE.successivo} /></button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}