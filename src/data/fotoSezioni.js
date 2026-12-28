// Foto delle testate delle pagine "Info utili" e dell'Area operatori (Wikimedia Commons:
// licenze che chiedono di citare l'autore, il credito compare nell'angolo della testata).
// `fuoco` = punto della foto da tenere visibile nel ritaglio (CSS object-position).
import viaggi from '../assets/sezioni/viaggi.webp'
import meteo from '../assets/sezioni/meteo.webp'
import salute from '../assets/sezioni/salute.webp'
import operatori from '../assets/sezioni/operatori.webp'

export const FOTO_SEZIONI = {
  viaggi: {
    src: viaggi, fuoco: '60% 55%',
    descrizione: 'Un aliscafo di Liberty Lines sul mare',
    autore: 'Badadaba', licenza: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Liberty_Lines_hydrofoil_-_Ammar%C3%AC.jpg'
  },
  meteo: {
    src: meteo, fuoco: '50% 45%',
    descrizione: 'Aquiloni da kitesurf sul mare mosso dal vento',
    autore: 'Giorgio Galeotti', licenza: 'CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Kitesurfs_-_Torre_Canne,_Brindisi,_Italy_-_August_8,_2010_01.jpg'
  },
  salute: {
    src: salute, fuoco: '60% 60%',
    descrizione: 'Torretta del bagnino e pattino di salvataggio su una spiaggia',
    autore: 'Andrea Pavanello', licenza: 'CC BY-SA 3.0 IT',
    url: 'https://commons.wikimedia.org/wiki/File:%22_12_-_ITALY_-_holiday_vacation_Salento_(_south_Apulia_)_8_Marina_di_Uggento_Lifeguard_tower_and_vehicle.JPG'
  },
  operatori: {
    src: operatori, fuoco: '50% 60%',
    descrizione: 'La terrazza di un ristorante sul lungomare di Santa Marina di Salina',
    autore: 'Bernard Gagnon', licenza: 'CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Restaurant_Il_Gambero_(Santa_Marina_di_Salina).jpg'
  }
}
