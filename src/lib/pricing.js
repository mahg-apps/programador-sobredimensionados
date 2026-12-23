import TAR from '../data/tarifas.json'
import { LIM } from '../data/normas'

export const TARIFAS = TAR

const r2 = (n) => Math.round(n * 100) / 100

// Severidad 0..1 del permiso según el tamaño de la sobredimensión (define el punto dentro del rango de mercado)
function severity(seg, f) {
  let s = 0.15
  if (f.width > LIM[seg].esc1W) s += 0.3
  if (f.width > LIM[seg].esc2W) s += 0.15
  if (f.height > LIM[seg].esc1H) s += 0.2
  if (f.height > LIM[seg].esc2H) s += 0.1
  if (f.weight) s += 0.3
  if (f.length) s += 0.1
  return Math.min(1, s)
}

// cfg: {fx, margen (0-1), tarMXN (opc), tarUSD (opc)}
export function priceUnit(unit, route, cfg) {
  const id = unit.eq.id
  const m = cfg.margen
  const lines = []
  const add = (key, ccy, cost, detail) => {
    if (!(cost > 0)) return
    const cost2 = r2(cost)
    const sale = r2(cost2 / (1 - m))
    const toUSD = (v) => (ccy === 'USD' ? v : v / cfg.fx)
    const toMXN = (v) => (ccy === 'MXN' ? v : v * cfg.fx)
    lines.push({ key, ccy, cost: cost2, sale, detail, saleUSD: r2(toUSD(sale)), saleMXN: r2(toMXN(sale)), costUSD: r2(toUSD(cost2)) })
  }
  const hasMX = route.segs.includes('MX')
  const hasUS = route.segs.includes('US')
  if (hasMX && route.km > 0) {
    const rate = cfg.tarMXN > 0 ? cfg.tarMXN : TAR.mx.tarifaKm[id]
    add('flete_mx', 'MXN', route.km * rate, { qty: route.km, unit: 'km', rate })
    const sg = unit.seg.MX
    if (sg.permit) {
      const p = TAR.mx.permisoMin + (TAR.mx.permisoMax - TAR.mx.permisoMin) * severity('MX', sg)
      add('permiso_mx', 'MXN', p, null)
    }
    if (sg.pilots > 0) {
      const each = Math.max(route.km * TAR.mx.pilotoKm, TAR.mx.pilotoMin)
      add('piloto_mx', 'MXN', each * sg.pilots, { qty: sg.pilots, unit: 'pilotos', rate: TAR.mx.pilotoKm })
    }
  }
  if (hasUS && route.mi > 0) {
    const rate = cfg.tarUSD > 0 ? cfg.tarUSD : TAR.us.tarifaMi[id]
    add('flete_us', 'USD', route.mi * rate, { qty: route.mi, unit: 'mi', rate })
    const sg = unit.seg.US
    if (sg.permit && route.estados > 0) {
      const per = TAR.us.permisoEstadoMin + (TAR.us.permisoEstadoMax - TAR.us.permisoEstadoMin) * severity('US', sg)
      add('permiso_us', 'USD', per * route.estados, { qty: route.estados, unit: 'estados', rate: r2(per) })
    }
    if (sg.pilots > 0) {
      const each = Math.max(route.mi * TAR.us.pilotoMi, TAR.us.pilotoMin)
      add('piloto_us', 'USD', each * sg.pilots, { qty: sg.pilots, unit: 'pilotos', rate: TAR.us.pilotoMi })
    }
  }
  if (route.region === 'X' && unit.oversize) add('cruce', 'USD', TAR.cruceOversizeUSD, null)
  const sum = (k) => r2(lines.reduce((a, l) => a + l[k], 0))
  return { lines, costUSD: sum('costUSD'), saleUSD: sum('saleUSD'), saleMXN: sum('saleMXN') }
}

export function priceAll(units, route, cfg) {
  const per = units.map((u) => priceUnit(u, route, cfg))
  const r = (k) => r2(per.reduce((a, p) => a + p[k], 0))
  const costUSD = r('costUSD')
  const saleUSD = r('saleUSD')
  return { per, costUSD, saleUSD, saleMXN: r('saleMXN'), margenUSD: r2(saleUSD - costUSD) }
}
