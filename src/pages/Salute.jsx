import { useEffect } from 'react'
import FotoTestata from '../components/FotoTestata.jsx'
import Icona from '../components/Icona.jsx'
import { ICONE } from '../data/icone.js'
import { NUMERI, ASP, FARMACIE_ONLINE, cercaSuMappa } from '../data/salute.js'
import { useOnline } from '../hooks/useOnline.js'
import './Meteo.css'
import './Salute.css'

// Link a un sito esterno (si apre in una nuova scheda)
function LinkEsterno({ href, children, className = '' }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children} <Icona svg={ICONE.esterno} />
    </a>
  )
}

// Avviso per le parti che hanno bisogno di internet
function ServeRete({ online }) {
  if (online) return null
  return (
    <p className="salute-serve-rete">
      <Icona svg={ICONE.senzaRete} /> Sei senza connessione: i link qui sotto si aprono quando torni online.
      I numeri di telefono funzionano lo stesso.
    </p>
  )
}

// Salute ed emergenze: numeri utili, guardia medica (anche turistica), farmacie di turno,
// pronto soccorso. Testi tutti nel codice: la pagina si legge anche senza rete.
export default function Salute() {
  const online = useOnline()

  useEffect(() => {
    document.title = 'Salute ed emergenze · SiciliaTurismo'
    return () => { document.title = 'SiciliaTurismo' }
  }, [])

  const [principale, ...altri] = NUMERI

  return (
    <main className="pagina-meteo pagina-salute">
      <header className="meteo-testata salute-testata con-foto">
        <FotoTestata sezione="salute" />
        <div className="container">
          <p className="meteo-occhiello"><Icona svg={ICONE.info} /> Info utili</p>
          <h1 className="meteo-titolo">Salute ed emergenze</h1>
          <p className="meteo-intro">
            I numeri da chiamare, dove trovare un medico di guardia e una farmacia aperta durante
            la vacanza in Sicilia.
          </p>
          <p className="salute-offline">
            <Icona svg={ICONE.senzaRete} /> Questa pagina si legge anche senza connessione
          </p>
        </div>
      </header>

      <div className="container py-6">
        {/* Numeri da chiamare */}
        <section aria-labelledby="salute-numeri">
          <h2 id="salute-numeri" className="visually-hidden">Numeri utili</h2>
          <div className="salute-112">
            <div>
              <p className="salute-112-titolo">{principale.titolo}</p>
              <p className="salute-112-numero">{principale.numero}</p>
              <p className="salute-112-testo">{principale.testo}</p>
            </div>
            <a href={`tel:${principale.tel}`} className="salute-chiama salute-chiama-grande">
              <Icona svg={ICONE.telefono} /> Chiama il {principale.numero}
            </a>
          </div>

          <ul className="salute-numeri">
            {altri.map((n) => (
              <li key={n.tel} className="salute-scheda">
                <p className="salute-numero-titolo">{n.titolo}</p>
                <p className="salute-numero">{n.numero}</p>
                <p className="salute-testo">{n.testo}</p>
                <a href={`tel:${n.tel}`} className="salute-chiama">
                  <Icona svg={ICONE.telefono} /> Chiama
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Guardia medica */}
        <section className="salute-sezione" aria-labelledby="salute-guardia">
          <h2 id="salute-guardia" className="meteo-sezione-titolo">Guardia medica</h2>
          <p className="salute-intro">
            Per un malessere che non è un'emergenza (febbre, mal d'orecchi, una piccola ferita,
            una ricetta) quando il medico di famiglia non c'è. Per i casi gravi chiama sempre il 112.
          </p>
          <div className="salute-due">
            <article className="salute-scheda">
              <h3 className="salute-scheda-titolo"><Icona svg={ICONE.orologio} /> Guardia medica (continuità assistenziale)</h3>
              <p className="salute-testo">Aperta tutto l'anno, di notte e nei festivi:</p>
              <ul className="salute-elenco">
                <li><strong>tutte le notti</strong>, dalle 20 alle 8;</li>
                <li><strong>sabato, domenica e festivi</strong>, dalle 10 del giorno prima della festa alle 8 del giorno dopo.</li>
              </ul>
              <p className="salute-testo">
                Il medico visita in ambulatorio o, se serve, a casa o in albergo. Indirizzi e numeri
                sono sul sito dell'azienda sanitaria (ASP) della provincia.
              </p>
            </article>
            <article className="salute-scheda salute-scheda-estate">
              <h3 className="salute-scheda-titolo"><Icona svg={ICONE.sole} /> Guardia medica turistica</h3>
              <p className="salute-testo">
                <strong>Solo d'estate</strong> (di solito da metà giugno a metà settembre), nelle località
                di mare, nelle isole minori e nei centri più visitati. È pensata per chi è in vacanza
                e non è residente: si va in ambulatorio negli orari indicati, anche di giorno.
              </p>
              <p className="salute-testo">
                Ogni ASP pubblica in primavera l'elenco delle sedi e degli orari dell'estate. Per chi
                non è residente la visita può essere a pagamento: chiedi le tariffe all'ambulatorio.
              </p>
            </article>
          </div>

          <h3 className="salute-sottotitolo">Aziende sanitarie per provincia</h3>
          <ServeRete online={online} />
          <ul className="salute-asp">
            {ASP.map((a) => (
              <li key={a.provincia}>
                <LinkEsterno href={a.url} className="salute-asp-link">
                  <span className="salute-asp-provincia">{a.provincia}</span>
                  <span className="salute-asp-nome">{a.nome}</span>
                </LinkEsterno>
              </li>
            ))}
          </ul>
        </section>

        {/* Farmacie */}
        <section className="salute-sezione" aria-labelledby="salute-farmacie">
          <h2 id="salute-farmacie" className="meteo-sezione-titolo">Farmacie di turno</h2>
          <div className="salute-due">
            <article className="salute-scheda">
              <h3 className="salute-scheda-titolo"><Icona svg={ICONE.farmacia} /> Come trovarle, anche senza internet</h3>
              <ul className="salute-elenco">
                <li>Sulla porta o in vetrina di <strong>ogni farmacia</strong> c'è il cartello con le farmacie di turno della zona, di notte e nei festivi.</li>
                <li>La <strong>croce verde accesa</strong> indica di solito una farmacia aperta.</li>
                <li>Di notte la farmacia di turno può servire da uno sportello: suona il campanello.</li>
                <li>In albergo o al B&amp;B sanno quasi sempre qual è la farmacia di turno.</li>
              </ul>
            </article>
            <article className="salute-scheda">
              <h3 className="salute-scheda-titolo"><Icona svg={ICONE.luogo} /> Cerca online</h3>
              <ServeRete online={online} />
              <ul className="salute-link">
                {FARMACIE_ONLINE.map((f) => (
                  <li key={f.url}>
                    <LinkEsterno href={f.url} className="salute-link-nome">{f.nome}</LinkEsterno>
                    <p className="salute-testo">{f.nota}</p>
                  </li>
                ))}
              </ul>
              <a href={cercaSuMappa('farmacia aperta')} target="_blank" rel="noopener noreferrer" className="btn-outline theme-primary salute-mappa">
                <Icona svg={ICONE.mappa} /> Farmacie vicino a te su Google Maps
              </a>
            </article>
          </div>
        </section>

        {/* Pronto soccorso e prima di partire */}
        <section className="salute-sezione salute-due" aria-label="Pronto soccorso e documenti">
          <article className="salute-scheda">
            <h3 className="salute-scheda-titolo"><Icona svg={ICONE.ospedale} /> Pronto soccorso</h3>
            <p className="salute-testo">
              Negli ospedali, aperto giorno e notte, per i problemi urgenti. All'arrivo un infermiere
              assegna un codice di priorità: chi è più grave passa prima, quindi l'attesa può essere lunga.
              Se la persona non può muoversi, chiama il 112.
            </p>
            <a href={cercaSuMappa('pronto soccorso')} target="_blank" rel="noopener noreferrer" className="btn-outline theme-primary salute-mappa">
              <Icona svg={ICONE.mappa} /> Pronto soccorso vicino a te
            </a>
          </article>
          <article className="salute-scheda">
            <h3 className="salute-scheda-titolo"><Icona svg={ICONE.europa} /> Prima di partire</h3>
            <ul className="salute-elenco">
              <li>Chi viene da un Paese dell'Unione Europea porti la <strong>tessera sanitaria europea (TEAM)</strong>: dà diritto alle cure come ai residenti.</li>
              <li>Da fuori Europa serve un'<strong>assicurazione di viaggio</strong> che copra le spese mediche.</li>
              <li>Chi prende medicine tutti i giorni le porti con sé, con il nome del principio attivo: le marche cambiano da Paese a Paese.</li>
              <li>In spiaggia: acqua, cappello e crema solare, e niente sole nelle ore più calde.</li>
            </ul>
          </article>
        </section>

        <p className="salute-avvertenza">
          <Icona svg={ICONE.avviso} /> Sono informazioni generali: per sedi e orari aggiornati fa fede
          il sito dell'azienda sanitaria. Nel dubbio, chiama il 112.
        </p>
      </div>
    </main>
  )
}
