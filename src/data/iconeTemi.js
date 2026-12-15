// Icona di riserva per ogni tema, usata quando un articolo non ha immagine
export const ICONE_TEMI = {
  Eventi: '🎭',
  'Arte e cultura': '🏛️',
  'Natura e mare': '🌊',
  'Cibo e vino': '🍷',
  'Viaggi e turismo': '🧭'
}

export const iconaTema = (tema) => ICONE_TEMI[tema] ?? '📰'