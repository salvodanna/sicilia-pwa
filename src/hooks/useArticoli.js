import { useEffect, useState } from 'react'

// Il file viene generato da scripts/raccogli_articoli.py e pubblicato insieme al sito.
// BASE_URL contiene già "/sicilia-pwa/" su GitHub Pages e "/" in sviluppo.
const URL_ARTICOLI = `${import.meta.env.BASE_URL}data/articoli.json`

// Scaricato una volta sola mentre l'app è aperta: passando da Eventi alla scheda di un
// articolo e alla Mappa non si riscarica (si aggiorna ricaricando la pagina)
let richiesta = null
let caricati = null

function carica() {
  richiesta ??= fetch(URL_ARTICOLI, { cache: 'no-cache' })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return r.json()
    })
    .then((dati) => (caricati = dati))
    .catch((errore) => {
      richiesta = null // al prossimo tentativo si riprova
      throw errore
    })
  return richiesta
}

export function useArticoli() {
  const [stato, setStato] = useState(() =>
    caricati ? { caricamento: false, errore: null, dati: caricati } : { caricamento: true, errore: null, dati: null }
  )

  useEffect(() => {
    if (caricati) return
    let annullato = false
    carica()
      .then((dati) => !annullato && setStato({ caricamento: false, errore: null, dati }))
      .catch((errore) => !annullato && setStato({ caricamento: false, errore, dati: null }))
    return () => {
      annullato = true
    }
  }, [])

  return stato
}
