// Funzioni per le Destinazioni: foto con i crediti, coordinate ed eventi di ogni meta.
import { mete } from './mete.js'
import crediti from './fotoMete.json'
import { coordinateComune } from './luoghi.js'
import { statoEvento } from './quando.js'

// Le foto scaricate da scripts/foto_mete.py: Vite le include tutte e ne sistema i percorsi
const FILE = import.meta.glob('../assets/mete/*.webp', { eager: true, import: 'default' })
const file = (nome) => FILE[`../assets/mete/${nome}.webp`] ?? null

export function trovaMeta(id) {
  return mete.find((m) => m.id === id) ?? null
}

// { card, grande, credito: { autore, licenza, url_licenza, pagina } } (o null se manca)
export function fotoMeta(id) {
  const grande = file(id)
  if (!grande) return null
  return { card: file(`${id}-card`) ?? grande, grande, credito: crediti[id] ?? null }
}

// I comuni della meta con le coordinate, per la mappa della scheda
export function puntiMeta(meta) {
  return meta.comuni.map((nome) => ({ nome, ...coordinateComune(nome) })).filter((p) => p.lat != null)
}

// Gli articoli che parlano ESATTAMENTE di uno dei comuni della meta (campo "comune" dello
// script). Prima gli eventi in corso o in arrivo, dal più vicino; poi gli altri articoli,
// dal più recente.
export function articoliDellaMeta(meta, articoli) {
  const comuni = new Set(meta.comuni)
  const suoi = articoli.filter((a) => a.comune && comuni.has(a.comune))
  const prossimi = suoi
    .filter(eventoInArrivo)
    .sort((a, b) => a.quando.inizio.localeCompare(b.quando.inizio))
  const altri = suoi.filter((a) => !prossimi.includes(a)).sort((a, b) => b.data.localeCompare(a.data))
  return [...prossimi, ...altri]
}

// Un evento vero, con una data non ancora passata: articoli del tema Eventi oppure con le
// date prese dai dati ufficiali della pagina (Visit Sicily, Balarm...), non le guide
// tipo "cosa fare a Cefalù in inverno"
export function eventoInArrivo(a) {
  return Boolean(a.quando) && (a.tema === 'Eventi' || a.quando.da === 'strutturato') &&
    statoEvento(a.quando) !== 'Concluso'
}
