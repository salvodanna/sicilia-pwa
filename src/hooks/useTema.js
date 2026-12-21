import { useEffect, useState } from 'react'

const CHIAVE = 'sicilia-tema'

function temaIniziale() {
  try {
    return localStorage.getItem(CHIAVE) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light' // default: modalità chiara
  }
}

// Gestisce la modalità chiaro/scuro e la ricorda tra una visita e l'altra.
export function useTema() {
  const [tema, setTema] = useState(temaIniziale)

  useEffect(() => {
    // Bootstrap 6 legge questo attributo per scegliere i colori
    document.documentElement.setAttribute('data-bs-theme', tema)
    try {
      localStorage.setItem(CHIAVE, tema)
    } catch {
      /* storage non disponibile */
    }
  }, [tema])

  const toggle = () => setTema((t) => (t === 'dark' ? 'light' : 'dark'))

  return { tema, setTema, toggle }
}
