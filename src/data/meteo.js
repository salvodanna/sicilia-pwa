// Meteo e vento per la balneazione: dati da Open-Meteo (https://open-meteo.com, gratuito,
// senza chiave, licenza CC BY 4.0: va citato). Le richieste partono dal browser.

const API_METEO = 'https://api.open-meteo.com/v1/forecast'
const API_MARE = 'https://marine-api.open-meteo.com/v1/marine'
const FUSO = 'Europe/Rome'

// ---------------------------------------------------------------------------
// Cielo: codici WMO -> testo e icona (ICONE_CIELO in icone.js)
// ---------------------------------------------------------------------------
export function cielo(codice) {
  if (codice === 0) return { testo: 'Sereno', icona: 'sereno' }
  if (codice === 1) return { testo: 'Prevalentemente sereno', icona: 'poco' }
  if (codice === 2) return { testo: 'Parzialmente nuvoloso', icona: 'poco' }
  if (codice === 3) return { testo: 'Coperto', icona: 'nuvole' }
  if (codice === 45 || codice === 48) return { testo: 'Nebbia', icona: 'nebbia' }
  if (codice >= 51 && codice <= 57) return { testo: 'Pioggerella', icona: 'pioggerella' }
  if (codice >= 61 && codice <= 67) return { testo: 'Pioggia', icona: 'pioggia' }
  if (codice >= 71 && codice <= 77) return { testo: 'Neve', icona: 'neve' }
  if (codice >= 80 && codice <= 82) return { testo: 'Rovesci', icona: 'rovesci' }
  if (codice === 85 || codice === 86) return { testo: 'Rovesci di neve', icona: 'neve' }
  if (codice >= 95) return { testo: 'Temporale', icona: 'temporale' }
  return { testo: '—', icona: 'nuvole' }
}

// ---------------------------------------------------------------------------
// Venti: i nomi tradizionali del Mediterraneo (la rosa dei venti del logo!)
// La direzione è quella DA CUI soffia il vento (0° = da nord).
// ---------------------------------------------------------------------------
const VENTI = [
  { nome: 'Tramontana', sigla: 'N' },
  { nome: 'Grecale', sigla: 'NE' },
  { nome: 'Levante', sigla: 'E' },
  { nome: 'Scirocco', sigla: 'SE' },
  { nome: 'Ostro', sigla: 'S' },
  { nome: 'Libeccio', sigla: 'SO' },
  { nome: 'Ponente', sigla: 'O' },
  { nome: 'Maestrale', sigla: 'NO' }
]
export const vento = (gradi) => VENTI[Math.round(((gradi % 360) + 360) % 360 / 45) % 8]

// Intensità (scala Beaufort semplificata, km/h)
export function forzaVento(kmh) {
  if (kmh < 6) return 'calma'
  if (kmh < 12) return 'brezza leggera'
  if (kmh < 20) return 'brezza tesa'
  if (kmh < 29) return 'vento moderato'
  if (kmh < 39) return 'vento teso'
  if (kmh < 50) return 'vento forte'
  return 'burrasca'
}

// Stato del mare dall'altezza dell'onda (scala Douglas semplificata, metri)
export function statoMare(m) {
  if (m == null) return null
  if (m < 0.1) return 'calmo'
  if (m < 0.5) return 'poco mosso'
  if (m < 1.25) return 'mosso'
  if (m < 2.5) return 'molto mosso'
  return 'agitato'
}

