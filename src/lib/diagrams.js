import { LIM, heightLimit } from '../data/normas'

export const PALETTE = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2', '#ca8a04', '#db2777', '#4b5563', '#65a30d', '#7c3aed', '#0d9488', '#b45309', '#be123c', '#1d4ed8', '#15803d', '#a21caf', '#c2410c', '#0369a1', '#854d0e']
export const colorOf = (pi) => PALETTE[(pi - 1) % PALETTE.length]

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const f = (n) => Number(n).toFixed(1)
const m2 = (n) => Number(n).toFixed(2)
const FONT = 'font-family="Arial, Helvetica, sans-serif"'

const TXT = {
  es: { len: 'Largo', hLegal: 'Alto legal', hTotal: 'Alto total', unit: 'Unidad', zone: 'Zonas', kp: 'Quinta rueda', cg: 'Centro de gravedad', chain: 'Cadena', strap: 'Banda', width: 'Ancho carga', front: 'Frente', rear: 'Atrás', rot: '90°' },
  en: { len: 'Length', hLegal: 'Legal height', hTotal: 'Total height', unit: 'Unit', zone: 'Zones', kp: 'Fifth wheel', cg: 'Center of gravity', chain: 'Chain', strap: 'Strap', width: 'Cargo width', front: 'Front', rear: 'Rear', rot: '90°' }
}

function wheel(cx, cy, r) {
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="#111827"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.55)}" fill="#9ca3af"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.2)}" fill="#374151"/>`
}

