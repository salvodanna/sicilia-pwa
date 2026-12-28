// Funzioni per i bandi dell'Area operatori (dati da scripts/raccogli_bandi.py):
//   { id, titolo, fonte, ente, link, tipo?, settore: 'turismo'|'imprese', scadenza?: '2027-01-26',
//     ora_scadenza?, scadenza_da?: 'fonte'|'testo', dotazione?, descrizione?, pubblicato?, visto_il }

export const GIORNI_IN_SCADENZA = 15

export const SETTORI = {
  turismo: 'Turismo',
  imprese: 'Tutte le imprese'
}

const MS_GIORNO = 24 * 60 * 60 * 1000

function oggi() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

const leggi = (iso) => {
  const [a, m, g] = iso.split('-').map(Number)
  return new Date(a, m - 1, g)
}

// Giorni che mancano alla scadenza (0 = scade oggi, negativo = scaduto), o null
export function giorniAllaScadenza(b) {
  if (!b.scadenza) return null
  return Math.round((leggi(b.scadenza) - oggi()) / MS_GIORNO)
}

// 'aperto' | 'in-scadenza' | 'scaduto' | 'da-verificare' (scadenza non indicata)
export function statoBando(b) {
  const g = giorniAllaScadenza(b)
  if (g == null) return 'da-verificare'
  if (g < 0) return 'scaduto'
  if (g <= GIORNI_IN_SCADENZA) return 'in-scadenza'
  return 'aperto'
}

export const NOMI_STATO = {
  aperto: 'Aperto',
  'in-scadenza': 'In scadenza',
  scaduto: 'Scaduto',
  'da-verificare': 'Da verificare'
}

const dataLunga = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
export const formatoData = (iso) => dataLunga.format(leggi(iso))

// "Scade tra 12 giorni", "Scade oggi", "Scaduto il 3 gennaio 2027"...
export function fraseScadenza(b) {
  const g = giorniAllaScadenza(b)
  if (g == null) return 'Scadenza non indicata: controlla il bando'
  if (g < 0) return `Scaduto il ${formatoData(b.scadenza)}`
  if (g === 0) return `Scade oggi${b.ora_scadenza ? ` alle ${b.ora_scadenza}` : ''}`
  if (g === 1) return `Scade domani${b.ora_scadenza ? ` alle ${b.ora_scadenza}` : ''}`
  return `Scade tra ${g} giorni`
}

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
export const formatoEuro = (n) => euro.format(n)
