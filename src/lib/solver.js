import { EQUIPOS } from '../data/equipos'
import { LIM, CAPS, TRACTOR_LEN, heightLimit, BALANCE_MIN, BALANCE_MAX, BALANCE_TARGET } from '../data/normas'
import { lashingFor, lashingSummary } from './lashing'
import { priceUnit } from './pricing'

const EPS = 1e-6
const TOL = 0.005 // tolerancia de 5 mm en comparaciones normativas
const segKey = (s) => s.toLowerCase()

/* ---------------------------------------------------------------- piezas */

export function expandPieces(products) {
  const out = []
  products.forEach((p, i) => {
    const qty = Math.max(1, Math.round(Number(p.cant) || 1))
    for (let k = 0; k < qty; k++) {
      out.push({
        uid: `${p.id}-${k}`,
        pi: i + 1,
        serial: k + 1,
        of: qty,
        name: p.nombre || `Producto ${i + 1}`,
        L: Number(p.L) || 0,
        W: Number(p.W) || 0,
        H: Number(p.H) || 0,
        kg: Number(p.kg) || 0,
        tipo: p.tipo || 'embalada',
        stackable: !!p.apilable,
        rotable: p.rotable !== false
      })
    }
  })
  return out.filter((p) => p.L > 0 && p.W > 0 && p.H > 0)
}

/* ---------------------------------------------------------------- límites */

// Altura libre legal sobre una zona: nunca rebasa el límite TOTAL desde el piso (cama + carga),
// aunque la tabla de altura libre del equipo indique más.
const legalClearance = (ctx, eq, z) => {
  const table = Math.min(...ctx.segs.map((s) => eq.altoLegal[segKey(s)])) - (z.deckH - eq.refDeck)
  return Math.min(table, heightLimit(ctx.region) - z.deckH)
}

function clearance(ctx, eq, z, lvl) {
  const legal = legalClearance(ctx, eq, z)
  if (lvl === 'legal' || eq.sinSobresalir) return legal
  return Math.max(legal, CAPS.totalH - z.deckH)
}

function acrossCap(ctx, eq, lvl) {
  const legal = Math.min(eq.anchoUtil, ...ctx.segs.map((s) => LIM[s].width))
  return lvl === 'legal' || eq.sinSobresalir ? legal : CAPS.width
}

function payloadStd(ctx, eq) {
  let cap = Math.min(...ctx.segs.map((s) => eq.pesoMax[segKey(s)]))
  if (eq.id === 'hotshot') cap = Math.min(cap, 9000)
  return cap
}

/* ---------------------------------------------------------------- unidad en construcción */

function newUnit(eq, permitMode) {
  let start = 0
  const zonas = eq.zonas.map((z, idx) => {
    const o = { ...z, idx, start, rows: [], cursor: 0 }
    start += z.len
    return o
  })
  return { eq, permitMode, zonas, items: [], kg: 0, nPieces: 0 }
}

function findSpot(u, p, ctx, lvl) {
  const eq = u.eq
  const gap = ctx.gap
  const orients = [{ a: p.L, b: p.W, rot: false }]
  if (p.rotable && Math.abs(p.L - p.W) > EPS) orients.push({ a: p.W, b: p.L, rot: true })
  const cap = acrossCap(ctx, eq, lvl)

  // 1) apilar sobre una pila existente
  if (p.stackable) {
    for (const it of u.items) {
      const top = it.pieces[it.pieces.length - 1]
      if (!top.piece.stackable) continue
      if (top.piece.kg < p.kg - EPS) continue // lo más pesado abajo
      const z = u.zonas[it.zone]
      if (it.h + p.H > clearance(ctx, eq, z, lvl) + EPS) continue
      for (const o of orients) {
        if (o.a <= top.a + EPS && o.b <= top.b + EPS) return { kind: 'stack', item: it, o }
      }
    }
  }

  // 2) piso: primera zona (de adelante hacia atrás) con lugar
  for (const z of u.zonas) {
    if (!z.usable) continue
    if (p.H > clearance(ctx, eq, z, lvl) + EPS) continue
    const last = z.idx === u.zonas.length - 1
    const overhang = lvl === 'permit' && last ? CAPS.overhang : 0
    let best = null
    for (const o of orients) {
      if (o.b > cap + EPS) continue
      z.rows.forEach((row, ri) => {
        if (row.across + gap + o.b > cap + EPS) return
        let ext = 0
        if (o.a > row.len + EPS) {
          if (ri !== z.rows.length - 1) return
          if (row.x0 + o.a > z.len + overhang + EPS) return
          ext = o.a - row.len
        }
        if (!best || ext < best.score) best = { kind: 'row', zi: z.idx, row, o, ext, score: ext }
      })
      const x0 = z.cursor + (z.rows.length ? gap : 0)
      if (x0 + o.a <= z.len + overhang + EPS) {
        const score = 10 + o.a
        if (!best || score < best.score) best = { kind: 'new', zi: z.idx, o, x0, score }
      }
    }
    if (best) return best
  }
  return null
}