/* =========================================================== vista lateral */
export function sideSvg(unit, ctx, lang = 'es') {
  const T = TXT[lang] || TXT.es
  const eq = unit.eq
  const S = 34
  const tractorBack = 5.4
  const maxX = Math.max(unit.trailerLen, unit.cargoEnd) + 1.4
  const maxH = Math.max(unit.topH, 4.4, heightLimit(ctx.region)) + 0.5
  const padL = 14
  const padT = 40
  const padB = 58
  const W = padL + (tractorBack + maxX) * S + 100
  const H = padT + maxH * S + padB
  const gy = padT + maxH * S
  const X = (m) => padL + (m + tractorBack) * S
  const Y = (h) => gy - h * S
  const o = []
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W)}" height="${Math.round(H)}" viewBox="0 0 ${Math.round(W)} ${Math.round(H)}" ${FONT}>`)
  o.push(`<rect width="100%" height="100%" fill="#ffffff"/>`)
  o.push(`<text x="${padL}" y="18" font-size="14" font-weight="bold" fill="#0b1f33">${esc(T.unit)} ${unit.n} — ${esc(unit.label[lang] || unit.label.es)}</text>`)
  o.push(`<text x="${padL}" y="33" font-size="11" fill="#475569">${Math.round(unit.kg).toLocaleString('en-US')} kg · ${esc(T.hTotal)} ${m2(unit.topH)} m · ${m2(unit.cargoW)} m</text>`)
  o.push(`<rect x="0" y="${f(gy)}" width="${Math.round(W)}" height="${Math.round(H - gy)}" fill="#f1f5f9"/>`)
  o.push(`<line x1="0" y1="${f(gy)}" x2="${Math.round(W)}" y2="${f(gy)}" stroke="#334155" stroke-width="1.5"/>`)

  // líneas de altura legal
  const legals = [heightLimit(ctx.region)]
  legals.forEach((h, i) => {
    const seg = ctx.region === 'MX' ? 'MX' : 'US'
    o.push(`<line x1="${f(X(-tractorBack))}" y1="${f(Y(h))}" x2="${f(X(maxX - 1.2))}" y2="${f(Y(h))}" stroke="#dc2626" stroke-width="1" stroke-dasharray="6 4"/>`)
    o.push(`<text x="${f(X(-tractorBack) + 2 + i * 150)}" y="${f(Y(h) - 3)}" font-size="9.5" fill="#dc2626">${esc(T.hLegal)} ${ctx.region === 'X' ? 'US/X' : seg} ${m2(h)} m</text>`)
  })

  // ---- tractor / camioneta
  const kp = eq.kingpinX
  if (eq.id === 'hotshot') {
    const bx = -5.6
    o.push(`<path d="M${f(X(bx))} ${f(Y(0.55))} L${f(X(bx))} ${f(Y(0.95))} L${f(X(-4.9))} ${f(Y(1.05))} L${f(X(-4.2))} ${f(Y(1.4))} L${f(X(-3.5))} ${f(Y(2.05))} L${f(X(-2.0))} ${f(Y(2.05))} L${f(X(-1.8))} ${f(Y(1.5))} L${f(X(-1.8))} ${f(Y(1.15))} L${f(X(1.6))} ${f(Y(1.15))} L${f(X(1.6))} ${f(Y(0.6))} Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1"/>`)
    o.push(`<path d="M${f(X(-3.4))} ${f(Y(1.95))} L${f(X(-2.9))} ${f(Y(1.5))} L${f(X(-2.1))} ${f(Y(1.5))} L${f(X(-2.1))} ${f(Y(1.95))} Z" fill="#bfdbfe"/>`)
    o.push(wheel(X(-4.3), Y(0.45), 0.45 * S))
    o.push(wheel(X(-0.3), Y(0.45), 0.45 * S))
    o.push(wheel(X(0.15), Y(0.45), 0.45 * S))
  } else {
    // chasis y quinta rueda
    o.push(`<rect x="${f(X(-4.2))}" y="${f(Y(1.12))}" width="${f(6.2 * S)}" height="${f(0.22 * S)}" fill="#1f2937"/>`)
    // cofre y cabina
    o.push(`<path d="M${f(X(-5.1))} ${f(Y(0.7))} L${f(X(-5.1))} ${f(Y(1.75))} L${f(X(-4.9))} ${f(Y(1.95))} L${f(X(-3.9))} ${f(Y(1.95))} L${f(X(-3.7))} ${f(Y(2.0))} L${f(X(-3.2))} ${f(Y(3.15))} L${f(X(-0.8))} ${f(Y(3.15))} L${f(X(-0.6))} ${f(Y(1.12))} L${f(X(-3.9))} ${f(Y(1.12))} L${f(X(-3.9))} ${f(Y(0.7))} Z" fill="#1e3a8a" stroke="#172554" stroke-width="1"/>`)
    o.push(`<path d="M${f(X(-3.65))} ${f(Y(2.95))} L${f(X(-3.35))} ${f(Y(2.2))} L${f(X(-2.3))} ${f(Y(2.2))} L${f(X(-2.3))} ${f(Y(2.95))} Z" fill="#bfdbfe"/>`)
    o.push(`<rect x="${f(X(-1.7))}" y="${f(Y(2.6))}" width="${f(0.9 * S)}" height="${f(0.75 * S)}" fill="#1e40af" stroke="#172554" stroke-width="0.8"/>`)
    o.push(`<rect x="${f(X(-0.15))}" y="${f(Y(1.12 + 0.18))}" width="${f(2.1 * S)}" height="${f(0.18 * S)}" fill="#475569"/>`) // quinta rueda
    o.push(`<rect x="${f(X(-4.2) - 3)}" y="${f(Y(2.15))}" width="3" height="${f(0.55 * S)}" fill="#fbbf24"/>`) // faro
    o.push(wheel(X(-4.2), Y(0.5), 0.5 * S))
    o.push(wheel(X(kp - 0.65), Y(0.5), 0.5 * S))
    o.push(wheel(X(kp + 0.65), Y(0.5), 0.5 * S))
  }

  // ---- remolque: perfil de cubierta
  const zs = unit.zonas
  const t = 0.2
  const slope = 0.45
  const pts = []
  zs.forEach((z, i) => {
    const x1 = z.start
    const x2 = z.start + z.len
    const prev = zs[i - 1]
    const next = zs[i + 1]
    if (!prev) pts.push([x1, z.deckH])
    else if (prev.deckH !== z.deckH) pts.push([x1 + (z.deckH < prev.deckH ? slope : 0), z.deckH])
    if (!next) pts.push([x2, z.deckH])
    else if (next.deckH !== z.deckH) pts.push([x2 - (next.deckH < z.deckH ? 0 : slope), z.deckH])
  })
  // transiciones verticales/inclinadas
  const top = []
  for (let i = 0; i < pts.length; i++) {
    top.push(pts[i])
  }
  const topPath = top.map((p, i) => `${i ? 'L' : 'M'}${f(X(p[0]))} ${f(Y(p[1]))}`).join(' ')
  const botPts = [...top].reverse().map((p) => [p[0], Math.max(p[1] - t, 0.34)])
  const botPath = botPts.map((p) => `L${f(X(p[0]))} ${f(Y(p[1]))}`).join(' ')
  o.push(`<path d="${topPath} ${botPath} Z" fill="#475569" stroke="#1e293b" stroke-width="1"/>`)
  o.push(`<path d="${topPath}" fill="none" stroke="#94a3b8" stroke-width="2"/>`)
  // cuello (zona no cargable) sombreado
  zs.filter((z) => !z.usable).forEach((z) => {
    o.push(`<rect x="${f(X(z.start))}" y="${f(Y(z.deckH))}" width="${f(z.len * S)}" height="${f(0.2 * S)}" fill="#fbbf24" opacity="0.6"/>`)
  })
  // ejes y llantas del remolque
  const ax = unit.trailerLen - eq.ejeDesdeAtras
  const spacing = 1.35
  const r = eq.id === 'lowboy' || eq.id === 'rgn' ? 0.42 : 0.5
  for (let k = 0; k < eq.ejes; k++) o.push(wheel(X(ax + (k - (eq.ejes - 1) / 2) * spacing), Y(r), r * S))
  // patas / pivote
  o.push(`<circle cx="${f(X(kp))}" cy="${f(Y(zs[0].deckH - 0.05))}" r="3" fill="#fbbf24" stroke="#78350f"/>`)
  if (eq.id === 'rgn') {
    const sx = zs[0].start + zs[0].len
    o.push(`<line x1="${f(X(sx))}" y1="${f(Y(zs[0].deckH))}" x2="${f(X(sx))}" y2="${f(Y(0.3))}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3 3"/>`)
  }

  // lona rodante Conestoga
  if (eq.id === 'conestoga') {
    const cx1 = 0.15
    const cx2 = unit.trailerLen - 0.05
    const hh = eq.altoLegal.us
    o.push(`<rect x="${f(X(cx1))}" y="${f(Y(1.5 + hh))}" width="${f((cx2 - cx1) * S)}" height="${f(hh * S)}" rx="5" fill="#e2e8f0" fill-opacity="0.35" stroke="#64748b" stroke-width="1.2" stroke-dasharray="5 3"/>`)
    for (let x = cx1 + 1.2; x < cx2; x += 1.2) o.push(`<line x1="${f(X(x))}" y1="${f(Y(1.5 + hh))}" x2="${f(X(x))}" y2="${f(Y(1.5))}" stroke="#94a3b8" stroke-width="0.8"/>`)
  }

  // ---- carga
  const items = [...unit.placed].sort((a, b) => b.y - a.y || a.level - b.level)
  for (const p of items) {
    const c = colorOf(p.piece.pi)
    const x = X(p.x)
    const y = Y(p.zBase + p.h)
    const w = p.a * S
    const h = p.h * S
    o.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" fill-opacity="0.82" stroke="#0f172a" stroke-width="1"/>`)
    if (w > 16 && h > 12) o.push(`<text x="${f(x + w / 2)}" y="${f(y + h / 2 + 4)}" font-size="${Math.min(13, Math.max(9, h * 0.45))}" font-weight="bold" fill="#ffffff" text-anchor="middle">${p.piece.pi}</text>`)
  }

  // altura total
  const yt = Y(unit.topH)
  o.push(`<line x1="${f(X(-0.5))}" y1="${f(yt)}" x2="${f(X(unit.trailerLen + 0.4))}" y2="${f(yt)}" stroke="#ea580c" stroke-width="1" stroke-dasharray="2 3"/>`)
  o.push(`<text x="${f(X(unit.trailerLen + 0.45))}" y="${f(yt + 4)}" font-size="10" font-weight="bold" fill="#ea580c">${esc(T.hTotal)} ${m2(unit.topH)} m</text>`)

  // cotas inferiores
  const dy = gy + 16
  zs.forEach((z) => {
    o.push(`<line x1="${f(X(z.start) + 1)}" y1="${f(dy)}" x2="${f(X(z.start + z.len) - 1)}" y2="${f(dy)}" stroke="#64748b" stroke-width="1"/>`)
    o.push(`<line x1="${f(X(z.start) + 1)}" y1="${f(dy - 4)}" x2="${f(X(z.start) + 1)}" y2="${f(dy + 4)}" stroke="#64748b"/><line x1="${f(X(z.start + z.len) - 1)}" y1="${f(dy - 4)}" x2="${f(X(z.start + z.len) - 1)}" y2="${f(dy + 4)}" stroke="#64748b"/>`)
    if (z.len * S > 50) o.push(`<text x="${f(X(z.start + z.len / 2))}" y="${f(dy - 7)}" font-size="9.5" fill="#334155" text-anchor="middle">${esc(z.nombre[lang] || z.nombre.es)} ${m2(z.len)} m @ ${m2(z.deckH)} m</text>`)
  })
  o.push(`<line x1="${f(X(0))}" y1="${f(dy + 18)}" x2="${f(X(unit.trailerLen))}" y2="${f(dy + 18)}" stroke="#0b1f33" stroke-width="1.2"/>`)
  o.push(`<text x="${f(X(unit.trailerLen / 2))}" y="${f(dy + 32)}" font-size="11" font-weight="bold" fill="#0b1f33" text-anchor="middle">${esc(T.len)} ${m2(unit.trailerLen)} m (${Math.round(unit.trailerLen / 0.3048)}')</text>`)
  o.push(`<text x="${f(X(-tractorBack) + 2)}" y="${f(H - 6)}" font-size="9" fill="#64748b">${esc(T.front)} ◄</text><text x="${f(X(maxX) - 40)}" y="${f(H - 6)}" font-size="9" fill="#64748b">► ${esc(T.rear)}</text>`)
  o.push('</svg>')
  return o.join('')
}

