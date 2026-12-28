import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'

// Aprendo una pagina da un link (menu, footer, card) si parte dall'alto: senza questo il
// browser resterebbe al punto in cui si era (es. il link "Area operatori" in fondo al footer
// aprirebbe la pagina già in fondo). Tornando "Indietro" (POP) invece non si tocca nulla:
// ci pensa useRipristinaScroll nelle pagine che ricordano il punto.
export default function ScrollInCima() {
  const { pathname } = useLocation()
  const navigazione = useNavigationType()

  useLayoutEffect(() => {
    if (navigazione !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigazione])

  return null
}
