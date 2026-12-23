import React, { useEffect, useRef } from 'react'
import { t } from '../lib/i18n'
import { downscale, fileToDataUrl } from '../lib/imaging'

export default function SignaturePad({ lang, value, onChange }) {
  const ref = useRef(null)
  const drawing = useRef(false)
  const dirty = useRef(false)

  useEffect(() => {
    const c = ref.current
    const ctx = c.getContext('2d')
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#0b1f33'
  }, [])

  const pos = (e) => {
    const c = ref.current
    const r = c.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height }
  }
  const down = (e) => {
    e.preventDefault()
    ref.current.setPointerCapture(e.pointerId)
    drawing.current = true
    const p = pos(e)
    const ctx = ref.current.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(p.x + 0.1, p.y + 0.1)
    ctx.stroke()
    dirty.current = true
  }
  const move = (e) => {
    if (!drawing.current) return
    const p = pos(e)
    const ctx = ref.current.getContext('2d')
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }
  const up = () => {
    drawing.current = false
  }
  const clear = () => {
    const c = ref.current
    c.getContext('2d').clearRect(0, 0, c.width, c.height)
    dirty.current = false
  }
  const useDrawn = () => {
    if (dirty.current) onChange(ref.current.toDataURL('image/png'))
  }
  const upload = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    onChange(await downscale(await fileToDataUrl(f), 600))
    e.target.value = ''
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn cursor-pointer">
          {t(lang, 'firma_subir')}
          <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={upload} />
        </label>
        {value && (
          <button className="btn btn-danger" onClick={() => onChange(null)}>
            {t(lang, 'quitar')}
          </button>
        )}
      </div>
      <div className="text-xs text-slate-500">{t(lang, 'firma_dibujar')}</div>
      <canvas
        ref={ref}
        width={480}
        height={150}
        className="w-full max-w-[480px] touch-none rounded-md border border-dashed border-slate-400 bg-white"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
      />
      <div className="flex gap-2">
        <button className="btn" onClick={clear}>
          {t(lang, 'limpiar')}
        </button>
        <button className="btn btn-primary" onClick={useDrawn}>
          {t(lang, 'usar_firma')}
        </button>
      </div>
      {value && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-2">
          <img src={value} alt="firma" className="max-h-16" />
        </div>
      )}
    </div>
  )
}
