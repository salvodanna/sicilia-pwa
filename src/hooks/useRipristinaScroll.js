import { useEffect, useRef } from 'react'
import { useNavigationType } from 'react-router'

// Torna al punto della pagina in cui si era, quando si rientra con "Indietro" da una scheda
// (solo tornando indietro, "POP": arrivando dal menu si parte dall'alto).
//
// Il punto si salva MENTRE si scorre, non all'uscita: quando React toglie la pagina, il browser
// l'ha già accorciata e riportata in alto, quindi all'uscita si salverebbe un valore sbagliato.
// Si salva solo finché l'indirizzo è ancora quello della pagina (dopo il clic su una scheda
// l'indirizzo cambia subito, e gli scroll successivi non contano).
//
// Il ripristino aspetta il contenuto (pronto = true) e riprova per poco più di un secondo,
// finché la pagina non è di nuovo abbastanza lunga (le card si disegnano un po' alla volta).
export function useRipristinaScroll(chiave, pronto = true) {
  const navigazione = useNavigationType()
  const fatto = useRef(navigazione !== 'POP')

  useEffect(() => {
    const indirizzo = window.location.hash
    let attesa = 0
    const salva = () => {
      if (attesa) return
      attesa = requestAnimationFrame(() => {
        attesa = 0
        if (window.location.hash === indirizzo) sessionStorage.setItem(chiave, String(window.scrollY))
      })
    }
    window.addEventListener('scroll', salva, { passive: true })
    return () => {
      window.removeEventListener('scroll', salva)
      cancelAnimationFrame(attesa)
    }
  }, [chiave])

  useEffect(() => {
    if (!pronto || fatto.current) return
    fatto.current = true
    const y = Number(sessionStorage.getItem(chiave))
    if (!y) return
    const indirizzo = window.location.hash
    let tentativi = 0
    const prova = () => {
      if (window.location.hash !== indirizzo) return // nel frattempo si è cambiata pagina
      window.scrollTo(0, y)
      const arrivato = Math.abs(window.scrollY - y) < 2
      if (!arrivato && ++tentativi < 25) setTimeout(prova, 50)
    }
    setTimeout(prova, 0)
  }, [chiave, pronto])
}
