// Comuni e località della Sicilia, per cercare un luogo scrivendone il nome nella Mappa.
// È lo stesso elenco che lo script Python usa per mettere gli articoli sulla mappa:
// niente servizi esterni né chiavi, e funziona anche offline.
import geo from '../../scripts/comuni_sicilia.json'

const comuni = new Map(geo.comuni.map((c) => [c.nome, c]))

// [{ nome, provincia, lat, lon }] in ordine alfabetico; le località senza coordinate
// proprie (es. "Isole Eolie") usano quelle del loro comune
export const LUOGHI = [
  ...geo.comuni.map(({ nome, provincia, lat, lon }) => ({ nome, provincia, lat, lon })),
  ...geo.localita.map((l) => {
    const c = comuni.get(l.comune)
    return { nome: l.nome, provincia: c.provincia, lat: l.lat ?? c.lat, lon: l.lon ?? c.lon }
  })
].sort((a, b) => a.nome.localeCompare(b.nome, 'it'))

// { lat, lon } di un comune, scritto come in comuni_sicilia.json (es. "Cefalù")
export function coordinateComune(nome) {
  const c = comuni.get(nome)
  return c ? { lat: c.lat, lon: c.lon } : {}
}

// Maiuscole, accenti e apostrofi non contano: "cefalu" trova "Cefalù"
function normalizza(s) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

// Il luogo con quel nome; se non c'è, il primo che inizia così ("monr" -> Monreale)
// `elenco` facoltativo: un altro elenco di luoghi (es. comuni + porti e aeroporti)
export function trovaLuogo(testo, elenco = LUOGHI) {
  const t = normalizza(testo)
  if (!t) return null
  return elenco.find((l) => normalizza(l.nome) === t) ?? elenco.find((l) => normalizza(l.nome).startsWith(t)) ?? null
}

// Distanza in linea d'aria, in km (formula dell'emisenoverso)
export function distanzaKm(a, b) {
  const rad = (g) => (g * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

// Il comune più vicino a un punto, con la distanza: per dire "vicino a Cefalù"
export function comunePiuVicino(punto) {
  let migliore = null
  for (const c of geo.comuni) {
    const km = distanzaKm(punto, c)
    if (!migliore || km < migliore.km) migliore = { nome: c.nome, km }
  }
  return migliore
}

const formatoKm = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 })

export function testoDistanza(km) {
  if (km < 1) return 'a meno di 1 km'
  return `a ${formatoKm.format(km < 10 ? km : Math.round(km))} km`
}
