import { LINGUE } from '../i18n/testi.js'
import { useLingua } from '../i18n/Lingua.jsx'
import { ICONE } from '../data/icone.js'
import MenuPulsante from './MenuPulsante.jsx'

// Pulsante della lingua (icona + sigla) con il menu: Italiano, English, Français, Deutsch.
export default function SwitchLingua() {
  const { lingua, setLingua, t } = useLingua()
  return (
    <MenuPulsante
      icona={ICONE.lingua}
      sigla={lingua.toUpperCase()}
      titolo={t('lingua.scegli')}
      voci={LINGUE.map((l) => ({ valore: l.codice, testo: l.nome, sigla: l.codice.toUpperCase(), lang: l.codice }))}
      valore={lingua}
      onScegli={setLingua}
    />
  )
}
