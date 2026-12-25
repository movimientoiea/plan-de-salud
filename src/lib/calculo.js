import { de, gasta, minutosOMS, nivelDe, otro } from './deportes.js'
import { hoy, lunes, suma, dias } from './fechas.js'

export const TIPOS = { fuerza: 'Fuerza', circuito: 'Circuito', mixto: 'Mixto', cardio: 'Cardio', movilidad: 'Movilidad', andar: 'Paseo', deporte: 'Deporte' }
// Lo que se puede elegir para una tabla. Andar y los deportes van aparte: se apuntan con minutos y ritmo
export const DE_TABLA = Object.entries(TIPOS).filter(([k]) => k !== 'andar' && k !== 'deporte')
// MET según el esfuerzo (4, 7 y 9). Compendio de Actividad Física para adultos, 2024: pesas 3,5 / 5 / 6; circuito 3,5 / 5 / 7,5;
// elíptica y remo 5 / 7,3 / 9; estiramientos y pilates 2,3 / 2,8. «Mixto» es la media de pesas y circuito.
const MET = { fuerza: [3.5, 5, 6], circuito: [3.5, 5, 7.5], mixto: [3.5, 5, 6.75], cardio: [5, 7.3, 9], movilidad: [2.3, 2.6, 2.8] }
// Andar, por ritmo, en el mismo Compendio: 3,2 a 3,9 km/h (17152), 4,5 a 5,5 (17190) y 5,6 a 6,3 (17200)
export const RITMOS = [
  { k: 'suave', t: 'De paseo', d: 'Sin prisa, mirando escaparates.', e: 2, met: 2.8 },
  { k: 'medio', t: 'A buen paso', d: 'Como si llegaras algo justo. Puedes hablar sin problema.', e: 4, met: 3.8 },
  { k: 'vivo', t: 'Rápido', d: 'Andando para hacer ejercicio. Hablar ya cuesta un poco.', e: 6, met: 4.8 },
]
export const ritmoDe = (e) => RITMOS.findLast((x) => (e.esfuerzo || 0) >= x.e) ?? RITMOS[0]
// Un paseo suma minutos y calorías, pero no gasta uno de tus días de entreno: ni el objetivo, ni la racha, ni los logros. De un deporte se dice al apuntarlo
export const pasea = (e) => e.tipo === 'andar'
export const entrena = (e) => !pasea(e) && e.cuenta !== false
export const esFuerza = (e) => ['fuerza', 'circuito', 'mixto'].includes(e.tipo)
export const deporteDe = (e) => de(e.deporte) ?? otro(e.titulo || TIPOS.deporte)
export function met(tipo, e) {
  if (tipo === 'andar') return ritmoDe({ esfuerzo: e }).met
  const [a, b, c] = MET[tipo] ?? MET.fuerza
  return e <= 4 ? a : e <= 7 ? a + (b - a) * (e - 4) / 3 : e < 9 ? b + (c - b) * (e - 7) / 2 : c
}
// Calorías de más por entrenar: se resta 1 MET, que es lo que gastarías igualmente en reposo.
export function calorias({ tipo, esfuerzo, calentamiento_min = 0, tabla_min = 0, peso_kg, deporte, km }) {
  if (!peso_kg || !esfuerzo) return null
  if (tipo === 'deporte') return gasta(deporteDe({ deporte }), nivelDe(esfuerzo), tabla_min, peso_kg, { km })
  const x = (2.5 * peso_kg * (calentamiento_min || 0) + (met(tipo, esfuerzo) - 1) * peso_kg * (tabla_min || 0)) / 60
  const r5 = (n) => Math.round(n / 5) * 5
  return { kcal: Math.round(x), min: r5(x * 0.8), max: r5(x * 1.2) }
}
export const minutos = (e) => (e.calentamiento_min || 0) + (e.tabla_min || 0)
// Minutos para los 150 de la semana (OMS): lo fuerte, desde 6 MET, cuenta doble. Las pesas no entran: van en tus días de fuerza
export function moverse(e) {
  if (e.tipo === 'deporte') return minutosOMS(deporteDe(e), nivelDe(e.esfuerzo), e.tabla_min || 0, { km: e.km })
  if (!['andar', 'cardio', 'circuito'].includes(e.tipo)) return 0
  const m = met(e.tipo, e.esfuerzo || 1); return m >= 6 ? (e.tabla_min || 0) * 2 : m >= 3 ? e.tabla_min || 0 : 0
}
export const kcalDe = (e) => e.kcal_reloj ?? e.kcal ?? 0
export const carga = (e) => minutos(e) * (e.esfuerzo || 0)
export const banda = (n) => n >= 9 ? 'rojo' : n >= 7 ? 'azul' : n >= 5 ? 'ambar' : 'verde'
export const ESFUERZO = ['', 'Un paseo', 'Muy suave', 'Suave', 'Cómodo', 'Se nota', 'Exige', 'Duro: te guardas unas 3 repeticiones', 'Muy duro: te guardas unas 2', 'Casi al límite: te guardas 1', 'Al límite: no podías ni una más']

export const ejercicios = (e) => (e.bloques || []).flatMap((b) => b.ejercicios || [])
export const mismo = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

