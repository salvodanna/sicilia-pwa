// Tutte le icone dell'app (Bootstrap Icons, https://icons.getbootstrap.com): per cambiarne una
// basta cambiare il nome del file qui.
import calendario from 'bootstrap-icons/icons/calendar-event.svg?raw'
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
  lingua, contrasto, sole, luna, spunta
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
