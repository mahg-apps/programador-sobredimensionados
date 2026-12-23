import React, { useEffect, useMemo, useState } from 'react'
import { t } from './lib/i18n'
import { loadState, saveState } from './lib/storage'
import { computeRoute } from './lib/route'
import { planLoad } from './lib/solver'
import { priceAll, TARIFAS } from './lib/pricing'
import { toDataUrl } from './lib/imaging'
import ProjectForm from './components/ProjectForm'
import RoutePanel from './components/RoutePanel'
import LotTable from './components/LotTable'
import PlanView from './components/PlanView'
import Outputs from './components/Outputs'

const base = import.meta.env.BASE_URL
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))

export const makeProduct = (o = {}) => ({
  id: uid(),
  nombre: o.nombre ?? '',
  cant: o.cant ?? 1,
  L: o.L ?? 1,
  W: o.W ?? 1,
  H: o.H ?? 1,
  kg: o.kg ?? 100,
  tipo: o.tipo ?? 'embalada',
  apilable: o.apilable ?? false,
  rotable: o.rotable ?? true
})

const exampleLot = () => [
  makeProduct({ nombre: 'Prensa hidráulica', cant: 1, L: 4.2, W: 2.4, H: 3.1, kg: 14000, tipo: 'maquinaria', rotable: true }),
  makeProduct({ nombre: 'Cajas de refacciones', cant: 6, L: 1.2, W: 1.0, H: 1.0, kg: 400, tipo: 'embalada', apilable: true }),
  makeProduct({ nombre: 'Bobina de acero', cant: 2, L: 1.5, W: 1.5, H: 1.2, kg: 2500, tipo: 'acero', apilable: false })
]

const defaults = {
  project: {
    membrete: 'HDShips',
    lang: 'es',
    cliente: '',
    contacto: '',
    referencia: '',
    ejNombre: '',
    ejCargo: '',
    ejTel: '',
    ejCorreo: '',
    firma: null,
    firmaCliente: true,
    logoHD: null,
    logoRO: null
  },
  cfg: {
    origen: 'mx-mty',
    destino: 'us-dal',
    fx: TARIFAS.tipoCambioDefault,
    tarMXN: '',
    tarUSD: '',
    margen: TARIFAS.margenDefault * 100,
    sys: 'm/kg',
    gapCm: 10,
    strategy: 'trips',
    clima: false,
    rodante: false,
    hotshot: true,
    ov: { km: '', mi: '', estados: '' }
  }
}

function initial() {
  const s = loadState()
  return {
    project: { ...defaults.project, ...(s?.project || {}) },
    cfg: { ...defaults.cfg, ...(s?.cfg || {}), ov: { ...defaults.cfg.ov, ...(s?.cfg?.ov || {}) } },
    products: s?.products ?? exampleLot()
  }
}

export default function App() {
  const [init] = useState(initial)
  const [project, setProject] = useState(init.project)
  const [cfg, setCfg] = useState(init.cfg)
  const [products, setProducts] = useState(init.products)
  const [logos, setLogos] = useState({})
  const [sig, setSig] = useState(null)
  const lang = project.lang

  // persistencia en localStorage
  useEffect(() => {
    const h = setTimeout(() => saveState({ project, cfg, products }), 300)
    return () => clearTimeout(h)
  }, [project, cfg, products])

  // logos y firma como dataURL (para correo y PDF)
  useEffect(() => {
    let alive = true
    ;(async () => {
      const [hd, ro] = await Promise.all([toDataUrl(project.logoHD || `${base}logos/logo-hdships.png`), toDataUrl(project.logoRO || `${base}logos/logo-rosula.png`)])
      if (alive) setLogos({ hdships: hd, rosula: ro })
    })()
    return () => {
      alive = false
    }
  }, [project.logoHD, project.logoRO])
  useEffect(() => {
    let alive = true
    toDataUrl(project.firma).then((s) => alive && setSig(s))
    return () => {
      alive = false
    }
  }, [project.firma])

  const num = (v, d = 0) => (v === '' || Number.isNaN(Number(v)) ? d : Number(v))
  const route = useMemo(() => computeRoute(cfg.origen, cfg.destino, cfg.ov), [cfg.origen, cfg.destino, cfg.ov])
  const priceCfg = useMemo(
    () => ({ fx: Math.max(0.01, num(cfg.fx, 20.2)), margen: Math.min(0.9, Math.max(0, num(cfg.margen, 18) / 100)), tarMXN: num(cfg.tarMXN), tarUSD: num(cfg.tarUSD) }),
    [cfg.fx, cfg.margen, cfg.tarMXN, cfg.tarUSD]
  )
  const plan = useMemo(
    () =>
      planLoad(products, {
        route,
        gapM: Math.max(0, num(cfg.gapCm, 10)) / 100,
        strategy: cfg.strategy,
        flags: { weather: cfg.clima, tracked: cfg.rodante, hotshot: cfg.hotshot },
        cfg: priceCfg
      }),
    [products, route, cfg.gapCm, cfg.strategy, cfg.clima, cfg.rodante, cfg.hotshot, priceCfg]
  )
  const price = useMemo(() => priceAll(plan.units, route, priceCfg), [plan, route, priceCfg])

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-5 sm:px-5">
      <header className="rounded-xl bg-navy-800 px-5 py-4 text-white shadow">
        <h1 className="text-xl font-extrabold sm:text-2xl">{t(lang, 'app_title')}</h1>
        <p className="text-sm text-navy-100">{t(lang, 'app_sub')}</p>
      </header>

      <ProjectForm project={project} setProject={setProject} />

      <section className="card">
        <h2 className="h-sec">{t(lang, 's_route')}</h2>
        <RoutePanel lang={lang} cfg={cfg} setCfg={setCfg} route={route} />
        <div className="mt-5">
          <LotTable lang={lang} sys={cfg.sys} products={products} setProducts={setProducts} makeProduct={makeProduct} example={() => setProducts(exampleLot())} />
        </div>
      </section>

      <section className="card">
        <h2 className="h-sec">{t(lang, 's_plan')}</h2>
        <PlanView lang={lang} plan={plan} products={products} />
      </section>

      <Outputs lang={lang} project={project} route={route} cfg={priceCfg} products={products} plan={plan} price={price} logos={logos} sig={sig} />
    </div>
  )
}
