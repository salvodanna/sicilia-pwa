import { useDatiJson } from './useDatiJson.js'

// Bandi e strumenti per gli operatori: file generato da scripts/raccogli_bandi.py
export const useBandi = () => useDatiJson('bandi.json')
