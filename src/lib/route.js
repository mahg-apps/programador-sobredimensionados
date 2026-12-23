import { HUB_POR_ID } from '../data/hubs'

function haversineKm(a, b) {
  const R = 6371
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

// Devuelve la ruta calculada + región normativa. ov = {km, mi, estados} (números o '' para automático)
export function computeRoute(origenId, destinoId, ov = {}) {
  const o = HUB_POR_ID[origenId]
  const d = HUB_POR_ID[destinoId]
  if (!o || !d) return { region: 'MX', segs: ['MX'], km: 0, mi: 0, estados: 0, auto: { km: 0, mi: 0, estados: 0 }, origen: o, destino: d }
  let region
  let km = 0
  let mi = 0
  let estados = 0
  if (o.pais === 'MX' && d.pais === 'MX') {
    region = 'MX'
    km = o.id === d.id ? 0 : Math.round(haversineKm(o, d) * 1.25)
  } else if (o.pais === 'US' && d.pais === 'US') {
    region = 'US'
    mi = o.id === d.id ? 0 : Math.round((haversineKm(o, d) * 1.2) / 1.609344)
    estados = o.id === d.id ? 0 : new Set([...o.estadosUSA, ...d.estadosUSA]).size
  } else {
    region = 'X'
    const hmx = o.pais === 'MX' ? o : d
    const hus = o.pais === 'US' ? o : d
    km = hmx.kmMX
    mi = hus.millasUSA
    estados = hus.estadosUSA.length
  }
  const auto = { km, mi, estados }
  const num = (v, def) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? def : Number(v))
  km = num(ov.km, km)
  mi = num(ov.mi, mi)
  estados = num(ov.estados, estados)
  const segs = region === 'MX' ? ['MX'] : region === 'US' ? ['US'] : ['MX', 'US']
  return { region, segs, km, mi, estados, auto, origen: o, destino: d }
}
