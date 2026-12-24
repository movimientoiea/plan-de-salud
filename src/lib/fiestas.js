// Los días de fiesta: esos días la meta es no coger peso, no perderlo. Ahora, la Navidad; sirve igual para una feria o unas vacaciones.
import { dias, guardarDia, guardarPerfil, medidas, perfil } from './datos.js'
import { di, dias as entre, hoy, num, suma } from './fechas.js'

const NOMBRE = { '12-24': 'Nochebuena', '12-25': 'Navidad', '12-31': 'Nochevieja', '01-01': 'Año Nuevo', '01-05': 'Noche de Reyes', '01-06': 'Reyes' }
export const nombreFiesta = (f) => NOMBRE[f.slice(5)] ?? 'Día de fiesta'
// La Navidad que toca. Se ofrece desde una semana antes
export function navidad(f = hoy()) {
  const [a, m, d] = f.split('-').map(Number), y = m === 12 && d >= 17 ? a : m === 1 && d <= 6 ? a - 1 : null
  return y && { nombre: 'Navidad', desde: `${y}-12-24`, hasta: `${y + 1}-01-06`, dias: { [`${y}-12-24`]: 'cena', [`${y}-12-25`]: 'comida', [`${y}-12-31`]: 'cena', [`${y + 1}-01-01`]: 'comida', [`${y + 1}-01-05`]: 'cena', [`${y + 1}-01-06`]: 'comida' } }
}
export const conf = () => perfil.value?.fiestas ?? null
export const enFiestas = (f = hoy()) => { const c = conf(); return c?.si && f >= c.desde && f <= c.hasta ? c : null }
export function fiestaDe(f = hoy()) {
  const que = enFiestas(f)?.dias?.[f]
  return que ? { nombre: nombreFiesta(f), que, caprichos: [], ...(dias.value[f]?.fiesta ?? {}) } : null
}
// Qué comidas de su plan son las de la fiesta
const deDia = (l) => l.find((n) => /^(comida|almuerzo)/i.test(n)) ?? l[0], deNoche = (l) => l.find((n) => /cena/i.test(n)) ?? l.at(-1)
export const comidasDe = (que, l) => !l.length ? [] : [...new Set(que === 'dos' ? [deDia(l), deNoche(l)] : [que === 'cena' ? deNoche(l) : deDia(l)])]
export const guardarFiestas = (cambios) => guardarPerfil({ fiestas: { pesarse: true, recuerda: true, ...conf(), ...cambios } })
export const guardarFiesta = (f, cambios) => guardarDia(f, { fiesta: { caprichos: [], ...(dias.value[f]?.fiesta ?? {}), ...cambios } })

// La última fiesta de la que aún no ha dicho cómo fue: se pregunta durante los 3 días siguientes
export function porContar(f = hoy()) {
  for (const n of [1, 2, 3]) { const d = suma(f, -n), x = fiestaDe(d); if (x) return x.fue ? null : { f: d, ...x } }
  return null
}
// Lo que pesa ahora contra lo que pesaba al empezar
export function balance() {
  const c = conf(); if (!c) return null
  const l = medidas.value.filter((m) => m.kg).sort((a, b) => a.fecha.localeCompare(b.fecha)), base = l.filter((m) => m.fecha <= c.desde && entre(m.fecha, c.desde) <= 14).at(-1) ?? l.find((m) => m.fecha > c.desde && m.fecha <= c.hasta)
  if (!base) return null
  const ult = l.filter((m) => m.fecha > base.fecha && m.fecha >= c.desde && m.fecha <= suma(c.hasta, 7)).at(-1)
  return { base, ult, dif: ult ? Math.round((ult.kg - base.kg) * 10) / 10 : null }
}
export function diceBalance(b = balance()) {
  if (!b || b.dif == null) return null
  const de = `del ${di(b.base.fecha, 'suelta')}`
  if (Math.abs(b.dif) < 0.1) return `Pesas lo mismo que el ${di(b.base.fecha, 'suelta')}.`
  if (b.dif < 0) return `${num(-b.dif, 1)} kg menos que el ${di(b.base.fecha, 'suelta')}.`
  return b.dif <= 0.5 ? `${num(b.dif, 1)} kg más que el ${di(b.base.fecha, 'suelta')}: hasta medio kilo, perfecto.` : `${num(b.dif, 1)} kg sobre tu peso ${de}. Buena parte es agua y sal de estos días: sigue con tu plan y mira el próximo.`
}
// Lunes y jueves; si se pasa, sigue pendiente hasta que se pese
export function tocaPesarse(f = hoy()) {
  const c = enFiestas(f); if (!c?.pesarse) return false
  const u = medidas.value.find((m) => m.kg)?.fecha
  return !u || (u !== f && ([1, 4].includes(new Date(f + 'T12:00').getDay()) || entre(u, f) >= 4))
}
