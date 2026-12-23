import { lenFromDisplay, wtFromDisplay } from './units'

export function parseNumber(s) {
  if (s === undefined || s === null) return NaN
  let v = String(s).trim().replace(/\s/g, '').replace(/[^\d.,-]/g, '')
  if (!v) return NaN
  const hasDot = v.includes('.')
  const hasComma = v.includes(',')
  if (hasDot && hasComma) v = v.replace(/,/g, '') // 1,234.5
  else if (hasComma) v = /,\d{3}$/.test(v) && !/,\d{3},/.test(v) && v.length > 4 ? v.replace(/,/g, '') : v.replace(',', '.')
  return parseFloat(v)
}

function splitLine(line, delim) {
  if (delim !== ',') return line.split(delim)
  const out = []
  let cur = ''
  let q = false
  for (const ch of line) {
    if (ch === '"') q = !q
    else if (ch === ',' && !q) {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out
}

const truthy = (s) => /^(s|si|sí|y|yes|true|1|x|✓)$/i.test(String(s || '').trim())
const falsy = (s) => /^(n|no|false|0)$/i.test(String(s || '').trim())

function parseTipo(s) {
  const v = String(s || '').toLowerCase()
  if (/maq|mach|equip|orug|track/.test(v)) return 'maquinaria'
  if (/ace|steel|metal|bobina|coil|placa|plate/.test(v)) return 'acero'
  return 'embalada'
}

// Devuelve {rows, skipped}; los valores se interpretan en el sistema de unidades seleccionado
export function parsePasted(text, sys) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .filter((l) => l.trim())
  if (!lines.length) return { rows: [], skipped: 0 }
  const delim = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ','
  const rows = []
  let skipped = 0
  lines.forEach((line, i) => {
    const c = splitLine(line, delim).map((x) => x.trim().replace(/^"|"$/g, ''))
    const nums = [c[1], c[2], c[3], c[4], c[5]].map(parseNumber)
    if (nums.some((n) => Number.isNaN(n))) {
      if (i > 0) skipped++
      return
    }
    const [cant, L, W, H, kg] = nums
    if (L <= 0 || W <= 0 || H <= 0 || kg < 0) {
      skipped++
      return
    }
    rows.push({
      nombre: c[0] || `Producto ${rows.length + 1}`,
      cant: Math.max(1, Math.round(cant) || 1),
      L: lenFromDisplay(L, sys),
      W: lenFromDisplay(W, sys),
      H: lenFromDisplay(H, sys),
      kg: wtFromDisplay(kg, sys),
      tipo: parseTipo(c[6]),
      apilable: truthy(c[7]),
      rotable: falsy(c[8]) ? false : true
    })
  })
  return { rows, skipped }
}
