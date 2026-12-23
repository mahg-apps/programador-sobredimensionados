# CLAUDE.md — Programador de Carga Sobredimensionada & Cotizador Ejecutivo

Organizaciones: **HDShips** (México / Transfronterizo) y **ROSULA LLC** (EE. UU. / Cross-Border).

Stack: React 18 + Vite + Tailwind CSS 3 + jsPDF + jspdf-autotable. Despliegue estático en GitHub Pages
(`vite.config.js` con `base: './'`, workflow en `.github/workflows/deploy.yml`).

## Comandos

- `npm install` — instala dependencias
- `npm run dev` — servidor de desarrollo
- `npm run build` — compila a `dist/` (debe terminar sin errores)
- `npm run test` — prueba de humo del motor (`scripts/smoke.mjs`, vía vite-node)

## Estructura

- `src/data/equipos.js` — catálogo de los 7 equipos (zonas de cama, alturas, pesos, geometría de ejes)
- `src/data/normas.js` — límites legales EE. UU./MX y topes con permiso
- `src/data/hubs.js` — hubs industriales (`kmMX`, `millasUSA`, `estadosUSA`)
- `src/data/tarifas.json` — tarifas de mercado EDITABLES (flete, permisos, pilotos, cruce, margen)
- `src/lib/solver.js` — motor de empaque por zonas, apilado, rotación 90°, balance de ejes, permisos/pilotos
- `src/lib/lashing.js` — sujeción (NOM-015 / FMCSA)
- `src/lib/pricing.js` — cotización (costo → venta con margen sobre venta)
- `src/lib/diagrams.js` — siluetas laterales (7 remolques) y vista en planta, como cadenas SVG
- `src/lib/{pdf,emailHtml,csv,imaging,units,paste,storage,route,i18n}.js` — salidas y utilidades
- `src/components/*` — UI (proyecto, ruta/lote, resultados, pestañas de salida)

## 1. Catálogo de Equipos (NOM-012, DOT, Traffix y Uber Freight)

