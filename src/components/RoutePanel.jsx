import React from 'react'
import { t } from '../lib/i18n'
import { HUBS } from '../data/hubs'
import { SISTEMAS } from '../lib/units'

export default function RoutePanel({ lang, cfg, setCfg, route }) {
  const set = (k) => (e) => setCfg({ ...cfg, [k]: e.target.value })
  const chk = (k) => (e) => setCfg({ ...cfg, [k]: e.target.checked })
  const ov = (k) => (e) => setCfg({ ...cfg, ov: { ...cfg.ov, [k]: e.target.value } })
  const hubSelect = (k) => (
    <select className="inp" value={cfg[k]} onChange={set(k)}>
      <optgroup label="México">
        {HUBS.filter((h) => h.pais === 'MX').map((h) => (
          <option key={h.id} value={h.id}>{`${h.nombre}, ${h.estado}`}</option>
        ))}
      </optgroup>
      <optgroup label="EE. UU. / USA">
        {HUBS.filter((h) => h.pais === 'US').map((h) => (
          <option key={h.id} value={h.id}>{`${h.nombre}, ${h.estado}`}</option>
        ))}
      </optgroup>
    </select>
  )
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="lbl">{t(lang, 'origen')}</label>
          {hubSelect('origen')}
        </div>
        <div>
          <label className="lbl">{t(lang, 'destino')}</label>
          {hubSelect('destino')}
        </div>
        <div>
          <label className="lbl">{t(lang, 'ruta_tipo')}</label>
          <div className="inp bg-slate-50 font-semibold text-navy-700">{t(lang, 'r_' + route.region)}</div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="lbl">{`${t(lang, 'km_mx')} · ${t(lang, 'auto')}: ${route.auto.km}`}</label>
          <input className="inp" type="number" min="0" placeholder={String(route.auto.km)} value={cfg.ov.km} onChange={ov('km')} disabled={!route.segs.includes('MX')} />
        </div>
        <div>
          <label className="lbl">{`${t(lang, 'mi_us')} · ${t(lang, 'auto')}: ${route.auto.mi}`}</label>
          <input className="inp" type="number" min="0" placeholder={String(route.auto.mi)} value={cfg.ov.mi} onChange={ov('mi')} disabled={!route.segs.includes('US')} />
        </div>
        <div>
          <label className="lbl">{`${t(lang, 'estados_us')} · ${t(lang, 'auto')}: ${route.auto.estados}`}</label>
          <input className="inp" type="number" min="0" placeholder={String(route.auto.estados)} value={cfg.ov.estados} onChange={ov('estados')} disabled={!route.segs.includes('US')} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="lbl">{t(lang, 'tipo_cambio')}</label>
          <input className="inp" type="number" step="0.01" min="1" value={cfg.fx} onChange={set('fx')} />
        </div>
        <div>
          <label className="lbl">{t(lang, 'tarifa_mxn')}</label>
          <input className="inp" type="number" step="0.5" min="0" placeholder={t(lang, 'tarifa_hint')} value={cfg.tarMXN} onChange={set('tarMXN')} />
        </div>
        <div>
          <label className="lbl">{t(lang, 'tarifa_usd')}</label>
          <input className="inp" type="number" step="0.05" min="0" placeholder={t(lang, 'tarifa_hint')} value={cfg.tarUSD} onChange={set('tarUSD')} />
        </div>
        <div>
          <label className="lbl">{t(lang, 'margen')}</label>
          <input className="inp" type="number" step="0.5" min="0" max="90" value={cfg.margen} onChange={set('margen')} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="lbl">{t(lang, 'unidades')}</label>
          <select className="inp" value={cfg.sys} onChange={set('sys')}>
            {Object.keys(SISTEMAS).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="lbl">{t(lang, 'holgura')}</label>
          <input className="inp" type="number" min="0" step="1" value={cfg.gapCm} onChange={set('gapCm')} />
        </div>
        <div className="sm:col-span-2">
          <label className="lbl">{t(lang, 'estrategia')}</label>
          <select className="inp" value={cfg.strategy} onChange={set('strategy')}>
            <option value="trips">{t(lang, 'est_trips')}</option>
            <option value="permits">{t(lang, 'est_permits')}</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={cfg.clima} onChange={chk('clima')} />
          {t(lang, 'chk_clima')}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={cfg.rodante} onChange={chk('rodante')} />
          {t(lang, 'chk_rodante')}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={cfg.hotshot} onChange={chk('hotshot')} />
          {t(lang, 'chk_hotshot')}
        </label>
      </div>
    </div>
  )
}
