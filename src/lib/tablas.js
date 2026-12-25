// Mis tablas: las que guardas para repetirlas con un toque. Una tabla guardada no es un entreno: no cuenta hasta que la haces
import { DE_TABLA, ejercicios, mismo, ultimoPeso } from './calculo.js'
import { guardar, hechos, nuevoEntreno, tablas, todasTablas } from './datos.js'
import { porElegir } from './tabla.js'
import { suma, hoy } from './fechas.js'

const VALE = new Set(DE_TABLA.map(([k]) => k))
// Un bloque tal como se hace: sin lo marcado, sin el resultado y con el aviso otra vez a la vista
export const paraOtraVez = (bloques) => (bloques || []).map(({ salio: _, ...b }) => ({ ...b, ejercicios: (b.ejercicios || []).map(({ hecho: _, puesto: __, visto: ___, hechas: ____, corta: _____, de_tabla, ...x }) => de_tabla ? { ...x, series: de_tabla } : x) }))
const conKilos = (bloques) => bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.map((x) => ({ ...x, kg: ultimoPeso(hechos.value, x.nombre)?.kg ?? x.kg ?? null })) }))
export const conNombre = (n) => tablas.value.find((t) => mismo(t.nombre) === mismo(n)) ?? null
export const sePuede = (e) => VALE.has(e.tipo) && ejercicios(e).length > 0 && !ejercicios(e).some(porElegir)
// Con el nombre de una que ya tienes, se cambia esa en vez de tener dos iguales
export function guardarTabla(e, nombre) { const t = conNombre(nombre); return guardar('tablas', { id: t?.id ?? crypto.randomUUID(), nombre: nombre.trim().slice(0, 80), tipo: e.tipo, bloques: paraOtraVez(e.bloques) }) }
export const empezarTabla = (t) => nuevoEntreno({ base: { titulo: t.nombre, tipo: t.tipo, bloques: conKilos(paraOtraVez(t.bloques)) } })
export const ultimaDe = (t) => hechos.value.find((e) => mismo(e.titulo) === mismo(t.nombre) && VALE.has(e.tipo)) ?? null

// ---------- La que repites ----------
// Dos veces o más en dos meses, con el mismo nombre y casi los mismos ejercicios. Si dices que no, o la quitaste, no se vuelve a ofrecer
const nombres = (e) => new Set(ejercicios(e).map((x) => mismo(x.nombre)))
const seParecen = (a, b) => { const x = nombres(a), y = nombres(b), n = [...x].filter((k) => y.has(k)).length; return n / Math.max(x.size, y.size) >= .6 }
const noes = () => { try { return JSON.parse(localStorage.getItem('plan-tablas-no')) || [] } catch { return [] } }
export const noGuardar = (t) => localStorage.setItem('plan-tablas-no', JSON.stringify([...noes(), mismo(t)].slice(-40)))
export function repetida() {
  const l = hechos.value.filter((e) => e.titulo && sePuede(e) && e.fecha >= suma(hoy(), -60)), no = new Set([...noes(), ...todasTablas.value.map((t) => mismo(t.nombre))])
  return l.find((e, i) => !no.has(mismo(e.titulo)) && l.some((x, j) => j > i && mismo(x.titulo) === mismo(e.titulo) && seParecen(e, x))) ?? null
}
// Los ejercicios que ya conoces, de lo último a lo primero, cada uno como lo hiciste la última vez
export function conocidos() {
  const m = new Map()
  for (const b of [...hechos.value, ...tablas.value]) for (const x of ejercicios(b)) { const k = mismo(x.nombre); if (k && !porElegir(x) && !m.has(k)) m.set(k, { nombre: x.nombre, series: x.series ?? null, reps: x.reps ?? '', kg: x.kg ?? null, detalle: '', musculos: x.musculos || [], peso: x.peso, dudoso: false }) }
  return [...m.values()]
}
