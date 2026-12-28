// Come muoversi in Sicilia: compagnie di trasporto e isole minori.
// Le "province" dicono in quali zone ogni compagnia ha linee: è un'indicazione per orientarsi,
// non l'elenco delle corse (orari e fermate vanno sempre verificati sul sito della compagnia).
// Siti controllati il 2026-12-28. In futuro: orari letti dai siti (scraping), vedi CLAUDE.md.

const TUTTE = ['Agrigento', 'Caltanissetta', 'Catania', 'Enna', 'Messina', 'Palermo', 'Ragusa', 'Siracusa', 'Trapani']

export const COMPAGNIE_BUS = [
  {
    nome: 'AST – Azienda Siciliana Trasporti', url: 'https://www.aziendasicilianatrasporti.it/', province: TUTTE,
    nota: 'Autobus regionali in tutta l\'isola, anche verso i paesi più piccoli.'
  },
  {
    nome: 'SAIS Autolinee', url: 'https://www.saisautolinee.it/',
    province: ['Palermo', 'Catania', 'Messina', 'Enna', 'Caltanissetta', 'Agrigento', 'Siracusa'],
    nota: 'Linee veloci tra le città principali e gli aeroporti di Palermo e Catania.'
  },
  {
    nome: 'SAIS Trasporti', url: 'https://www.saistrasporti.it/',
    province: ['Palermo', 'Agrigento', 'Caltanissetta', 'Catania', 'Enna'],
    nota: 'Collegamenti con Agrigento e l\'entroterra.'
  },
  {
    nome: 'Interbus', url: 'https://www.interbus.it/',
    province: ['Catania', 'Messina', 'Siracusa', 'Ragusa', 'Enna'],
    nota: 'Costa ionica: Catania, Taormina, Messina, Siracusa e Noto.'
  },
  {
    nome: 'Etna Trasporti', url: 'https://www.etnatrasporti.it/',
    province: ['Catania', 'Ragusa', 'Siracusa', 'Enna', 'Caltanissetta'],
    nota: 'Da Catania e dall\'aeroporto verso Caltagirone, Piazza Armerina, Gela e Ragusa.'
  },
  {
    nome: 'Segesta Autolinee', url: 'https://www.segesta.it/', province: ['Palermo', 'Trapani'],
    nota: 'Palermo – Trapani e la provincia di Trapani.'
  },
  {
    nome: 'Autoservizi Cuffaro', url: 'https://www.cuffaro.info/', province: ['Palermo', 'Agrigento'],
    nota: 'Palermo – Agrigento.'
  },
  {
    nome: 'Autolinee Lumia', url: 'https://autolineelumia.com/', province: ['Agrigento', 'Trapani'],
    nota: 'Agrigento, Sciacca, Mazara del Vallo, Marsala e Trapani.'
  },
  {
    nome: 'Giuntabus', url: 'https://giuntabus.com/', province: ['Messina'],
    nota: 'Messina – Milazzo, il porto per le Isole Eolie.'
  },
  {
    nome: 'FlixBus', url: 'https://www.flixbus.it/', province: TUTTE, lunga: true,
    nota: 'Lunga percorrenza tra le città principali e verso il resto d\'Italia.'
  }
]

export const TRENI = [
  {
    nome: 'Trenitalia – Regionale Sicilia', url: 'https://www.trenitalia.com/', province: TUTTE,
    nota: 'Treni sulle linee costiere e tra i capoluoghi; non tutti i paesi hanno una stazione.'
  },
  {
    nome: 'Ferrovia Circumetnea', url: 'https://www.circumetnea.it/', province: ['Catania'],
    nota: 'Il treno che gira intorno all\'Etna e la metropolitana di Catania.'
  }
]

export const NAVI = [
  {
    nome: 'Liberty Lines', url: 'https://www.libertylines.it/',
    nota: 'Aliscafi per Eolie, Egadi, Ustica, Pelagie e Pantelleria.'
  },
  {
    nome: 'Siremar', url: 'https://www.siremar.it/',
    nota: 'Traghetti (anche con l\'auto) per le isole minori.'
  },
  {
    nome: 'Caronte & Tourist', url: 'https://www.carontetourist.it/',
    nota: 'Stretto di Messina e collegamenti con le isole.'
  }
]