/* =========================================================== vista en planta */
export function topSvg(unit, ctx, lang = 'es') {
  const T = TXT[lang] || TXT.es
  const eq = unit.eq
  const S = 34
  const wMax = Math.max(unit.bedW, unit.cargoW)
  const padL = 40
  const padT = 60
  const padB = 66
  const innerH = (wMax + 1.2) * S
  const W = padL + (Math.max(unit.trailerLen, unit.cargoEnd) + 1.6) * S + 90
  const H = padT + innerH + padB
  const cy = padT + innerH / 2
  const X = (m) => padL + m * S
  const Yc = (yb) => cy + (yb - unit.bedW / 2) * S // yb medido desde el borde izquierdo de la cama
  const o = []
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W)}" height="${Math.round(H)}" viewBox="0 0 ${Math.round(W)} ${Math.round(H)}" ${FONT}>`)
  o.push(`<defs><pattern id="hatch${unit.n}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#fbbf24" stroke-width="2"/></pattern></defs>`)
  o.push(`<rect width="100%" height="100%" fill="#ffffff"/>`)
  o.push(`<text x="14" y="18" font-size="14" font-weight="bold" fill="#0b1f33">${esc(T.unit)} ${unit.n} — ${esc(unit.label[lang] || unit.label.es)}</text>`)
  o.push(`<text x="14" y="33" font-size="11" fill="#475569">${esc(T.width)} ${m2(unit.cargoW)} m · ${esc(T.kp)} ${unit.balance.front}% / ${unit.balance.rear}%</text>`)

  // llantas (vista superior)
  const ax = unit.trailerLen - eq.ejeDesdeAtras
  for (let k = 0; k < eq.ejes; k++) {
    const x = ax + (k - (eq.ejes - 1) / 2) * 1.35
    o.push(`<rect x="${f(X(x - 0.5))}" y="${f(Yc(0) - 0.28 * S)}" width="${f(1.0 * S)}" height="${f(0.28 * S)}" rx="3" fill="#111827"/>`)
    o.push(`<rect x="${f(X(x - 0.5))}" y="${f(Yc(unit.bedW))}" width="${f(1.0 * S)}" height="${f(0.28 * S)}" rx="3" fill="#111827"/>`)
  }
  // cama
  o.push(`<rect x="${f(X(0))}" y="${f(Yc(0))}" width="${f(unit.trailerLen * S)}" height="${f(unit.bedW * S)}" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>`)
  unit.zonas.forEach((z, i) => {
    if (!z.usable) o.push(`<rect x="${f(X(z.start))}" y="${f(Yc(0))}" width="${f(z.len * S)}" height="${f(unit.bedW * S)}" fill="url(#hatch${unit.n})" opacity="0.5"/>`)
    if (i > 0) o.push(`<line x1="${f(X(z.start))}" y1="${f(Yc(0))}" x2="${f(X(z.start))}" y2="${f(Yc(unit.bedW))}" stroke="#475569" stroke-width="1" stroke-dasharray="5 3"/>`)
    if (z.len * S > 60) o.push(`<text x="${f(X(z.start + z.len / 2))}" y="${f(50)}" font-size="9.5" fill="#334155" text-anchor="middle">${esc(z.nombre[lang] || z.nombre.es)} · ${m2(z.deckH)} m</text>`)
  })
  // ancho legal
  o.push(`<line x1="${f(X(0))}" y1="${f(Yc(0))}" x2="${f(X(unit.trailerLen))}" y2="${f(Yc(0))}" stroke="#475569" stroke-width="0"/>`)
  // quinta rueda
  o.push(`<circle cx="${f(X(eq.kingpinX))}" cy="${f(Yc(unit.bedW / 2))}" r="6" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/>`)

  // piezas
  const items = [...unit.placed].sort((a, b) => a.level - b.level)
  for (const p of items) {
    const c = colorOf(p.piece.pi)
    const x = X(p.x)
    const y = Yc(p.y)
    const w = p.a * S
    const h = p.b * S
    const stacked = p.level > 0
    o.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" fill-opacity="${stacked ? 0.55 : 0.8}" stroke="#0f172a" stroke-width="${stacked ? 1 : 1.4}" ${stacked ? 'stroke-dasharray="4 2"' : ''}/>`)
    if (w > 22 && h > 14) {
      o.push(`<text x="${f(x + w / 2)}" y="${f(y + h / 2 - (h > 30 ? 2 : -4))}" font-size="${h > 30 ? 12 : 10}" font-weight="bold" fill="#ffffff" text-anchor="middle">${p.piece.pi}${stacked ? '↑' : ''}${p.rot && w > 52 ? ' ' + T.rot : ''}</text>`)
      if (h > 30 && w > 60) o.push(`<text x="${f(x + w / 2)}" y="${f(y + h / 2 + 12)}" font-size="9" fill="#ffffff" text-anchor="middle">${m2(p.a)}×${m2(p.b)} m</text>`)
    }
    // amarres
    const n = p.lashing.n
    const per = Math.ceil(n / 2)
    const col = p.lashing.chain ? '#111827' : '#f59e0b'
    for (let s = 0; s < 2; s++) {
      const cnt = s === 0 ? per : n - per
      for (let i = 0; i < cnt; i++) {
        const mx = x + ((i + 0.5) / cnt) * w
        const my = s === 0 ? y : y + h
        o.push(`<circle cx="${f(mx)}" cy="${f(my)}" r="3" fill="${col}" stroke="#ffffff" stroke-width="0.8"/>`)
      }
    }
  }
  // CG
  const gx = X(unit.cg.x)
  const gyy = Yc(unit.cg.y)
  o.push(`<circle cx="${f(gx)}" cy="${f(gyy)}" r="8" fill="none" stroke="#dc2626" stroke-width="2"/><line x1="${f(gx - 12)}" y1="${f(gyy)}" x2="${f(gx + 12)}" y2="${f(gyy)}" stroke="#dc2626" stroke-width="1.5"/><line x1="${f(gx)}" y1="${f(gyy - 12)}" x2="${f(gx)}" y2="${f(gyy + 12)}" stroke="#dc2626" stroke-width="1.5"/>`)

  // cotas
  const by = Yc(unit.bedW) + 22
  o.push(`<line x1="${f(X(0))}" y1="${f(by)}" x2="${f(X(unit.trailerLen))}" y2="${f(by)}" stroke="#0b1f33" stroke-width="1.2"/>`)
  o.push(`<text x="${f(X(unit.trailerLen / 2))}" y="${f(by + 14)}" font-size="11" font-weight="bold" fill="#0b1f33" text-anchor="middle">${esc(T.len)} ${m2(unit.trailerLen)} m</text>`)
  const rx = X(Math.max(unit.trailerLen, unit.cargoEnd)) + 18
  o.push(`<line x1="${f(rx)}" y1="${f(cy - (unit.cargoW / 2) * S)}" x2="${f(rx)}" y2="${f(cy + (unit.cargoW / 2) * S)}" stroke="#ea580c" stroke-width="1.5"/>`)
  o.push(`<text x="${f(rx + 5)}" y="${f(cy + 4)}" font-size="10" font-weight="bold" fill="#ea580c">${m2(unit.cargoW)} m</text>`)
  // leyenda
  const ly = H - 10
  o.push(`<circle cx="16" cy="${ly - 3}" r="3.5" fill="#111827"/><text x="24" y="${ly}" font-size="9.5" fill="#334155">${esc(T.chain)}</text>`)
  o.push(`<circle cx="76" cy="${ly - 3}" r="3.5" fill="#f59e0b"/><text x="84" y="${ly}" font-size="9.5" fill="#334155">${esc(T.strap)}</text>`)
  o.push(`<circle cx="136" cy="${ly - 3}" r="4" fill="none" stroke="#dc2626" stroke-width="1.5"/><text x="145" y="${ly}" font-size="9.5" fill="#334155">${esc(T.cg)}</text>`)
  o.push(`<circle cx="260" cy="${ly - 3}" r="4" fill="#fbbf24" stroke="#78350f"/><text x="269" y="${ly}" font-size="9.5" fill="#334155">${esc(T.kp)}</text>`)
  o.push('</svg>')
  return o.join('')
}
