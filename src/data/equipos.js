// Catálogo de equipos. Todas las medidas en metros / kilogramos.
// Las zonas se listan de adelante (quinta rueda) hacia atrás. `len` es el largo máximo de la zona;
// si hay `lenMin`/`pasos`, la zona es de largo variable (se elige el paso estándar más corto que alcance).
// `altoLegal` es la altura libre de carga sin permiso sobre la zona de referencia (`refDeck`);
// en otras zonas se ajusta por la diferencia de altura de cama.
const L = (es, en) => ({ es, en })

export const EQUIPOS = [
  {
    id: 'hotshot',
    rank: 1,
    nombre: L("Hot Shot (Gooseneck 20'-40')", "Hot Shot (Gooseneck 20'-40')"),
    corto: 'Hot Shot',
    anchoCama: 2.59,
    anchoUtil: 2.59,
    refDeck: 0.96,
    altoLegal: { us: 3.2, mx: 3.2 },
    pesoMax: { us: 9070, mx: 9070 },
    pesoOptimo: 4535,
    zonas: [{ id: 'cama', nombre: L('Cama gooseneck', 'Gooseneck deck'), deckH: 0.96, len: 12.19, lenMin: 6.1, pasos: [6.1, 9.14, 12.19], usable: true }],
    kingpinX: 0.6,
    ejeDesdeAtras: 1.3,
    ejes: 2,
    sinSobresalir: false,
    uso: L(
      'lotes ligeros o urgentes en cama gooseneck baja (0.96 m / 38")',
      'light or urgent lots on a low gooseneck deck (0.96 m / 38")'
    )
  },
  {
    id: 'flatbed',
    rank: 2,
    nombre: L("Flatbed / Plataforma 48'-53'", "Flatbed 48'-53'"),
    corto: 'Flatbed',
    anchoCama: 2.59,
    anchoUtil: 2.59,
    refDeck: 1.5,
    altoLegal: { us: 2.59, mx: 2.75 },
    pesoMax: { us: 21800, mx: 30000 },
    zonas: [{ id: 'cama', nombre: L('Cama plana', 'Flat deck'), deckH: 1.5, len: 16.15, lenMin: 14.63, pasos: [14.63, 16.15], usable: true }],
    kingpinX: 0.9,
    ejeDesdeAtras: 1.4,
    ejes: 2,
    sinSobresalir: false,
    uso: L('carga general, estructuras y piezas que admiten sujeción a la intemperie', 'general freight, structures and pieces that can be secured in the open')
  },
  {
    id: 'conestoga',
    rank: 3,
    nombre: L("Conestoga 48'-53' (lona rodante)", "Conestoga 48'-53' (rolling tarp)"),
    corto: 'Conestoga',
    anchoCama: 2.59,
    anchoUtil: 2.49,
    refDeck: 1.5,
    altoLegal: { us: 2.59, mx: 2.59 },
    pesoMax: { us: 20400, mx: 20400 },
    zonas: [{ id: 'cama', nombre: L('Cama con lona rodante', 'Rolling-tarp deck'), deckH: 1.5, len: 16.15, lenMin: 14.63, pasos: [14.63, 16.15], usable: true }],
    kingpinX: 0.9,
    ejeDesdeAtras: 1.4,
    ejes: 2,
    sinSobresalir: true,
    uso: L('carga sensible a la intemperie que requiere protección con lona rodante, sin sobresalir', 'weather-sensitive cargo that needs rolling-tarp protection, with no overhang')
  },
  {
    id: 'stepdeck',
    rank: 4,
    nombre: L('Step Deck / Drop Deck 53\'', "Step Deck / Drop Deck 53'"),
    corto: 'Step Deck',
    anchoCama: 2.59,
    anchoUtil: 2.59,
    refDeck: 0.96,
    altoLegal: { us: 3.15, mx: 3.25 },
    pesoMax: { us: 21800, mx: 30000 },
    zonas: [
      { id: 'cuello', nombre: L('Cuello superior', 'Upper deck'), deckH: 1.5, len: 3.35, usable: true },
      { id: 'baja', nombre: L('Cama baja', 'Lower deck'), deckH: 0.96, len: 12.8, usable: true }
    ],
    kingpinX: 0.9,
    ejeDesdeAtras: 1.4,
    ejes: 2,
    sinSobresalir: false,
    uso: L('piezas altas que exceden la altura legal en plataforma plana (cama baja 0.96 m)', 'tall pieces that exceed legal height on a flat deck (0.96 m lower deck)')
  },
  {
    id: 'doubledrop',
    rank: 5,
    nombre: L('Double Drop (Doble Caída)', 'Double Drop'),
    corto: 'Double Drop',
    anchoCama: 2.59,
    anchoUtil: 2.59,
    refDeck: 0.46,
    altoLegal: { us: 3.6, mx: 3.75 },
    pesoMax: { us: 20400, mx: 20400 },
    zonas: [
      { id: 'frontal', nombre: L('Cubierta frontal', 'Front deck'), deckH: 1.5, len: 3.05, usable: true },
      { id: 'pozo', nombre: L('Pozo', 'Well'), deckH: 0.46, len: 8.84, usable: true },
      { id: 'trasera', nombre: L('Cubierta trasera', 'Rear deck'), deckH: 1.1, len: 2.74, usable: true }
    ],
    kingpinX: 0.9,
    ejeDesdeAtras: 1.4,
    ejes: 2,
    sinSobresalir: false,
    uso: L('piezas muy altas que requieren el pozo bajo de 0.46 m (18")', 'very tall pieces that need the 0.46 m (18") low well')
  },
  {
    id: 'lowboy',
    rank: 6,
    nombre: L('Lowboy (Cama Baja Pesada)', 'Lowboy'),
    corto: 'Lowboy',
    anchoCama: 2.59,
    anchoUtil: 2.59,
    refDeck: 0.5,
    altoLegal: { us: 3.6, mx: 3.75 },
    pesoMax: { us: 18140, mx: 18140 },
    pesoMulti: 36000,
    zonas: [
      { id: 'cuello', nombre: L('Cuello (no cargable)', 'Gooseneck (no cargo)'), deckH: 1.5, len: 1.83, usable: false },
      { id: 'pozo', nombre: L('Pozo', 'Well'), deckH: 0.5, len: 8.84, usable: true },
      { id: 'trasera', nombre: L('Cubierta sobre ejes', 'Deck over axles'), deckH: 1.1, len: 3.05, usable: true }
    ],
    kingpinX: 0.9,
    ejeDesdeAtras: 2.2,
    ejes: 3,
    sinSobresalir: false,
    uso: L('maquinaria y equipo pesado de hasta 36,000 kg en cama baja multieje', 'machinery and heavy equipment up to 36,000 kg on a low multi-axle deck')
  },
  {
    id: 'rgn',
    rank: 7,
    nombre: L('RGN (Cuello de Cisne Desmontable)', 'RGN (Removable Gooseneck)'),
    corto: 'RGN',
    anchoCama: 2.59,
    anchoUtil: 2.59,
    refDeck: 0.46,
    altoLegal: { us: 3.6, mx: 3.75 },
    pesoMax: { us: 19050, mx: 19050 },
    pesoMulti: 68000,
    zonas: [
      { id: 'cuello', nombre: L('Cuello desmontable', 'Detachable gooseneck'), deckH: 1.5, len: 2.0, usable: false },
      { id: 'pozo', nombre: L('Pozo extensible', 'Extendable well'), deckH: 0.46, len: 19.8, lenMin: 8.84, pasos: [8.84, 12.19, 15.24, 19.8], usable: true }
    ],
    kingpinX: 0.9,
    ejeDesdeAtras: 2.8,
    ejes: 4,
    sinSobresalir: false,
    uso: L('maquinaria rodante/orugas y equipo pesado con carga y descarga por rampa (pozo 0.46 m)', 'wheeled/tracked machinery and heavy equipment loaded by ramp (0.46 m well)')
  }
]

export const EQUIPO_POR_ID = Object.fromEntries(EQUIPOS.map((e) => [e.id, e]))