function commit(u, p, c) {
  u.kg += p.kg
  u.nPieces++
  const entry = (o) => ({ piece: p, a: o.a, b: o.b, rot: o.rot })
  if (c.kind === 'stack') {
    c.item.pieces.push(entry(c.o))
    c.item.h += p.H
    c.item.kg += p.kg
    return
  }
  const z = u.zonas[c.zi]
  let row
  if (c.kind === 'row') {
    row = c.row
    if (c.ext > 0) row.len = c.o.a
  } else {
    row = { x0: c.x0, len: c.o.a, across: 0, items: [] }
    z.rows.push(row)
  }
  row.across += (row.items.length ? u.gapUsed : 0) + c.o.b
  const item = { zone: z.idx, row, a: c.o.a, b: c.o.b, pieces: [entry(c.o)], h: p.H, kg: p.kg }
  row.items.push(item)
  u.items.push(item)
  z.cursor = Math.max(z.cursor, row.x0 + row.len)
}

function tryPlace(u, p, ctx) {
  const eq = u.eq
  u.gapUsed = ctx.gap
  const std = payloadStd(ctx, eq)
  if (u.kg + p.kg > std + EPS) {
    // sobrepeso: solo una pieza indivisible, en equipo multieje y con permiso
    if (!(u.nPieces === 0 && u.permitMode && eq.pesoMulti && p.kg <= eq.pesoMulti + EPS)) return false
  }
  const levels = u.permitMode && !eq.sinSobresalir ? ['legal', 'permit'] : ['legal']
  for (const lvl of levels) {
    const c = findSpot(u, p, ctx, lvl)
    if (c) {
      commit(u, p, c)
      return true
    }
  }
  return false
}

/* ---------------------------------------------------------------- llenado de una unidad */

const SORTS = [
  (a, b) => b.H - a.H || b.L * b.W - a.L * a.W || b.kg - a.kg,
  (a, b) => b.L * b.W - a.L * a.W || b.kg - a.kg || b.H - a.H
]
const pieceValue = (p) => p.L * p.W + p.kg / 10000

function fillOnce(eq, permitMode, list, ctx, sortFn) {
  const u = newUnit(eq, permitMode)
  const placed = []
  const rest = []
  for (const p of [...list].sort(sortFn)) {
    if (tryPlace(u, p, ctx)) placed.push(p)
    else rest.push(p)
  }
  return { unit: u, placed, rest, value: placed.reduce((a, p) => a + pieceValue(p), 0) }
}

function fillBest(eq, permitMode, list, ctx) {
  let best = null
  for (const s of SORTS) {
    const r = fillOnce(eq, permitMode, list, ctx, s)
    if (!best || r.value > best.value + EPS) best = r
  }
  return best
}

/* ---------------------------------------------------------------- cierre de una unidad */

