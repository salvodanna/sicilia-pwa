import { useDatiJson } from './useDatiJson.js'

// Articoli ed eventi: file generato da scripts/raccogli_articoli.py
export const useArticoli = () => useDatiJson('articoli.json')
