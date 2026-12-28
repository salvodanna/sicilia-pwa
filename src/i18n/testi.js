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
    'lingua.scegli': 'Sprache',
    'tema.scegli': 'Design',
    'tema.chiaro': 'Hell',
    'tema.scuro': 'Dunkel',
    'footer.mappa': 'Hintergrundkarte: Abraham Ortelius, Siciliae Veteris Typus (16. Jahrhundert), Bibliothèque nationale de France, gemeinfrei.'
  }
}