function finalizeUnit(u, ctx) {
  const eq = u.eq
  const gap = ctx.gap

  // largo efectivo de cada zona (las de largo variable se ajustan al paso estándar)
  let acc = 0
  const zonas = u.zonas.map((z) => {
    let len = z.len
    let used = 0
    for (const r of z.rows) used = Math.max(used, r.x0 + r.len)
    if (z.pasos) len = z.rows.length ? z.pasos.find((s) => s >= used - EPS) ?? z.len : z.lenMin
    const o = { id: z.id, nombre: z.nombre, deckH: z.deckH, usable: z.usable, start: acc, len, used, idx: z.idx, shift: 0 }
    acc += len
    return o
  })
  const trailerLen = acc
  const bedW = eq.anchoCama

  // centro de gravedad en x (antes de ajustar) y reubicación hacia atrás para balancear ejes
  const itemCenterX = (it) => zonas[it.zone].start + it.row.x0 + it.a / 2 + zonas[it.zone].shift
  const kgTot = u.kg || 1
  const cgx0 = u.items.reduce((a, it) => a + it.kg * itemCenterX(it), 0) / kgTot
  const xa = trailerLen - eq.ejeDesdeAtras
  const xk = eq.kingpinX
  const target = xa - (BALANCE_TARGET / 100) * (xa - xk)
  if (u.items.length && cgx0 < target) {
    let need = (target - cgx0) * kgTot
    for (const z of zonas) {
      const kgz = u.items.filter((it) => it.zone === z.idx).reduce((a, it) => a + it.kg, 0)
      const slack = z.len - z.used
      if (kgz <= 0 || slack <= 0 || need <= 0) continue
      const s = Math.min(slack, need / kgz)
      z.shift = s
      need -= s * kgz
    }
  }

  // posiciones finales
  const placed = []
  let cgx = 0
  let cgy = 0
  let cargoEnd = 0
  let cargoW = 0
  let topH = 0
  const itemTop = []
  u.items.forEach((it, ii) => {
    const z = zonas[it.zone]
    const row = it.row
    // y: el renglón se centra en la cama
    let before = 0
    for (const o of row.items) {
      if (o === it) break
      before += o.b + gap
    }
    const y = (bedW - row.across) / 2 + before
    const x = z.start + row.x0 + z.shift
    cargoW = Math.max(cargoW, row.across)
    let zb = z.deckH
    it.pieces.forEach((pc, level) => {
      const px = x + (it.a - pc.a) / 2
      const py = y + (it.b - pc.b) / 2
      placed.push({
        piece: pc.piece,
        x: px,
        y: py,
        a: pc.a,
        b: pc.b,
        zBase: zb,
        h: pc.piece.H,
        rot: pc.rot,
        zoneIdx: it.zone,
        level,
        item: ii,
        lashing: lashingFor(pc.piece)
      })
      cgx += pc.piece.kg * (px + pc.a / 2)
      cgy += pc.piece.kg * (py + pc.b / 2)
      cargoEnd = Math.max(cargoEnd, px + pc.a)
      zb += pc.piece.H
    })
    topH = Math.max(topH, zb)
    itemTop.push({ zoneIdx: it.zone, stackH: it.h })
  })
  cgx /= kgTot
  cgy /= kgTot
  const overhang = Math.max(0, cargoEnd - trailerLen)

  // balance de ejes: % sobre quinta rueda/tractor vs. ejes del remolque
  const xaF = trailerLen - eq.ejeDesdeAtras
  let front = ((xaF - cgx) / (xaF - xk)) * 100
  front = Math.max(0, Math.min(100, front))
  const balance = { front: Math.round(front * 10) / 10, rear: Math.round((100 - front) * 10) / 10 }
  balance.ok = balance.front >= BALANCE_MIN && balance.front <= BALANCE_MAX
  const latOff = cgy - bedW / 2

  // cumplimiento por segmento (país)
  const seg = {}
  for (const s of ctx.segs) {
    const L = LIM[s]
    const k = segKey(s)
    const width = cargoW > L.width + TOL
    const height = itemTop.some((t) => zonas[t.zoneIdx].deckH + t.stackH > heightLimit(ctx.region) + TOL)
    const length = overhang > TOL
    const weight = u.kg > eq.pesoMax[k] + 1
    const pilotsW = cargoW > L.esc2W ? 2 : cargoW > L.esc1W ? 1 : 0
    const pilotsH = topH > L.esc2H ? 2 : topH > L.esc1H ? 1 : 0
    seg[s] = {
      width: cargoW,
      height: topH,
      widthOver: width,
      heightOver: height,
      length,
      weight,
      permit: width || height || length || weight,
      pilots: Math.max(pilotsW, pilotsH)
    }
  }
  const permit = Object.values(seg).some((x) => x.permit)
  const warnings = []
  if (!balance.ok) warnings.push({ code: 'balance', v: balance.front })
  if (Math.abs(latOff) > 0.15) warnings.push({ code: 'lateral', v: latOff })
  if (ctx.segs.includes('MX') && TRACTOR_LEN + Math.max(trailerLen, cargoEnd) > LIM.MX.totalLen + TOL)
    warnings.push({ code: 'mxlen', v: TRACTOR_LEN + Math.max(trailerLen, cargoEnd) })
  if (eq.id === 'hotshot' && u.kg > eq.pesoOptimo) warnings.push({ code: 'hotshot', v: u.kg })
  if (permit && eq.sinSobresalir) warnings.push({ code: 'conestoga' })

  const std = payloadStd(ctx, eq)
  const lashItems = placed
  return {
    eq,
    permitMode: u.permitMode,
    zonas,
    placed,
    kg: u.kg,
    nPieces: u.nPieces,
    trailerLen,
    bedW,
    cargoW,
    cargoEnd,
    overhang,
    topH,
    cg: { x: cgx, y: cgy },
    balance,
    seg,
    permit,
    oversize: permit,
    pilots: Math.max(0, ...Object.values(seg).map((x) => x.pilots)),
    overweight: u.kg > std + EPS,
    payloadStd: std,
    util: u.kg / (u.kg > std + EPS && eq.pesoMulti ? eq.pesoMulti : std),
    lash: lashingSummary(lashItems),
    warnings,
    label: unitLabel(eq, trailerLen)
  }
}

