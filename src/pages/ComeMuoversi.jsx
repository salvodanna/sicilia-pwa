import CampoLocalita from '../components/CampoLocalita.jsx'
import FotoTestata from '../components/FotoTestata.jsx'
import Icona from '../components/Icona.jsx'
import { ICONE } from '../data/icone.js'
import { distanzaKm, LUOGHI } from '../data/luoghi.js'
import { useStatoSessione } from '../hooks/useStatoSessione.js'
import {
  COMPAGNIE_BUS, TRENI, NAVI, AEROPORTI, isolaDi, compagniePer, stimaStrada, testoDurata, linkPercorso, linkOrari, PORTI_AEROPORTI
} from '../data/trasporti.js'
import './Meteo.css'
import './ComeMuoversi.css'

const formatoKm = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 })

// Comuni e località + porti e aeroporti, in ordine alfabetico
const LUOGHI_VIAGGIO = [...LUOGHI, ...PORTI_AEROPORTI].sort((a, b) => a.nome.localeCompare(b.nome, 'it'))
// I dati aggiornati di un porto o aeroporto (quelli salvati nella sessione potrebbero essere vecchi)
const scaloDi = (luogo) => PORTI_AEROPORTI.find((s) => s.nome === luogo?.nome) ?? null

// Una compagnia: nome con link al sito, descrizione e, se serve, un'etichetta
// e i link agli orari (pagine delle località scelte, poi la pagina generale)
function Compagnia({ c, etichetta, partenza, arrivo }) {
  const orari = linkOrari(c, partenza, arrivo)
  return (
    <li className="compagnia">
      <a href={c.url} target="_blank" rel="noopener noreferrer" className="compagnia-nome">
        {c.nome} <Icona svg={ICONE.esterno} />
      </a>
      {etichetta && <span className="compagnia-etichetta">{etichetta}</span>}
      <p className="compagnia-nota">{c.nota}</p>
      {orari.length > 0 && (
        <ul className="compagnia-orari">
          {orari.map((o) => (
            <li key={o.url}>
              <a href={o.url} target="_blank" rel="noopener noreferrer" className="compagnia-orario">
                <Icona svg={ICONE.orologio} /> {o.testo}
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

// Come muoversi: scelti partenza e arrivo, i mezzi che fanno quella tratta (autobus, treno,
// nave, aereo) con i link alle compagnie e a Google Maps (orari dei mezzi pubblici).
// Per ora niente orari propri: più avanti si potranno leggere dai siti delle compagnie.
export default function ComeMuoversi() {
  const [partenza, setPartenza] = useStatoSessione('viaggi-partenza', null)
  const [arrivo, setArrivo] = useStatoSessione('viaggi-arrivo', null)

  const scambia = () => {
    setPartenza(arrivo)
    setArrivo(partenza)
  }

  return (
    <main className="pagina-meteo pagina-viaggi">
      <header className="meteo-testata viaggi-testata con-foto">
        <FotoTestata sezione="viaggi" />
        <div className="container">
          <p className="meteo-occhiello"><Icona svg={ICONE.info} /> Info utili</p>
          <h1 className="meteo-titolo">Come muoversi</h1>
          <p className="meteo-intro">
            Scegli da dove parti e dove vuoi arrivare: ti diciamo quali mezzi fanno quella tratta,
            con i link per controllare orari e biglietti.
          </p>
        </div>
      </header>

      <div className="container py-6">
        <section className="viaggi-scelta" aria-label="Partenza e arrivo">
          <CampoLocalita etichetta="Partenza" valore={partenza} onScegli={setPartenza} gps segnaposto="es. Aeroporto di Catania" luoghi={LUOGHI_VIAGGIO} />
          <button
            type="button"
            className="viaggi-scambia"
            onClick={scambia}
            disabled={!partenza && !arrivo}
            title="Scambia partenza e arrivo"
            aria-label="Scambia partenza e arrivo"
          >
            <Icona svg={ICONE.scambia} />
          </button>
          <CampoLocalita etichetta="Arrivo" valore={arrivo} onScegli={setArrivo} segnaposto="es. Taormina" luoghi={LUOGHI_VIAGGIO} />
        </section>

        {partenza && arrivo ? (
          partenza.nome === arrivo.nome
            ? <p className="text-lg mt-5">Partenza e arrivo coincidono: scegli due località diverse.</p>
            : <Risultato partenza={partenza} arrivo={arrivo} />
        ) : (
          <div className="viaggi-vuoto">
            <Icona svg={ICONE.percorso} />
            <p>Scrivi partenza e arrivo per vedere autobus, treni e traghetti.</p>
          </div>
        )}
      </div>
    </main>
  )
}

function Risultato({ partenza, arrivo }) {
  const km = distanzaKm(partenza, arrivo)
  const isolaP = isolaDi(partenza)
  const isolaA = isolaDi(arrivo)
  const stessaIsola = isolaP && isolaA && isolaP.nome === isolaA.nome
  const versoIsola = (isolaP || isolaA) && !stessaIsola
  const scali = [scaloDi(partenza), scaloDi(arrivo)].filter(Boolean)
  const conPorto = scali.some((x) => x.tipo === 'porto')
  const conNave = versoIsola || conPorto
  const strada = stimaStrada(km)
  const bus = compagniePer(COMPAGNIE_BUS.filter((c) => !c.lunga || km > 80), partenza, arrivo)
  const treni = compagniePer(TRENI, partenza, arrivo)
  const isole = [isolaP, isolaA].filter(Boolean).filter((v, i, a) => a.findIndex((x) => x.nome === v.nome) === i)
  const conVolo = isole.some((i) => i.volo)

  return (
    <div className="viaggi-risultato">
      <section className="viaggi-sintesi">
        <div>
          <p className="viaggi-tratta">
            {partenza.nome} <Icona svg={ICONE.avanti} /> {arrivo.nome}
          </p>
          <p className="mb-0 fg-secondary">
            Circa {formatoKm.format(km)} km in linea d'aria
            {!versoIsola && km > 3 && <> · su strada circa {formatoKm.format(strada.km)} km, {testoDurata(strada.minuti)} in auto (stima)</>}
          </p>
        </div>
        <div className="viaggi-mappe">
          <a className="btn-solid theme-primary" href={linkPercorso(partenza, arrivo, 'transit')} target="_blank" rel="noopener noreferrer">
            <Icona svg={ICONE.bus} /> Orari mezzi pubblici
          </a>
          <a className="btn-outline theme-primary" href={linkPercorso(partenza, arrivo, 'driving')} target="_blank" rel="noopener noreferrer">
            <Icona svg={ICONE.auto} /> Percorso in auto
          </a>
        </div>
        <p className="viaggi-nota-google">
          I pulsanti aprono Google Maps con la tratta già impostata: per i mezzi pubblici mostra
          le corse con orari e cambi.
        </p>
      </section>

      {scali.filter((x) => x.tipo === 'aeroporto').map((x) => (
        <section key={x.nome} className="viaggi-mezzo viaggi-mezzo-scalo">
          <h2><Icona svg={ICONE.aereo} /> {x.nome}</h2>
          <p className="viaggi-isola">
            Voli, servizi e come arrivare:{' '}
            <a href={x.sito} target="_blank" rel="noopener noreferrer">sito dell'aeroporto <Icona svg={ICONE.esterno} /></a>
          </p>
          {x.navette && (
            <ul className="compagnie">
              {x.navette.map((c) => <Compagnia key={c.nome} c={c} partenza={partenza} arrivo={arrivo} />)}
            </ul>
          )}
        </section>
      ))}

      {conNave && (
        <section className="viaggi-mezzo viaggi-mezzo-nave">
          <h2><Icona svg={ICONE.nave} /> Nave e aliscafo</h2>
          {isole.map((i) => (
            <p key={i.nome} className="viaggi-isola">
              <strong>{i.nome}:</strong> ci si imbarca da {i.imbarchi}.
              {i.volo && <> In alternativa, {i.volo}.</>}
            </p>
          ))}
          {!versoIsola && (
            <p className="viaggi-isola">
              Dal porto partono traghetti e aliscafi: destinazioni e orari sui siti delle compagnie.
            </p>
          )}
          <ul className="compagnie">
            {NAVI.map((c) => <Compagnia key={c.nome} c={c} partenza={partenza} arrivo={arrivo} />)}
          </ul>
        </section>
      )}

      {conVolo && (
        <section className="viaggi-mezzo">
          <h2><Icona svg={ICONE.aereo} /> Aereo</h2>
          <ul className="compagnie">
            {AEROPORTI.slice(0, 3).map((c) => <Compagnia key={c.nome} c={{ ...c, nota: 'Voli, orari e compagnie dal sito dell\'aeroporto.' }} />)}
          </ul>
        </section>
      )}

      {!stessaIsola && (
        <section className="viaggi-mezzo">
          <h2><Icona svg={ICONE.bus} /> Autobus</h2>
          {conNave && <p className="text-sm fg-secondary">Fino al porto o all'aeroporto d'imbarco.</p>}
          <ul className="compagnie">
            {bus.entrambe.map((c) => (
              <Compagnia
                partenza={partenza}
                arrivo={arrivo}
                key={c.nome}
                c={c}
                etichetta={partenza.provincia === arrivo.provincia ? `Provincia di ${partenza.provincia}` : 'Collega le due province'}
              />
            ))}
            {bus.una.map((c) => (
              <Compagnia
                partenza={partenza}
                arrivo={arrivo}
                key={c.nome}
                c={c}
                etichetta={`Solo provincia di ${c.province.includes(partenza.provincia) ? partenza.provincia : arrivo.provincia}`}
              />
            ))}
          </ul>
          {partenza.provincia === arrivo.provincia && km < 25 && (
            <p className="text-sm fg-secondary mb-0">
              Per tragitti brevi controlla anche gli autobus urbani e locali del comune.
            </p>
          )}
        </section>
      )}

      {!stessaIsola && (
        <section className="viaggi-mezzo">
          <h2><Icona svg={ICONE.treno} /> Treno</h2>
          <ul className="compagnie">
            {[...treni.entrambe, ...treni.una].map((c) => <Compagnia key={c.nome} c={c} partenza={partenza} arrivo={arrivo} />)}
          </ul>
        </section>
      )}

      <p className="viaggi-avvertenza">
        Le compagnie sono indicate in base alle zone che servono: orari, fermate e prezzi vanno
        sempre controllati sul loro sito. In futuro qui compariranno anche gli orari delle corse.
      </p>
    </div>
  )
}
