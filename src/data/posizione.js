// Posizione dell'utente, per "Usa la mia posizione" (Mappa, Eventi, Come muoversi, Meteo).
// Non salva niente: la posizione resta solo nella pagina aperta.
//
// Perché due tentativi: la prima richiesta chiede una posizione "approssimata" (rete, Wi-Fi,
// celle) e accetta anche quella di pochi minuti fa: è la più veloce. Su alcuni telefoni,
// soprattutto con l'app installata (PWA), quella posizione non arriva mai e si va in
// timeout: allora si riprova col GPS vero (enableHighAccuracy), lasciandogli più tempo.

const PRIMO = { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 }
const SECONDO = { enableHighAccuracy: true, timeout: 25000, maximumAge: 0 }

// App aperta dall'icona sulla schermata (non dentro il browser)
export const inApp = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

const errore = (code) => Object.assign(new Error('posizione'), { code })

function tentativo(opzioni) {
  return new Promise((ok, no) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => ok({ lat: coords.latitude, lon: coords.longitude, precisione: coords.accuracy }),
      (e) => no(errore(e.code)),
      opzioni
    )
  })
}

// onFase('gps') avvisa quando parte il secondo tentativo (per cambiare il testo del pulsante).
// Errori: code 0 = non disponibile qui, 1 = permesso negato, 2 = posizione non trovata, 3 = troppo tempo
export async function chiediPosizione(onFase) {
  // La geolocalizzazione funziona solo su https (GitHub Pages) o su localhost
  if (!('geolocation' in navigator) || !window.isSecureContext) throw errore(0)

  // Se il permesso è già negato è inutile aspettare il timeout
  try {
    const stato = await navigator.permissions?.query({ name: 'geolocation' })
    if (stato?.state === 'denied') throw errore(1)
  } catch (e) {
    if (e.code === 1) throw e // altri errori: il browser non sa rispondere, si prova lo stesso
  }

  try {
    return await tentativo(PRIMO)
  } catch (e) {
    if (e.code === 1) throw e
  }
  onFase?.('gps')
  return tentativo(SECONDO)
}

// Testo da mostrare per ogni errore
export function messaggioPosizione(e) {
  const app = inApp()
  switch (e?.code) {
    case 0:
      return 'Questo browser non può condividere la posizione qui. Scrivi una località.'
    case 1:
      return app
        ? 'L\'app non ha il permesso per la posizione. Puoi darlo dalle impostazioni del telefono (Impostazioni › App › SiciliaTurismo, o Chrome, › Autorizzazioni › Posizione), oppure scrivere una località.'
        : 'Hai negato il permesso alla posizione. Puoi riattivarlo dalle impostazioni del sito nel browser (l\'icona accanto all\'indirizzo), oppure scrivere una località.'
    case 2:
      return 'Il dispositivo non riesce a capire dove ti trovi. Controlla che la localizzazione sia attiva e riprova, oppure scrivi una località.'
    case 3:
      return app
        ? 'La posizione ci sta mettendo troppo. Controlla che la localizzazione (GPS) del telefono sia attiva e che l\'app abbia il permesso per la posizione (Impostazioni › App › SiciliaTurismo, o Chrome, › Autorizzazioni), poi riprova; oppure scrivi una località.'
        : 'La posizione ci sta mettendo troppo. Controlla che la localizzazione del dispositivo sia attiva e riprova, oppure scrivi una località.'
    default:
      return 'Non è stato possibile trovare la posizione: scrivi una località.'
  }
}
