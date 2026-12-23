// Todo el modelo interno está en SI (m, kg). Estos helpers convierten desde/hacia el sistema de captura.
export const SISTEMAS = {
  'm/kg': { len: 1, wt: 1, lenLabel: 'm', wtLabel: 'kg', lenDec: 3, wtDec: 1 },
  'cm/kg': { len: 0.01, wt: 1, lenLabel: 'cm', wtLabel: 'kg', lenDec: 1, wtDec: 1 },
  'in/lbs': { len: 0.0254, wt: 0.45359237, lenLabel: 'in', wtLabel: 'lbs', lenDec: 2, wtDec: 1 }
}

const round = (v, d) => {
  const f = Math.pow(10, d)
  return Math.round(v * f) / f
}

export const lenToDisplay = (m, sys) => round(m / SISTEMAS[sys].len, SISTEMAS[sys].lenDec)
export const wtToDisplay = (kg, sys) => round(kg / SISTEMAS[sys].wt, SISTEMAS[sys].wtDec)
export const lenFromDisplay = (v, sys) => v * SISTEMAS[sys].len
export const wtFromDisplay = (v, sys) => v * SISTEMAS[sys].wt

export const fmt = (n, d = 2) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
export const fmtM = (m) => fmt(m, 2) + ' m'
export const fmtKg = (kg) => fmt(kg, 0) + ' kg'
export const kgToLb = (kg) => kg / 0.45359237
export const mToFt = (m) => m / 0.3048
export const mToIn = (m) => m / 0.0254
export const kmToMi = (km) => km / 1.609344

// Texto "2.59 m (8'6")" para mostrar medidas en ambos sistemas
export function ftIn(m) {
  const totalIn = Math.round(mToIn(m))
  const ft = Math.floor(totalIn / 12)
  const inch = totalIn % 12
  return `${ft}'${inch}"`
}
