import React from 'react'
import { t } from '../lib/i18n'
import { downscale, fileToDataUrl } from '../lib/imaging'
import SignaturePad from './SignaturePad'

const base = import.meta.env.BASE_URL

function LogoCard({ lang, label, defaultSrc, custom, onChange }) {
  const upload = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    onChange(await downscale(await fileToDataUrl(f), 700))
    e.target.value = ''
  }
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="mb-2 text-sm font-semibold text-navy-800">{label}</div>
      <div className="mb-2 flex h-20 items-center justify-center rounded bg-slate-50">
        <img src={custom || defaultSrc} alt={label} className="max-h-16 max-w-full object-contain" />
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="btn cursor-pointer">
          {t(lang, 'logo_subir')}
          <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={upload} />
        </label>
        {custom && (
          <button className="btn" onClick={() => onChange(null)}>
            {t(lang, 'logo_restaurar')}
          </button>
        )}
      </div>
    </div>
  )
}

export default function ProjectForm({ project, setProject }) {
  const lang = project.lang
  const set = (k) => (e) => setProject({ ...project, [k]: e.target.value })
  const field = (k, label, props = {}) => (
    <div>
      <label className="lbl">{label}</label>
      <input className="inp" value={project[k] ?? ''} onChange={set(k)} {...props} />
    </div>
  )
  return (
    <section className="card">
      <h2 className="h-sec">{t(lang, 's_project')}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="lbl">{t(lang, 'membrete')}</label>
          <select className="inp" value={project.membrete} onChange={set('membrete')}>
            <option value="HDShips">HDShips</option>
            <option value="ROSULA LLC">ROSULA LLC</option>
            <option value="Ambos">{t(lang, 'ambos')}</option>
          </select>
        </div>
        <div>
          <label className="lbl">{t(lang, 'idioma')}</label>
          <select className="inp" value={project.lang} onChange={(e) => setProject({ ...project, lang: e.target.value })}>
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
        {field('referencia', t(lang, 'referencia'))}
        {field('cliente', t(lang, 'cliente'))}
        {field('contacto', t(lang, 'contacto'))}
      </div>

      <h3 className="mb-2 mt-5 text-sm font-bold text-navy-700">{t(lang, 'ejecutivo')}</h3>
      <div className="grid gap-4 md:grid-cols-4">
        {field('ejNombre', t(lang, 'nombre'))}
        {field('ejCargo', t(lang, 'cargo'))}
        {field('ejTel', t(lang, 'telefono'), { type: 'tel' })}
        {field('ejCorreo', t(lang, 'correo'), { type: 'email' })}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-bold text-navy-700">{t(lang, 'firma_ejecutivo')}</h3>
          <SignaturePad lang={lang} value={project.firma} onChange={(v) => setProject({ ...project, firma: v })} />
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={project.firmaCliente} onChange={(e) => setProject({ ...project, firmaCliente: e.target.checked })} />
            {t(lang, 'firma_cliente')}
          </label>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-bold text-navy-700">{t(lang, 'logos')}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <LogoCard lang={lang} label="HDShips" defaultSrc={`${base}logos/logo-hdships.png`} custom={project.logoHD} onChange={(v) => setProject({ ...project, logoHD: v })} />
            <LogoCard lang={lang} label="ROSULA LLC" defaultSrc={`${base}logos/logo-rosula.png`} custom={project.logoRO} onChange={(v) => setProject({ ...project, logoRO: v })} />
          </div>
          <p className="mt-2 text-xs text-slate-500">{t(lang, 'logo_nota')}</p>
        </div>
      </div>
    </section>
  )
}
