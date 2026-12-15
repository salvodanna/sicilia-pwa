import { useEffect, useState } from 'react'

// Il file viene generato da scripts/raccogli_articoli.py e pubblicato insieme al sito.
// BASE_URL contiene già "/sicilia-pwa/" su GitHub Pages e "/" in sviluppo.
const URL_ARTICOLI = `${import.meta.env.BASE_URL}data/articoli.json`

export function useArticoli() {
  const [stato, setStato] = useState({ caricamento: true, errore: null, dati: null })

  useEffect(() => {
    let annullato = false

    fetch(URL_ARTICOLI, { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((dati) => !annullato && setStato({ caricamento: false, errore: null, dati }))
      .catch((errore) => !annullato && setStato({ caricamento: false, errore, dati: null }))

    return () => {
      annullato = true
    }
  }, [])

  return stato
}
