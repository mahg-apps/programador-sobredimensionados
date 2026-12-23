import { t } from './i18n'
import { fmt } from './units'
import { justify } from './justify'
import { COMPANIES, companyKeys, placementRows, permitText, pilotText, warningText, reasonText, tipoLabel } from './reportData'

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const FONT = "font-family:Calibri,Arial,Helvetica,sans-serif;"
const TH = `style="${FONT}background:#1f4e79;color:#ffffff;padding:5px 8px;font-size:12px;text-align:left;border:1px solid #1f4e79;"`
const TD = `style="${FONT}padding:5px 8px;font-size:12px;border:1px solid #d5dde8;color:#1f2937;"`
const H2 = `style="${FONT}color:#1f4e79;font-size:16px;margin:18px 0 6px 0;border-bottom:2px solid #e8892b;padding-bottom:3px;"`

export const todayText = (lang) => new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { year: 'numeric', month: 'long', day: 'numeric' })

// Resumen para correo: SIN precios ni márgenes
export function buildEmailHtml({ lang, project, route, products, plan, logos, diagrams, sig }) {
  const L = (es, en) => (lang === 'en' ? en : es)
  const keys = companyKeys(project.membrete)
  const h = []
  h.push(`<div style="${FONT}max-width:760px;color:#1f2937;">`)

  // membrete
  h.push(`<table width="100%" cellpadding="0" cellspacing="0" style="border-bottom:3px solid #1f4e79;margin-bottom:10px;"><tr>`)
  for (const k of keys) {
    const lg = logos[k]
    h.push(`<td style="padding:6px 0;vertical-align:middle;">${lg ? `<img src="${lg.dataUrl}" alt="${esc(COMPANIES[k].name)}" height="44" style="height:44px;width:auto;border:0;">` : `<b style="${FONT}font-size:20px;color:#1f4e79;">${esc(COMPANIES[k].name)}</b>`}<div style="${FONT}font-size:11px;color:#64748b;">${esc(COMPANIES[k].name)} · ${esc(COMPANIES[k].tag[lang])}</div></td>`)
  }
  h.push(`</tr></table>`)

  h.push(`<div style="${FONT}font-size:20px;font-weight:bold;color:#0b1f33;">${L('Plan de carga y equipo recomendado', 'Load plan and recommended equipment')}</div>`)
  h.push(`<div style="${FONT}font-size:12px;color:#64748b;margin-bottom:8px;">${esc(todayText(lang))}${project.referencia ? ' · ' + L('Ref.', 'Ref.') + ' ' + esc(project.referencia) : ''}</div>`)
  if (project.cliente || project.contacto)
    h.push(`<p style="${FONT}font-size:13px;">${L('Estimado(a)', 'Dear')} ${esc(project.contacto || project.cliente)}${project.contacto && project.cliente ? ' (' + esc(project.cliente) + ')' : ''}:<br>${L('A continuación presentamos el plan de carga propuesto para su embarque, con el equipo, la distribución y los requisitos normativos.', 'Below is the proposed load plan for your shipment, with the equipment, load distribution and regulatory requirements.')}</p>`)

  // ruta
  h.push(`<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;">`)
  const row = (a, b) => `<tr><td ${TD} width="32%"><b>${esc(a)}</b></td><td ${TD}>${b}</td></tr>`
  h.push(row(t(lang, 'origen'), esc(`${route.origen?.nombre ?? ''}, ${route.origen?.estado ?? ''}`)))
  h.push(row(t(lang, 'destino'), esc(`${route.destino?.nombre ?? ''}, ${route.destino?.estado ?? ''}`)))
  h.push(row(t(lang, 'ruta_tipo'), esc(t(lang, 'r_' + route.region)) + (route.km ? ` · ${fmt(route.km, 0)} km` : '') + (route.mi ? ` · ${fmt(route.mi, 0)} mi` : '')))
  h.push(row(t(lang, 'viajes'), `${plan.units.length} · ${t(lang, 'peso_total')}: ${fmt(plan.totalKg, 0)} kg`))
  h.push(`</table>`)

  // lote
  h.push(`<h2 ${H2}>${t(lang, 'lote')}</h2>`)
  h.push(`<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;"><tr>${['#', t(lang, 'producto'), t(lang, 'cant'), L('Largo × Ancho × Alto (m)', 'L × W × H (m)'), t(lang, 'peso') + ' (kg)', t(lang, 'tipo')].map((c) => `<th ${TH}>${esc(c)}</th>`).join('')}</tr>`)
  products.forEach((p, i) => h.push(`<tr><td ${TD}>${i + 1}</td><td ${TD}>${esc(p.nombre)}</td><td ${TD}>${p.cant}</td><td ${TD}>${fmt(p.L, 2)} × ${fmt(p.W, 2)} × ${fmt(p.H, 2)}</td><td ${TD}>${fmt(p.kg, 0)}</td><td ${TD}>${esc(tipoLabel(lang, p.tipo))}${p.apilable ? ' · ' + L('apilable', 'stackable') : ''}</td></tr>`))
  h.push(`</table>`)

  // unidades
  plan.units.forEach((u, i) => {
    h.push(`<h2 ${H2}>${t(lang, 'unidad')} ${u.n} — ${esc(u.label[lang] || u.label.es)}</h2>`)
    const dg = diagrams[i]
    if (dg) {
      h.push(`<div style="margin:4px 0;"><img src="${dg.side.dataUrl}" alt="${t(lang, 'vista_lateral')}" width="720" style="width:100%;max-width:720px;height:auto;border:1px solid #d5dde8;"></div>`)
      h.push(`<div style="margin:4px 0;"><img src="${dg.top.dataUrl}" alt="${t(lang, 'vista_planta')}" width="720" style="width:100%;max-width:720px;height:auto;border:1px solid #d5dde8;"></div>`)
    }
    h.push(`<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;margin-top:6px;">`)
    h.push(row(t(lang, 'piezas'), `${u.nPieces} · ${fmt(u.kg, 0)} kg (${fmt(u.util * 100, 0)}% ${L('de capacidad', 'of capacity')})`))
    h.push(row(t(lang, 'dim_carga'), `${L('Ancho', 'Width')} ${fmt(u.cargoW, 2)} m · ${L('Alto total', 'Total height')} ${fmt(u.topH, 2)} m · ${L('Cama', 'Deck')} ${fmt(u.trailerLen, 2)} m`))
    h.push(row(t(lang, 'balance'), `${u.balance.front}% ${t(lang, 'del')} / ${u.balance.rear}% ${t(lang, 'tras')}`))
    h.push(row(t(lang, 'permisos'), esc(permitText(u, lang, plan.ctx))))
    h.push(row(t(lang, 'pilotos'), esc(pilotText(u, lang, plan.ctx))))
    h.push(`</table>`)
    h.push(`<div style="${FONT}font-size:13px;font-weight:bold;color:#1f4e79;margin:10px 0 3px 0;">${t(lang, 'justificacion')}</div><ul style="${FONT}font-size:12px;margin:0 0 6px 18px;padding:0;">`)
    for (const s of justify(u, plan.ctx, lang)) h.push(`<li style="margin-bottom:3px;">${esc(s)}</li>`)
    h.push(`</ul>`)
    h.push(`<div style="${FONT}font-size:13px;font-weight:bold;color:#1f4e79;margin:6px 0 3px 0;">${t(lang, 'sujecion')}</div>`)
    h.push(`<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;"><tr>${['#', t(lang, 'producto'), L('Dimensiones', 'Dimensions'), 'kg', L('Posición', 'Position'), L('Sujeción', 'Securement')].map((c) => `<th ${TH}>${esc(c)}</th>`).join('')}</tr>`)
    for (const r of placementRows(u, lang)) h.push(`<tr><td ${TD}>${r.pi}</td><td ${TD}>${esc(r.name)}</td><td ${TD}>${esc(r.dims)}</td><td ${TD}>${r.kg}</td><td ${TD}>${esc(r.pos)}</td><td ${TD}>${esc(r.lash)}</td></tr>`)
    h.push(`</table>`)
    if (u.warnings.length) h.push(`<ul style="${FONT}font-size:12px;color:#b45309;margin:6px 0 0 18px;padding:0;">${u.warnings.map((w) => `<li>${esc(warningText(w, lang))}</li>`).join('')}</ul>`)
  })

  if (plan.unassigned.length) {
    h.push(`<h2 ${H2}>${t(lang, 'no_asignadas')}</h2><ul style="${FONT}font-size:12px;color:#b91c1c;margin:0 0 6px 18px;padding:0;">`)
    for (const x of plan.unassigned) h.push(`<li>#${x.piece.pi} ${esc(x.piece.name)} — ${esc(x.reasons.map((r) => reasonText(r, lang)).join(' '))}</li>`)
    h.push(`</ul>`)
  }

  // firma
  h.push(`<div style="${FONT}font-size:13px;margin-top:18px;">${L('Quedamos atentos a sus comentarios.', 'We remain at your disposal for any comments.')}<br><br>`)
  if (sig) h.push(`<img src="${sig.dataUrl}" alt="" height="56" style="height:56px;width:auto;border:0;display:block;margin-bottom:2px;">`)
  h.push(`<b>${esc(project.ejNombre)}</b><br>${esc(project.ejCargo)}<br>${project.ejTel ? esc(project.ejTel) + '<br>' : ''}${esc(project.ejCorreo)}<br>${keys.map((k) => esc(COMPANIES[k].name)).join(' · ')}</div>`)
  h.push(`<div style="${FONT}font-size:10px;color:#94a3b8;margin-top:10px;">${t(lang, 'nota_email')}</div>`)
  h.push(`</div>`)

  // texto plano
  const txt = []
  txt.push(`${L('Plan de carga', 'Load plan')} — ${project.referencia || ''}`)
  txt.push(`${route.origen?.nombre} → ${route.destino?.nombre} (${plan.units.length} ${t(lang, 'viajes')}, ${fmt(plan.totalKg, 0)} kg)`)
  plan.units.forEach((u) => txt.push(`${t(lang, 'unidad')} ${u.n}: ${u.label[lang] || u.label.es} — ${u.nPieces} ${t(lang, 'piezas').toLowerCase()}, ${fmt(u.kg, 0)} kg — ${permitText(u, lang, plan.ctx)} — ${pilotText(u, lang, plan.ctx)}`))
  return { html: h.join(''), text: txt.join('\n') }
}

// Copia HTML enriquecido (text/html) al portapapeles
export async function copyRich(html, text) {
  if (navigator.clipboard && window.ClipboardItem) {
    const item = new window.ClipboardItem({
      'text/html': new Blob([html], { type: 'text/html' }),
      'text/plain': new Blob([text], { type: 'text/plain' })
    })
    await navigator.clipboard.write([item])
    return true
  }
  // alternativa: seleccionar un nodo temporal y usar execCommand
  const div = document.createElement('div')
  div.contentEditable = 'true'
  div.style.position = 'fixed'
  div.style.left = '-9999px'
  div.innerHTML = html
  document.body.appendChild(div)
  const range = document.createRange()
  range.selectNodeContents(div)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
  const ok = document.execCommand('copy')
  sel.removeAllRanges()
  div.remove()
  if (!ok) throw new Error('copy failed')
  return true
}
