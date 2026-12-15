// Dati di esempio: aggiungi, modifica o sostituisci le mete qui.
// In futuro questi dati potrebbero arrivare da un file JSON o da un'API.

export const categorie = [
  { id: 'tutte', nome: 'Tutte' },
  { id: 'citta', nome: 'Città d\'arte' },
  { id: 'mare', nome: 'Mare' },
  { id: 'natura', nome: 'Natura' },
  { id: 'borghi', nome: 'Borghi' }
]

export const mete = [
  {
    id: 'palermo',
    nome: 'Palermo',
    provincia: 'PA',
    categoria: 'citta',
    emoji: '🕌',
    colore: '#b45309',
    descrizione: 'Il capoluogo, con l\'itinerario arabo-normanno patrimonio UNESCO, i mercati storici e il cibo di strada.',
    daNonPerdere: ['Cappella Palatina', 'Mercato di Ballarò', 'Cattedrale']
  },
  {
    id: 'taormina',
    nome: 'Taormina',
    provincia: 'ME',
    categoria: 'borghi',
    emoji: '🏛️',
    colore: '#be123c',
    descrizione: 'Arroccata sul mare con vista sull\'Etna, è famosa per il Teatro Antico e Corso Umberto.',
    daNonPerdere: ['Teatro Antico', 'Isola Bella', 'Giardini della Villa Comunale']
  },
  {
    id: 'etna',
    nome: 'Etna',
    provincia: 'CT',
    categoria: 'natura',
    emoji: '🌋',
    colore: '#7f1d1d',
    descrizione: 'Il vulcano attivo più alto d\'Europa: escursioni ai crateri, boschi e cantine sulle pendici.',
    daNonPerdere: ['Crateri Silvestri', 'Rifugio Sapienza', 'Degustazione di Etna DOC']
  },
  {
    id: 'agrigento',
    nome: 'Valle dei Templi',
    provincia: 'AG',
    categoria: 'citta',
    emoji: '🏺',
    colore: '#a16207',
    descrizione: 'Uno dei parchi archeologici più grandi del Mediterraneo, con templi dorici ben conservati.',
    daNonPerdere: ['Tempio della Concordia', 'Giardino della Kolymbetra', 'Scala dei Turchi']
  },
  {
    id: 'san-vito',
    nome: 'San Vito Lo Capo',
    provincia: 'TP',
    categoria: 'mare',
    emoji: '🏖️',
    colore: '#0e7490',
    descrizione: 'Spiaggia di sabbia bianca e acqua turchese, a due passi dalla Riserva dello Zingaro.',
    daNonPerdere: ['Riserva dello Zingaro', 'Cous Cous Fest', 'Tonnara del Secco']
  },
  {
    id: 'noto',
    nome: 'Noto',
    provincia: 'SR',
    categoria: 'borghi',
    emoji: '⛪',
    colore: '#c2410c',
    descrizione: 'La capitale del barocco siciliano, con palazzi in pietra dorata e la celebre Infiorata.',
    daNonPerdere: ['Cattedrale di San Nicolò', 'Palazzo Nicolaci', 'Riserva di Vendicari']
  },
  {
    id: 'eolie',
    nome: 'Isole Eolie',
    provincia: 'ME',
    categoria: 'mare',
    emoji: '⛵',
    colore: '#1d4ed8',
    descrizione: 'Sette isole vulcaniche tra mare cristallino, terme naturali e lo spettacolo di Stromboli.',
    daNonPerdere: ['Stromboli di notte', 'Vulcano', 'Salina e la malvasia']
  },
  {
    id: 'madonie',
    nome: 'Parco delle Madonie',
    provincia: 'PA',
    categoria: 'natura',
    emoji: '🌲',
    colore: '#15803d',
    descrizione: 'Montagne, faggete e borghi medievali a un\'ora da Palermo, ideali per trekking.',
    daNonPerdere: ['Piano Battaglia', 'Castelbuono', 'Petralia Soprana']
  }
]