// ---------------------------------------------------------------------------
// Spiagge: per ognuna "esposizione" = verso dove guarda la spiaggia (il mare aperto),
// in gradi. Il vento che arriva DA quella direzione soffia dal mare verso riva (onde);
// quello che arriva dalla parte opposta viene da terra (mare calmo sotto costa).
// Orientamenti indicativi, misurati sulla carta.
// ---------------------------------------------------------------------------
export const SPIAGGE = [
  // costa tirrenica (nord)
  { nome: 'San Vito Lo Capo', zona: 'Costa nord', lat: 38.176, lon: 12.735, esposizione: 0 },
  { nome: 'Scopello', zona: 'Costa nord', lat: 38.070, lon: 12.820, esposizione: 20 },
  { nome: 'Mondello', zona: 'Costa nord', lat: 38.205, lon: 13.325, esposizione: 30 },
  { nome: 'Cefalù', zona: 'Costa nord', lat: 38.040, lon: 14.020, esposizione: 0 },
  { nome: "Capo d'Orlando", zona: 'Costa nord', lat: 38.155, lon: 14.745, esposizione: 0 },
  { nome: 'Milazzo (Ponente)', zona: 'Costa nord', lat: 38.232, lon: 15.235, esposizione: 290 },
  // costa ionica (est)
  { nome: 'Taormina – Isola Bella', zona: 'Costa est', lat: 37.850, lon: 15.300, esposizione: 100 },
  { nome: 'Giardini Naxos', zona: 'Costa est', lat: 37.820, lon: 15.270, esposizione: 110 },
  { nome: 'Catania – La Playa', zona: 'Costa est', lat: 37.440, lon: 15.080, esposizione: 90 },
  { nome: 'Fontane Bianche', zona: 'Costa est', lat: 36.970, lon: 15.210, esposizione: 120 },
  { nome: 'Marzamemi', zona: 'Costa est', lat: 36.735, lon: 15.120, esposizione: 100 },
  // costa sud (Canale di Sicilia)
  { nome: 'Marina di Ragusa', zona: 'Costa sud', lat: 36.780, lon: 14.550, esposizione: 200 },
  { nome: 'Scoglitti', zona: 'Costa sud', lat: 36.890, lon: 14.430, esposizione: 230 },
  { nome: 'Scala dei Turchi', zona: 'Costa sud', lat: 37.290, lon: 13.470, esposizione: 225 },
  { nome: 'Sciacca', zona: 'Costa sud', lat: 37.500, lon: 13.080, esposizione: 210 },
  { nome: 'Selinunte – Marinella', zona: 'Costa sud', lat: 37.580, lon: 12.830, esposizione: 190 },
  // costa ovest
  { nome: 'Marsala – Lido Signorino', zona: 'Costa ovest', lat: 37.750, lon: 12.450, esposizione: 260 },
  { nome: 'Trapani – San Giuliano', zona: 'Costa ovest', lat: 38.035, lon: 12.530, esposizione: 340 },
  // isole
  { nome: 'Lipari – Canneto', zona: 'Isole', lat: 38.490, lon: 14.960, esposizione: 90 },
  { nome: 'Favignana – Lido Burrone', zona: 'Isole', lat: 37.920, lon: 12.330, esposizione: 180 },
  { nome: 'Lampedusa – Isola dei Conigli', zona: 'Isole', lat: 35.510, lon: 12.560, esposizione: 190 }
]

// differenza tra due direzioni, 0-180°
const scarto = (a, b) => {
  const d = Math.abs((((a - b) % 360) + 360) % 360)
  return d > 180 ? 360 - d : d
}

// Da dove arriva il vento rispetto alla spiaggia
export function provenienza(spiaggia, gradi) {
  const d = scarto(gradi, spiaggia.esposizione)
  if (d <= 60) return 'mare'      // soffia dal mare verso riva: onde
  if (d >= 120) return 'terra'    // soffia da terra: mare calmo sotto costa
  return 'lato'
}

