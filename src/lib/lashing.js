import { WLL } from '../data/normas'

// Número mínimo de amarres por longitud (FMCSA 393.110 / NOM-015)
export function minTiedowns(L, kg) {
  if (L <= 1.52 && kg <= 500) return 1
  if (L <= 3.04) return 2
  return 2 + Math.ceil((L - 3.04) / 3.04 - 1e-9)
}

export function lashingFor(piece) {
  const chain = piece.tipo === 'maquinaria' || piece.tipo === 'acero'
  const wllEach = chain ? WLL.chain.kg : WLL.strap.kg
  const byLen = minTiedowns(Math.max(piece.L, piece.W), piece.kg)
  const byWll = Math.ceil((0.5 * piece.kg) / wllEach - 1e-9)
  const n = Math.max(byLen, byWll, 1)
  return {
    chain,
    n,
    byLen,
    byWll,
    wllEach,
    wllTotal: n * wllEach,
    required: 0.5 * piece.kg
  }
}

export function lashingSummary(items) {
  const s = { chains: 0, straps: 0, wllRequired: 0, wllProvided: 0 }
  for (const it of items) {
    const l = it.lashing
    if (l.chain) s.chains += l.n
    else s.straps += l.n
    s.wllRequired += l.required
    s.wllProvided += l.wllTotal
  }
  return s
}
