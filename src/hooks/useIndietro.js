import { useNavigate } from 'react-router'

// Pulsante "Indietro" delle schede: torna alla pagina di prima (con i suoi filtri). Se la
// scheda è stata aperta da un link esterno non c'è una pagina di prima: si va a "riserva".
export function useIndietro(riserva) {
  const navigate = useNavigate()
  return () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(riserva))
}
