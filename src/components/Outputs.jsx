import React, { useEffect, useRef, useState } from 'react'
import { t } from '../lib/i18n'
import { fmt } from '../lib/units'
import { renderDiagrams } from '../lib/render'
import { buildEmailHtml, copyRich } from '../lib/emailHtml'
import { buildPdf } from '../lib/pdf'
import { buildCsv, downloadText } from '../lib/csv'
import { conceptLabel } from '../lib/reportData'

function EmailTab({ ctx }) {
  const { lang, plan } = ctx
  const [built, setBuilt] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const seq = useRef(0)

  // vista previa con retardo (los diagramas se rasterizan a PNG base64)
  useEffect(() => {
    if (!plan.units.length) {
      setBuilt(null)
      return
    }
    const id = ++seq.current
    setBusy(true)
    const h = setTimeout(async () => {
      try {
        const diagrams = await renderDiagrams(plan, lang)
        if (id !== seq.current) return
        setBuilt(buildEmailHtml({ lang, project: ctx.project, route: ctx.route, products: ctx.products, plan, logos: ctx.logos, diagrams, sig: ctx.sig }))
      } catch (e) {
        console.error(e)
      } finally {
        if (id === seq.current) setBusy(false)
      }
    }, 500)
    return () => clearTimeout(h)
  }, [plan, lang, ctx.project, ctx.route, ctx.products, ctx.logos, ctx.sig])

  const copy = async () => {
    if (!built) return
    try {
      await copyRich(built.html, built.text)
      setMsg(t(lang, 'copiado'))
    } catch {
      setMsg(t(lang, 'copiar_error'))
    }
    setTimeout(() => setMsg(''), 5000)
  }

  if (!plan.units.length) return <p className="text-sm text-slate-500">{t(lang, 'sin_vista_email')}</p>
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={copy} disabled={!built || busy}>
          {busy ? t(lang, 'generando') : t(lang, 'copiar')}
        </button>
        <span className="text-xs text-slate-500">{t(lang, 'nota_email')}</span>
        {msg && <span className="text-sm font-semibold text-emerald-700">{msg}</span>}
      </div>
      <div className="preview-box max-h-[620px] overflow-auto rounded-lg border border-slate-300 bg-white p-4" dangerouslySetInnerHTML={{ __html: built ? built.html : '' }} />
    </div>
  )
}

