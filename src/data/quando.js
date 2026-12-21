// Date e orari degli eventi, come li scrive scripts/dettagli_evento.py nel campo "quando":
//   { inizio: "2026-12-19T21:00" | "2026-12-19", fine?: "...", in_corso?: true, da: "strutturato" | "testo" }
// Le date sono "di calendario" (senza fuso orario): si leggono come date locali.

function leggi(iso) {
  const [giorno, ora] = iso.split('T')
  const [a, m, g] = giorno.split('-').map(Number)
  return { data: new Date(a, m - 1, g), ora: ora || null }
}

const lunga = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const giornoMese = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long' })
const giornoMeseAnno = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
const breve = new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
const breveSenzaGiorno = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' })

const maiuscola = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const stessoGiorno = (a, b) => a.toDateString() === b.toDateString()

function oggi() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

// { data: "Sabato 19 dicembre 2026" | "Dal 26 al 29 dicembre 2026" | "Fino al 18 aprile 2027",
//   ora: "Ore 21:00" | "Dalle 16:00 alle 20:00" | null }
export function quandoEsteso(q) {
  const i = leggi(q.inizio)
  const f = q.fine ? leggi(q.fine) : null
  let data
  if (q.in_corso && f) {
    data = `Fino al ${giornoMeseAnno.format(f.data)}`
  } else if (!f || stessoGiorno(i.data, f.data)) {
    data = maiuscola(lunga.format(i.data))
  } else if (i.data.getFullYear() !== f.data.getFullYear()) {
    data = `Dal ${giornoMeseAnno.format(i.data)} al ${giornoMeseAnno.format(f.data)}`
  } else if (i.data.getMonth() !== f.data.getMonth()) {
    data = `Dal ${giornoMese.format(i.data)} al ${giornoMeseAnno.format(f.data)}`
  } else {
    data = `Dal ${i.data.getDate()} al ${giornoMeseAnno.format(f.data)}`
  }
  let ora = null
  if (i.ora && f?.ora) ora = `Dalle ${i.ora} alle ${f.ora}`
  else if (i.ora) ora = f && !stessoGiorno(i.data, f.data) ? `Dalle ${i.ora}` : `Ore ${i.ora}`
  return { data, ora }
}

// Per le card: "sab 19 dic, 21:00", "26 dic – 6 gen", "fino al 18 apr"
export function quandoBreve(q) {
  const i = leggi(q.inizio)
  const f = q.fine ? leggi(q.fine) : null
  if (q.in_corso && f) return `fino al ${breveSenzaGiorno.format(f.data)}`
  if (f && !stessoGiorno(i.data, f.data)) {
    return `${breveSenzaGiorno.format(i.data)} – ${breveSenzaGiorno.format(f.data)}`
  }
  return breve.format(i.data) + (i.ora ? `, ${i.ora}` : '')
}

// Classe CSS del badge di stato: "In corso" -> "stato-in-corso" (colori in index.css)
export const classeStato = (stato) => `stato-${stato.replace(' ', '-').toLowerCase()}`

// "Oggi", "Domani", "In corso", "Concluso" oppure null (evento più avanti)
export function statoEvento(q) {
  const i = leggi(q.inizio).data
  const f = q.fine ? leggi(q.fine).data : i
  const g = oggi()
  if (f < g) return 'Concluso'
  if (i <= g && f > g) return 'In corso'
  if (stessoGiorno(i, g)) return 'Oggi'
  const domani = new Date(g)
  domani.setDate(g.getDate() + 1)
  if (stessoGiorno(i, domani)) return 'Domani'
  return null
}

// ---------------------------------------------------------------------------
// Filtro per periodo (pagine Eventi e Mappa). Il filtro è un oggetto
//   { tipo: 'tutte' | 'oggi' | 'domani' | 'weekend' | 'settimana' | 'date', dal?, al? }
// con dal/al nel formato delle caselle data del browser ("2026-12-24").
// ---------------------------------------------------------------------------
export const PERIODI = [
  { tipo: 'tutte', nome: 'Tutte le date' },
  { tipo: 'oggi', nome: 'Oggi' },
  { tipo: 'domani', nome: 'Domani' },
  { tipo: 'weekend', nome: 'Questo weekend' },
  { tipo: 'settimana', nome: 'Prossimi 7 giorni' },
  { tipo: 'date', nome: 'Scegli le date' }
]
export const PERIODO_INIZIALE = { tipo: 'tutte' }

const piuGiorni = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

// Data -> "2026-12-24" (per le caselle <input type="date">)
export const isoGiorno = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Il periodo del filtro come { dal, al } (giorni interi, estremi compresi), o null = nessun limite
export function intervalloPeriodo(filtro) {
  const g = oggi()
  switch (filtro?.tipo) {
    case 'oggi':
      return { dal: g, al: g }
    case 'domani':
      return { dal: piuGiorni(g, 1), al: piuGiorni(g, 1) }
    case 'weekend': {
      // sabato e domenica: se è già weekend, da oggi a domenica
      const giorno = g.getDay() // 0 = domenica, 6 = sabato
      if (giorno === 0) return { dal: g, al: g }
      const sabato = piuGiorni(g, 6 - giorno)
      return { dal: sabato, al: piuGiorni(sabato, 1) }
    }
    case 'settimana':
      return { dal: g, al: piuGiorni(g, 6) }
    case 'date': {
      let dal = filtro.dal ? leggi(filtro.dal).data : null
      let al = filtro.al ? leggi(filtro.al).data : null
      if (!dal && !al) return null
      if (dal && al && dal > al) [dal, al] = [al, dal] // date scritte al contrario
      return { dal: dal ?? new Date(0), al: al ?? new Date(9999, 0, 1) }
    }
    default:
      return null
  }
}

// L'articolo va mostrato in questo periodo? Gli articoli senza data restano sempre;
// un evento di più giorni basta che abbia almeno un giorno dentro il periodo.
export function nelPeriodo(articolo, intervallo) {
  const q = articolo.quando
  if (!intervallo || !q?.inizio) return true
  const i = leggi(q.inizio).data
  const f = q.fine ? leggi(q.fine).data : i
  return i <= intervallo.al && f >= intervallo.dal
}
