// Le destinazioni della sezione "Destinazioni": aggiungi, modifica o togli le mete qui.
//
// Per ogni meta:
//   comuni  i comuni (scritti come in scripts/comuni_sicilia.json) di cui mostrare gli eventi
//           nella scheda: una città ne ha uno, una zona (Etna, Eolie, Madonie) più di uno
//   wiki    titolo della pagina di Wikipedia in italiano da cui prendere la foto
//   foto    (facoltativo) un file preciso di Wikimedia Commons, se quella di Wikipedia non va bene
// Dopo aver aggiunto una meta, scarica la sua foto con:  python scripts/foto_mete.py

export const categorie = [
  { id: 'tutte', nome: 'Tutte' },
  { id: 'citta', nome: "Città d'arte" },
  { id: 'mare', nome: 'Mare' },
  { id: 'natura', nome: 'Natura' },
  { id: 'borghi', nome: 'Borghi' }
]

export const PROVINCE = {
  AG: 'Agrigento', CL: 'Caltanissetta', CT: 'Catania', EN: 'Enna', ME: 'Messina',
  PA: 'Palermo', RG: 'Ragusa', SR: 'Siracusa', TP: 'Trapani'
}

export const mete = [
  {
    id: 'palermo',
    nome: 'Palermo',
    provincia: 'PA',
    categoria: 'citta',
    emoji: '🕌',
    colore: '#b45309',
    descrizione: "Il capoluogo, con l'itinerario arabo-normanno patrimonio UNESCO, i mercati storici e il cibo di strada.",
    daNonPerdere: ['Cappella Palatina', 'Mercato di Ballarò', 'Cattedrale'],
    comuni: ['Palermo'],
    wiki: 'Palermo'
  },
  {
    id: 'catania',
    nome: 'Catania',
    provincia: 'CT',
    categoria: 'citta',
    emoji: '🐘',
    colore: '#9a3412',
    descrizione: "Città barocca ai piedi dell'Etna, con il Duomo di Sant'Agata, la Pescheria e via Etnea.",
    daNonPerdere: ["Piazza Duomo e la Fontana dell'Elefante", 'La Pescheria', 'Castello Ursino'],
    comuni: ['Catania'],
    wiki: 'Catania'
  },
  {
    id: 'siracusa',
    nome: 'Siracusa',
    provincia: 'SR',
    categoria: 'citta',
    emoji: '🏛️',
    colore: '#0369a1',
    descrizione: "L'isola di Ortigia, il Teatro Greco e la Fonte Aretusa: quasi tremila anni di storia sul mare.",
    daNonPerdere: ['Isola di Ortigia', 'Parco archeologico della Neapolis', 'Fonte Aretusa'],
    comuni: ['Siracusa'],
    wiki: 'Siracusa'
  },
  {
    id: 'messina',
    nome: 'Messina',
    provincia: 'ME',
    categoria: 'citta',
    emoji: '⛴️',
    colore: '#1e40af',
    descrizione: "La porta della Sicilia sullo Stretto, con il Duomo e il grande orologio astronomico.",
    daNonPerdere: ['Orologio astronomico del Duomo', 'Museo regionale', 'Laghi di Ganzirri'],
    comuni: ['Messina'],
    wiki: 'Messina'
  },
  {
    id: 'agrigento',
    nome: 'Agrigento',
    provincia: 'AG',
    categoria: 'citta',
    emoji: '🏺',
    colore: '#a16207',
    descrizione: 'La Valle dei Templi, uno dei parchi archeologici più grandi del Mediterraneo, con templi dorici ben conservati.',
    daNonPerdere: ['Tempio della Concordia', 'Giardino della Kolymbetra', 'Scala dei Turchi'],
    comuni: ['Agrigento'],
    wiki: 'Valle dei Templi'
  },
  {
    id: 'trapani',
    nome: 'Trapani',
    provincia: 'TP',
    categoria: 'mare',
    emoji: '⚓',
    colore: '#0e7490',
    descrizione: 'Città di mare tra saline e mulini a vento, punto di partenza per le isole Egadi.',
    daNonPerdere: ['Riserva delle Saline', 'Centro storico', 'Traghetti per Favignana'],
    comuni: ['Trapani'],
    wiki: 'Trapani'
  },
  {
    id: 'ragusa',
    nome: 'Ragusa',
    provincia: 'RG',
    categoria: 'borghi',
    emoji: '⛪',
    colore: '#b45309',
    descrizione: 'Ragusa Ibla, gioiello del barocco del Val di Noto patrimonio UNESCO.',
    daNonPerdere: ['Ragusa Ibla', 'Duomo di San Giorgio', 'Giardino Ibleo'],
    comuni: ['Ragusa'],
    wiki: 'Ragusa Ibla'
  },
  {
    id: 'enna',
    nome: 'Enna',
    provincia: 'EN',
    categoria: 'borghi',
    emoji: '🏰',
    colore: '#57534e',
    descrizione: "Il capoluogo di provincia più alto d'Italia, con il Castello di Lombardia e la vista su tutta l'isola.",
    daNonPerdere: ['Castello di Lombardia', 'Torre di Federico II', 'Lago di Pergusa'],
    comuni: ['Enna'],
    wiki: 'Castello di Lombardia'
  },
  {
    id: 'caltanissetta',
    nome: 'Caltanissetta',
    provincia: 'CL',
    categoria: 'citta',
    emoji: '🕯️',
    colore: '#78350f',
    descrizione: 'Nel cuore della Sicilia, tra palazzi storici e i suggestivi riti della Settimana Santa.',
    daNonPerdere: ['Cattedrale di Santa Maria La Nova', 'Castello di Pietrarossa', 'Riti della Settimana Santa'],
    comuni: ['Caltanissetta'],
    wiki: 'Caltanissetta'
  },
  {
    id: 'taormina',
    nome: 'Taormina',
    provincia: 'ME',
    categoria: 'borghi',
    emoji: '🎭',
    colore: '#be123c',
    descrizione: "Arroccata sul mare con vista sull'Etna, è famosa per il Teatro Antico e Corso Umberto.",
    daNonPerdere: ['Teatro Antico', 'Isola Bella', 'Giardini della Villa Comunale'],
    comuni: ['Taormina'],
    wiki: 'Teatro antico di Taormina'
  },
  {
    id: 'cefalu',
    nome: 'Cefalù',
    provincia: 'PA',
    categoria: 'mare',
    emoji: '🏖️',
    colore: '#0f766e',
    descrizione: 'Borgo marinaro con il Duomo arabo-normanno, la spiaggia sotto il centro storico e la Rocca.',
    daNonPerdere: ['Duomo di Cefalù', 'La Rocca', 'Lavatoio medievale'],
    comuni: ['Cefalù'],
    wiki: 'Cefalù'
  },
  {
    id: 'monreale',
    nome: 'Monreale',
    provincia: 'PA',
    categoria: 'citta',
    emoji: '✨',
    colore: '#a16207',
    descrizione: "Il Duomo con i mosaici dorati e il chiostro benedettino, affacciato sulla Conca d'Oro.",
    daNonPerdere: ['Duomo di Monreale', 'Chiostro dei Benedettini', "Belvedere sulla Conca d'Oro"],
    comuni: ['Monreale'],
    wiki: 'Duomo di Monreale'
  },
  {
    id: 'noto',
    nome: 'Noto',
    provincia: 'SR',
    categoria: 'borghi',
    emoji: '⛪',
    colore: '#c2410c',
    descrizione: 'La capitale del barocco siciliano, con palazzi in pietra dorata e la celebre Infiorata.',
    daNonPerdere: ['Cattedrale di San Nicolò', 'Palazzo Nicolaci', 'Riserva di Vendicari'],
    comuni: ['Noto'],
    wiki: 'Cattedrale di Noto'
  },
  {
    id: 'modica',
    nome: 'Modica',
    provincia: 'RG',
    categoria: 'borghi',
    emoji: '🍫',
    colore: '#713f12',
    descrizione: 'Barocco patrimonio UNESCO e il celebre cioccolato lavorato a freddo.',
    daNonPerdere: ['Duomo di San Giorgio', 'Cioccolato di Modica', 'Modica Alta'],
    comuni: ['Modica'],
    wiki: 'Duomo di San Giorgio (Modica)'
  },
  {
    id: 'erice',
    nome: 'Erice',
    provincia: 'TP',
    categoria: 'borghi',
    emoji: '🏯',
    colore: '#6b21a8',
    descrizione: 'Borgo medievale in cima al monte, con vista sulle Egadi e i dolci di mandorla.',
    daNonPerdere: ['Castello di Venere', 'Funivia da Trapani', 'Dolci di mandorla'],
    comuni: ['Erice'],
    wiki: 'Castello di Venere'
  },
  {
    id: 'marsala',
    nome: 'Marsala',
    provincia: 'TP',
    categoria: 'citta',
    emoji: '🍷',
    colore: '#9f1239',
    descrizione: 'La città del vino Marsala, con la laguna dello Stagnone e le saline al tramonto.',
    daNonPerdere: ['Saline dello Stagnone', 'Isola di Mozia', 'Cantine del Marsala'],
    comuni: ['Marsala'],
    wiki: 'Riserva naturale orientata Isole dello Stagnone di Marsala'
  },
  {
    id: 'sciacca',
    nome: 'Sciacca',
    provincia: 'AG',
    categoria: 'mare',
    emoji: '🏺',
    colore: '#0e7490',
    descrizione: 'Città termale e marinara, famosa per le ceramiche artistiche e il Carnevale.',
    daNonPerdere: ['Monte Kronio', 'Ceramiche artistiche', 'Carnevale di Sciacca'],
    comuni: ['Sciacca'],
    wiki: 'Sciacca'
  },
  {
    id: 'piazza-armerina',
    nome: 'Piazza Armerina',
    provincia: 'EN',
    categoria: 'borghi',
    emoji: '🖼️',
    colore: '#92400e',
    descrizione: 'Famosa nel mondo per i mosaici della Villa Romana del Casale, patrimonio UNESCO.',
    daNonPerdere: ['Villa Romana del Casale', 'Cattedrale', 'Palio dei Normanni'],
    comuni: ['Piazza Armerina'],
    wiki: 'Piazza Armerina'
  },
  {
    id: 'castelbuono',
    nome: 'Castelbuono',
    provincia: 'PA',
    categoria: 'borghi',
    emoji: '🏰',
    colore: '#166534',
    descrizione: 'Borgo delle Madonie con il castello dei Ventimiglia, la manna e i suoi festival.',
    daNonPerdere: ['Castello dei Ventimiglia', 'Manna delle Madonie', 'Ypsigrock Festival'],
    comuni: ['Castelbuono'],
    wiki: 'Castello dei Ventimiglia (Castelbuono)'
  },
  {
    id: 'san-vito',
    nome: 'San Vito Lo Capo',
    provincia: 'TP',
    categoria: 'mare',
    emoji: '🏝️',
    colore: '#0e7490',
    descrizione: 'Spiaggia di sabbia bianca e acqua turchese, a due passi dalla Riserva dello Zingaro.',
    daNonPerdere: ['Riserva dello Zingaro', 'Cous Cous Fest', 'Tonnara del Secco'],
    comuni: ['San Vito Lo Capo'],
    wiki: 'San Vito Lo Capo'
  },
  {
    id: 'eolie',
    nome: 'Isole Eolie',
    provincia: 'ME',
    categoria: 'mare',
    emoji: '⛵',
    colore: '#1d4ed8',
    descrizione: 'Sette isole vulcaniche tra mare cristallino, terme naturali e lo spettacolo di Stromboli.',
    daNonPerdere: ['Stromboli di notte', 'Vulcano', 'Salina e la malvasia'],
    comuni: ['Lipari', 'Santa Marina Salina', 'Malfa', 'Leni'],
    wiki: 'Isole Eolie'
  },
  {
    id: 'etna',
    nome: 'Etna',
    provincia: 'CT',
    categoria: 'natura',
    emoji: '🌋',
    colore: '#7f1d1d',
    descrizione: "Il vulcano attivo più alto d'Europa: escursioni ai crateri, boschi e cantine sulle pendici.",
    daNonPerdere: ['Crateri Silvestri', 'Rifugio Sapienza', 'Degustazione di Etna DOC'],
    comuni: ['Nicolosi', 'Zafferana Etnea', 'Linguaglossa', 'Bronte', 'Randazzo', 'Milo', "Sant'Alfio",
      'Ragalna', 'Castiglione di Sicilia', 'Biancavilla', 'Adrano', 'Belpasso', 'Pedara', 'Trecastagni'],
    wiki: 'Etna',
    foto: 'File:Etna Southeast Crater eruption 2022-05-17.jpg'
  },
  {
    id: 'madonie',
    nome: 'Parco delle Madonie',
    provincia: 'PA',
    categoria: 'natura',
    emoji: '🌲',
    colore: '#15803d',
    descrizione: "Montagne, faggete e borghi medievali a un'ora da Palermo, ideali per il trekking.",
    daNonPerdere: ['Piano Battaglia', 'Castelbuono', 'Petralia Soprana'],
    comuni: ['Castelbuono', 'Petralia Soprana', 'Petralia Sottana', 'Polizzi Generosa', 'Gangi',
      'Geraci Siculo', 'Isnello', 'Collesano', 'Pollina', "Castellana Sicula", 'Caltavuturo',
      'Scillato', 'Sclafani Bagni', 'San Mauro Castelverde', 'Gratteri'],
    wiki: 'Madonie'
  }
]
