import { LIM, WLL, heightLimit } from '../data/normas'
import { fmt, ftIn } from './units'

const pick = (lang, es, en) => (lang === 'en' ? en : es)

// Texto automático "Justificación Técnica del Equipo" (para el cliente, sin precios)
export function justify(unit, ctx, lang) {
  const eq = unit.eq
  const L = (es, en) => pick(lang, es, en)
  const out = []
  const segs = ctx.segs
  const region = ctx.region
  const regTxt = region === 'X' ? L('ruta transfronteriza (NOM-012 y DOT/FMCSA)', 'cross-border route (NOM-012 and DOT/FMCSA)') : region === 'MX' ? L('ruta nacional (NOM-012)', 'Mexico domestic route (NOM-012)') : L('ruta en EE. UU. (DOT/FMCSA)', 'U.S. route (DOT/FMCSA)')

  const main = unit.zonas.filter((z) => z.usable).sort((a, b) => a.deckH - b.deckH)[0]
  out.push(
    L(
      `Se asigna ${unit.label.es}, adecuado para ${eq.uso.es}. Cama útil de ${fmt(main.deckH, 2)} m (${ftIn(main.deckH)}) de altura y ${fmt(unit.bedW, 2)} m (${ftIn(unit.bedW)}) de ancho, evaluado bajo ${regTxt}.`,
      `${unit.label.en} is assigned, suited for ${eq.uso.en}. Usable deck at ${fmt(main.deckH, 2)} m (${ftIn(main.deckH)}) height and ${fmt(unit.bedW, 2)} m (${ftIn(unit.bedW)}) width, evaluated under ${regTxt}.`
    )
  )

  const stackN = unit.placed.filter((p) => p.level > 0).length
  const rotN = unit.placed.filter((p) => p.rot).length
  out.push(
    L(
      `La unidad transporta ${unit.nPieces} pieza(s) con peso total de ${fmt(unit.kg, 0)} kg (${fmt(unit.kg * 2.20462, 0)} lbs): ${fmt(unit.util * 100, 0)}% de la capacidad ${unit.overweight ? 'multieje' : 'legal'} del equipo (${fmt(unit.overweight ? eq.pesoMulti : unit.payloadStd, 0)} kg). Dimensiones totales de la carga: ancho ${fmt(unit.cargoW, 2)} m, alto total sobre piso ${fmt(unit.topH, 2)} m.` +
        (stackN ? ` Se apilan ${stackN} pieza(s) respetando lo más pesado abajo.` : '') +
        (rotN ? ` ${rotN} pieza(s) se giran 90° para aprovechar la cama.` : ''),
      `The unit carries ${unit.nPieces} piece(s) with a total weight of ${fmt(unit.kg, 0)} kg (${fmt(unit.kg * 2.20462, 0)} lbs): ${fmt(unit.util * 100, 0)}% of the equipment's ${unit.overweight ? 'multi-axle' : 'legal'} capacity (${fmt(unit.overweight ? eq.pesoMulti : unit.payloadStd, 0)} kg). Overall cargo dimensions: width ${fmt(unit.cargoW, 2)} m, total height above ground ${fmt(unit.topH, 2)} m.` +
        (stackN ? ` ${stackN} piece(s) are stacked, heaviest at the bottom.` : '') +
        (rotN ? ` ${rotN} piece(s) are rotated 90° to use the deck efficiently.` : '')
    )
  )

  if (ctx.flags.weather && eq.id === 'conestoga')
    out.push(L('Se prioriza Conestoga por tratarse de carga sensible al clima: la lona rodante protege de lluvia y polvo sin retirar la lona para cargar.', 'Conestoga is prioritized because the cargo is weather sensitive: the rolling tarp protects against rain and dust and allows side/top loading.'))
  if (ctx.flags.tracked && eq.id === 'rgn')
    out.push(L('Se prioriza RGN para maquinaria rodante/orugas: el cuello desmontable permite cargar por rampa y el pozo de 0.46 m (18") minimiza la altura total.', 'RGN is prioritized for wheeled/tracked machinery: the detachable gooseneck allows ramp loading and the 0.46 m (18") well minimizes overall height.'))
  if (eq.id === 'hotshot')
    out.push(L('Hot Shot ofrece disponibilidad inmediata y menor costo para lotes ligeros/urgentes.', 'Hot Shot offers immediate availability and lower cost for light/urgent lots.'))
  if (['doubledrop', 'lowboy', 'rgn', 'stepdeck'].includes(eq.id) && !unit.permit)
    out.push(L('La altura reducida de cama mantiene la carga dentro del límite legal de altura total y evita permiso de sobredimensión.', 'The lowered deck keeps the cargo within the legal total-height limit and avoids an oversize permit.'))

  // permisos / pilotos
  if (!unit.permit) {
    out.push(L('La configuración cumple los límites legales sin permiso: ' + segs.map((s) => `${s === 'MX' ? 'México' : 'EE. UU.'} ${LIM[s].width.toFixed(2)} m de ancho / ${heightLimit(ctx.region).toFixed(2)} m de alto`).join('; ') + '.', 'The configuration complies with legal limits without a permit: ' + segs.map((s) => `${s === 'MX' ? 'Mexico' : 'U.S.'} ${LIM[s].width.toFixed(2)} m wide / ${heightLimit(ctx.region).toFixed(2)} m high`).join('; ') + '.'))
  } else {
    const parts = []
    for (const s of segs) {
      const g = unit.seg[s]
      if (!g.permit) continue
      const why = []
      if (g.widthOver) why.push(L(`ancho ${fmt(g.width, 2)} m > ${LIM[s].width.toFixed(2)} m`, `width ${fmt(g.width, 2)} m > ${LIM[s].width.toFixed(2)} m`))
      if (g.heightOver) why.push(L(`alto total ${fmt(g.height, 2)} m sobre el límite legal`, `total height ${fmt(g.height, 2)} m above the legal limit`))
      if (g.length) why.push(L(`saliente trasera de ${fmt(unit.overhang, 2)} m`, `${fmt(unit.overhang, 2)} m rear overhang`))
      if (g.weight) why.push(L(`pieza indivisible de ${fmt(unit.kg, 0)} kg (sobrepeso)`, `indivisible ${fmt(unit.kg, 0)} kg piece (overweight)`))
      parts.push(`${s === 'MX' ? 'México (SICT)' : 'EE. UU. (DOT)'}: ${why.join(', ')}`)
    }
    out.push(L('Requiere permiso de transporte especial — ' + parts.join('; ') + '. Los permisos de sobrepeso aplican solo a una pieza indivisible.', 'Special transport permit required — ' + parts.join('; ').replace('México (SICT)', 'Mexico (SICT)').replace('EE. UU. (DOT)', 'U.S. (DOT)') + '. Overweight permits apply only to a single indivisible piece.'))
  }
  const pil = segs.filter((s) => unit.seg[s].pilots > 0).map((s) => `${s === 'MX' ? 'MX' : 'US'}: ${unit.seg[s].pilots}`)
  out.push(pil.length ? L(`Unidades piloto (escorts) requeridas — ${pil.join(' / ')}.`, `Escort (pilot car) units required — ${pil.join(' / ')}.`) : L('No se requieren unidades piloto.', 'No escort units are required.'))

  out.push(
    L(
      `Balance de ejes: ${unit.balance.front}% del peso sobre la quinta rueda/tractor y ${unit.balance.rear}% sobre los ejes del remolque (${unit.balance.ok ? 'dentro del rango ideal 35–65%' : 'FUERA del rango ideal 35–65%'}).`,
      `Axle balance: ${unit.balance.front}% of the weight on the fifth wheel/tractor and ${unit.balance.rear}% on the trailer axles (${unit.balance.ok ? 'within the ideal 35–65% range' : 'OUTSIDE the ideal 35–65% range'}).`
    )
  )
  const ls = unit.lash
  out.push(
    L(
      `Sujeción: ${ls.chains} cadena(s) ${WLL.chain.label.es} y ${ls.straps} banda(s) ${WLL.strap.label.es}; WLL total ${fmt(ls.wllProvided, 0)} kg contra ${fmt(ls.wllRequired, 0)} kg requeridos (>= 50% del peso, NOM-015 / FMCSA).`,
      `Securement: ${ls.chains} ${WLL.chain.label.en} chain(s) and ${ls.straps} ${WLL.strap.label.en}(s); total WLL ${fmt(ls.wllProvided, 0)} kg versus ${fmt(ls.wllRequired, 0)} kg required (>= 50% of cargo weight, NOM-015 / FMCSA).`
    )
  )
  return out
}
