import React, { useEffect, useState } from 'react'
import { t } from '../lib/i18n'
import { SISTEMAS, lenToDisplay, wtToDisplay, lenFromDisplay, wtFromDisplay, fmt } from '../lib/units'
import { parseNumber, parsePasted } from '../lib/paste'

export const MAX_PRODUCTS = 20

// Campo numérico con texto local (permite escribir "1." o "") y valor mostrado en las unidades elegidas
function Num({ value, onCommit, min = 0 }) {
  const [txt, setTxt] = useState(String(value))
  const [focus, setFocus] = useState(false)
  useEffect(() => {
    if (!focus) setTxt(String(value))
  }, [value, focus])
  return (
    <input
      className="inp !px-1.5 !py-1 text-right"
      inputMode="decimal"
      value={txt}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onChange={(e) => {
        setTxt(e.target.value)
        const n = parseNumber(e.target.value)
        if (!Number.isNaN(n) && n >= min) onCommit(n)
      }}
    />
  )
}

function PasteModal({ lang, sys, count, onClose, onApply }) {
  const [text, setText] = useState('')
  const { rows, skipped } = parsePasted(text, sys)
  const room = MAX_PRODUCTS - count
  const s = SISTEMAS[sys]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-auto rounded-xl bg-white p-5 shadow-xl">
        <h3 className="mb-1 text-lg font-bold text-navy-800">{t(lang, 'pegar')}</h3>
        <p className="mb-2 text-xs text-slate-600">{t(lang, 'pegar_ayuda')} ({s.lenLabel} / {s.wtLabel})</p>
        <textarea className="inp h-32 font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder={t(lang, 'pegar_ph')} />
        <div className="mt-3 text-sm font-semibold text-navy-700">
          {t(lang, 'vista_previa')}: {rows.length} {t(lang, 'filas_validas')}
          {skipped > 0 && <span className="ml-2 text-amber-700">({skipped} {t(lang, 'filas_omitidas')})</span>}
        </div>
        {rows.length > 0 ? (
          <div className="mt-1 max-h-56 overflow-auto rounded border border-slate-200">
            <table className="w-full">
              <thead>
                <tr>
                  {['#', 'producto', 'cant', 'largo', 'ancho', 'alto', 'peso', 'tipo'].map((k) => (
                    <th key={k} className="th">{k === '#' ? '#' : t(lang, k)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="td">{i + 1}</td>
                    <td className="td">{r.nombre}</td>
                    <td className="td">{r.cant}</td>
                    <td className="td">{fmt(lenToDisplay(r.L, sys), 2)}</td>
                    <td className="td">{fmt(lenToDisplay(r.W, sys), 2)}</td>
                    <td className="td">{fmt(lenToDisplay(r.H, sys), 2)}</td>
                    <td className="td">{fmt(wtToDisplay(r.kg, sys), 1)}</td>
                    <td className="td">{t(lang, 't_' + r.tipo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          text.trim() && <p className="mt-1 text-sm text-red-600">{t(lang, 'sin_vista')}</p>
        )}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button className="btn" onClick={onClose}>{t(lang, 'cancelar')}</button>
          <button className="btn" disabled={!rows.length} onClick={() => onApply(rows.slice(0, MAX_PRODUCTS), 'replace')}>{t(lang, 'reemplazar')}</button>
          <button className="btn btn-primary" disabled={!rows.length || room <= 0} onClick={() => onApply(rows.slice(0, room), 'add')}>{t(lang, 'anadir')}</button>
        </div>
      </div>
    </div>
  )
}

export default function LotTable({ lang, sys, products, setProducts, makeProduct, example }) {
  const [paste, setPaste] = useState(false)
  const s = SISTEMAS[sys]
  const update = (id, patch) => setProducts(products.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const pieces = products.reduce((a, p) => a + (Number(p.cant) || 0), 0)
  const kg = products.reduce((a, p) => a + (Number(p.cant) || 0) * p.kg, 0)
  const apply = (rows, mode) => {
    const built = rows.map((r) => makeProduct(r))
    setProducts(mode === 'replace' ? built : [...products, ...built].slice(0, MAX_PRODUCTS))
    setPaste(false)
  }
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-bold text-navy-700">
          {t(lang, 'lote')} <span className="font-normal text-slate-500">· {t(lang, 'lote_max')} · {products.length}/{MAX_PRODUCTS} · {pieces} {t(lang, 'lote_resumen')} · {fmt(kg, 0)} kg</span>
        </h3>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn" onClick={() => setPaste(true)}>{t(lang, 'pegar')}</button>
          <button className="btn" onClick={example}>{t(lang, 'ejemplo')}</button>
          <button className="btn btn-danger" onClick={() => setProducts([])} disabled={!products.length}>{t(lang, 'limpiar_lote')}</button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr>
              <th className="th">#</th>
              <th className="th">{t(lang, 'producto')}</th>
              <th className="th">{t(lang, 'cant')}</th>
              <th className="th">{t(lang, 'largo')} ({s.lenLabel})</th>
              <th className="th">{t(lang, 'ancho')} ({s.lenLabel})</th>
              <th className="th">{t(lang, 'alto')} ({s.lenLabel})</th>
              <th className="th">{t(lang, 'peso')} ({s.wtLabel})</th>
              <th className="th">{t(lang, 'tipo')}</th>
              <th className="th">{t(lang, 'apilable')}</th>
              <th className="th">{t(lang, 'rotable')}</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="td font-bold text-navy-700">{i + 1}</td>
                <td className="td"><input className="inp !px-1.5 !py-1" value={p.nombre} onChange={(e) => update(p.id, { nombre: e.target.value })} /></td>
                <td className="td w-16"><Num value={p.cant} min={1} onCommit={(n) => update(p.id, { cant: Math.max(1, Math.round(n)) })} /></td>
                <td className="td w-24"><Num value={lenToDisplay(p.L, sys)} onCommit={(n) => update(p.id, { L: lenFromDisplay(n, sys) })} /></td>
                <td className="td w-24"><Num value={lenToDisplay(p.W, sys)} onCommit={(n) => update(p.id, { W: lenFromDisplay(n, sys) })} /></td>
                <td className="td w-24"><Num value={lenToDisplay(p.H, sys)} onCommit={(n) => update(p.id, { H: lenFromDisplay(n, sys) })} /></td>
                <td className="td w-28"><Num value={wtToDisplay(p.kg, sys)} onCommit={(n) => update(p.id, { kg: wtFromDisplay(n, sys) })} /></td>
                <td className="td">
                  <select className="inp !px-1 !py-1" value={p.tipo} onChange={(e) => update(p.id, { tipo: e.target.value })}>
                    <option value="embalada">{t(lang, 't_embalada')}</option>
                    <option value="maquinaria">{t(lang, 't_maquinaria')}</option>
                    <option value="acero">{t(lang, 't_acero')}</option>
                  </select>
                </td>
                <td className="td text-center"><input type="checkbox" checked={p.apilable} onChange={(e) => update(p.id, { apilable: e.target.checked })} /></td>
                <td className="td text-center"><input type="checkbox" checked={p.rotable} onChange={(e) => update(p.id, { rotable: e.target.checked })} /></td>
                <td className="td text-center">
                  <button className="text-red-600 hover:text-red-800" title="Eliminar" onClick={() => setProducts(products.filter((x) => x.id !== p.id))}>✕</button>
                </td>
              </tr>
            ))}
            {!products.length && (
              <tr>
                <td className="td text-center text-slate-500" colSpan={11}>{t(lang, 'plan_vacio')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <button className="btn mt-2" disabled={products.length >= MAX_PRODUCTS} onClick={() => setProducts([...products, makeProduct({})])}>{t(lang, 'agregar')}</button>
      {paste && <PasteModal lang={lang} sys={sys} count={products.length} onClose={() => setPaste(false)} onApply={apply} />}
    </div>
  )
}
