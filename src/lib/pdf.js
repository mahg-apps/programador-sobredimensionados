import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { t } from './i18n'
import { fmt } from './units'
import { justify } from './justify'
import { imgFormat } from './imaging'
import { todayText } from './emailHtml'
import { COMPANIES, CONDICIONES, companyKeys, conceptLabel, placementRows, permitText, pilotText, warningText, reasonText, tipoLabel } from './reportData'

export const pdfSafe = (s) =>
  String(s ?? '')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/≈/g, '~')
    .replace(/[↑▲]/g, '^')
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF]/g, '')

const NAVY = [31, 78, 121]
const ORANGE = [232, 137, 43]
const GRAY = [100, 116, 139]

// Genera el reporte ejecutivo. Devuelve el objeto jsPDF.
export function buildPdf({ lang, project, route, cfg, products, plan, price, logos, diagrams, sig }) {
  const L = (es, en) => pdfSafe(lang === 'en' ? en : es)
  const doc = new jsPDF({ unit: 'mm', format: 'letter' })
  const PW = doc.internal.pageSize.getWidth()
  const PH = doc.internal.pageSize.getHeight()
  const M = 14
  const CW = PW - 2 * M
  const keys = companyKeys(project.membrete)
  const headed = new Set()
  let y = 0

  const drawHeader = () => {
    const pn = doc.internal.getCurrentPageInfo().pageNumber
    if (headed.has(pn)) return
    headed.add(pn)
    const colW = CW / keys.length
    keys.forEach((k, i) => {
      const x = M + i * colW
      const lg = logos[k]
      let tx = x
      if (lg) {
        const hh = 12
        const ww = Math.min(40, hh * (lg.w / lg.h))
        try {
          doc.addImage(lg.dataUrl, imgFormat(lg.dataUrl), x, 8, ww, ww * (lg.h / lg.w) > hh ? hh : ww * (lg.h / lg.w))
        } catch {
          /* logo ilegible: se omite */
        }
        tx = x + ww + 3
      }
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(...NAVY)
      doc.text(pdfSafe(COMPANIES[k].name), tx, 13)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(...GRAY)
      doc.text(pdfSafe(COMPANIES[k].tag[lang]), tx, 17.5)
    })
    doc.setDrawColor(...NAVY)
    doc.setLineWidth(0.8)
    doc.line(M, 24, PW - M, 24)
    doc.setDrawColor(...ORANGE)
    doc.line(M, 24.9, PW - M, 24.9)
  }
  const newPage = () => {
    doc.addPage()
    drawHeader()
    y = 32
  }
  const need = (h) => {
    if (y + h > PH - 18) newPage()
  }
  const h2 = (txt) => {
    need(14)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(...NAVY)
    doc.text(pdfSafe(txt), M, y)
    doc.setDrawColor(...ORANGE)
    doc.setLineWidth(0.5)
    doc.line(M, y + 1.5, M + 40, y + 1.5)
    y += 7
  }
  const para = (txt, size = 9, color = [31, 41, 55], bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(pdfSafe(txt), CW)
    for (const ln of lines) {
      need(size * 0.45 + 1)
      doc.text(ln, M, y)
      y += size * 0.42 + 1.1
    }
  }
  const table = (opts) => {
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M, top: 30, bottom: 18 },
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8, cellPadding: 1.6, lineColor: [213, 221, 232], lineWidth: 0.1, textColor: [31, 41, 55], overflow: 'linebreak' },
      headStyles: { fillColor: NAVY, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [247, 250, 253] },
      didDrawPage: drawHeader,
      ...opts
    })
    y = doc.lastAutoTable.finalY + 5
  }

  drawHeader()
  y = 33

  /* ---- portada / datos */
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(11, 31, 51)
  doc.text(L('COTIZACIÓN DE TRANSPORTE ESPECIALIZADO', 'SPECIALIZED TRANSPORT QUOTATION'), M, y)
  y += 6
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...GRAY)
  doc.text(pdfSafe(`${todayText(lang)}${project.referencia ? '  |  Ref. ' + project.referencia : ''}`), M, y)
  y += 6

  table({
    body: [
      [{ content: t(lang, 'cliente'), styles: { fontStyle: 'bold' } }, pdfSafe(project.cliente), { content: t(lang, 'contacto'), styles: { fontStyle: 'bold' } }, pdfSafe(project.contacto)],
      [{ content: t(lang, 'origen'), styles: { fontStyle: 'bold' } }, pdfSafe(`${route.origen?.nombre ?? ''}, ${route.origen?.estado ?? ''}`), { content: t(lang, 'destino'), styles: { fontStyle: 'bold' } }, pdfSafe(`${route.destino?.nombre ?? ''}, ${route.destino?.estado ?? ''}`)],
      [{ content: t(lang, 'ruta_tipo'), styles: { fontStyle: 'bold' } }, pdfSafe(t(lang, 'r_' + route.region)), { content: L('Distancia', 'Distance'), styles: { fontStyle: 'bold' } }, pdfSafe([route.km ? `${fmt(route.km, 0)} km` : '', route.mi ? `${fmt(route.mi, 0)} mi` : '', route.estados ? `${route.estados} ${L('estados', 'states')}` : ''].filter(Boolean).join(' / '))],
      [{ content: t(lang, 'ejecutivo'), styles: { fontStyle: 'bold' } }, pdfSafe(`${project.ejNombre}${project.ejCargo ? ' - ' + project.ejCargo : ''}`), { content: L('Contacto', 'Contact'), styles: { fontStyle: 'bold' } }, pdfSafe([project.ejTel, project.ejCorreo].filter(Boolean).join(' | '))]
    ],
    columnStyles: { 0: { cellWidth: 28 }, 1: { cellWidth: 62 }, 2: { cellWidth: 28 }, 3: { cellWidth: 'auto' } }
  })

  /* ---- lote */
  h2(t(lang, 'lote'))
  table({
    head: [['#', t(lang, 'producto'), t(lang, 'cant'), L('L × A × H (m)', 'L x W x H (m)'), t(lang, 'peso') + ' (kg)', t(lang, 'tipo'), t(lang, 'apilable')].map(pdfSafe)],
    body: products.map((p, i) => [i + 1, pdfSafe(p.nombre), p.cant, `${fmt(p.L, 2)} x ${fmt(p.W, 2)} x ${fmt(p.H, 2)}`, fmt(p.kg, 0), pdfSafe(tipoLabel(lang, p.tipo)), p.apilable ? L('Sí', 'Yes') : 'No'])
  })

  /* ---- plan por unidad */
  h2(L('Plan de equipos', 'Equipment plan'))
  table({
    head: [[t(lang, 'unidad'), t(lang, 'equipo'), t(lang, 'piezas'), 'kg', t(lang, 'balance') + ' %', t(lang, 'permisos'), t(lang, 'pilotos')].map(pdfSafe)],
    body: plan.units.map((u) => [u.n, pdfSafe(u.label[lang] || u.label.es), u.nPieces, fmt(u.kg, 0), `${u.balance.front} / ${u.balance.rear}`, pdfSafe(permitText(u, lang, plan.ctx)), pdfSafe(pilotText(u, lang, plan.ctx))])
  })
  if (plan.unassigned.length) {
    para(t(lang, 'no_asignadas') + ':', 9, [185, 28, 28], true)
    for (const x of plan.unassigned) para(`#${x.piece.pi} ${x.piece.name}: ${x.reasons.map((r) => reasonText(r, lang)).join(' ')}`, 8, [185, 28, 28])
  }

  /* ---- cotización desglosada */
  h2(L('Cotización desglosada', 'Itemized quotation'))
  const body = []
  plan.units.forEach((u, i) => {
    body.push([{ content: pdfSafe(`${t(lang, 'unidad')} ${u.n} - ${u.label[lang] || u.label.es}`), colSpan: 4, styles: { fillColor: [213, 225, 239], fontStyle: 'bold', textColor: NAVY } }])
    for (const ln of price.per[i].lines) {
      let detail = ''
      if (ln.detail && ln.detail.unit === 'km') detail = `${fmt(ln.detail.qty, 0)} km x ${fmt(ln.detail.rate, 2)} MXN/km`
      else if (ln.detail && ln.detail.unit === 'mi') detail = `${fmt(ln.detail.qty, 0)} mi x ${fmt(ln.detail.rate, 2)} USD/mi`
      else if (ln.detail && ln.detail.unit === 'estados') detail = `${ln.detail.qty} ${L('estados', 'states')} x ${fmt(ln.detail.rate, 2)} USD`
      else if (ln.detail && ln.detail.unit === 'pilotos') detail = `${ln.detail.qty} ${L('piloto(s)', 'escort(s)')}`
      body.push([pdfSafe(conceptLabel(lang, ln.key)), pdfSafe(detail), { content: '$' + fmt(ln.saleUSD, 2), styles: { halign: 'right' } }, { content: '$' + fmt(ln.saleMXN, 2), styles: { halign: 'right' } }])
    }
    body.push([{ content: t(lang, 'subtotal'), colSpan: 2, styles: { halign: 'right', fontStyle: 'bold' } }, { content: '$' + fmt(price.per[i].saleUSD, 2), styles: { halign: 'right', fontStyle: 'bold' } }, { content: '$' + fmt(price.per[i].saleMXN, 2), styles: { halign: 'right', fontStyle: 'bold' } }])
  })
  body.push([{ content: t(lang, 'total').toUpperCase(), colSpan: 2, styles: { halign: 'right', fontStyle: 'bold', fillColor: NAVY, textColor: 255, fontSize: 10 } }, { content: 'USD $' + fmt(price.saleUSD, 2), styles: { halign: 'right', fontStyle: 'bold', fillColor: NAVY, textColor: 255, fontSize: 10 } }, { content: 'MXN $' + fmt(price.saleMXN, 2), styles: { halign: 'right', fontStyle: 'bold', fillColor: NAVY, textColor: 255, fontSize: 10 } }])
  table({
    head: [[t(lang, 'concepto'), L('Detalle', 'Detail'), 'USD', 'MXN'].map(pdfSafe)],
    body,
    columnStyles: { 2: { cellWidth: 34 }, 3: { cellWidth: 38 } }
  })
  para(L(`Tipo de cambio de referencia: 1 USD = ${fmt(cfg.fx, 2)} MXN. Tarifas de mercado de referencia, sujetas a confirmación.`, `Reference exchange rate: 1 USD = ${fmt(cfg.fx, 2)} MXN. Reference market rates; subject to confirmation.`), 8, GRAY)

  /* ---- fichas por unidad */
  plan.units.forEach((u, i) => {
    newPage()
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(11, 31, 51)
    doc.text(pdfSafe(`${t(lang, 'unidad')} ${u.n} - ${u.label[lang] || u.label.es}`), M, y)
    y += 6
    const dg = diagrams[i]
    if (dg) {
      for (const img of [dg.side, dg.top]) {
        const w = CW
        const hgt = Math.min(w * (img.h / img.w), 68)
        const ww = hgt === w * (img.h / img.w) ? w : hgt * (img.w / img.h)
        need(hgt + 2)
        doc.addImage(img.dataUrl, 'PNG', M, y, ww, hgt)
        doc.setDrawColor(213, 221, 232)
        doc.setLineWidth(0.2)
        doc.rect(M, y, ww, hgt)
        y += hgt + 3
      }
    }
    table({
      body: [
        [{ content: t(lang, 'piezas'), styles: { fontStyle: 'bold', cellWidth: 40 } }, pdfSafe(`${u.nPieces} | ${fmt(u.kg, 0)} kg (${fmt(u.util * 100, 0)}%)`)],
        [{ content: t(lang, 'dim_carga'), styles: { fontStyle: 'bold' } }, pdfSafe(`${L('Ancho', 'Width')} ${fmt(u.cargoW, 2)} m | ${L('Alto total', 'Total height')} ${fmt(u.topH, 2)} m | ${L('Cama', 'Deck')} ${fmt(u.trailerLen, 2)} m`)],
        [{ content: t(lang, 'balance'), styles: { fontStyle: 'bold' } }, pdfSafe(`${u.balance.front}% ${t(lang, 'del')} / ${u.balance.rear}% ${t(lang, 'tras')}`)],
        [{ content: t(lang, 'permisos'), styles: { fontStyle: 'bold' } }, pdfSafe(permitText(u, lang, plan.ctx))],
        [{ content: t(lang, 'pilotos'), styles: { fontStyle: 'bold' } }, pdfSafe(pilotText(u, lang, plan.ctx))]
      ]
    })
    h2(t(lang, 'justificacion'))
    for (const s of justify(u, plan.ctx, lang)) para('- ' + s, 8.5)
    y += 1
    need(30)
    table({
      head: [['#', t(lang, 'producto'), L('Dimensiones', 'Dimensions'), 'kg', L('Posición', 'Position'), t(lang, 'sujecion').split('(')[0].trim()].map(pdfSafe)],
      body: placementRows(u, lang).map((r) => [r.pi, pdfSafe(r.name), pdfSafe(r.dims), r.kg, pdfSafe(r.pos), pdfSafe(r.lash)])
    })
    for (const w of u.warnings) para('! ' + warningText(w, lang), 8, [180, 83, 9])
  })

  /* ---- condiciones comerciales (bilingües) + firmas */
  newPage()
  h2('Condiciones comerciales / Commercial conditions')
  CONDICIONES.forEach((c, i) => {
    para(`${i + 1}. ${c.es}`, 8.5, [31, 41, 55], false)
    para(`${i + 1}. ${c.en}`, 8.5, GRAY, false)
    y += 1.5
  })
  y += 6
  need(60)
  const colW = (CW - 10) / 2
  const sigY = y
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...NAVY)
  doc.text(L('Ejecutivo responsable', 'Responsible executive'), M, sigY)
  if (sig) {
    const hh = 20
    const ww = Math.min(colW - 6, hh * (sig.w / sig.h))
    try {
      doc.addImage(sig.dataUrl, imgFormat(sig.dataUrl), M, sigY + 2, ww, ww * (sig.h / sig.w) > hh ? hh : ww * (sig.h / sig.w))
    } catch {
      /* firma ilegible */
    }
  }
  doc.setDrawColor(51, 65, 85)
  doc.setLineWidth(0.3)
  doc.line(M, sigY + 26, M + colW, sigY + 26)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(31, 41, 55)
  doc.text(pdfSafe(project.ejNombre), M, sigY + 31)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(pdfSafe(project.ejCargo), M, sigY + 35)
  doc.text(pdfSafe([project.ejTel, project.ejCorreo].filter(Boolean).join(' | ')), M, sigY + 39)
  doc.text(pdfSafe(keys.map((k) => COMPANIES[k].name).join(' / ')), M, sigY + 43)
  if (project.firmaCliente) {
    const x2 = M + colW + 10
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...NAVY)
    doc.text(L('Aceptación del cliente', 'Client acceptance'), x2, sigY)
    doc.line(x2, sigY + 26, x2 + colW, sigY + 26)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(31, 41, 55)
    doc.text(pdfSafe(L('Nombre, cargo y firma', 'Name, title and signature')), x2, sigY + 31)
    doc.text(pdfSafe(project.cliente || ''), x2, sigY + 35)
    doc.text(L('Fecha: ____ / ____ / ________', 'Date: ____ / ____ / ________'), x2, sigY + 41)
  }

  /* ---- pie de página */
  const total = doc.getNumberOfPages()
  for (let p = 1; p <= total; p++) {
    doc.setPage(p)
    doc.setDrawColor(213, 221, 232)
    doc.setLineWidth(0.2)
    doc.line(M, PH - 12, PW - M, PH - 12)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(...GRAY)
    doc.text(pdfSafe(keys.map((k) => COMPANIES[k].name).join(' | ') + (project.referencia ? '  -  Ref. ' + project.referencia : '')), M, PH - 8)
    doc.text(`${p} / ${total}`, PW - M, PH - 8, { align: 'right' })
  }
  return doc
}
