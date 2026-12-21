import { useTema } from '../hooks/useTema.js'
import { useLingua } from '../i18n/Lingua.jsx'
import { ICONE } from '../data/icone.js'
import MenuPulsante from './MenuPulsante.jsx'

// Pulsante del tema (icona del contrasto) con il menu: Chiaro / Scuro. Default: chiaro.
export default function SwitchTema() {
  const { tema, setTema } = useTema()
  const { t } = useLingua()
  return (
    <MenuPulsante
      icona={ICONE.contrasto}
      titolo={t('tema.scegli')}
      voci={[
        { valore: 'light', testo: t('tema.chiaro'), icona: ICONE.sole },
        { valore: 'dark', testo: t('tema.scuro'), icona: ICONE.luna }
      ]}
      valore={tema}
      onScegli={setTema}
    />
  )
}
