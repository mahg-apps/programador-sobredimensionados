// Hubs industriales. Distancias de referencia vía el cruce Nuevo Laredo / Laredo (editables en la UI):
//  - kmMX: km por carretera desde Nuevo Laredo hasta el hub (0 para hubs de EE. UU.)
//  - millasUSA: millas por carretera desde Laredo, TX hasta el hub (0 para hubs de México)
//  - estadosUSA: estados cruzados desde la frontera hasta el hub (para permisos DOT)
const mx = (id, nombre, estado, lat, lon, kmMX) => ({ id, nombre, estado, pais: 'MX', lat, lon, kmMX, millasUSA: 0, estadosUSA: [] })
const us = (id, nombre, estado, lat, lon, millasUSA, estadosUSA) => ({ id, nombre, estado, pais: 'US', lat, lon, kmMX: 0, millasUSA, estadosUSA })

export const HUBS = [
  mx('mx-nld', 'Nuevo Laredo', 'Tamps.', 27.48, -99.52, 0),
  mx('mx-rey', 'Reynosa', 'Tamps.', 26.08, -98.28, 235),
  mx('mx-mat', 'Matamoros', 'Tamps.', 25.87, -97.5, 330),
  mx('mx-mty', 'Monterrey / Apodaca', 'N.L.', 25.67, -100.31, 225),
  mx('mx-slt', 'Saltillo / Ramos Arizpe', 'Coah.', 25.43, -100.99, 310),
  mx('mx-tor', 'Torreón', 'Coah.', 25.54, -103.41, 570),
  mx('mx-vic', 'Ciudad Victoria', 'Tamps.', 23.74, -99.15, 500),
  mx('mx-tam', 'Tampico / Altamira', 'Tamps.', 22.27, -97.87, 780),
  mx('mx-slp', 'San Luis Potosí', 'S.L.P.', 22.15, -100.98, 745),
  mx('mx-ags', 'Aguascalientes', 'Ags.', 21.88, -102.29, 935),
  mx('mx-sil', 'Silao / León (Bajío)', 'Gto.', 20.95, -101.43, 1000),
  mx('mx-qro', 'Querétaro', 'Qro.', 20.59, -100.39, 1020),
  mx('mx-gdl', 'Guadalajara', 'Jal.', 20.67, -103.35, 1150),
  mx('mx-mzo', 'Manzanillo (puerto)', 'Col.', 19.05, -104.32, 1480),
  mx('mx-cdmx', 'Ciudad de México', 'CDMX', 19.43, -99.13, 1235),
  mx('mx-tol', 'Toluca', 'Edomex', 19.29, -99.65, 1290),
  mx('mx-pue', 'Puebla', 'Pue.', 19.04, -98.2, 1330),
  mx('mx-ver', 'Veracruz (puerto)', 'Ver.', 19.2, -96.14, 1560),
  us('us-lrd', 'Laredo', 'TX', 27.5, -99.5, 0, ['TX']),
  us('us-mca', 'McAllen', 'TX', 26.2, -98.23, 150, ['TX']),
  us('us-cc', 'Corpus Christi', 'TX', 27.8, -97.4, 155, ['TX']),
  us('us-sat', 'San Antonio', 'TX', 29.42, -98.49, 155, ['TX']),
  us('us-aus', 'Austin', 'TX', 30.27, -97.74, 235, ['TX']),
  us('us-hou', 'Houston', 'TX', 29.76, -95.37, 305, ['TX']),
  us('us-dal', 'Dallas / Fort Worth', 'TX', 32.78, -96.8, 430, ['TX']),
  us('us-nol', 'Nueva Orleans', 'LA', 29.95, -90.07, 770, ['TX', 'LA']),
  us('us-okc', 'Oklahoma City', 'OK', 35.47, -97.52, 710, ['TX', 'OK']),
  us('us-mem', 'Memphis', 'TN', 35.15, -90.05, 880, ['TX', 'AR', 'TN']),
  us('us-kc', 'Kansas City', 'MO', 39.1, -94.58, 1080, ['TX', 'OK', 'KS', 'MO']),
  us('us-stl', 'St. Louis', 'MO', 38.63, -90.2, 1150, ['TX', 'OK', 'MO']),
  us('us-atl', 'Atlanta', 'GA', 33.75, -84.39, 1180, ['TX', 'LA', 'MS', 'AL', 'GA']),
  us('us-nas', 'Nashville', 'TN', 36.16, -86.78, 1050, ['TX', 'AR', 'TN']),
  us('us-chi', 'Chicago', 'IL', 41.88, -87.63, 1400, ['TX', 'OK', 'MO', 'IL']),
  us('us-ind', 'Indianapolis', 'IN', 39.77, -86.16, 1350, ['TX', 'OK', 'MO', 'IL', 'IN']),
  us('us-det', 'Detroit', 'MI', 42.33, -83.05, 1560, ['TX', 'OK', 'MO', 'IL', 'IN', 'MI']),
  us('us-col', 'Columbus', 'OH', 39.96, -83.0, 1600, ['TX', 'OK', 'MO', 'IL', 'IN', 'OH']),
  us('us-phx', 'Phoenix', 'AZ', 33.45, -112.07, 1270, ['TX', 'NM', 'AZ']),
  us('us-lax', 'Los Ángeles', 'CA', 34.05, -118.24, 1520, ['TX', 'NM', 'AZ', 'CA'])
]

export const HUB_POR_ID = Object.fromEntries(HUBS.map((h) => [h.id, h]))