// Valutazione per la balneazione:
//   livello: 'ottimo' | 'buono' | 'mosso' | 'sconsigliato'
//   motivo: frase breve;  avviso: consiglio di sicurezza (o null)
export function valutaSpiaggia(spiaggia, { velocita, raffiche, direzione, onda }) {
  const da = provenienza(spiaggia, direzione)
  const v = velocita
  const h = onda
  let livello
  if ((h == null || h < 0.4) && (v < 12 || (da === 'terra' && v < 30))) livello = 'ottimo'
  else if ((h == null || h < 0.8) && (v < 20 || (da !== 'mare' && v < 35))) livello = 'buono'
  else if ((h == null || h < 1.25) && v < 40 && !(da === 'mare' && v >= 29)) livello = 'mosso'
  else livello = 'sconsigliato'

  const nome = vento(direzione).nome
  let motivo
  if (v < 6) motivo = 'Vento quasi assente'
  else if (da === 'terra') motivo = `${nome} da terra: costa riparata`
  else if (da === 'mare') motivo = `${nome} dal mare: onde verso riva`
  else motivo = `${nome} di lato alla costa`
  // mare mosso con poco vento: è l'onda lunga arrivata da lontano ("mare lungo")
  if ((livello === 'mosso' || livello === 'sconsigliato') && v < 20 && h != null) {
    motivo += `, ma onda lunga di ${h.toLocaleString('it-IT', { maximumFractionDigits: 1 })} m`
  }

  let avviso = null
  if (da === 'terra' && (v >= 20 || raffiche >= 35)) {
    avviso = 'Vento da terra sostenuto: il mare sembra calmo ma spinge al largo materassini, canoe e pedalò.'
  } else if (livello === 'sconsigliato') {
    avviso = 'Mare formato: attenzione alle correnti e rispetta le bandiere dei bagnini.'
  }
  return { livello, motivo, avviso, da }
}

export const NOMI_LIVELLO = {
  ottimo: 'Ottimo',
  buono: 'Buono',
  mosso: 'Mosso',
  sconsigliato: 'Sconsigliato'
}
const ORDINE_LIVELLO = { ottimo: 0, buono: 1, mosso: 2, sconsigliato: 3 }
export const confrontaLivello = (a, b) => ORDINE_LIVELLO[a] - ORDINE_LIVELLO[b]

// ---------------------------------------------------------------------------
// Richieste a Open-Meteo
// ---------------------------------------------------------------------------
async function leggiJson(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

// Previsioni per una località: condizioni attuali + 7 giorni, e il mare (se è sulla costa)
export async function previsioni({ lat, lon }) {
  const p = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    timezone: FUSO,
    forecast_days: 7,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max,sunrise,sunset'
  })
  const m = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    timezone: FUSO,
    forecast_days: 7,
    current: 'wave_height,sea_surface_temperature',
    daily: 'wave_height_max'
  })
  const [meteo, mare] = await Promise.all([
    leggiJson(`${API_METEO}?${p}`),
    leggiJson(`${API_MARE}?${m}`).catch(() => null) // nell'entroterra il mare non c'è
  ])
  return { meteo, mare }
}

// Vento e onde orari per tutte le spiagge (una sola richiesta per tipo: Open-Meteo accetta
// più coordinate separate da virgola e risponde con un elenco nello stesso ordine)
export async function ventoSpiagge() {
  const lat = SPIAGGE.map((s) => s.lat).join(',')
  const lon = SPIAGGE.map((s) => s.lon).join(',')
  const p = new URLSearchParams({
    latitude: lat, longitude: lon, timezone: FUSO, forecast_days: 3,
    hourly: 'wind_speed_10m,wind_direction_10m,wind_gusts_10m'
  })
  const m = new URLSearchParams({
    latitude: lat, longitude: lon, timezone: FUSO, forecast_days: 3,
    hourly: 'wave_height'
  })
  const [meteo, mare] = await Promise.all([
    leggiJson(`${API_METEO}?${p}`),
    leggiJson(`${API_MARE}?${m}`).catch(() => null)
  ])
  return { meteo: [].concat(meteo), mare: mare ? [].concat(mare) : null }
}

// I dati di una spiaggia a una certa ora ("2026-07-14T10:00")
export function datiOra(dati, i, ora) {
  const h = dati.meteo[i]?.hourly
  if (!h) return null
  const k = h.time.indexOf(ora)
  if (k < 0) return null
  const onde = dati.mare?.[i]?.hourly
  const ko = onde ? onde.time.indexOf(ora) : -1
  return {
    velocita: h.wind_speed_10m[k],
    raffiche: h.wind_gusts_10m[k],
    direzione: h.wind_direction_10m[k],
    onda: ko >= 0 ? onde.wave_height[ko] : null
  }
}
