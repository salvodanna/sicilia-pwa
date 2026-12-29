import { useEffect, useId, useState } from 'react'
import Icona from './Icona.jsx'
import { ICONE } from '../data/icone.js'
import { LUOGHI, trovaLuogo, comunePiuVicino } from '../data/luoghi.js'
import { chiediPosizione, messaggioPosizione } from '../data/posizione.js'

// Campo per scegliere un comune o una località siciliana (elenco di luoghi.js, niente
// servizi esterni). Si conferma con Invio, con il pulsante o scegliendo un suggerimento.
//   etichetta   testo sopra il campo
//   valore      il luogo scelto { nome, provincia, lat, lon } (o null)
//   onScegli    riceve il luogo scelto
//   gps         mostra il pulsante "usa la mia posizione" (sceglie il comune più vicino)
//   luoghi      elenco in cui cercare (di base comuni e località; Come muoversi aggiunge porti e aeroporti)
export default function CampoLocalita({
  etichetta, valore, onScegli, gps = false, segnaposto = 'Scrivi un comune o una località', luoghi = LUOGHI
}) {
  const id = useId()
  const [testo, setTesto] = useState(valore?.nome ?? '')
  const [messaggio, setMessaggio] = useState(null)
  const [cercando, setCercando] = useState(false)

  // se il luogo cambia da fuori (es. pulsante "scambia"), il campo si aggiorna
  useEffect(() => setTesto(valore?.nome ?? ''), [valore?.nome])

  const scegli = (t) => {
    const luogo = trovaLuogo(t, luoghi)
    if (!luogo) {
      setMessaggio(`Non trovo «${t.trim()}» tra le località siciliane.`)
      return
    }
    setMessaggio(null)
    setTesto(luogo.nome)
    onScegli(luogo)
  }

  const scrivi = (t) => {
    setTesto(t)
    if (luoghi.some((l) => l.nome === t)) scegli(t) // suggerimento scelto dall'elenco
  }

  const usaPosizione = async () => {
    setMessaggio(null)
    setCercando(true)
    try {
      const vicino = comunePiuVicino(await chiediPosizione())
      // oltre 25 km dal comune più vicino si è fuori dalla Sicilia (o in mare aperto)
      const luogo = vicino && vicino.km <= 25 && trovaLuogo(vicino.nome)
      if (luogo) {
        setTesto(luogo.nome)
        onScegli(luogo)
      } else {
        setMessaggio('Sembra che tu non sia in Sicilia: scrivi una località.')
      }
    } catch (e) {
      setMessaggio(messaggioPosizione(e))
    } finally {
      setCercando(false)
    }
  }

  return (
    <div className="campo-localita">
      <label className="filtro-etichetta" htmlFor={id}>{etichetta}</label>
      <form
        className="campo-localita-riga"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (testo.trim()) scegli(testo)
        }}
      >
        <input
          id={id}
          type="search"
          className="form-control"
          list={`${id}-elenco`}
          placeholder={segnaposto}
          value={testo}
          onChange={(e) => scrivi(e.target.value)}
          autoComplete="off"
        />
        <datalist id={`${id}-elenco`}>
          {luoghi.map((l) => (
            <option key={l.nome} value={l.nome}>{l.tipo ? `${l.tipo === 'porto' ? 'Porto' : 'Aeroporto'} · ${l.provincia}` : l.provincia}</option>
          ))}
        </datalist>
        <button type="submit" className="btn-solid theme-primary">Vai</button>
        {gps && (
          <button
            type="button"
            className="btn-outline theme-primary campo-localita-gps"
            onClick={usaPosizione}
            disabled={cercando}
            title="Usa la mia posizione"
            aria-label="Usa la mia posizione"
          >
            <Icona svg={ICONE.posizione} />
          </button>
        )}
      </form>
      {messaggio && <p className="campo-localita-messaggio">{messaggio}</p>}
    </div>
  )
}
