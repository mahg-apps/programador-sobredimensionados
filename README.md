# Programador de Carga Sobredimensionada & Cotizador Ejecutivo

Aplicación web (React + Vite + Tailwind CSS) para **HDShips** (México / Transfronterizo) y **ROSULA LLC** (EE. UU. / Cross-Border).
Planifica cargas de hasta 20 productos distintos sobre 7 tipos de remolque (Hot Shot, Flatbed, Conestoga, Step Deck, Double Drop, Lowboy, RGN),
verifica límites NOM-012 / DOT, calcula permisos, pilotos, balance de ejes y sujeción, y genera un resumen para correo, un PDF ejecutivo con cotización y un CSV.

## Instalación y uso local

```bash
npm install
npm run dev      # desarrollo en http://localhost:5173
npm run build    # compila a dist/
npm run preview  # sirve dist/ localmente
npm run test     # prueba de humo del motor
```

## Guía de uso

1. **Datos del proyecto**: membrete (HDShips / ROSULA LLC / Ambos), idioma de los documentos, cliente, referencia y datos del ejecutivo.
   La firma puede subirse (PNG/JPG) o dibujarse en el canvas (*Limpiar* / *Usar firma dibujada*). El checkbox agrega el bloque de aceptación del cliente al PDF.
   Todo se guarda automáticamente en `localStorage` del navegador.
2. **Ruta y lote**: elija origen y destino (hubs de `src/data/hubs.js`); las distancias son de referencia vía Nuevo Laredo/Laredo y se pueden sobrescribir.
   Defina tipo de cambio (20.20), tarifas base opcionales (MXN/km, USD/mi; vacío = tarifa por equipo), margen (% sobre venta), unidades de captura (m/kg, cm/kg, in/lbs; la conversión es bidireccional),
   holgura entre piezas y estrategia (*Mínimo número de viajes* / *Evitar permisos si es posible*).
   Edite la tabla directamente o use **Pegar desde Excel / CSV** (columnas: Producto, Cant, Largo, Ancho, Alto, Peso [, Tipo, Apilable, Rota]) con vista previa y *Reemplazar* / *Añadir*.
   Opciones: *Sensible al clima* (prioriza Conestoga), *Maquinaria rodante/orugas* (prioriza RGN), *Permitir Hot Shot <= 9,000 kg*.
3. **Plan de carga**: por unidad se muestran silueta lateral, vista en planta (amarres, centro de gravedad, quinta rueda), balance de ejes, permisos, pilotos, sujeción y la *Justificación técnica del equipo*.
4. **Salidas**
   - *Resumen para Correo (Sin Cotización)*: sin precios ni márgenes; **Copiar para Outlook / Gmail** copia HTML enriquecido con los gráficos en PNG base64 (pegar con Ctrl+V).
   - *Reporte Ejecutivo PDF (Con Cotización)*: membretes, cotización desglosada USD/MXN, fichas gráficas por unidad, 6 condiciones comerciales bilingües y bloque de firmas.
   - *Exportar Plan CSV (Excel)*: UTF-8 con BOM (incluye la cotización interna con costo y venta).

## Tarifas y reglas editables

- `src/data/tarifas.json`: tarifas por equipo (MXN/km, USD/mi), rango de permisos, pilotos, cruce fronterizo oversize (+480 USD), margen y tipo de cambio por defecto.
- `src/data/equipos.js`: zonas de cama, alturas legales, pesos y geometría de ejes de cada equipo.
- `src/data/normas.js`: límites legales EE. UU./MX y topes con permiso.

Los precios son estimaciones de mercado: ajústelos a sus costos reales antes de cotizar. Los permisos se estiman dentro del rango según la severidad de la sobredimensión.

## Reemplazar los logotipos

- **Desde la UI**: sección 1, tarjeta de cada empresa, *Subir / reemplazar* (se guarda en el navegador; *Restaurar original* lo quita).
- **Por defecto del proyecto**: reemplace `public/logos/logo-hdships.png` y `public/logos/logo-rosula.png` (PNG, fondo claro, proporción aprox. 5:1) y vuelva a compilar.
  Los placeholders se generaron con `node scripts/make-logos.mjs`.

## Despliegue en GitHub Pages

1. Suba el proyecto a un repositorio de GitHub (rama `main`).
2. En **Settings → Pages**, elija **Source: GitHub Actions**.
3. Cada push a `main` ejecuta `.github/workflows/deploy.yml` (instala, compila y publica `dist/`).
4. El sitio queda en `https://<usuario>.github.io/<repositorio>/`. `vite.config.js` usa `base: './'`, por lo que funciona en cualquier subruta.

## Alcance y supuestos del motor

- Empaque por zonas reales de cama (cuello, pozo, cubierta trasera), con rotación de 90°, apilado (lo más pesado abajo) y holgura configurable.
- Pesos: los permisos de sobrepeso aplican solo a una pieza indivisible en equipo multieje (Lowboy/RGN); un lote multi-pieza no rebasa la capacidad ordinaria.
- Balance de ejes sin tara, con ideal 35–65% sobre la quinta rueda; la carga se reubica automáticamente hacia ese objetivo.
- En rutas transfronterizas el empaque legal usa el límite más estricto de ambos países; permisos y pilotos se evalúan por país.
- Es una herramienta de apoyo: valide siempre con el permisionario/autoridad (SICT, DOT) antes de comprometer una operación.