// ---------- La semana ----------
export function semana(hechos, dia = hoy()) {
  const l = lunes(dia)
  return ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((letra, i) => {
    const f = suma(l, i), del = hechos.filter((e) => e.fecha === f && entrena(e))
    return { letra, fecha: f, hoy: f === dia, futuro: f > dia, n: del.length, min: del.reduce((s, e) => s + minutos(e), 0), esfuerzo: del.length ? Math.max(...del.map((e) => e.esfuerzo || 1)) : 0 }
  })
}
export const diasEntrenados = (hechos, desde, hasta) => new Set(hechos.filter((e) => entrena(e) && e.fecha >= desde && e.fecha <= hasta).map((e) => e.fecha)).size
// Semanas seguidas llegando a tus días. La semana en curso suma si ya has llegado, y no rompe la racha si aún no.
// El objetivo puede ser un número o una función con el de cada semana
const deSemana = (o) => typeof o === 'function' ? o : () => o
export function racha(hechos, objetivo, dia = hoy()) {
  const meta = deSemana(objetivo)
  let l = lunes(dia), n = 0
  if (diasEntrenados(hechos, l, suma(l, 6)) >= meta(l)) n++
  for (l = suma(l, -7); diasEntrenados(hechos, l, suma(l, 6)) >= meta(l); l = suma(l, -7)) n++
  return n
}
export function semanas(hechos, cuantas, dia = hoy()) {
  const l = lunes(dia)
  return Array.from({ length: cuantas }, (_, i) => {
    const d = suma(l, -7 * (cuantas - 1 - i)), del = hechos.filter((e) => e.fecha >= d && e.fecha <= suma(d, 6)).sort((a, b) => a.fecha.localeCompare(b.fecha))
    return { desde: d, entrenos: del, min: del.reduce((s, e) => s + minutos(e), 0), carga: del.reduce((s, e) => s + carga(e), 0) }
  })
}

// ---------- Músculos y marcas ----------
export const MUSCULOS = ['pecho', 'espalda', 'hombros', 'bíceps', 'tríceps', 'cuádriceps', 'femoral', 'glúteo', 'gemelo', 'abdomen', 'lumbar', 'cardio']
export function musculos(hechos, dia = hoy(), ventana = 14) {
  const m = {}
  for (const e of hechos) for (const x of ejercicios(e)) (x.musculos || []).forEach((g, i) => {
    const r = (m[g] ??= { grupo: g, series: 0, ultimo: '' })
    if (i === 0 && dias(e.fecha, dia) < ventana && e.fecha <= dia) r.series += x.series || 1
    if (e.fecha > r.ultimo) r.ultimo = e.fecha
  })
  return Object.values(m).map((r) => ({ ...r, dias: dias(r.ultimo, dia) })).sort((a, b) => b.series - a.series || a.dias - b.dias)
}
export function marcas(hechos) {
  const m = {}
  for (const e of [...hechos].sort((a, b) => a.fecha.localeCompare(b.fecha))) for (const x of ejercicios(e)) {
    if (!x.kg) continue
    const r = (m[mismo(x.nombre)] ??= { nombre: x.nombre, mejor: 0, fecha: '', primera: x.kg, puntos: [], superadas: 0 })
    r.nombre = x.nombre
    if (x.kg > r.mejor) { if (r.mejor) r.superadas++; r.mejor = x.kg; r.fecha = e.fecha }
    r.ultima = x.kg; r.ultimaFecha = e.fecha; r.puntos.push({ fecha: e.fecha, kg: x.kg })
  }
  return Object.values(m).sort((a, b) => b.ultimaFecha.localeCompare(a.ultimaFecha) || b.mejor - a.mejor)
}
export function ultimoPeso(hechos, nombre, antesDe) {
  const n = mismo(nombre); let r = null
  for (const e of hechos) if (e.id !== antesDe) for (const x of ejercicios(e)) if (x.kg && mismo(x.nombre) === n && (!r || e.fecha > r.fecha)) r = { kg: x.kg, fecha: e.fecha }
  return r
}

// ---------- Logros ----------
export function logros(todos, medidas, objetivo) {
  const hechos = todos.filter(entrena), n = hechos.length, mk = marcas(hechos), sup = mk.reduce((s, m) => s + m.superadas, 0), meta = deSemana(objetivo)
  let mejor = 0, seg = 0
  if (n) { const ini = lunes(hechos.reduce((a, e) => e.fecha < a ? e.fecha : a, hechos[0].fecha)); for (let l = ini; l <= hoy(); l = suma(l, 7)) { if (diasEntrenados(hechos, l, suma(l, 6)) >= meta(l)) mejor = Math.max(mejor, ++seg); else if (suma(l, 6) < hoy()) seg = 0 } }
  const L = (t, d, v, meta) => ({ t, d, v: Math.min(v, meta), meta, hecho: v >= meta })
  return [
    L('Primer disco', 'Tu primer entreno', n, 1), L('Barra de 10', '10 entrenos', n, 10), L('Barra de 25', '25 entrenos', n, 25),
    L('Barra de 50', '50 entrenos', n, 50), L('Barra de 100', '100 entrenos', n, 100),
    L('Un mes redondo', '4 semanas seguidas llegando a tus días', mejor, 4), L('Tres meses redondos', '12 semanas seguidas', mejor, 12),
    L('Subes peso', 'Superas una marca tuya', sup, 1), L('Diez marcas', 'Superas 10 marcas', sup, 10),
    L('A la báscula', 'Tu primera medida', medidas.length, 1),
  ]
}
// Los discos de un lado, de mayor a menor
export function discos(kg) { const l = []; let q = kg / 2; for (const t of [25, 20, 15, 10, 5, 2.5]) while (q >= t) { l.push(t); q -= t } return l }
