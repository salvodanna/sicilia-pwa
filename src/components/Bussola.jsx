// Rosa dei venti stilizzata (disegno originale in SVG), al centro della navbar.
// Riprende l'icona "compass" di Bootstrap Icons con lo stile delle carte antiche:
// cerchio, otto punte e ago. Prende il colore del testo (currentColor), con l'ago nord arancio.
export default function Bussola({ className = '' }) {
  return (
    <svg className={`bussola ${className}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {/* anello esterno con le tacche */}
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      <circle cx="32" cy="32" r="25.5" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.4" />
      {Array.from({ length: 16 }, (_, i) => (
        <line
          key={i}
          x1="32" y1="3.5" x2="32" y2={i % 4 === 0 ? 8 : 6}
          stroke="currentColor" strokeWidth="1" opacity="0.55"
          transform={`rotate(${i * 22.5} 32 32)`}
        />
      ))}
      {/* punte intermedie (NE, SE, SO, NO) */}
      <g opacity="0.45" fill="currentColor">
        {[45, 135, 225, 315].map((g) => (
          <path key={g} d="M32 14 L35 29 L32 32 L29 29 Z" transform={`rotate(${g} 32 32)`} />
        ))}
      </g>
      {/* punte cardinali: metà piena e metà vuota, come nelle rose dei venti antiche */}
      {[0, 90, 180, 270].map((g) => (
        <g key={g} transform={`rotate(${g} 32 32)`}>
          <path d="M32 6 L36 28 L32 32 Z" fill="currentColor" />
          <path d="M32 6 L28 28 L32 32 Z" fill="none" stroke="currentColor" strokeWidth="1" />
        </g>
      ))}
      {/* ago: nord arancio, sud chiaro; ruota leggermente al passaggio del mouse (CSS) */}
      <g className="bussola-ago">
        <path d="M32 11 L35.5 32 L28.5 32 Z" fill="var(--sicilia-arancio, #c2410c)" />
        <path d="M32 53 L35.5 32 L28.5 32 Z" fill="currentColor" opacity="0.35" />
      </g>
      <circle cx="32" cy="32" r="2.6" fill="currentColor" />
    </svg>
  )
}
