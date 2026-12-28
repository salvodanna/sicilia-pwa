// Come muoversi in Sicilia: compagnie di trasporto e isole minori.
// Le "province" dicono in quali zone ogni compagnia ha linee: è un'indicazione per orientarsi,
// non l'elenco delle corse (orari e fermate vanno sempre verificati sul sito della compagnia).
// Siti controllati il 2026-12-28. In futuro: orari letti dai siti (scraping), vedi CLAUDE.md.
//
// Orari: `orari` = pagina con gli orari (o la ricerca delle corse) della compagnia;
// `orariLocalita` = pagine per località (comune scritto come in comuni_sicilia.json):
// Interbus e Segesta hanno una pagina con le partenze da ogni località, Cuffaro una per tratta.

const TUTTE = ['Agrigento', 'Caltanissetta', 'Catania', 'Enna', 'Messina', 'Palermo', 'Ragusa', 'Siracusa', 'Trapani']

export const COMPAGNIE_BUS = [
  {
    nome: 'AST – Azienda Siciliana Trasporti', url: 'https://www.astsicilia.it/', province: TUTTE,
    // il motore degli orari di AST risponde solo in http, sulla porta 8080
    orari: 'http://www.aziendasicilianatrasporti.it:8080/',
    nota: 'Autobus regionali in tutta l\'isola, anche verso i paesi più piccoli.'
  },
  {
    nome: 'SAIS Autolinee', url: 'https://www.saisautolinee.it/',
    orari: 'https://www.saisautolinee.it/sais-autolinee-orari',
    province: ['Palermo', 'Catania', 'Messina', 'Enna', 'Caltanissetta', 'Agrigento', 'Siracusa'],
    nota: 'Linee veloci tra le città principali e gli aeroporti di Palermo e Catania.'
  },
  {
    nome: 'SAIS Trasporti', url: 'https://saistrasporti.it/',
    orari: 'https://prod.saistrasporti.com/saistpl/it/booking',
    province: ['Palermo', 'Agrigento', 'Caltanissetta', 'Catania', 'Enna'],
    nota: 'Collegamenti con Agrigento e l\'entroterra.'
  },
  {
    nome: 'Interbus – Etna Trasporti', url: 'https://www.interbus.it/',
    province: ['Catania', 'Messina', 'Siracusa', 'Ragusa', 'Enna', 'Caltanissetta', 'Palermo'],
    orari: 'https://www.interbus.it/',
    orariLocalita: {
      Acireale: 'https://www.interbus.it/acireale/',
      Adrano: 'https://www.interbus.it/adrano/',
      Agira: 'https://www.interbus.it/agira/',
      Aidone: 'https://www.interbus.it/aidone/',
      Avola: 'https://www.interbus.it/avola/',
      Biancavilla: 'https://www.interbus.it/biancavilla/',
      Bronte: 'https://www.interbus.it/bronte/',
      Butera: 'https://www.interbus.it/butera/',
      Caltagirone: 'https://www.interbus.it/caltagirone/',
      Caltanissetta: 'https://www.interbus.it/caltanissetta/',
      Castelmola: 'https://www.interbus.it/castelmola/',
      Catania: 'https://www.interbus.it/catania/',
      Enna: 'https://www.interbus.it/enna/',
      Gela: 'https://www.interbus.it/gela/',
      'Giardini-Naxos': 'https://www.interbus.it/giardini-naxos/',
      'Giardini Naxos': 'https://www.interbus.it/giardini-naxos/',
      Giarre: 'https://www.interbus.it/giarre/',
      Leonforte: 'https://www.interbus.it/leonforte/',
      Marzamemi: 'https://www.interbus.it/marzamemi/',
      Messina: 'https://www.interbus.it/messina/',
      'Militello in Val di Catania': 'https://www.interbus.it/militello/',
      Mistretta: 'https://www.interbus.it/mistretta/',
      Nicosia: 'https://www.interbus.it/nicosia/',
      Niscemi: 'https://www.interbus.it/niscemi/',
      Noto: 'https://www.interbus.it/noto/',
      Pachino: 'https://www.interbus.it/pachino/',
      Palermo: 'https://www.interbus.it/palermo/',
      Paternò: 'https://www.interbus.it/paterno/',
      'Piazza Armerina': 'https://www.interbus.it/piazza-armerina/',
      'Portopalo di Capo Passero': 'https://www.interbus.it/portopalo/',
      Siracusa: 'https://www.interbus.it/siracusa/',
      Taormina: 'https://www.interbus.it/taormina/',
      Vittoria: 'https://www.interbus.it/vittoria/',
      'Aeroporto di Catania (Fontanarossa)': 'https://www.interbus.it/aeroporto-catania/',
    },
    nota: 'Costa ionica (Catania, Taormina, Messina, Siracusa, Noto), aeroporto di Catania e entroterra fino a Caltagirone, Piazza Armerina ed Enna. Etna Trasporti è dello stesso gruppo.'
  },
  {
    nome: 'Segesta Autolinee', url: 'https://www.segesta.it/', province: ['Palermo', 'Trapani'],
    orari: 'https://www.segesta.it/',
    orariLocalita: {
      Palermo: 'https://www.segesta.it/palermo/',
      Trapani: 'https://www.segesta.it/trapani/',
      Alcamo: 'https://www.segesta.it/alcamo/',
      Partinico: 'https://www.segesta.it/partinico/',
      Terrasini: 'https://www.segesta.it/terrasini/',
      Balestrate: 'https://www.segesta.it/balestrate/',
      'Aeroporto di Palermo (Punta Raisi)': 'https://www.segesta.it/aeroporto-palermo/',
    },
    nota: 'Palermo – Trapani e la provincia di Trapani.'
  },
  {
    nome: 'Autoservizi Cuffaro', url: 'https://www.cuffaro.info/', province: ['Palermo', 'Agrigento'],
    orari: 'https://www.cuffaro.info/orari-autoservizi-cuffaro.html',
    // pagine per tratta, da Palermo: la località è l'altro capolinea
    orariLocalita: {
      Agrigento: 'https://www.cuffaro.info/orari-autobus-palermo-agrigento.html',
      Canicattì: 'https://www.cuffaro.info/orari-autobus-palermo-agrigento-canicatti.html',
      Castrofilippo: 'https://www.cuffaro.info/orari-autobus-palermo-agrigento-castrofilippo.html',
      Favara: 'https://www.cuffaro.info/orari-autobus-palermo-agrigento-favara.html',
      Grotte: 'https://www.cuffaro.info/orari-autobus-palermo-agrigento-grotte.html',
      Racalmuto: 'https://www.cuffaro.info/orari-autobus-palermo-agrigento-racalmuto.html',
      Aragona: 'https://www.cuffaro.info/orari-autobus-palermo-aragona.html',
      Raffadali: 'https://www.cuffaro.info/orari-autobus-palermo-raffadali.html',
      'Santa Elisabetta': 'https://www.cuffaro.info/orari-autobus-palermo-santaelisabetta.html',
    },
    nota: 'Palermo – Agrigento.'
  },
  {
    nome: 'Autolinee Lumia', url: 'https://autolineelumia.com/', province: ['Agrigento', 'Trapani'],
    // orari nella ricerca delle corse del negozio online
    orari: 'https://shop.bigosolutions.it/autolineelumia/?lang=it',
    nota: 'Agrigento, Sciacca, Mazara del Vallo, Marsala e Trapani.'
  },
  {
    nome: 'Giuntabus', url: 'https://giuntabus.com/', province: ['Messina'],
    orari: 'https://giuntabus.com/messina-milazzo/',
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
    orari: 'https://www.trenitalia.com/it/regionale/sicilia.html',
    nota: 'Treni sulle linee costiere e tra i capoluoghi; non tutti i paesi hanno una stazione.'
  },
  {
    nome: 'Ferrovia Circumetnea', url: 'https://www.circumetnea.it/', province: ['Catania'],
    orari: 'https://www.circumetnea.it/le-nostre-linee/',
    nota: 'Il treno che gira intorno all\'Etna e la metropolitana di Catania.'
  }
]

