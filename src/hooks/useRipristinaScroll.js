import { useEffect, useRef } from 'react'
import { useNavigationType } from 'react-router'

// Torna al punto della pagina in cui si era, quando si rientra con "Indietro" da una scheda.
// Il punto si salva uscendo dalla pagina e si ripristina quando il contenuto è pronto
// (pronto = true): solo tornando indietro ("POP"), non arrivando dal menu.
export function useRipristinaScroll(chiave, pronto = true) {
  const navigazione = useNavigationType()
  const fatto = useRef(navigazione !== 'POP')

  useEffect(() => {
    return () => {
      sessionStorage.setItem(chiave, String(window.scrollY))
    }
  }, [chiave])

  useEffect(() => {
    if (!pronto || fatto.current) return
    fatto.current = true
    const y = Number(sessionStorage.getItem(chiave))
    if (y) requestAnimationFrame(() => window.scrollTo(0, y))
  }, [chiave, pronto])
}
