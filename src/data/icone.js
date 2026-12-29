// Tutte le icone dell'app (Bootstrap Icons, https://icons.getbootstrap.com): per cambiarne una
// basta cambiare il nome del file qui.
import calendario from 'bootstrap-icons/icons/calendar-date.svg?raw' // calendario col numero 19
import luogo from 'bootstrap-icons/icons/geo-alt-fill.svg?raw'
import puntina from 'bootstrap-icons/icons/pin-angle-fill.svg?raw'
import indietro from 'bootstrap-icons/icons/arrow-left.svg?raw'
import avanti from 'bootstrap-icons/icons/arrow-right.svg?raw'
import esterno from 'bootstrap-icons/icons/box-arrow-up-right.svg?raw'
import chiudi from 'bootstrap-icons/icons/x-lg.svg?raw'
import precedente from 'bootstrap-icons/icons/chevron-left.svg?raw'
import successivo from 'bootstrap-icons/icons/chevron-right.svg?raw'
// navbar: lingua e tema
import lingua from 'bootstrap-icons/icons/translate.svg?raw'
import contrasto from 'bootstrap-icons/icons/circle-half.svg?raw'
import sole from 'bootstrap-icons/icons/sun-fill.svg?raw'
import luna from 'bootstrap-icons/icons/moon-fill.svg?raw'
import spunta from 'bootstrap-icons/icons/check2.svg?raw'
// barra di navigazione in basso (telefoni)
import casa from 'bootstrap-icons/icons/house-door-fill.svg?raw'
import mete from 'bootstrap-icons/icons/signpost-split-fill.svg?raw'
import calendarioPieno from 'bootstrap-icons/icons/calendar-date-fill.svg?raw'
import mappa from 'bootstrap-icons/icons/map-fill.svg?raw'
// filtri (pulsante sui telefoni) e footer
import filtri from 'bootstrap-icons/icons/sliders.svg?raw'
import email from 'bootstrap-icons/icons/envelope.svg?raw'
// scheda evento: condividi e aggiungi al calendario
import condividi from 'bootstrap-icons/icons/share.svg?raw'
import calendarioAggiungi from 'bootstrap-icons/icons/calendar-plus.svg?raw'
import google from 'bootstrap-icons/icons/google.svg?raw'
import apple from 'bootstrap-icons/icons/apple.svg?raw'
import scarica from 'bootstrap-icons/icons/download.svg?raw'
import copiato from 'bootstrap-icons/icons/check2-circle.svg?raw'
import indicazioni from 'bootstrap-icons/icons/sign-turn-right.svg?raw'
// area operatori (bandi)
import operatori from 'bootstrap-icons/icons/briefcase-fill.svg?raw'
// menu "Info utili", meteo e trasporti
import info from 'bootstrap-icons/icons/info-circle-fill.svg?raw'
import meteo from 'bootstrap-icons/icons/cloud-sun-fill.svg?raw'
import vento from 'bootstrap-icons/icons/wind.svg?raw'
import freccia from 'bootstrap-icons/icons/arrow-up.svg?raw'
import onde from 'bootstrap-icons/icons/water.svg?raw'
import termometro from 'bootstrap-icons/icons/thermometer-half.svg?raw'
import goccia from 'bootstrap-icons/icons/droplet-fill.svg?raw'
import alba from 'bootstrap-icons/icons/sunrise.svg?raw'
import tramonto from 'bootstrap-icons/icons/sunset.svg?raw'
import salvagente from 'bootstrap-icons/icons/life-preserver.svg?raw'
import bus from 'bootstrap-icons/icons/bus-front-fill.svg?raw'
import treno from 'bootstrap-icons/icons/train-front-fill.svg?raw'
import aereo from 'bootstrap-icons/icons/airplane-fill.svg?raw'
import nave from 'bootstrap-icons/icons/tsunami.svg?raw'
import auto from 'bootstrap-icons/icons/car-front-fill.svg?raw'
import scambia from 'bootstrap-icons/icons/arrow-down-up.svg?raw'
import percorso from 'bootstrap-icons/icons/signpost-2-fill.svg?raw'
import posizione from 'bootstrap-icons/icons/crosshair.svg?raw'
import salute from 'bootstrap-icons/icons/heart-pulse-fill.svg?raw'
import telefono from 'bootstrap-icons/icons/telephone-fill.svg?raw'
import ospedale from 'bootstrap-icons/icons/hospital-fill.svg?raw'
import farmacia from 'bootstrap-icons/icons/capsule-pill.svg?raw'
import orologio from 'bootstrap-icons/icons/clock-fill.svg?raw'
import senzaRete from 'bootstrap-icons/icons/wifi-off.svg?raw'
import avviso from 'bootstrap-icons/icons/exclamation-triangle-fill.svg?raw'
import europa from 'bootstrap-icons/icons/globe-europe-africa.svg?raw'
// accessibilità (footer)
import accessibilita from 'bootstrap-icons/icons/universal-access-circle.svg?raw'
// condizioni del cielo (codici WMO di Open-Meteo, vedi meteo.js)
import cieloSereno from 'bootstrap-icons/icons/sun-fill.svg?raw'
import cieloNuvole from 'bootstrap-icons/icons/cloud-fill.svg?raw'
import cieloNebbia from 'bootstrap-icons/icons/cloud-fog2-fill.svg?raw'
import cieloPioggerella from 'bootstrap-icons/icons/cloud-drizzle-fill.svg?raw'
import cieloPioggia from 'bootstrap-icons/icons/cloud-rain-fill.svg?raw'
import cieloRovesci from 'bootstrap-icons/icons/cloud-rain-heavy-fill.svg?raw'
import cieloNeve from 'bootstrap-icons/icons/snow.svg?raw'
import cieloTemporale from 'bootstrap-icons/icons/cloud-lightning-rain-fill.svg?raw'
// temi degli articoli (copertina di riserva quando manca la foto)
import eventi from 'bootstrap-icons/icons/ticket-perforated-fill.svg?raw'
import arte from 'bootstrap-icons/icons/bank.svg?raw'
import natura from 'bootstrap-icons/icons/water.svg?raw'
import cibo from 'bootstrap-icons/icons/cup-straw.svg?raw'
import viaggi from 'bootstrap-icons/icons/compass.svg?raw'
import notizia from 'bootstrap-icons/icons/newspaper.svg?raw'
// categorie delle mete (copertina di riserva quando manca la foto)
import citta from 'bootstrap-icons/icons/buildings.svg?raw'
import mare from 'bootstrap-icons/icons/umbrella.svg?raw'
import bosco from 'bootstrap-icons/icons/tree.svg?raw'
import borgo from 'bootstrap-icons/icons/houses.svg?raw'

