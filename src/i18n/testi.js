// Testi dell'interfaccia nelle lingue dell'app. La chiave è la stessa per tutte le lingue;
// se una traduzione manca si usa l'italiano. Per tradurre un nuovo testo:
//   1. aggiungi la chiave qui, in tutte le lingue
//   2. nel componente:  const { t } = useLingua()  ...  {t('nav.eventi')}

export const LINGUE = [
  { codice: 'it', nome: 'Italiano' },
  { codice: 'en', nome: 'English' },
  { codice: 'fr', nome: 'Français' },
  { codice: 'de', nome: 'Deutsch' }
]

export const TESTI = {
  it: {
    'nav.home': 'Home',
    'nav.destinazioni': 'Destinazioni',
    'nav.eventi': 'Eventi',
    'nav.mappa': 'Mappa',
    'nav.marchio': 'SiciliaTurismo, pagina iniziale',
    'nav.menu': 'Menu principale',
    'nav.info': 'Info utili',
    'nav.meteo': 'Meteo e vento',
    'nav.meteo.desc': 'Previsioni e mare per la balneazione',
    'nav.viaggi': 'Come muoversi',
    'nav.viaggi.desc': 'Autobus, treni e traghetti',
    'nav.salute': 'Salute ed emergenze',
    'nav.salute.desc': '112, guardia medica, farmacie',
    'nav.operatori': 'Area operatori',
    'nav.operatori.desc': 'Bandi e strumenti per le imprese',
    'lingua.scegli': 'Lingua',
    'tema.scegli': 'Tema',
    'tema.chiaro': 'Chiaro',
    'tema.scuro': 'Scuro',
    'footer.mappa': 'Mappa sullo sfondo: Abraham Ortelius, Siciliae Veteris Typus (XVI secolo), Bibliothèque nationale de France, pubblico dominio.'
  },
  en: {
    'nav.home': 'Home',
    'nav.destinazioni': 'Destinations',
    'nav.eventi': 'Events',
    'nav.mappa': 'Map',
    'nav.marchio': 'SiciliaTurismo, home page',
    'nav.menu': 'Main menu',
    'nav.info': 'Useful info',
    'nav.meteo': 'Weather & wind',
    'nav.meteo.desc': 'Forecast and sea conditions for swimming',
    'nav.viaggi': 'Getting around',
    'nav.viaggi.desc': 'Buses, trains and ferries',
    'nav.salute': 'Health & emergencies',
    'nav.salute.desc': '112, doctors on call, pharmacies',
    'nav.operatori': 'Business area',
    'nav.operatori.desc': 'Calls for funding and tools for businesses',
    'lingua.scegli': 'Language',
    'tema.scegli': 'Theme',
    'tema.chiaro': 'Light',
    'tema.scuro': 'Dark',
    'footer.mappa': 'Background map: Abraham Ortelius, Siciliae Veteris Typus (16th century), Bibliothèque nationale de France, public domain.'
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.destinazioni': 'Destinations',
    'nav.eventi': 'Événements',
    'nav.mappa': 'Carte',
    'nav.marchio': "SiciliaTurismo, page d'accueil",
    'nav.menu': 'Menu principal',
    'nav.info': 'Infos utiles',
    'nav.meteo': 'Météo et vent',
    'nav.meteo.desc': 'Prévisions et état de la mer pour la baignade',
    'nav.viaggi': 'Se déplacer',
    'nav.viaggi.desc': 'Bus, trains et ferries',
    'nav.salute': 'Santé et urgences',
    'nav.salute.desc': '112, médecin de garde, pharmacies',
    'nav.operatori': 'Espace professionnels',
    'nav.operatori.desc': 'Appels à projets et outils pour les entreprises',
    'lingua.scegli': 'Langue',
    'tema.scegli': 'Thème',
    'tema.chiaro': 'Clair',
    'tema.scuro': 'Sombre',
    'footer.mappa': "Carte en arrière-plan : Abraham Ortelius, Siciliae Veteris Typus (XVIe siècle), Bibliothèque nationale de France, domaine public."
  },
  de: {
    'nav.home': 'Start',
    'nav.destinazioni': 'Reiseziele',
    'nav.eventi': 'Veranstaltungen',
    'nav.mappa': 'Karte',
    'nav.marchio': 'SiciliaTurismo, Startseite',
    'nav.menu': 'Hauptmenü',
    'nav.info': 'Nützliches',
    'nav.meteo': 'Wetter & Wind',
    'nav.meteo.desc': 'Vorhersage und Meer zum Baden',
    'nav.viaggi': 'Unterwegs',
    'nav.viaggi.desc': 'Busse, Züge und Fähren',
    'nav.salute': 'Gesundheit & Notfälle',
    'nav.salute.desc': '112, ärztlicher Notdienst, Apotheken',
    'nav.operatori': 'Bereich für Betriebe',
    'nav.operatori.desc': 'Förderprogramme und Werkzeuge für Unternehmen',
    'lingua.scegli': 'Sprache',
    'tema.scegli': 'Design',
    'tema.chiaro': 'Hell',
    'tema.scuro': 'Dunkel',
    'footer.mappa': 'Hintergrundkarte: Abraham Ortelius, Siciliae Veteris Typus (16. Jahrhundert), Bibliothèque nationale de France, gemeinfrei.'
  }
}
