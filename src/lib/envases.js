// La compra en envases enteros: lo que coges de la estantería, y al lado lo que de verdad te hace falta. Sin importaciones.
// Los tamaños son los más habituales en un súper de aquí. Cada uno pone el suyo en «Tamaño de tus envases»: { avena: 1000 }
// Cada envase: [id, qué nombres, gramos (o piezas), cómo se llama uno, varios, qué es, unidad]
export const ENVASES = [
  ['arroz', /^arroz(?!.*cocido)/, 1000, 'paquete', 'paquetes', 'Arroz'],
  ['pasta', /^(pasta|macarrones|espaguetis)(?!.*cocid)/, 500, 'paquete', 'paquetes', 'Pasta'],
  ['cuscus', /^cuscus/, 500, 'paquete', 'paquetes', 'Cuscús'],
  ['quinoa', /^quinoa/, 500, 'paquete', 'paquetes', 'Quinoa'],
  ['avena', /^(copos de )?avena/, 500, 'paquete', 'paquetes', 'Avena'],
  ['legumbre', /^(garbanzos|lentejas|alubias|judias blancas)(?!.*(crud|sec|guis))/, 400, 'bote', 'botes', 'Legumbre cocida, escurrida'],
  ['batido', /^queso (fresco )?batido/, 500, 'tarrina', 'tarrinas', 'Queso fresco batido'],
  ['leche', /^(leche|bebida de)(?!.*polvo)/, 1000, 'brik', 'briks', 'Leche y bebidas vegetales', 'l'],
  ['frutos', /^(nuez|nueces|almendras?|cacahuetes?|anacardos?|avellanas?|pistachos?)/, 200, 'bolsa', 'bolsas', 'Frutos secos'],
  ['huevo', /^huevos?( duros?| cocidos?)?$/, 6, null, null, 'Huevos', 'u'],
  ['yogur', /^yogur(?! griego)/, 4, 'pack', 'packs', 'Yogures', 'u'],
  ['atun', /^atun (claro )?al natural/, 3, 'pack', 'packs', 'Latas de atún', 'u'],
].map(([id, re, g, uno, varios, t, unidad = 'g']) => ({ id, re, g, uno, varios, t, unidad }))

const liso = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+-\s+.*$/, '').trim()
const HUECO = 0.02, letra = (n) => Number(n).toLocaleString('es-ES')
export const TOPE = { g: [50, 5000], l: [200, 5000], u: [1, 30] }
export const vale = (e, n) => Number.isFinite(n) && n >= TOPE[e.unidad][0] && n <= TOPE[e.unidad][1] && (e.unidad !== 'u' || Number.isInteger(n))
export const envaseDe = (n, propios = {}) => { const e = ENVASES.find((x) => x.re.test(liso(n))); return e ? vale(e, propios?.[e.id]) ? { ...e, g: propios[e.id], suyo: true } : e : null }
// Un litro pesa casi un kilo: para comprar, vale
export const tamano = (e) => e.unidad === 'u' ? `${e.g}` : e.g >= 1000 ? `${letra(Math.round(e.g / 100) / 10)}\u00a0${e.unidad === 'l' ? 'l' : 'kg'}` : e.unidad === 'l' ? `${letra(e.g)}\u00a0ml` : `${letra(e.g)}\u00a0g`
const docenas = (n) => { const d = Math.floor(n / 12), media = n % 12 === 6; return d ? `${d} ${d === 1 ? 'docena' : 'docenas'}${media ? ' y media' : ''}` : 'media docena' }
// gr: lo que hace falta. pieza: lo que pesa una, si va por piezas. Devuelve { t: lo que coges, sobra } o null si se compra al peso
export function enEnvases(n, gr, { propios, pieza } = {}) {
  const e = gr > 0 ? envaseDe(n, propios) : null; if (!e) return null
  if (e.unidad === 'u' && !(pieza > 0)) return null
  const hace = e.unidad === 'u' ? Math.max(1, Math.ceil(gr / pieza - HUECO)) : gr, k = Math.max(1, Math.ceil(hace / e.g - HUECO)), hay = k * e.g
  const t = e.id === 'huevo' ? hay % 6 ? `${hay} huevos` : docenas(hay) : `${k} ${k === 1 ? e.uno : e.varios} de ${tamano(e)}`
  return { t, hay, hace, id: e.id, u: e.unidad === 'u' }
}
