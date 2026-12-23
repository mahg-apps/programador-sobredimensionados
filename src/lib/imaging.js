// Utilidades de imágenes: SVG -> PNG base64, archivo -> dataURL, medidas
export function svgSize(svg) {
  const w = /width="(\d+)"/.exec(svg)
  const h = /height="(\d+)"/.exec(svg)
  return { w: w ? +w[1] : 800, h: h ? +h[1] : 400 }
}

export function svgToPng(svg, scale = 2) {
  return new Promise((resolve, reject) => {
    const { w, h } = svgSize(svg)
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = w * scale
      c.height = h * scale
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(img, 0, 0, c.width, c.height)
      resolve({ dataUrl: c.toDataURL('image/png'), w, h })
    }
    img.onerror = () => reject(new Error('No se pudo rasterizar el SVG'))
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  })
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(file)
  })
}

export function imageMeta(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = () => resolve({ w: 1, h: 1 })
    img.src = src
  })
}

// Convierte cualquier src (URL relativa o dataURL) a dataURL PNG + medidas
export async function toDataUrl(src) {
  if (!src) return null
  if (src.startsWith('data:')) {
    const m = await imageMeta(src)
    return { dataUrl: src, ...m }
  }
  try {
    const res = await fetch(src)
    const blob = await res.blob()
    const dataUrl = await fileToDataUrl(blob)
    const m = await imageMeta(dataUrl)
    return { dataUrl, ...m }
  } catch {
    return null
  }
}

export const imgFormat = (dataUrl) => (/^data:image\/jpe?g/i.test(dataUrl) ? 'JPEG' : 'PNG')

// Reduce una imagen (dataURL) a un ancho máximo para no saturar localStorage
export function downscale(dataUrl, maxW = 700) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      if (img.naturalWidth <= maxW) return resolve(dataUrl)
      const k = maxW / img.naturalWidth
      const c = document.createElement('canvas')
      c.width = maxW
      c.height = Math.round(img.naturalHeight * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      resolve(c.toDataURL(/^data:image\/jpe?g/i.test(dataUrl) ? 'image/jpeg' : 'image/png', 0.9))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}
