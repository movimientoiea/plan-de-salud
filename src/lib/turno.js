// El día según el turno: un toque por la mañana y las horas del día se acomodan. Si no se marca nada, todo sigue como en el plan.
// Solo cambian las horas: qué se come lo dice siempre la dieta.
import { dias, perfil } from './datos.js'
import { hoy, suma } from './fechas.js'

export const TURNOS = [['oficina', 'Oficina'], ['dia', 'Sala de día'], ['noche', 'Sala de noche'], ['libre', 'Libre']]
export const DE_SERIE = { oficina: {}, dia: { de: '08:00', a: '20:00' }, noche: { de: '20:00', a: '08:00' }, libre: {} }
const TOPE = '23:30' // de noche, la cena siempre antes de las doce
export const min = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }
export const valeHora = (h) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h ?? '')
export const puestos = () => !!perfil.value?.turnos?.si
export const horasDe = (t) => ({ ...DE_SERIE[t], ...perfil.value?.turnos?.[t] })
export const turnoDe = (f) => puestos() ? dias.value[f]?.turno || null : null

// A qué hora toca una comida del plan ese día. De noche, la última no pasa de las 23:30
export function horaDe(hora, ultima, f) {
  if (!ultima || turnoDe(f) !== 'noche') return hora
  const c = horasDe('noche').cena; if (valeHora(c)) return min(c) > min(TOPE) || min(c) < 720 ? TOPE : c
  return !valeHora(hora) || min(hora) > min(TOPE) || min(hora) < 720 ? TOPE : hora
}
// El cierre de una noche de sala puede quedar para el día siguiente, al despertarte
export const cierraMañana = (t) => { const c = t === 'noche' && horasDe('noche').cierre; return valeHora(c) && min(c) < 960 }

// El turno que vale ahora mismo: de madrugada sigue siendo el de ayer hasta que sales
export function ahoraMismo(dia = hoy(), m = new Date().getHours() * 60 + new Date().getMinutes()) {
  const ayer = suma(dia, -1)
  if (turnoDe(ayer) === 'noche' && m < min(horasDe('noche').a)) return { f: ayer, t: 'noche', m: m + 1440 }
  const t = turnoDe(dia); return t ? { f: dia, t, m } : null
}
const corta = (h) => h.replace(/^0/, '')
// Lo que viene en el turno, en orden, con su minuto (de madrugada, pasadas las 24)
export function pasosDe({ f, t, m }, comidas) {
  const h = horasDe(t), noche = t === 'noche', abs = (x) => min(x) + (noche && min(x) < 720 ? 1440 : 0), l = [], nombre = (c) => c.nombre
  if (noche) {
    const c = comidas.at(-1); if (c) l.push({ k: 'cena', t: `${nombre(c)}, antes de las 12`, d: c.hecha ? 'Hecha' : 'La de tu plan, llévala hecha', h: c.hora, corto: c.nombre.toLowerCase(), hecha: c.hecha })
    l.push({ k: 'madrugada', t: 'De madrugada', d: 'Agua o infusión. Si hay hambre, lo que guardaste de tu plan', h: '03:00', corto: 'agua' })
    l.push({ k: 'salir', t: 'Al salir, dormir', d: cierraMañana(t) ? `El cierre del día pasa a las ${corta(h.cierre)}` : 'Si puedes, antes que nada', h: h.a, corto: 'a dormir' })
  } else {
    const dentro = comidas.filter((c) => valeHora(c.hora) && min(c.hora) >= min(h.de) && min(c.hora) < min(h.a)), luego = comidas.find((c) => valeHora(c.hora) && min(c.hora) >= min(h.a))
    for (const c of dentro) l.push({ k: c.nombre, t: `${nombre(c)}, en la sala`, d: c.hecha ? 'Hecha' : 'La de tu plan, llévala hecha', h: c.hora, corto: c.nombre.toLowerCase(), hecha: c.hecha })
    l.push({ k: 'salir', t: 'Al salir', d: luego ? `${nombre(luego)} a las ${corta(luego.hora)}` : 'Lo que quede de tu plan', h: h.a, corto: 'sales' })
  }
  const todos = l.map((x) => ({ ...x, m: abs(x.h), h: corta(x.h) }))
  return { l: todos, toca: todos.find((x) => !x.hecha && x.m >= m - 60) ?? null }
}
