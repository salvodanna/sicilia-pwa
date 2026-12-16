import { useEffect, useState } from 'react'

// Come useState, ma il valore resta (in sessionStorage) quando si cambia pagina e si torna
// indietro: aprendo la scheda di un articolo e tornando, i filtri sono quelli di prima.
// Si azzera chiudendo la scheda del browser.
export function useStatoSessione(chiave, iniziale) {
  const [valore, setValore] = useState(() => {
    try {
      const salvato = sessionStorage.getItem(chiave)
      return salvato !== null ? JSON.parse(salvato) : iniziale
    } catch {
      return iniziale
    }
  })

  useEffect(() => {
    try {
      sessionStorage.setItem(chiave, JSON.stringify(valore))
    } catch {
      // spazio pieno o navigazione privata: pazienza, il filtro non viene ricordato
    }
  }, [chiave, valore])

  return [valore, setValore]
}
