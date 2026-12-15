import { useEffect, useRef, useState } from 'react'
import { useMap } from 'react-leaflet'

// Zoom con Ctrl + rotella (⌘ + rotella su Mac, anche il "pizzico" del trackpad).
// La rotella da sola continua a scorrere la pagina: in quel caso compare un suggerimento,
// come su Google Maps. Va messo dentro <MapContainer> e richiede scrollWheelZoom={false}.
export default function ZoomConCtrl() {
  const map = useMap()
  const [suggerimento, setSuggerimento] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    const contenitore = map.getContainer()

    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        // blocca lo zoom dell'intera pagina del browser e zooma la mappa
        e.preventDefault()
        setSuggerimento(false)
        const passo = Math.max(-1, Math.min(1, -e.deltaY / 100)) // da -1 a +1 per scatto
        const zoom = map.getZoom() + passo
        map.setZoomAround(map.mouseEventToContainerPoint(e), zoom)
      } else {
        // rotella senza Ctrl: la pagina scorre normalmente, mostriamo come zoomare
        setSuggerimento(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setSuggerimento(false), 1500)
      }
    }

    // passive: false serve per poter bloccare lo zoom del browser
    contenitore.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      contenitore.removeEventListener('wheel', onWheel)
      clearTimeout(timer.current)
    }
  }, [map])

  const mac = /Mac|iPhone|iPad/.test(navigator.platform)

  return (
    <div className={`mappa-suggerimento ${suggerimento ? 'visibile' : ''}`} aria-hidden="true">
      Usa {mac ? '⌘' : 'Ctrl'} + scorrimento per lo zoom
    </div>
  )
}