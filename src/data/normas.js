// Límites legales sin permiso por país (NOM-012 SICT / DOT-FMCSA)
export const LIM = {
  US: { width: 2.59, totalH: 4.11, totalLen: null, esc1W: 3.05, esc2W: 3.65, esc1H: 4.27, esc2H: 4.57 },
  MX: { width: 2.60, totalH: 4.25, totalLen: 20.8, esc1W: 3.05, esc2W: 3.65, esc1H: 4.40, esc2H: 4.65 }
}

// Topes prácticos con permiso especial (más allá => carga de ingeniería / superload, fuera de alcance)
export const CAPS = {
  width: 4.3, // m (14')
  totalH: 4.88, // m (16')
  overhang: 3.0 // m de saliente trasera máxima
}

export const TRACTOR_LEN = 6.1 // m, longitud típica del tractocamión (para largo total NOM-012)

// Sujeción
export const WLL = {
  chain: { kg: 2990, label: { es: 'Cadena Grado 70 3/8"', en: 'Grade 70 3/8" chain' } }, // 6,600 lb
  strap: { kg: 2450, label: { es: 'Banda 4" con matraca', en: '4" ratchet strap' } } // 5,400 lb
}

export const BALANCE_MIN = 35 // % mínimo sobre quinta rueda/tractor
export const BALANCE_MAX = 65
export const BALANCE_TARGET = 55

// Límite legal de altura TOTAL desde el piso: 4.11 m EE. UU. y transfronterizo; 4.25 m solo México nacional
export const heightLimit = (region) => (region === 'MX' ? LIM.MX.totalH : LIM.US.totalH)
