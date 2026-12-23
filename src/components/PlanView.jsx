import React from 'react'
import { t } from '../lib/i18n'
import { fmt } from '../lib/units'
import { sideSvg, topSvg, colorOf } from '../lib/diagrams'
import { justify } from '../lib/justify'
import { placementRows, permitText, pilotText, warningText, reasonText } from '../lib/reportData'

function Badge({ children, tone }) {
  const cls = tone === 'ok' ? 'bg-emerald-100 text-emerald-800' : tone === 'warn' ? 'bg-amber-100 text-amber-800' : tone === 'bad' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'
  return <span className={`badge ${cls}`}>{children}</span>
}

export default function PlanView({ lang, plan, products }) {
  if (!plan.units.length && !plan.unassigned.length) return <p className="text-sm text-slate-500">{t(lang, 'plan_vacio')}</p>
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone="info">{plan.units.length} {t(lang, 'viajes')}</Badge>
        <Badge tone="info">{t(lang, 'peso_total')}: {fmt(plan.totalKg, 0)} kg</Badge>
        <span className="flex flex-wrap gap-1.5">
          {products.map((p, i) => (
            <span key={p.id} className="inline-flex items-center gap-1 text-xs text-slate-600">
              <span className="inline-block h-3 w-3 rounded-sm" style={{ background: colorOf(i + 1) }} />
              {i + 1}. {p.nombre}
            </span>
          ))}
        </span>
      </div>

      {plan.unassigned.length > 0 && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <div className="font-bold">{t(lang, 'no_asignadas')}</div>
          <ul className="ml-5 list-disc">
            {plan.unassigned.map((x) => (
              <li key={x.piece.uid}>#{x.piece.pi} {x.piece.name}: {x.reasons.map((r) => reasonText(r, lang)).join(' ')}</li>
            ))}
          </ul>
        </div>
      )}

      {plan.units.map((u) => (
        <article key={u.n} className="rounded-xl border border-slate-200">
          <header className="flex flex-wrap items-center gap-2 rounded-t-xl bg-navy-800 px-4 py-2 text-white">
            <h3 className="text-base font-bold">{t(lang, 'unidad')} {u.n} — {u.label[lang]}</h3>
            <span className="ml-auto flex flex-wrap gap-1.5">
              <Badge tone={u.permit ? 'warn' : 'ok'}>{u.permit ? t(lang, 'permiso_req') : t(lang, 'sin_permiso')}</Badge>
              <Badge tone={u.pilots ? 'warn' : 'ok'}>{u.pilots ? `${t(lang, 'pilotos')}: ${u.pilots}` : t(lang, 'sin_pilotos')}</Badge>
              <Badge tone={u.balance.ok ? 'ok' : 'bad'}>{u.balance.front}% / {u.balance.rear}%</Badge>
            </span>
          </header>
          <div className="space-y-3 p-3 sm:p-4">
            <div className="svg-box overflow-x-auto rounded border border-slate-200" dangerouslySetInnerHTML={{ __html: sideSvg(u, plan.ctx, lang) }} />
            <div className="svg-box overflow-x-auto rounded border border-slate-200" dangerouslySetInnerHTML={{ __html: topSvg(u, plan.ctx, lang) }} />
            <div className="grid gap-3 md:grid-cols-2">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    [t(lang, 'piezas'), `${u.nPieces} · ${fmt(u.kg, 0)} kg (${fmt(u.util * 100, 0)}%)`],
                    [t(lang, 'dim_carga'), `${fmt(u.cargoW, 2)} m × ${fmt(u.topH, 2)} m · ${t(lang, 'cama')} ${fmt(u.trailerLen, 2)} m`],
                    [t(lang, 'balance'), `${u.balance.front}% ${t(lang, 'del')} / ${u.balance.rear}% ${t(lang, 'tras')}`],
                    [t(lang, 'permisos'), permitText(u, lang, plan.ctx)],
                    [t(lang, 'pilotos'), pilotText(u, lang, plan.ctx)]
                  ].map(([a, b]) => (
                    <tr key={a}>
                      <td className="td w-2/5 font-semibold text-slate-600">{a}</td>
                      <td className="td">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div>
                <h4 className="mb-1 text-sm font-bold text-navy-700">{t(lang, 'justificacion')}</h4>
                <ul className="ml-4 list-disc space-y-1 text-sm text-slate-700">
                  {justify(u, plan.ctx, lang).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="overflow-x-auto">
              <h4 className="mb-1 text-sm font-bold text-navy-700">{t(lang, 'sujecion')}</h4>
              <table className="w-full min-w-[620px]">
                <thead>
                  <tr>
                    {['#', t(lang, 'producto'), lang === 'en' ? 'Dimensions' : 'Dimensiones', 'kg', lang === 'en' ? 'Position' : 'Posición', t(lang, 'sujecion').split('(')[0]].map((c) => (
                      <th key={c} className="th">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {placementRows(u, lang).map((r, i) => (
                    <tr key={i}>
                      <td className="td"><span className="inline-block h-3 w-3 rounded-sm align-middle" style={{ background: colorOf(r.pi) }} /> {r.pi}</td>
                      <td className="td">{r.name}</td>
                      <td className="td">{r.dims}</td>
                      <td className="td">{r.kg}</td>
                      <td className="td">{r.pos}</td>
                      <td className="td">{r.lash}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {u.warnings.length > 0 && (
              <div className="rounded-md bg-amber-50 p-2 text-sm text-amber-900">
                <b>{t(lang, 'advertencias')}:</b>
                <ul className="ml-5 list-disc">
                  {u.warnings.map((w, i) => (
                    <li key={i}>{warningText(w, lang)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