1. **Hot Shot (Gooseneck 20'-40')**: cama 0.96 m (38"), ancho 2.59 m (102"), alto legal 3.20 m (10'6"), peso máx 9,070 kg (20,000 lbs; óptimo <= 4,535 kg). Ideal para lotes ligeros/urgentes.
2. **Flatbed / Plataforma 48'-53'**: cama 1.50 m (60"), ancho 2.59 m, alto legal 2.59 m EE. UU. (8'6") / 2.75 m MX, peso máx 21,800 kg EE. UU. (48,000 lbs) / 30,000 kg MX.
3. **Conestoga 48'-53' (lona rodante)**: cama 1.50 m, ancho útil 2.49 m (98"), alto útil 2.59 m (8'6"), peso máx 20,400 kg (45,000 lbs). No permite sobresalir; priorizar si se marca "Sensible al clima".
4. **Step Deck / Drop Deck 53'**: cuello superior 3.35 m a 1.50 m + cama baja 12.80 m a 0.96 m (38"), ancho 2.59 m, alto legal 3.15 m EE. UU. (10'4") / 3.25 m MX, peso máx 21,800 kg EE. UU. / 30,000 kg MX.
5. **Double Drop (Doble Caída)**: pozo 8.84 m (29') a 0.46 m (18"), ancho 2.59 m, alto legal 3.60 m EE. UU. (11'10") / 3.75 m MX, peso máx 20,400 kg (45,000 lbs).
6. **Lowboy (Cama Baja Pesada)**: pozo 8.84 m a 0.50 m (20"), ancho 2.59 m, alto legal 3.60 m EE. UU. / 3.75 m MX, peso máx 18,140 kg estándar hasta 36,000+ kg multieje.
7. **RGN (Cuello de Cisne Desmontable)**: pozo extensible 8.84 m–19.8 m a 0.46 m (18"), ancho 2.59 m, alto legal 3.60 m EE. UU. / 3.75 m MX, peso máx 19,050 kg estándar hasta 68,000 kg multieje. Priorizar si se marca "Maquinaria rodante/orugas".

## 2. Reglas Normativas, Sujeción y Precios de Mercado

- **Límites legales sin permiso**: EE. UU. 2.59 m ancho / 4.11 m (13'6") alto total; México (NOM-012) 2.60 m ancho / 4.25 m alto total / 20.80 m largo total.
- **Carga indivisible vs lote multi-pieza**: los permisos de sobrepeso aplican SOLO a una pieza indivisible. Si van varias piezas distintas, no rebasar PBV ordinario.
- **Unidades piloto (escorts)**: 1 piloto si ancho > 3.05 m (10') o alto > 4.27 m EE. UU. / 4.40 m MX; 2 pilotos si ancho > 3.65 m (12') o alto > 4.57 m EE. UU. / 4.65 m MX.
- **Sujeción (NOM-015 / FMCSA)**: WLL >= 50% del peso + mínimo de amarres por longitud (1 si <=1.52 m y <=500 kg; 2 hasta 3.04 m; +1 por cada 3.04 m extra). Cadenas Grado 70 3/8" para maquinaria/acero; bandas 4" con matraca para carga embalada.
- **Estimación de mercado** (editable en `src/data/tarifas.json`):
  - MX: tarifa base ref ~38-55 MXN/km según equipo, permiso SICT ~$9,500-$14,500 MXN, piloto ~$16 MXN/km (mín $7,000 MXN).
  - EE. UU.: tarifa base ref ~$2.60-$4.80 USD/mi según equipo, permiso DOT ~$95-$320 USD/estado, piloto ~$1.95 USD/mi (mín $480 USD).
  - Cruce fronterizo oversize: +$480 USD. Margen comercial configurable (default 18% sobre venta).

## 3. Funcionalidades obligatorias

1. **Datos del proyecto y logotipos/firmas** (localStorage): membrete "HDShips" | "ROSULA LLC" | "Ambos"; idioma "Español" | "English"; cliente, referencia, ejecutivo (nombre, cargo, teléfono, correo); firma del ejecutivo (subir PNG/JPG o dibujar en canvas con botón limpiar); checkbox de firma de aceptación del cliente en el PDF; logos en `public/logos/logo-hdships.png` y `logo-rosula.png` con opción de subir/reemplazar desde la UI.
2. **Ruta y gestor de lote** (hasta 20 productos distintos): origen/destino (hubs), tipo de cambio (default 20.20), tarifas base opcionales MXN/USD y margen (%); selector de unidades (m/kg, cm/kg, in/lbs) con conversión bidireccional; tabla editable inline + "Pegar desde Excel / CSV" con vista previa y Reemplazar/Añadir; checkboxes "Sensible al clima (Conestoga)", "Maquinaria rodante/orugas (RGN)", "Permitir Hot Shot <= 9,000 kg"; estrategia ("Mínimo número de viajes" vs "Evitar permisos si es posible"); holgura entre piezas (cm, default 10).
3. **Motor y gráficos**: solver por zonas reales de cama, apilabilidad, rotación 90°, balanceo de ejes (% delanteros / traseros), sujeción y texto automático de "Justificación Técnica del Equipo"; diagramas SVG con siluetas laterales de los 7 remolques y vista en planta.
4. **Salidas duales + CSV**:
   - Pestaña 1 "Resumen para Correo (Sin Cotización)": SIN precios ni márgenes; copia HTML enriquecido + gráficos SVG convertidos a PNG base64 (`ClipboardItem` `text/html`).
   - Pestaña 2 "Reporte Ejecutivo PDF (Con Cotización)": jsPDF + jspdf-autotable; membretes, cotización desglosada USD/MXN, fichas gráficas por unidad, condiciones comerciales bilingües (6 puntos), bloque de firmas.
   - "Exportar Plan CSV (Excel)" con UTF-8 BOM.
5. `README.md` completo: guía de uso, reemplazo de logos y despliegue en GitHub Pages.

## Convenciones de código

- Todo el modelo interno está en SI (metros, kilogramos); las unidades del selector solo afectan la presentación/captura.
- Las cadenas del PDF pasan por `pdfSafe()` (jsPDF estándar usa WinAnsi: sin `≤ ≥ → ≈`).
- Sin código incompleto ni placeholders; verificar con `npm run build` antes de cerrar cualquier cambio.