export const ICONE = {
  calendario, luogo, puntina, indietro, avanti, esterno, chiudi, precedente, successivo,
  lingua, contrasto, sole, luna, spunta,
  casa, mete, calendarioPieno, mappa, filtri, email,
  condividi, calendarioAggiungi, google, apple, scarica, copiato, indicazioni, operatori,
  info, meteo, vento, freccia, onde, termometro, goccia, alba, tramonto, salvagente,
  bus, treno, aereo, nave, auto, scambia, percorso, posizione,
  salute, telefono, ospedale, farmacia, orologio, senzaRete, avviso, europa,
  accessibilita
}

export const ICONE_CIELO = {
  sereno: cieloSereno, poco: meteo, nuvole: cieloNuvole, nebbia: cieloNebbia,
  pioggerella: cieloPioggerella, pioggia: cieloPioggia, rovesci: cieloRovesci,
  neve: cieloNeve, temporale: cieloTemporale
}

const ICONE_TEMI = {
  Eventi: eventi,
  'Arte e cultura': arte,
  'Natura e mare': natura,
  'Cibo e vino': cibo,
  'Viaggi e turismo': viaggi
}
export const iconaTema = (tema) => ICONE_TEMI[tema] ?? notizia

const ICONE_CATEGORIE = { citta, mare, natura: bosco, borghi: borgo }
export const iconaCategoria = (categoria) => ICONE_CATEGORIE[categoria] ?? citta
