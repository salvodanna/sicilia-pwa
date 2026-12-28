// Info sanitarie per la pagina Salute (Salute.jsx). Tutto scritto qui, senza scaricare
// niente: la pagina si legge anche senza connessione (i numeri si chiamano lo stesso).

// Numeri da chiamare. `tel` è il numero da comporre, `numero` come si mostra.
export const NUMERI = [
  {
    numero: '112',
    tel: '112',
    titolo: 'Emergenza',
    testo: 'Ambulanza, carabinieri, polizia e vigili del fuoco. Gratuito, si chiama anche senza credito, e in tutta Europa. In Sicilia è attivo su tutta l\'isola: anche il 118, il 113 e il 115 vengono passati al 112.',
    principale: true
  },
  {
    numero: '1530',
    tel: '1530',
    titolo: 'Emergenze in mare',
    testo: 'Guardia Costiera: bagnanti in difficoltà, barche in avaria, persone disperse in mare. Gratuito.'
  },
  {
    numero: '02 6610 1029',
    tel: '+390266101029',
    titolo: 'Centro antiveleni',
    testo: 'Ospedale Niguarda di Milano, risponde 24 ore su 24 da tutta Italia: punture di medusa o tracina, morsi, funghi, farmaci presi per sbaglio.'
  }
]

// Aziende sanitarie provinciali: pubblicano sedi e orari della guardia medica,
// e ogni estate quelli della guardia medica turistica
export const ASP = [
  { provincia: 'Agrigento', nome: 'ASP Agrigento', url: 'https://www.aspag.it/' },
  { provincia: 'Caltanissetta', nome: 'ASP Caltanissetta', url: 'https://www.asp.cl.it/' },
  { provincia: 'Catania', nome: 'ASP Catania', url: 'https://www.aspct.it/' },
  { provincia: 'Enna', nome: 'ASP Enna', url: 'https://www.aspenna.it/' },
  { provincia: 'Messina', nome: 'ASP Messina', url: 'https://www.asp.messina.it/' },
  { provincia: 'Palermo', nome: 'ASP Palermo', url: 'https://www.asppalermo.org/' },
  { provincia: 'Ragusa', nome: 'ASP Ragusa', url: 'https://www.asp.rg.it/' },
  { provincia: 'Siracusa', nome: 'ASP Siracusa', url: 'https://www.asp.sr.it/' },
  // il sito di Trapani non risponde in https
  { provincia: 'Trapani', nome: 'ASP Trapani', url: 'http://www.asptrapani.it/' }
]

// Ricerche su Google Maps: senza posizione Maps cerca vicino a dove si trova il telefono
export const cercaSuMappa = (cosa) =>
  `https://www.google.com/maps/search/${encodeURIComponent(cosa)}/`

export const FARMACIE_ONLINE = [
  {
    nome: 'Farmacie di turno oggi',
    url: 'https://www.farmaciediturno.org/ricercaditurno.asp',
    nota: 'Cerca per comune le farmacie aperte e di turno oggi.'
  },
  {
    nome: 'Federfarma – Cerca una farmacia',
    url: 'https://www.federfarma.it/Farmaci-e-farmacie/Cerca-una-farmacia.aspx',
    nota: 'L\'elenco delle farmacie della federazione nazionale.'
  }
]
