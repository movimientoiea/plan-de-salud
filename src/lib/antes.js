// «Tú, contra ti»: tus últimos 14 días frente a los de hace un mes o a los primeros. También sale lo que no mejora. Ni peso ni medidas
import { diasEntrenados, ejercicios, entrena, mismo } from './calculo.js'
import { dias, hechos } from './datos.js'
import { pasosDeHoy, suenoTotal } from './dia.js'
import { dias as entre, enLetra, hoy, lista, mayus, minus, num, suma } from './fechas.js'
import { comido } from './semana.js'
import { vueltas } from './entrenador.js'

const media = (l) => l.length ? l.reduce((s, n) => s + n, 0) / l.length : null
const dd = (a) => Array.from({ length: 14 }, (_, i) => suma(a, i))
export function empieza() { return [...hechos.value.map((e) => e.fecha), ...Object.keys(dias.value)].filter((f) => f <= hoy()).sort()[0] ?? null }
export function contra(que = 'mes', dia = hoy()) {
  const ini = empieza(), a = suma(dia, -13), b = que === 'mes' ? suma(dia, -41) : ini
  // Sin que se pisen los dos tramos, y con el de antes entero
  if (!ini || b < ini || suma(b, 13) >= a) return { falta: ini ? suma(ini, que === 'mes' ? 41 : 27) : null }
  const A = dd(a), B = dd(b), fin = (l) => l.at(-1), filas = [], pon = (k, t, d, x, y, dice, menos = 0) => { if (x == null || y == null) return; filas.push({ k, t, d, ahora: dice(x), antes: dice(y), va: x - y > menos ? 1 : y - x > menos ? -1 : 0 }) }
  const kilos = (l) => { const m = {}; for (const e of hechos.value) if (e.fecha >= l[0] && e.fecha <= fin(l)) { const todos = ejercicios(e), marcado = todos.some((x) => x.hecho); for (const x of todos) if (x.kg && (x.hecho || !marcado)) { const r = m[mismo(x.nombre)] ??= { n: 0, kg: 0, nombre: x.nombre }; r.n++; r.kg = Math.max(r.kg, x.kg) } } return m }
  const ka = kilos(A), kb = kilos(B), los = Object.keys(ka).filter((k) => kb[k]).sort((p, q) => ka[q].n + kb[q].n - ka[p].n - kb[p].n).slice(0, 2)
  for (const k of los) pon(`kg-${k}`, ka[k].nombre, 'Lo máximo en 14 días', ka[k].kg, kb[k].kg, (n) => `${num(n, 2)} kg`)
  const entr = (l) => diasEntrenados(hechos.value.filter(entrena), l[0], fin(l)); pon('entreno', 'Días de entreno', 'En 14 días', entr(A), entr(B), String)
  const de = (l, f) => { const v = l.map(f).filter((n) => n != null); return v.length >= 4 ? media(v) : null }
  pon('pasos', 'Pasos al día', 'Media de 14 días', de(A, pasosDeHoy), de(B, pasosDeHoy), (n) => num(Math.round(n / 100) * 100), 200)
  const plan = (l) => { const c = l.map(comido).filter((x) => x && !x.suelto); return c.length >= 4 ? c.filter((x) => x.plan).length : null }; pon('plan', 'Días dentro del plan', 'De los últimos 14', plan(A), plan(B), String)
  const va = vueltas(A[0], fin(A)), vb = vueltas(B[0], fin(B)), parte = (v) => v.filter((x) => x.bien).length
  if (va.length && vb.length) { const x = parte(va) / va.length, y = parte(vb) / vb.length; filas.push({ k: 'vueltas', t: 'Vueltas tras un mal día', d: 'Al día siguiente', ahora: `${parte(va)} de ${va.length}`, antes: `${parte(vb)} de ${vb.length}`, va: Math.sign(x - y) }) }
  pon('sueno', 'Sueño', 'Media de 14 días', de(A, suenoTotal), de(B, suenoTotal), (n) => { const m = Math.round(n * 60 / 5) * 5; return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` }, .15)
  const gana = filas.filter((x) => x.va > 0).length, peor = filas.find((x) => x.va < 0), n = filas.length, E = { sueno: 'El sueño', pasos: 'Andar', plan: 'La comida', entreno: 'Ir a entrenar', vueltas: 'Volver al día siguiente' }
  const dice = !n ? null : `${gana === n ? n === 1 ? 'Ganas.' : 'Ganas en todo.' : gana ? `Ganas en ${enLetra(gana, true)} de ${enLetra(n, true)}.` : 'Estás donde estabas, y sostenerlo también cuesta.'}${peor ? ` ${E[peor.k] ?? mayus(minus(peor.t))}, lo siguiente.` : ''}`
  return { filas, dice, desde: b, hasta: fin(B) }
}
