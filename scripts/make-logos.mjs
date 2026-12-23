// Genera los logos placeholder (PNG) de public/logos sin dependencias externas.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const G = {
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
}

const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const c = Buffer.alloc(4)
  c.writeUInt32BE(crc(td))
  return Buffer.concat([len, td, c])
}

function png(w, h, px) {
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0
    px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

function logo(file, text, main, accent) {
  const W = 720
  const H = 140
  const px = Buffer.alloc(W * H * 4, 255)
  const set = (x, y, c) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return
    const i = (y * W + x) * 4
    px[i] = c[0]
    px[i + 1] = c[1]
    px[i + 2] = c[2]
    px[i + 3] = 255
  }
  const rect = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c)
  }
  // icono: bloque con "casco" y carga
  rect(10, 20, 100, 100, main)
  rect(10, 90, 100, 30, accent)
  rect(26, 48, 68, 30, [255, 255, 255])
  rect(36, 36, 48, 12, [255, 255, 255])
  rect(10, 112, 100, 8, [255, 255, 255])
  // texto
  const sc = 9
  let x = 140
  for (const ch of text) {
    const g = G[ch]
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') rect(x + c * sc, 30 + r * sc, sc, sc, main)
    x += 6 * sc
  }
  rect(140, 104, x - 140 - sc, 8, accent)
  writeFileSync(file, png(W, H, px))
}

logo('public/logos/logo-hdships.png', 'HDSHIPS', [31, 78, 121], [232, 137, 43])
logo('public/logos/logo-rosula.png', 'ROSULA LLC', [127, 29, 29], [31, 78, 121])
console.log('logos generados')