function unitLabel(eq, trailerLen) {
  const ft = Math.round(trailerLen / 0.3048)
  switch (eq.id) {
    case 'hotshot':
      return { es: `Hot Shot Gooseneck ${ft}'`, en: `Hot Shot Gooseneck ${ft}'` }
    case 'flatbed':
      return { es: `Flatbed / Plataforma ${ft}'`, en: `Flatbed ${ft}'` }
    case 'conestoga':
      return { es: `Conestoga (lona rodante) ${ft}'`, en: `Conestoga (rolling tarp) ${ft}'` }
    case 'rgn':
      return { es: `RGN (pozo ${trailerLen.toFixed(1)} m)`, en: `RGN (${trailerLen.toFixed(1)} m well)` }
    default:
      return { es: eq.nombre.es, en: eq.nombre.en }
  }
}

/* ---------------------------------------------------------------- selección de equipo y plan */

function equiposPermitidos(ctx) {
  return EQUIPOS.filter((e) => e.id !== 'hotshot' || ctx.flags.hotshot)
}

function bestUnitFor(rest, ctx, permitMode) {
  const cands = []
  for (const eq of equiposPermitidos(ctx)) {
    const sim = fillBest(eq, permitMode, rest, ctx)
    if (!sim.placed.length) continue
    const fin = finalizeUnit(sim.unit, ctx)
    const cost = priceUnit(fin, ctx.route, ctx.cfg).costUSD
    const pref = (ctx.flags.weather && eq.id === 'conestoga') || (ctx.flags.tracked && eq.id === 'rgn') ? 0.6 : 1
    const eff = (cost > 0 ? cost : eq.rank * 100) * pref + eq.rank * 1e-3
    cands.push({ eq, sim, cost, pref, eff, all: sim.rest.length === 0 })
  }
  if (!cands.length) return null
  const all = cands.filter((c) => c.all)
  if (all.length) return all.sort((a, b) => a.eff - b.eff)[0]
  return cands.sort((a, b) => b.sim.value / b.pref - a.sim.value / a.pref || a.eff - b.eff)[0]
}

function canPlaceFresh(p, ctx, permitMode) {
  return equiposPermitidos(ctx).some((eq) => tryPlace(newUnit(eq, permitMode), p, ctx))
}

// Motivos por los que una pieza no puede asignarse a ningún equipo
function explain(p, ctx) {
  const reasons = []
  const maxKg = Math.max(...equiposPermitidos(ctx).map((e) => e.pesoMulti || payloadStd(ctx, e)))
  if (p.kg > maxKg) reasons.push({ code: 'weight', v: p.kg, max: maxKg })
  const minDim = p.rotable ? Math.min(p.L, p.W) : p.W
  if (minDim > CAPS.width) reasons.push({ code: 'width', v: minDim, max: CAPS.width })
  const lowestDeck = Math.min(...equiposPermitidos(ctx).map((e) => Math.min(...e.zonas.filter((z) => z.usable).map((z) => z.deckH))))
  if (p.H + lowestDeck > CAPS.totalH) reasons.push({ code: 'height', v: p.H + lowestDeck, max: CAPS.totalH })
  const maxLen = Math.max(...equiposPermitidos(ctx).map((e) => Math.max(...e.zonas.filter((z) => z.usable).map((z) => z.len))))
  const major = p.rotable ? Math.max(p.L, p.W) : p.L
  if (major > maxLen + CAPS.overhang) reasons.push({ code: 'length', v: major, max: maxLen + CAPS.overhang })
  if (!reasons.length) reasons.push({ code: 'fit' })
  return reasons
}

export function planLoad(products, opts) {
  const { route, gapM = 0.1, strategy = 'trips', flags = {}, cfg } = opts
  const ctx = { route, segs: route.segs, region: route.region, gap: Math.max(0, gapM), strategy, flags, cfg }
  const pieces = expandPieces(products)
  const states = []
  const unassigned = []

  const packInto = (list, permitMode) => {
    let rest = [...list]
    while (rest.length) {
      const b = bestUnitFor(rest, ctx, permitMode)
      if (!b) {
        const p = rest.shift()
        unassigned.push({ piece: p, reasons: explain(p, ctx) })
        continue
      }
      states.push(b.sim.unit)
      rest = b.sim.rest
    }
  }

  if (strategy === 'permits') {
    const legal = []
    const special = []
    for (const p of pieces) (canPlaceFresh(p, ctx, false) ? legal : special).push(p)
    packInto(special, true)
    const rest = []
    for (const p of [...legal].sort(SORTS[1])) {
      const host = states.find((u) => tryPlace(u, p, ctx))
      if (!host) rest.push(p)
    }
    packInto(rest, false)
  } else {
    packInto(pieces, true)
  }

  const units = states.map((u, i) => ({ ...finalizeUnit(u, ctx), n: i + 1 }))
  const totalKg = pieces.reduce((a, p) => a + p.kg, 0)
  return { units, unassigned, pieces, totalKg, ctx: { segs: ctx.segs, region: ctx.region, gap: ctx.gap, strategy, flags } }
}
