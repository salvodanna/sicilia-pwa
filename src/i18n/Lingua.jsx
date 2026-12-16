import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LINGUE, TESTI } from './testi.js'

const CHIAVE = 'sicilia-lingua'
const LinguaContext = createContext(null)

function linguaIniziale() {
  try {
    const salvata = localStorage.getItem(CHIAVE)
    if (LINGUE.some((l) => l.codice === salvata)) return salvata
  } catch {
    // storage non disponibile
  }
  return 'it'
}

// Avvolge l'app: tutti i componenti possono leggere la lingua con useLingua()
export function LinguaProvider({ children }) {
  const [lingua, setLingua] = useState(linguaIniziale)

  useEffect(() => {
    document.documentElement.lang = lingua // per screen reader, traduttori e motori di ricerca
    try {
      localStorage.setItem(CHIAVE, lingua)
    } catch {
      // pazienza: la scelta vale solo finché la pagina è aperta
    }
  }, [lingua])

  // t('nav.eventi') -> il testo nella lingua scelta (o in italiano, se manca la traduzione)
  const t = useCallback((chiave) => TESTI[lingua]?.[chiave] ?? TESTI.it[chiave] ?? chiave, [lingua])

  const valore = useMemo(() => ({ lingua, setLingua, t }), [lingua, t])
  return <LinguaContext.Provider value={valore}>{children}</LinguaContext.Provider>
}

export function useLingua() {
  return useContext(LinguaContext)
}
