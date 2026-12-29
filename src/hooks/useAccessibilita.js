import { useEffect, useState } from 'react'

// Scelte del pannello Accessibilità (link nel footer), salvate su questo dispositivo.
// Diventano attributi su <html>; le regole CSS sono in src/components/Accessibilita.css.
// index.html le applica già prima che parta React, così la pagina non "salta" all'apertura.
//   testo      0-3: dimensione del testo (DIMENSIONI_TESTO, in %)
//   contrasto  alto contrasto (bianco/nero, colori più scuri)
//   link       link sempre sottolineati
//   leggibile  carattere ad alta leggibilità (Atkinson Hyperlegible)
//   colori     '' | protanopia | deuteranopia | tritanopia | grigi (filtri SVG in index.html)
const CHIAVE = 'sicilia-accessibilita'

export const DIMENSIONI_TESTO = [100, 115, 130, 150]
export const FILTRI_COLORE = ['', 'protanopia', 'deuteranopia', 'tritanopia', 'grigi']
export const ACCESSIBILITA_INIZIALE = { testo: 0, contrasto: false, link: false, leggibile: false, colori: '' }

function leggi() {
  try {
    return { ...ACCESSIBILITA_INIZIALE, ...JSON.parse(localStorage.getItem(CHIAVE) || '{}') }
  } catch {
    return ACCESSIBILITA_INIZIALE
  }
}

function attributo(nome, valore) {
  const html = document.documentElement
  if (valore) html.setAttribute(nome, valore)
  else html.removeAttribute(nome)
}

export function useAccessibilita() {
  const [scelte, setScelte] = useState(leggi)

  useEffect(() => {
    attributo('data-testo', scelte.testo > 0 ? String(scelte.testo) : '')
    attributo('data-contrasto', scelte.contrasto ? 'alto' : '')
    attributo('data-link', scelte.link ? 'sottolineati' : '')
    attributo('data-carattere', scelte.leggibile ? 'leggibile' : '')
    attributo('data-colori', FILTRI_COLORE.includes(scelte.colori) ? scelte.colori : '')
    try {
      localStorage.setItem(CHIAVE, JSON.stringify(scelte))
    } catch {
      /* storage non disponibile: le scelte valgono finché la pagina è aperta */
    }
  }, [scelte])

  const cambia = (chiave, valore) => setScelte((s) => ({ ...s, [chiave]: valore }))
  const ripristina = () => setScelte(ACCESSIBILITA_INIZIALE)
  // quante scelte sono diverse da quelle iniziali (per il pallino sul pulsante)
  const attive = Object.keys(ACCESSIBILITA_INIZIALE).filter((k) => scelte[k] !== ACCESSIBILITA_INIZIALE[k]).length

  return { scelte, cambia, ripristina, attive }
}