function QuoteTable({ lang, plan, price }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <div className="bg-amber-50 px-3 py-1 text-xs text-amber-900">{t(lang, 'interno')}</div>
      <table className="w-full min-w-[640px]">
        <thead>
          <tr>
            <th className="th">{t(lang, 'concepto')}</th>
            <th className="th text-right">{t(lang, 'costo')}</th>
            <th className="th text-right">{t(lang, 'venta')}</th>
            <th className="th text-right">USD</th>
            <th className="th text-right">MXN</th>
          </tr>
        </thead>
        <tbody>
          {plan.units.map((u, i) => (
            <React.Fragment key={u.n}>
              <tr>
                <td className="td bg-navy-50 font-bold text-navy-700" colSpan={5}>{t(lang, 'unidad')} {u.n} — {u.label[lang]}</td>
              </tr>
              {price.per[i].lines.map((l) => (
                <tr key={l.key}>
                  <td className="td">{conceptLabel(lang, l.key)}</td>
                  <td className="td text-right text-slate-500">{l.ccy} {fmt(l.cost, 2)}</td>
                  <td className="td text-right">{l.ccy} {fmt(l.sale, 2)}</td>
                  <td className="td text-right">${fmt(l.saleUSD, 2)}</td>
                  <td className="td text-right">${fmt(l.saleMXN, 2)}</td>
                </tr>
              ))}
              <tr>
                <td className="td text-right font-semibold" colSpan={3}>{t(lang, 'subtotal')}</td>
                <td className="td text-right font-semibold">${fmt(price.per[i].saleUSD, 2)}</td>
                <td className="td text-right font-semibold">${fmt(price.per[i].saleMXN, 2)}</td>
              </tr>
            </React.Fragment>
          ))}
          <tr className="bg-navy-700 text-white">
            <td className="px-2 py-2 text-right font-bold" colSpan={3}>{t(lang, 'total').toUpperCase()}</td>
            <td className="px-2 py-2 text-right font-bold">USD ${fmt(price.saleUSD, 2)}</td>
            <td className="px-2 py-2 text-right font-bold">MXN ${fmt(price.saleMXN, 2)}</td>
          </tr>
          <tr>
            <td className="td text-right text-slate-600" colSpan={3}>{t(lang, 'costo')} / {t(lang, 'margen_usd')}</td>
            <td className="td text-right text-slate-600">${fmt(price.costUSD, 2)}</td>
            <td className="td text-right text-slate-600">${fmt(price.margenUSD, 2)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function PdfTab({ ctx }) {
  const { lang, plan, price } = ctx
  const [busy, setBusy] = useState(false)
  const [url, setUrl] = useState(null)
  const [name, setName] = useState('cotizacion.pdf')
  const [err, setErr] = useState('')

  useEffect(() => () => url && URL.revokeObjectURL(url), [url])

  const generate = async () => {
    setBusy(true)
    setErr('')
    try {
      const diagrams = await renderDiagrams(plan, lang)
      const doc = buildPdf({ lang, project: ctx.project, route: ctx.route, cfg: ctx.cfg, products: ctx.products, plan, price, logos: ctx.logos, diagrams, sig: ctx.sig })
      const fname = `${lang === 'en' ? 'Quote' : 'Cotizacion'}_${(ctx.project.referencia || new Date().toISOString().slice(0, 10)).replace(/[^\w.-]+/g, '_')}.pdf`
      const blob = doc.output('blob')
      setUrl(URL.createObjectURL(blob))
      setName(fname)
      doc.save(fname)
    } catch (e) {
      console.error(e)
      setErr(String(e.message || e))
    } finally {
      setBusy(false)
    }
  }

  if (!plan.units.length) return <p className="text-sm text-slate-500">{t(lang, 'sin_vista_email')}</p>
  return (
    <div className="space-y-3">
      <QuoteTable lang={lang} plan={plan} price={price} />
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-accent" onClick={generate} disabled={busy}>
          {busy ? t(lang, 'generando') : t(lang, 'gen_pdf')}
        </button>
        {url && (
          <a className="btn" href={url} download={name}>
            ⬇ {name}
          </a>
        )}
        {err && <span className="text-sm text-red-600">{err}</span>}
      </div>
      {url && <iframe title="pdf" src={url} className="h-[640px] w-full rounded-lg border border-slate-300" />}
    </div>
  )
}

export default function Outputs(ctx) {
  const { lang, plan } = ctx
  const [tab, setTab] = useState('email')
  const exportCsv = () => {
    const csv = buildCsv({ lang, project: ctx.project, route: ctx.route, cfg: ctx.cfg, products: ctx.products, plan, price: ctx.price })
    downloadText(`Plan_${(ctx.project.referencia || new Date().toISOString().slice(0, 10)).replace(/[^\w.-]+/g, '_')}.csv`, csv)
  }
  const tabBtn = (id, label) => (
    <button
      key={id}
      onClick={() => setTab(id)}
      className={`rounded-t-lg border border-b-0 px-4 py-2 text-sm font-semibold ${tab === id ? 'border-slate-300 bg-white text-navy-700' : 'border-transparent bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
    >
      {label}
    </button>
  )
  return (
    <section className="card">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="h-sec !mb-0">{t(lang, 's_outputs')}</h2>
        <button className="btn ml-auto" onClick={exportCsv} disabled={!plan.units.length}>
          {t(lang, 'export_csv')}
        </button>
      </div>
      <div className="flex gap-1 border-b border-slate-300">
        {tabBtn('email', t(lang, 'tab_email'))}
        {tabBtn('pdf', t(lang, 'tab_pdf'))}
      </div>
      <div className="pt-4">{tab === 'email' ? <EmailTab ctx={ctx} /> : <PdfTab ctx={ctx} />}</div>
    </section>
  )
}
