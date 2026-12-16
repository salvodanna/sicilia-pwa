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
    'nav.marchio': 'Sicily Compass, pagina iniziale',
    'lingua.scegli': 'Lingua',
    'tema.scuro': 'Tema scuro',
    'tema.passaChiaro': 'Passa al tema chiaro',
    'tema.passaScuro': 'Passa al tema scuro',
    'footer.mappa': 'Mappa sullo sfondo: Abraham Ortelius, Siciliae Veteris Typus (XVI secolo), Bibliothèque nationale de France, pubblico dominio.'
  },
  en: {
    'nav.home': 'Home',
    'nav.destinazioni': 'Destinations',
    'nav.eventi': 'Events',
    'nav.mappa': 'Map',
    'nav.marchio': 'Sicily Compass, home page',
    'lingua.scegli': 'Language',
    'tema.scuro': 'Dark theme',
    'tema.passaChiaro': 'Switch to light theme',
    'tema.passaScuro': 'Switch to dark theme',
    'footer.mappa': 'Background map: Abraham Ortelius, Siciliae Veteris Typus (16th century), Bibliothèque nationale de France, public domain.'
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.destinazioni': 'Destinations',
    'nav.eventi': 'Événements',
    'nav.mappa': 'Carte',
    'nav.marchio': "Sicily Compass, page d'accueil",
    'lingua.scegli': 'Langue',
    'tema.scuro': 'Thème sombre',
    'tema.passaChiaro': 'Passer au thème clair',
    'tema.passaScuro': 'Passer au thème sombre',
    'footer.mappa': "Carte en arrière-plan : Abraham Ortelius, Siciliae Veteris Typus (XVIe siècle), Bibliothèque nationale de France, domaine public."
  },
  de: {
    'nav.home': 'Start',
    'nav.destinazioni': 'Reiseziele',
    'nav.eventi': 'Veranstaltungen',
    'nav.mappa': 'Karte',
    'nav.marchio': 'Sicily Compass, Startseite',
    'lingua.scegli': 'Sprache',
    'tema.scuro': 'Dunkles Design',
    'tema.passaChiaro': 'Zum hellen Design wechseln',
    'tema.passaScuro': 'Zum dunklen Design wechseln',
    'footer.mappa': 'Hintergrundkarte: Abraham Ortelius, Siciliae Veteris Typus (16. Jahrhundert), Bibliothèque nationale de France, gemeinfrei.'
  }
}
