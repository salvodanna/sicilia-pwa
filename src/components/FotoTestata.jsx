import { FOTO_SEZIONI } from '../data/fotoSezioni.js'

// Foto di sfondo di una testata (al posto della fascia di colore), con il credito
// dell'autore nell'angolo. Il velo colorato sopra la foto è nel CSS (.con-foto::before,
// colore da --testata-velo), così il testo bianco resta leggibile.
// Uso: <header className="meteo-testata con-foto"><FotoTestata sezione="meteo" />…</header>
export default function FotoTestata({ sezione }) {
  const foto = FOTO_SEZIONI[sezione]
  if (!foto) return null
  return (
    <>
      <img
        src={foto.src}
        alt=""
        className="testata-foto"
        style={{ objectPosition: foto.fuoco }}
        fetchPriority="high"
      />
      <p className="testata-credito">
        Foto:{' '}
        <a href={foto.url} target="_blank" rel="noopener noreferrer" title={foto.descrizione}>{foto.autore}</a>
        , {foto.licenza}
      </p>
    </>
  )
}
