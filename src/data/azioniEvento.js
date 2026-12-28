// Azioni della scheda di un evento: indicazioni stradali, calendario (.ics e Google Calendar)
// e testo da condividere. Tutto si calcola nel browser, senza servizi esterni.

// ---------------------------------------------------------------------------
// Indicazioni stradali (Google Maps)
// ---------------------------------------------------------------------------
// Il campo "dove" letto nella pagina dell'articolo è un INDIRIZZO se contiene una via, una
// piazza ecc. ("Teatro Agricantus, Via XX Settembre, 82"): allora Google Maps porta lì.
// Altrimenti ("varie chiese", "Sala Polifunzionale") si va al comune, per NOME: con le
// coordinate Google Maps sceglierebbe l'attività più vicina (un bar, un negozio).
const R_INDIRIZZO = /(^|[\s,])(via|viale|vico|vicolo|piazza|piazzale|piazzetta|corso|largo|lungomare|contrada|c\.da|salita|discesa|strada|cortile|località|loc\.)\s/i

export function destinazione(a) {
  const { dove, luogo, comune, lat, lon } = a
  const citta = luogo && comune && luogo !== comune ? `${luogo}, ${comune}` : comune || luogo
  if (dove && citta && R_INDIRIZZO.test(dove)) {
    // "…" = testo tagliato dalla fonte: si toglie l'ultimo pezzo, incompleto
    const indirizzo = dove.endsWith('…') ? dove.replace(/,[^,]*…$/, '').replace(/…$/, '') : dove
    const conComune = indirizzo.toLowerCase().includes(comune.toLowerCase())
      ? indirizzo
      : `${indirizzo}, ${comune}`
    return { testo: `${conComune}, Sicilia, Italia`, indirizzo: true }
  }
  if (citta) return { testo: `${citta}, Sicilia, Italia`, indirizzo: false }
  if (lat != null) return { testo: `${lat},${lon}`, indirizzo: false }
  return null
}

export const linkIndicazioni = (d) =>
  'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(d.testo)

// ---------------------------------------------------------------------------
// Calendario
// ---------------------------------------------------------------------------
// Dal campo "quando" ({ inizio, fine? } con "2026-12-19" o "2026-12-19T21:00") si ricava:
//  - evento con orario: inizio e fine (se manca la fine, 2 ore dopo), ora di Roma;
//  - evento di uno o più giorni senza orario: "tutto il giorno" (la fine, come vuole lo
//    standard, è il giorno DOPO l'ultimo).
const DURATA_ORE = 2
const due = (n) => String(n).padStart(2, '0')
const giorno = (d) => `${d.getFullYear()}${due(d.getMonth() + 1)}${due(d.getDate())}`
const oraLocale = (d) => `${giorno(d)}T${due(d.getHours())}${due(d.getMinutes())}00`

function leggi(iso) {
  const [g, ora] = iso.split('T')
  const [a, m, d] = g.split('-').map(Number)
  const [h, min] = ora ? ora.split(':').map(Number) : [0, 0]
  return { data: new Date(a, m - 1, d, h, min), ora: Boolean(ora) }
}

export function orariEvento(q) {
  if (!q?.inizio) return null
  const i = leggi(q.inizio)
  const f = q.fine ? leggi(q.fine) : null
  const stessoGiorno = f && giorno(f.data) === giorno(i.data)
  if (i.ora && (!f || f.ora || stessoGiorno)) {
    let fine = f?.ora && f.data > i.data ? f.data : null
    if (!fine) fine = new Date(i.data.getTime() + DURATA_ORE * 3600 * 1000)
    return { tuttoIlGiorno: false, inizio: oraLocale(i.data), fine: oraLocale(fine) }
  }
  const ultimo = new Date((f || i).data)
  ultimo.setDate(ultimo.getDate() + 1)
  return { tuttoIlGiorno: true, inizio: giorno(i.data), fine: giorno(ultimo) }
}

// Descrizione dell'evento nel calendario: breve testo + link all'articolo e alla scheda
function descrizione(a, urlScheda) {
  const intero = a.estratto || a.desc || ''
  const testo = intero.length > 300 ? intero.slice(0, 300).replace(/\s+\S*$/, '') + '…' : intero
  return [testo, `Articolo: ${a.link}`, `Scheda su SiciliaTurismo: ${urlScheda}`].filter(Boolean).join('\n\n')
}

// Link "aggiungi evento" di Google Calendar: si apre già compilato
export function linkGoogleCalendar(a, luogo, urlScheda) {
  const o = orariEvento(a.quando)
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: a.titolo,
    dates: `${o.inizio}/${o.fine}`,
    details: descrizione(a, urlScheda),
    location: luogo || ''
  })
  if (!o.tuttoIlGiorno) p.set('ctz', 'Europe/Rome')
  return `https://calendar.google.com/calendar/render?${p}`
}

// File .ics (standard iCalendar, RFC 5545): lo aprono Apple Calendario, Outlook, Google
// Calendar (sul telefono) e quasi tutti gli altri calendari.
const escIcs = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

// Le righe non devono superare 75 byte: le più lunghe si spezzano e continuano con uno spazio
function piega(riga) {
  const enc = new TextEncoder()
  let fuori = ''
  let pezzo = ''
  let byte = 0
  for (const c of riga) {
    const n = enc.encode(c).length
    if (byte + n > (fuori ? 74 : 75)) {
      fuori += (fuori ? '\r\n ' : '') + pezzo
      pezzo = ''
      byte = 0
    }
    pezzo += c
    byte += n
  }
  return fuori ? `${fuori}\r\n ${pezzo}` : pezzo
}

// Fuso orario di Roma (ora legale dall'ultima domenica di marzo all'ultima di ottobre)
const FUSO_ROMA = [
  'BEGIN:VTIMEZONE', 'TZID:Europe/Rome',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST',
  'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET',
  'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
  'END:VTIMEZONE'
]

export function creaIcs(a, luogo, urlScheda) {
  const o = orariEvento(a.quando)
  const adesso = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const data = (campo, v) => o.tuttoIlGiorno ? `${campo};VALUE=DATE:${v}` : `${campo};TZID=Europe/Rome:${v}`
  const righe = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SiciliaTurismo//Eventi//IT',
    'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    ...(o.tuttoIlGiorno ? [] : FUSO_ROMA),
    'BEGIN:VEVENT',
    `UID:${a.id}@siciliaturismo`,
    `DTSTAMP:${adesso}`,
    data('DTSTART', o.inizio),
    data('DTEND', o.fine),
    `SUMMARY:${escIcs(a.titolo)}`,
    ...(luogo ? [`LOCATION:${escIcs(luogo)}`] : []),
    `DESCRIPTION:${escIcs(descrizione(a, urlScheda))}`,
    `URL:${a.link}`,
    'END:VEVENT', 'END:VCALENDAR'
  ]
  return righe.map(piega).join('\r\n') + '\r\n'
}

// Scarica il file .ics: sul telefono si apre direttamente nel calendario
export function scaricaIcs(a, luogo, urlScheda) {
  const blob = new Blob([creaIcs(a, luogo, urlScheda)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${nomeFile(a.titolo)}.ics`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

const nomeFile = (t) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).toLowerCase() || 'evento'