export const NAVI = [
  {
    nome: 'Liberty Lines', url: 'https://www.libertylines.it/',
    orari: 'https://www.libertylines.it/orari-tariffe/',
    nota: 'Aliscafi per Eolie, Egadi, Ustica, Pelagie e Pantelleria.'
  },
  {
    // il sito di Siremar ora rimanda a Caronte & Tourist Isole Minori
    nome: 'Siremar', url: 'https://www.carontetourist.it/it/isole-sicilia',
    orari: 'https://www.carontetourist.it/it/isole-sicilia/orari',
    nota: 'Traghetti (anche con l\'auto) per le isole minori.'
  },
  {
    nome: 'Caronte & Tourist', url: 'https://www.carontetourist.it/',
    orari: 'https://www.carontetourist.it/it/stretto-messina/orari',
    nota: 'Stretto di Messina e collegamenti con le isole.'
  }
]

export const AEROPORTI = [
  { nome: 'Aeroporto di Palermo', url: 'https://www.aeroportodipalermo.it/' },
  { nome: 'Aeroporto di Catania', url: 'https://www.aeroporto.catania.it/' },
  { nome: 'Aeroporto di Trapani Birgi', url: 'https://www.airgest.it/' },
  { nome: 'Aeroporto di Comiso', url: 'https://www.aeroportodicomiso.eu/' }
]

