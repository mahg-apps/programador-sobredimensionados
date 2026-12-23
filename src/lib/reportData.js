import { t } from './i18n'
import { fmt } from './units'
import { lashingFor } from './lashing'
import { WLL } from '../data/normas'

export const COMPANIES = {
  hdships: { name: 'HDShips', tag: { es: 'México / Transfronterizo', en: 'Mexico / Cross-Border' }, logo: 'logos/logo-hdships.png' },
  rosula: { name: 'ROSULA LLC', tag: { es: 'EE. UU. / Cross-Border', en: 'U.S. / Cross-Border' }, logo: 'logos/logo-rosula.png' }
}

export const companyKeys = (membrete) => (membrete === 'Ambos' ? ['hdships', 'rosula'] : membrete === 'ROSULA LLC' ? ['rosula'] : ['hdships'])

export const conceptLabel = (lang, key) => t(lang, 'c_' + key)

export function tipoLabel(lang, tipo) {
  return t(lang, 't_' + tipo)
}

// Filas de colocación de una unidad (sin precios)
export function placementRows(unit, lang) {
  return unit.placed.map((p) => {
    const l = p.lashing
    const type = l.chain ? WLL.chain.label[lang] : WLL.strap.label[lang]
    return {
      pi: p.piece.pi,
      name: p.piece.name + (p.piece.of > 1 ? ` (${p.piece.serial}/${p.piece.of})` : ''),
      dims: `${fmt(p.piece.L, 2)} × ${fmt(p.piece.W, 2)} × ${fmt(p.piece.H, 2)} m`,
      kg: fmt(p.piece.kg, 0),
      pos: `${unit.zonas[p.zoneIdx].nombre[lang]}${p.level ? ' ↑' : ''}${p.rot ? ' (90°)' : ''}`,
      lash: `${l.n} × ${type}`
    }
  })
}

export function permitText(unit, lang, ctx) {
  if (!unit.permit) return t(lang, 'sin_permiso')
  const segs = ctx.segs.filter((s) => unit.seg[s].permit).map((s) => (s === 'MX' ? 'SICT (MX)' : 'DOT (US)'))
  return `${t(lang, 'permiso_req')}: ${segs.join(' + ')}`
}

export function pilotText(unit, lang, ctx) {
  const p = ctx.segs.filter((s) => unit.seg[s].pilots > 0).map((s) => `${s}: ${unit.seg[s].pilots}`)
  return p.length ? p.join(' / ') : t(lang, 'sin_pilotos')
}

export function warningText(w, lang) {
  const vars = { v: typeof w.v === 'number' ? fmt(w.v, w.code === 'hotshot' ? 0 : 2) : '' }
  return t(lang, 'w_' + w.code, vars)
}

export function reasonText(r, lang) {
  return t(lang, 'r_' + r.code, { v: r.v ? fmt(r.v, r.code === 'weight' ? 0 : 2) : '', max: r.max ? fmt(r.max, r.code === 'weight' ? 0 : 2) : '' })
}

export { lashingFor }

export const CONDICIONES = [
  {
    es: 'Vigencia: esta cotización tiene una vigencia de 15 días naturales y está sujeta a disponibilidad de equipo y a confirmación de fechas de carga.',
    en: 'Validity: this quote is valid for 15 calendar days and is subject to equipment availability and confirmation of loading dates.'
  },
  {
    es: 'Precios: expresados en USD y MXN al tipo de cambio indicado; no incluyen IVA ni impuestos aplicables, cargos aduanales, maniobras especiales ni seguro de carga.',
    en: 'Pricing: shown in USD and MXN at the exchange rate indicated; excludes VAT and applicable taxes, customs charges, special handling and cargo insurance.'
  },
  {
    es: 'Permisos y escoltas: los permisos de sobredimensión/sobrepeso y las unidades piloto se gestionan con base en las dimensiones y pesos reales declarados; cualquier variación puede modificar el precio y los tiempos de emisión de la autoridad (SICT / DOT).',
    en: 'Permits and escorts: oversize/overweight permits and escort units are arranged based on the actual declared dimensions and weights; any variation may change the price and the issuance times of the authority (SICT / DOT).'
  },
  {
    es: 'Carga, descarga y demoras: incluye 2 horas libres por maniobra de carga y de descarga; el tiempo adicional (detención) se factura conforme a tarifa de mercado. La sujeción es responsabilidad del transportista conforme a NOM-015 / FMCSA.',
    en: 'Loading, unloading and delays: includes 2 free hours per loading and unloading operation; additional time (detention) is billed at market rate. Cargo securement is the carrier\'s responsibility per NOM-015 / FMCSA.'
  },
  {
    es: 'Seguro y responsabilidad: la carga viaja sin seguro salvo contratación expresa; la responsabilidad del transportista se limita a lo establecido en la legislación aplicable (Ley de Caminos, Puentes y Autotransporte Federal / Carmack Amendment).',
    en: 'Insurance and liability: cargo travels uninsured unless expressly contracted; the carrier\'s liability is limited as established by applicable law (Mexican Federal Roads, Bridges and Motor Carrier Law / Carmack Amendment).'
  },
  {
    es: 'Aceptación y pago: la aceptación se formaliza con la firma de este documento o por correo electrónico; las condiciones de crédito están sujetas a aprobación. Cancelaciones con menos de 24 h de anticipación pueden generar cargo por unidad movilizada.',
    en: 'Acceptance and payment: acceptance is formalized by signing this document or by email; credit terms are subject to approval. Cancellations with less than 24 h notice may incur a charge for the dispatched unit.'
  }
]
