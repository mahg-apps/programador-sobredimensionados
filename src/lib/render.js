import { sideSvg, topSvg } from './diagrams'
import { svgToPng } from './imaging'

// Rasteriza los diagramas de cada unidad (PNG base64) para correo y PDF
export async function renderDiagrams(plan, lang) {
  const out = []
  for (const u of plan.units) {
    out.push({
      side: await svgToPng(sideSvg(u, plan.ctx, lang), 2),
      top: await svgToPng(topSvg(u, plan.ctx, lang), 2)
    })
  }
  return out
}
