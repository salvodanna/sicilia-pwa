import L from 'leaflet'
import iconaSegnalino from 'bootstrap-icons/icons/geo-alt-fill.svg?raw'

// Segnalino per le mappe Leaflet con l'icona "geo-alt-fill" di Bootstrap Icons.
// La punta in basso cade esattamente sul luogo. Con "numero" (più articoli nello stesso
// punto) compare un pallino giallo col numero; i gruppi di luoghi vicini invece sono
// cerchi a parte (GruppiMappa.jsx).
const LATO = 38

export function segnalino(numero) {
  const contatore = numero > 1 ? `<span class="segnalino-numero">${numero}</span>` : ''
  return L.divIcon({
    className: 'segnalino',
    html: `${iconaSegnalino}${contatore}`,
    iconSize: [LATO, LATO],
    iconAnchor: [LATO / 2, LATO - 1], // la punta dell'icona
    popupAnchor: [0, -LATO + 4], //      la scheda si apre sopra il segnalino
    tooltipAnchor: [0, -LATO + 4]
  })
}
