import { useEffect, useState } from 'react'

const CHIAVE = 'sicilia-preferiti'

function leggi() {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE)) ?? []
  } catch {
    return []
  }
}

// I preferiti vengono salvati nel browser: restano anche offline e dopo la chiusura dell'app.
export function usePreferiti() {
  const [preferiti, setPreferiti] = useState(leggi)

  useEffect(() => {
    try {
      localStorage.setItem(CHIAVE, JSON.stringify(preferiti))
    } catch {
      /* storage non disponibile: ignoriamo */
    }
  }, [preferiti])

  const toggle = (id) =>
    setPreferiti((attuali) =>
      attuali.includes(id) ? attuali.filter((x) => x !== id) : [...attuali, id]
    )

  return { preferiti, toggle }
}
