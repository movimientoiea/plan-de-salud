// Gramos en piezas y cucharadas, para la dieta y para la compra. Los gramos siguen mandando: esto solo se lee al lado.
// Sin importaciones. La carne, el pescado y la verdura no tienen medida, a propósito: se pesan.
// Cada medida: [id, qué nombres, gramos, singular, plural, género, origen]. Varias para lo mismo: gana la que use menos unidades enteras.
const ADRI = 'dicho por la persona', UCM = 'Pesos y medidas caseras, UCM 2015', OCU = 'OCU, medidas para cocinar', CONS = 'Consumer, ración de fruta en neto', ENV = 'envase', APROX = 'aproximado, por medir'
export const MEDIDAS = [
  ['huevo', /^huevos?( duros?| cocidos?)?$/, 60, 'huevo', 'huevos', 'm', UCM],
  ['aceite-postre', /^aceite/, 5, 'cucharada de postre', 'cucharadas de postre', 'f', OCU],
  ['aceite-sopera', /^aceite/, 10, 'cucharada sopera rasa', 'cucharadas soperas rasas', 'f', OCU],
  ['edulcorante', /eritritol|sucralosa|stevia|edulcorante/, 5, 'cucharadita', 'cucharaditas', 'f', ADRI],
  ['vinagre', /^vinagre/, 7, 'cucharada sopera', 'cucharadas soperas', 'f', UCM],
  ['ketchup', /^ketchup/, 17, 'cucharada sopera', 'cucharadas soperas', 'f', UCM],
  ['yogur', /^yogur(?! griego)/, 120, 'yogur', 'yogures', 'm', ENV],
  ['arroz-vasito', /^(arroz (blanco |integral )?cocido|vasito de arroz)/, 125, 'vasito', 'vasitos', 'm', ENV],
  ['pan-molde', /^pan de molde/, 29, 'rebanada', 'rebanadas', 'f', ENV],
  ['tortitas', /^(tortas|tortitas) de arroz/, 31, 'bolsita', 'bolsitas', 'f', ENV],
  ['atun', /^atun (claro )?al natural/, 56, 'lata pequeña', 'latas pequeñas', 'f', ENV],
  ['platano', /^platano/, 145, 'plátano mediano', 'plátanos medianos', 'm', CONS],
  ['naranja', /^naranja/, 145, 'naranja mediana', 'naranjas medianas', 'f', CONS],
  ['manzana', /^manzana/, 145, 'manzana mediana', 'manzanas medianas', 'f', CONS],
  ['pera', /^pera/, 145, 'pera mediana', 'peras medianas', 'f', CONS],
  ['mandarina', /^mandarina/, 60, 'mandarina', 'mandarinas', 'f', CONS],
  ['avena', /^(copos de )?avena/, 10, 'cucharada sopera', 'cucharadas soperas', 'f', APROX],
  ['cacahuete', /^(crema|mantequilla) de cacahuete/, 18, 'cucharada sopera', 'cucharadas soperas', 'f', APROX],
  ['nuez', /^nue(z|ces)/, 5, 'nuez', 'nueces', 'f', APROX],
].map(([id, re, g, uno, varios, genero, origen]) => ({ id, re, g, uno, varios, genero, origen, cambia: origen === ENV || origen === APROX }))

export const MARGEN = 0.15
const liso = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+-\s+.*$/, '').trim()
// «propias»: { 'pan-molde': 40 }, lo que la persona ha corregido de su paquete
export const medidasDe = (n, propias = {}) => MEDIDAS.filter((m) => m.re.test(liso(n))).map((m) => propias[m.id] > 0 ? { ...m, g: propias[m.id], origen: ADRI } : m)

export function enPalabras(u, m) {
  const entero = Math.floor(u), medio = u - entero === 0.5, f = m.genero === 'f'
  if (!entero) return `${f ? 'media' : 'medio'} ${m.uno}`
  return `${entero} ${entero === 1 ? m.uno : m.varios}${medio ? ` y ${f ? 'media' : 'medio'}` : ''}`
}
// En la dieta: { u, texto, m } o null si no se parece lo bastante. Enteros y medios
export function medida(n, gr, propias) {
  if (!(gr > 0)) return null
  const l = medidasDe(n, propias).map((m) => { const u = Math.round(gr / m.g * 2) / 2; return { m, u, error: Math.abs(u * m.g - gr) / gr } }).filter((x) => x.u > 0 && x.error <= MARGEN + 1e-9)
  const x = l.sort((a, b) => (a.u % 1 ? 1 : 0) - (b.u % 1 ? 1 : 0) || a.u - b.u || a.error - b.error)[0]
  return x ? { u: x.u, m: x.m, texto: enPalabras(x.u, x.m) } : null
}

// En la compra: piezas enteras, siempre por arriba. Lo que dura semanas no se cuenta: se mira si queda
const SUELTO = new Set(['huevo', 'yogur', 'arroz-vasito', 'pan-molde', 'tortitas', 'atun', 'platano', 'naranja', 'manzana', 'pera', 'mandarina'])
const DURA = /^(aceite|vinagre|ketchup|mostaza|cafe|infusion|te verde|cola de caballo|salsa)|eritritol|sucralosa|stevia|edulcorante/
const HUECO = 0.02
// Devuelve el texto o null: con null, la app sigue con sus gramos o kilos
export function paraComprar(n, gr, propias) {
  if (!(gr > 0)) return null
  if (DURA.test(liso(n))) return 'mira si te queda'
  const m = medidasDe(n, propias).find((x) => SUELTO.has(x.id))
  if (!m) return null
  // Al lado ya va el nombre: «Manzana, 2 medianas» y «Huevo, 6 unidades», sin repetirlo
  const u = Math.max(1, Math.ceil(gr / m.g - HUECO)), [cosa, ...resto] = (u === 1 ? m.uno : m.varios).split(' ')
  return liso(n).startsWith(liso(cosa).slice(0, 4)) ? `${u} ${resto.join(' ') || (u === 1 ? 'unidad' : 'unidades')}` : enPalabras(u, m)
}
