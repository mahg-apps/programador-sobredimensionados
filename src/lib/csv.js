import { fmt } from './units'
import { conceptLabel, placementRows, permitText, pilotText } from './reportData'

const q = (v) => {
  const s = v === undefined || v === null ? '' : String(v)
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}
const line = (arr) => arr.map(q).join(',')

export function buildCsv({ lang, project, route, cfg, products, plan, price }) {
  const L = []
  const es = lang !== 'en'
  L.push(line([es ? 'PLAN DE CARGA' : 'LOAD PLAN']))
  L.push(line([es ? 'Referencia' : 'Reference', project.referencia]))
  L.push(line([es ? 'Cliente' : 'Client', project.cliente]))
  L.push(line([es ? 'Ejecutivo' : 'Executive', project.ejNombre, project.ejCargo, project.ejTel, project.ejCorreo]))
  L.push(line([es ? 'Origen' : 'Origin', route.origen?.nombre, es ? 'Destino' : 'Destination', route.destino?.nombre]))
  L.push(line(['km MX', route.km, 'mi US', route.mi, es ? 'Estados' : 'States', route.estados, 'FX', cfg.fx]))
  L.push('')
  L.push(line([es ? 'LOTE (m, kg)' : 'LOT (m, kg)']))
  L.push(line(['#', es ? 'Producto' : 'Product', es ? 'Cant' : 'Qty', es ? 'Largo m' : 'Length m', es ? 'Ancho m' : 'Width m', es ? 'Alto m' : 'Height m', es ? 'Peso kg c/u' : 'Weight kg ea', es ? 'Tipo' : 'Type', es ? 'Apilable' : 'Stackable', es ? 'Rota 90' : 'Rotate 90']))
  products.forEach((p, i) => L.push(line([i + 1, p.nombre, p.cant, fmt(p.L, 3), fmt(p.W, 3), fmt(p.H, 3), fmt(p.kg, 1), p.tipo, p.apilable ? 'SI' : 'NO', p.rotable ? 'SI' : 'NO'])))
  L.push('')
  L.push(line([es ? 'UNIDADES' : 'UNITS']))
  L.push(line([es ? 'Unidad' : 'Unit', es ? 'Equipo' : 'Equipment', es ? 'Piezas' : 'Pieces', 'kg', es ? 'Largo cama m' : 'Deck length m', es ? 'Ancho carga m' : 'Cargo width m', es ? 'Alto total m' : 'Total height m', es ? '% delanteros' : '% front', es ? '% traseros' : '% rear', es ? 'Permisos' : 'Permits', es ? 'Pilotos' : 'Escorts', 'WLL kg', es ? 'WLL requerido kg' : 'WLL required kg']))
  for (const u of plan.units) {
    L.push(line([u.n, u.label[lang] || u.label.es, u.nPieces, fmt(u.kg, 0), fmt(u.trailerLen, 2), fmt(u.cargoW, 2), fmt(u.topH, 2), u.balance.front, u.balance.rear, permitText(u, lang, plan.ctx), pilotText(u, lang, plan.ctx), fmt(u.lash.wllProvided, 0), fmt(u.lash.wllRequired, 0)]))
  }
  L.push('')
  L.push(line([es ? 'COLOCACIÓN Y SUJECIÓN' : 'PLACEMENT AND SECUREMENT']))
  L.push(line([es ? 'Unidad' : 'Unit', '#', es ? 'Producto' : 'Product', es ? 'Dimensiones' : 'Dimensions', 'kg', es ? 'Posición' : 'Position', 'x m', 'y m', 'z m', es ? 'Sujeción' : 'Securement']))
  for (const u of plan.units) {
    const rows = placementRows(u, lang)
    u.placed.forEach((p, i) => L.push(line([u.n, rows[i].pi, rows[i].name, rows[i].dims, rows[i].kg, rows[i].pos, fmt(p.x, 2), fmt(p.y, 2), fmt(p.zBase, 2), rows[i].lash])))
  }
  if (plan.unassigned.length) {
    L.push('')
    L.push(line([es ? 'PIEZAS NO ASIGNADAS' : 'UNASSIGNED PIECES']))
    plan.unassigned.forEach((x) => L.push(line([x.piece.pi, x.piece.name, x.reasons.map((r) => r.code).join('|')])))
  }
  L.push('')
  L.push(line([es ? 'COTIZACIÓN INTERNA' : 'INTERNAL QUOTE', 'margen/margin', cfg.margen]))
  L.push(line([es ? 'Unidad' : 'Unit', es ? 'Concepto' : 'Item', es ? 'Moneda' : 'Currency', es ? 'Costo' : 'Cost', es ? 'Venta' : 'Sale', 'Venta USD', 'Venta MXN']))
  plan.units.forEach((u, i) => {
    for (const ln of price.per[i].lines) L.push(line([u.n, conceptLabel(lang, ln.key), ln.ccy, fmt(ln.cost, 2), fmt(ln.sale, 2), fmt(ln.saleUSD, 2), fmt(ln.saleMXN, 2)]))
  })
  L.push(line(['TOTAL', '', '', '', '', fmt(price.saleUSD, 2), fmt(price.saleMXN, 2)]))
  L.push(line([es ? 'Costo total USD' : 'Total cost USD', fmt(price.costUSD, 2), es ? 'Margen USD' : 'Margin USD', fmt(price.margenUSD, 2)]))
  return '\uFEFF' + L.join('\r\n')
}

export function downloadText(filename, text, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
