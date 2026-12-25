// La historia de un ejercicio: con qué kilos empezaste, por dónde vas y cada día que lo hiciste. Solo cuenta; no propone nada
import { ejercicios, mismo } from './calculo.js'
import { di, enLetra, hoy, num } from './fechas.js'

export const claveDe = (n) => mismo(n).replace(/\s+/g, ' ')
// Lo que marcaste. Si en ese entreno no marcaste nada, cuenta la tabla entera
const loHecho = (e) => { const l = ejercicios(e), m = l.some((x) => x.hecho); return l.filter((x) => x.nombre && (!m || x.hecho)) }
// Todos, uno por nombre, con el último día arriba. Dos veces el mismo día cuentan como una, con la de más kilos
export function losEjercicios(hechos) {
  const m = {}
  for (const e of [...hechos].sort((a, b) => a.fecha.localeCompare(b.fecha) || String(a.creado ?? '').localeCompare(String(b.creado ?? '')))) for (const x of loHecho(e)) {
    const k = claveDe(x.nombre), r = m[k] ??= { k, n: x.nombre, l: [] }, u = r.l.at(-1); r.n = x.nombre
    if (u?.e.id === e.id) { if ((x.kg || 0) > (u.x.kg || 0)) u.x = x } else r.l.push({ e, x, f: e.fecha, kg: x.kg || null })
  }
  for (const r of Object.values(m)) { for (const y of r.l) y.kg = y.x.kg || null; const c = r.l.filter((y) => y.kg); r.veces = r.l.length; r.primera = c[0] ?? null; r.ultima = c.at(-1) ?? null; r.mejor = c.reduce((a, y) => !a || y.kg > a.kg ? y : a, null); r.f = r.l.at(-1).f }
  return Object.values(m).sort((a, b) => b.f.localeCompare(a.f) || a.n.localeCompare(b.n, 'es'))
}
const cuando = (f) => f === hoy() ? 'hoy' : `el ${di(f, 'suelta')}${f.slice(0, 4) === hoy().slice(0, 4) ? '' : ` de ${f.slice(0, 4)}`}`, kilos = (n) => `${num(n, 2)}\u00a0kg`
export const veces = (n) => n === 1 ? 'una vez' : `${enLetra(n, true)} veces`
// La respuesta, en una o dos frases
export function cuenta(r) {
  const { primera: a, ultima: b, mejor: m } = r
  if (!a) return `Lo has hecho ${veces(r.veces)}, sin kilos apuntados.`
  if (a === b) return `Un día con kilos: ${kilos(a.kg)}, ${cuando(a.f)}.`
  if (b.kg > a.kg) return `Empezaste con ${kilos(a.kg)} ${cuando(a.f)}. Ahora, ${kilos(b.kg)}${m.kg > b.kg ? `, y tu mejor día fueron ${kilos(m.kg)}` : ''}.`
  if (b.kg === a.kg) return m.kg > b.kg ? `Empezaste con ${kilos(a.kg)} y estás ahí otra vez. Tu mejor día, ${kilos(m.kg)}, ${cuando(m.f)}.` : `Siempre con ${kilos(a.kg)}, desde ${cuando(a.f)}.`
  return `Empezaste con ${kilos(a.kg)} ${cuando(a.f)}. La última vez, ${kilos(b.kg)}.`
}
// De un vistazo, para la lista
export const enCorto = (r) => !r.primera ? veces(r.veces).replace(/^./, (c) => c.toUpperCase()) : r.primera === r.ultima ? kilos(r.primera.kg) : r.primera.kg === r.ultima.kg ? `Sigues en ${kilos(r.ultima.kg)}` : `De ${num(r.primera.kg, 2)} a ${kilos(r.ultima.kg)}`
// ---------- El buscador ----------
// Todas las palabras tienen que estar, sin tildes y a medio escribir: «pre ban» encuentra «Press banca»
export const casa = (texto, q) => { const l = claveDe(texto).split(/[^a-z0-9ñ]+/); return claveDe(q).split(' ').filter(Boolean).every((p) => l.some((x) => x.startsWith(p))) }
