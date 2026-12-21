// Icona di Bootstrap Icons, importata come testo SVG:
//   import { ICONE } from '../data/icone.js'   ->   <Icona svg={ICONE.calendario} />
// Prende il colore del testo (currentColor) ed è alta 1em: si ridimensiona con font-size.
export default function Icona({ svg, className = '' }) {
  return <span className={`icona bi-icona ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
}
