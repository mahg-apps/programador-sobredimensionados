import { planLoad } from '../src/lib/solver.js'
import { computeRoute } from '../src/lib/route.js'
import { priceAll } from '../src/lib/pricing.js'

const prods = [
  { id: 'a', nombre: 'Prensa', cant: 1, L: 4.2, W: 2.4, H: 3.4, kg: 14000, tipo: 'maquinaria', apilable: false, rotable: true },
  { id: 'b', nombre: 'Cajas', cant: 6, L: 1.2, W: 1.0, H: 1.0, kg: 400, tipo: 'embalada', apilable: true, rotable: true },
  { id: 'c', nombre: 'Tanque', cant: 1, L: 9.0, W: 3.1, H: 3.0, kg: 8000, tipo: 'acero', apilable: false, rotable: false }
]
for (const strategy of ['trips', 'permits']) {
  const route = computeRoute('mx-mty', 'us-dal')
  const cfg = { fx: 20.2, margen: 0.18, tarMXN: 0, tarUSD: 0 }
  const plan = planLoad(prods, { route, gapM: 0.1, strategy, flags: { hotshot: true }, cfg })
  const price = priceAll(plan.units, route, cfg)
  console.log('==', strategy, 'units', plan.units.length, 'unassigned', plan.unassigned.length, 'saleUSD', price.saleUSD)
  for (const u of plan.units) {
    console.log(u.n, u.label.es, 'pcs', u.nPieces, 'kg', u.kg, 'W', u.cargoW.toFixed(2), 'H', u.topH.toFixed(2),
      'bal', u.balance.front, 'permit', u.permit, 'pilots', u.pilots, 'warn', u.warnings.map((w) => w.code).join(','))
  }
}
const heavy = planLoad([{ id: 'h', nombre: 'Transformador', cant: 1, L: 6, W: 3.2, H: 3.8, kg: 52000, tipo: 'maquinaria', apilable: false, rotable: true }],
  { route: computeRoute('us-hou', 'us-chi'), gapM: 0.1, strategy: 'trips', flags: {}, cfg: { fx: 20.2, margen: 0.18 } })
console.log('heavy', heavy.units.map((u) => u.label.es + ' ' + u.kg + ' permit=' + u.permit + ' pilots=' + u.pilots), heavy.unassigned.length)

// ---- salidas: SVG, correo, CSV, PDF, claves i18n
import { writeFileSync, readFileSync, readdirSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { sideSvg, topSvg } from '../src/lib/diagrams.js'
import { buildEmailHtml } from '../src/lib/emailHtml.js'
import { buildCsv } from '../src/lib/csv.js'
import { buildPdf } from '../src/lib/pdf.js'
import { hasKey } from '../src/lib/i18n.js'
import { EQUIPOS } from '../src/data/equipos.js'

const out = process.env.SMOKE_OUT || 'dist-smoke'
mkdirSync(out, { recursive: true })
const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
const route = computeRoute('mx-mty', 'us-dal')
const cfg = { fx: 20.2, margen: 0.18, tarMXN: 0, tarUSD: 0 }
const project = { membrete: 'Ambos', lang: 'es', cliente: 'ACME & Cía', contacto: 'Ana', referencia: 'T-001', ejNombre: 'Mario', ejCargo: 'Ejecutivo', ejTel: '+52 81', ejCorreo: 'a@b.com', firmaCliente: true }
for (const lang of ['es', 'en']) {
  const plan = planLoad(prods, { route, gapM: 0.1, strategy: 'trips', flags: { hotshot: true, weather: lang === 'en' }, cfg })
  const price = priceAll(plan.units, route, cfg)
  const dg = plan.units.map(() => ({ side: { dataUrl: px, w: 800, h: 300 }, top: { dataUrl: px, w: 800, h: 300 } }))
  const logos = { hdships: { dataUrl: px, w: 520, h: 140 }, rosula: { dataUrl: px, w: 520, h: 140 } }
  const em = buildEmailHtml({ lang, project, route, products: prods, plan, logos, diagrams: dg, sig: null })
  const csv = buildCsv({ lang, project, route, cfg, products: prods, plan, price })
  const doc = buildPdf({ lang, project, route, cfg, products: prods, plan, price, logos, diagrams: dg, sig: { dataUrl: px, w: 100, h: 40 } })
  writeFileSync(join(out, `email-${lang}.html`), em.html)
  writeFileSync(join(out, `plan-${lang}.csv`), csv)
  writeFileSync(join(out, `quote-${lang}.pdf`), Buffer.from(doc.output('arraybuffer')))
  plan.units.forEach((u) => {
    writeFileSync(join(out, `u${u.n}-${lang}-side.svg`), sideSvg(u, plan.ctx, lang))
    writeFileSync(join(out, `u${u.n}-${lang}-top.svg`), topSvg(u, plan.ctx, lang))
  })
  console.log(lang, 'pdf pages', doc.getNumberOfPages(), 'csv bytes', csv.length, 'email bytes', em.html.length, 'price', price.saleUSD, price.saleMXN, /\$/.test(em.html) ? 'EMAIL TIENE $!' : 'email sin precios')
}
// un SVG por tipo de equipo
for (const eq of EQUIPOS) {
  const p = planLoad([{ id: 'x', nombre: 'Pieza', cant: 1, L: 2, W: 1.5, H: 1.2, kg: 1500, tipo: 'embalada', apilable: false, rotable: true }], { route, gapM: 0.1, strategy: 'trips', flags: { hotshot: true }, cfg })
  const u = { ...p.units[0], eq, zonas: p.units[0].zonas }
  console.log(eq.id, 'ok')
}
// claves i18n usadas en el código
const used = new Set()
const walk = (d) => {
  for (const f of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, f.name)
    if (f.isDirectory()) walk(p)
    else if (/\.(jsx?|mjs)$/.test(f.name)) for (const m of readFileSync(p, 'utf8').matchAll(/\bt\((?:lang|l), '([a-z_A-Z]+)'/g)) used.add(m[1])
  }
}
walk('src')
const missing = [...used].filter((k) => !hasKey(k))
console.log('claves i18n usadas', used.size, 'faltantes', missing)