// Porti e aeroporti, sceglibili come partenza o arrivo in "Come muoversi" oltre ai comuni.
// `cerca` = testo per Google Maps (più preciso del nome); `comune` per le isole minori;
// `sito` = sito dello scalo; `navette` = collegamenti con la città.
export const PORTI_AEROPORTI = [
  {
    nome: 'Aeroporto di Palermo (Punta Raisi)', tipo: 'aeroporto', provincia: 'Palermo', comune: 'Cinisi',
    lat: 38.1759, lon: 13.091, cerca: 'Aeroporto Falcone Borsellino, Cinisi', sito: 'https://www.aeroportodipalermo.it/',
    navette: [
      { nome: 'Prestia e Comandè', url: 'https://www.prestiaecomande.it/', orari: 'https://www.prestiaecomande.it/orari-e-linee/', nota: 'Navetta aeroporto – centro di Palermo e stazione centrale, ogni 30 minuti.' },
      { nome: 'Trenitalia – Trinacria Express', url: 'https://www.trenitalia.com/', orari: 'https://www.trenitalia.com/it/regionale/sicilia.html', nota: 'Treno dalla stazione dell\'aeroporto a Palermo Centrale.' }
    ]
  },
  {
    nome: 'Aeroporto di Catania (Fontanarossa)', tipo: 'aeroporto', provincia: 'Catania', comune: 'Catania',
    lat: 37.4668, lon: 15.0664, cerca: 'Aeroporto di Catania Fontanarossa', sito: 'https://www.aeroporto.catania.it/',
    navette: [
      { nome: 'AMTS – Alibus', url: 'https://www.amts.ct.it/', orari: 'https://www.amts.ct.it/alibus', nota: 'Autobus aeroporto – centro di Catania, stazione e porto.' }
    ]
  },
  {
    nome: 'Aeroporto di Trapani (Birgi)', tipo: 'aeroporto', provincia: 'Trapani', comune: 'Trapani',
    lat: 37.9114, lon: 12.488, cerca: 'Aeroporto di Trapani Birgi', sito: 'https://www.airgest.it/'
  },
  {
    nome: 'Aeroporto di Comiso', tipo: 'aeroporto', provincia: 'Ragusa', comune: 'Comiso',
    lat: 36.9946, lon: 14.6072, cerca: 'Aeroporto di Comiso Pio La Torre', sito: 'https://www.aeroportodicomiso.eu/'
  },
  {
    nome: 'Aeroporto di Lampedusa', tipo: 'aeroporto', provincia: 'Agrigento', comune: 'Lampedusa e Linosa',
    lat: 35.4979, lon: 12.6181, cerca: 'Aeroporto di Lampedusa', sito: 'https://aeroportodilampedusa.it/'
  },
  {
    nome: 'Aeroporto di Pantelleria', tipo: 'aeroporto', provincia: 'Trapani', comune: 'Pantelleria',
    lat: 36.8165, lon: 11.9689, cerca: 'Aeroporto di Pantelleria', sito: 'https://www.aeroportodipantelleria.it/'
  },
  { nome: 'Porto di Palermo', tipo: 'porto', provincia: 'Palermo', comune: 'Palermo', lat: 38.1286, lon: 13.3683, cerca: 'Porto di Palermo, Stazione Marittima' },
  { nome: 'Porto di Catania', tipo: 'porto', provincia: 'Catania', comune: 'Catania', lat: 37.498, lon: 15.095, cerca: 'Porto di Catania' },
  { nome: 'Porto di Messina', tipo: 'porto', provincia: 'Messina', comune: 'Messina', lat: 38.196, lon: 15.56, cerca: 'Porto di Messina, Stazione Marittima' },
  { nome: 'Porto di Milazzo', tipo: 'porto', provincia: 'Messina', comune: 'Milazzo', lat: 38.221, lon: 15.241, cerca: 'Porto di Milazzo' },
  { nome: 'Porto di Trapani', tipo: 'porto', provincia: 'Trapani', comune: 'Trapani', lat: 38.014, lon: 12.508, cerca: 'Porto di Trapani, Stazione Marittima' },
  { nome: 'Porto di Marsala', tipo: 'porto', provincia: 'Trapani', comune: 'Marsala', lat: 37.788, lon: 12.432, cerca: 'Porto di Marsala' },
  { nome: 'Porto di Porto Empedocle', tipo: 'porto', provincia: 'Agrigento', comune: 'Porto Empedocle', lat: 37.286, lon: 13.526, cerca: 'Porto di Porto Empedocle' },
  { nome: 'Porto di Siracusa', tipo: 'porto', provincia: 'Siracusa', comune: 'Siracusa', lat: 37.06, lon: 15.288, cerca: 'Porto Grande di Siracusa' },
  { nome: 'Porto di Pozzallo', tipo: 'porto', provincia: 'Ragusa', comune: 'Pozzallo', lat: 36.72, lon: 14.847, cerca: 'Porto di Pozzallo' },
  { nome: 'Porto di Termini Imerese', tipo: 'porto', provincia: 'Palermo', comune: 'Termini Imerese', lat: 37.987, lon: 13.702, cerca: 'Porto di Termini Imerese' },
  { nome: 'Porto di Lipari', tipo: 'porto', provincia: 'Messina', comune: 'Lipari', lat: 38.465, lon: 14.959, cerca: 'Porto di Lipari, Marina Corta' }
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
  // per porti e aeroporti conta il comune in cui si trovano (es. Aeroporto di Lampedusa)
  const a = luogo && (ISOLE[luogo.nome] ?? ISOLE[luogo.comune])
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

// Il testo da dare a Google Maps: per porti e aeroporti il nome preciso dello scalo
const luogoPerMaps = (l) => `${l.cerca ?? l.nome}, Sicilia, Italia`

// Link a Google Maps con partenza e arrivo già scritti (mezzi pubblici o auto)
export const linkPercorso = (partenza, arrivo, modo) =>
  'https://www.google.com/maps/dir/?api=1&' + new URLSearchParams({
    origin: luogoPerMaps(partenza),
    destination: luogoPerMaps(arrivo),
    travelmode: modo
  })

// Link agli orari di una compagnia per la tratta scelta: prima le pagine delle località
// di partenza e arrivo (se la compagnia le ha), poi la pagina generale degli orari.
// [{ testo, url }]
export function linkOrari(c, partenza, arrivo) {
  const link = []
  const cuffaro = c.nome.startsWith('Autoservizi Cuffaro')
  for (const luogo of [partenza, arrivo]) {
    const url = luogo && c.orariLocalita?.[luogo.nome]
    if (url && !link.some((l) => l.url === url)) {
      const da = luogo.nome.startsWith('Aeroporto') ? "dall'aeroporto" : `da ${luogo.nome}`
      link.push({ testo: cuffaro ? `Orari Palermo – ${luogo.nome}` : `Partenze ${da}`, url })
    }
  }
  if (c.orari && !link.some((l) => l.url === c.orari)) {
    link.push({ testo: link.length ? 'Tutti gli orari' : 'Orari', url: c.orari })
  }
  return link
}