export const AEROPORTI = [
  { nome: 'Aeroporto di Palermo', url: 'https://www.aeroportodipalermo.it/' },
  { nome: 'Aeroporto di Catania', url: 'https://www.aeroporto.catania.it/' },
  { nome: 'Aeroporto di Trapani Birgi', url: 'https://www.airgest.it/' },
  { nome: 'Aeroporto di Comiso', url: 'https://www.aeroportodicomiso.eu/' }
]

// Isole minori: dove ci si imbarca e se c'è un aeroporto sull'isola
const ARCIPELAGHI = {
  Eolie: {
    imbarchi: 'Milazzo (tutto l\'anno), Messina e, d\'estate, Palermo',
    volo: null
  },
  Egadi: { imbarchi: 'Trapani e, d\'estate, Marsala', volo: null },
  Ustica: { imbarchi: 'Palermo', volo: null },
  Pelagie: {
    imbarchi: 'Porto Empedocle (traghetto notturno)',
    volo: 'voli per Lampedusa da Palermo, Catania e, d\'estate, da altre città'
  },
  Pantelleria: {
    imbarchi: 'Trapani',
    volo: 'voli per Pantelleria da Trapani, Palermo e Catania'
  }
}
const ISOLE = {
  Lipari: 'Eolie', Vulcano: 'Eolie', Stromboli: 'Eolie', Panarea: 'Eolie', Salina: 'Eolie',
  'Santa Marina Salina': 'Eolie', Malfa: 'Eolie', Leni: 'Eolie', Filicudi: 'Eolie', Alicudi: 'Eolie',
  'Isole Eolie': 'Eolie', Eolie: 'Eolie',
  Favignana: 'Egadi', Levanzo: 'Egadi', Marettimo: 'Egadi', 'Isole Egadi': 'Egadi', Egadi: 'Egadi',
  Ustica: 'Ustica',
  Lampedusa: 'Pelagie', Linosa: 'Pelagie', 'Lampedusa e Linosa': 'Pelagie', Pelagie: 'Pelagie',
  'Isole Pelagie': 'Pelagie',
  Pantelleria: 'Pantelleria'
}

// { nome: 'Eolie', imbarchi, volo } se il luogo è su un'isola minore, altrimenti null
export function isolaDi(luogo) {
  const a = luogo && ISOLE[luogo.nome]
  return a ? { nome: a, ...ARCIPELAGHI[a] } : null
}

// Le compagnie di un elenco divise in: collegano le due province / ne servono una sola
export function compagniePer(elenco, partenza, arrivo) {
  const tutte = elenco.filter((c) => c.province.includes(partenza.provincia) || c.province.includes(arrivo.provincia))
  return {
    entrambe: tutte.filter((c) => c.province.includes(partenza.provincia) && c.province.includes(arrivo.provincia)),
    una: tutte.filter((c) => !(c.province.includes(partenza.provincia) && c.province.includes(arrivo.provincia)))
  }
}

// Stima su strada: la strada è in media ~1,3 volte la linea d'aria; velocità media 65 km/h
export function stimaStrada(km) {
  const strada = km * 1.3
  const minuti = Math.round((strada / 65) * 60 / 5) * 5
  return { km: Math.round(strada), minuti }
}

export const testoDurata = (minuti) => {
  if (minuti < 60) return `${Math.max(5, minuti)} min`
  const h = Math.floor(minuti / 60)
  const m = minuti % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

// Link a Google Maps con partenza e arrivo già scritti (mezzi pubblici o auto)
export const linkPercorso = (partenza, arrivo, modo) =>
  'https://www.google.com/maps/dir/?api=1&' + new URLSearchParams({
    origin: `${partenza.nome}, Sicilia, Italia`,
    destination: `${arrivo.nome}, Sicilia, Italia`,
    travelmode: modo
  })
