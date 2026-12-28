import { useEffect, useState } from 'react'

// Legge un file JSON di public/data/ (generato dagli script Python e pubblicato col sito).
// Ogni file si scarica una volta sola mentre l'app è aperta: cambiando pagina non si
// riscarica (si aggiorna ricaricando la pagina).
// BASE_URL contiene già "/sicilia-pwa/" su GitHub Pages e "/" in sviluppo.
const richieste = new Map() // nome del file -> Promise
const caricati = new Map()  // nome del file -> dati

function carica(file) {
  if (!richieste.has(file)) {
    const richiesta = fetch(`${import.meta.env.BASE_URL}data/${file}`, { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((dati) => {
        caricati.set(file, dati)
        return dati
      })
      .catch((errore) => {
        richieste.delete(file) // al prossimo tentativo si riprova
        throw errore
      })
    richieste.set(file, richiesta)
  }
  return richieste.get(file)
}

export function useDatiJson(file) {
  const [stato, setStato] = useState(() =>
    caricati.has(file)
      ? { caricamento: false, errore: null, dati: caricati.get(file) }
      : { caricamento: true, errore: null, dati: null }
  )

  useEffect(() => {
    if (caricati.has(file)) return
    let annullato = false
    carica(file)
      .then((dati) => !annullato && setStato({ caricamento: false, errore: null, dati }))
      .catch((errore) => !annullato && setStato({ caricamento: false, errore, dati: null }))
    return () => {
      annullato = true
    }
  }, [file])

  return stato
}
