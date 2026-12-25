// Lo de hoy, junto: comida, pasos, sueño, entreno y turno. De aquí cuelgan «Tu día», «El siguiente paso» y «Me voy a salir»
import { cuentas } from '../pantallas/comida.jsx'
import { nutre } from './alimentos.js'
import { minutos, pasea } from './calculo.js'
import { dias, guardarDia, hechos, medidas, perfil } from './datos.js'
import { hoy, lunes, suma } from './fechas.js'
import { fiestaDe } from './fiestas.js'
import { ocupa } from './frente.js'
import { decidir, fundido } from './motor.js'
import { maloDe, tocaHoy } from './plan.js'
import { deSalud } from './salud.js'
import { ahoraMismo, turnoDe } from './turno.js'

export const ajuste = (f = hoy()) => dias.value[f]?.ajuste ?? {}
export const ponAjuste = (c, f = hoy()) => guardarDia(f, { ajuste: { ...ajuste(f), ...c } })
// Las molestias siguen hasta que digas que ya estás bien: al día siguiente no se da por hecho
// «duele» es lo que se dice al no entrenar; lo demás, al andar
export function molestia(f = hoy()) { const x = Object.values(dias.value).filter((d) => d.fecha <= f && d.ajuste?.molesta != null).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]; return x?.ajuste.molesta ? { f: x.fecha, que: x.ajuste.molesta } : null }
export const molesta = (f = hoy()) => !!molestia(f)

// ---------- Tres toques ----------
// Con el estrés se cierran: es la marca de que están dados. Lo que se dijo por la mañana no se vuelve a preguntar por la noche
export const tocado = (f = hoy()) => dias.value[f]?.estres != null
export const suenoDe = (f = hoy()) => deSalud(f).sueno ?? (dias.value[f]?.sueno != null ? Number(dias.value[f].sueno) : null)
// Lo dormido en el día: la noche y, si la hubo, la siesta de quien sale de la sala
export const siestaHecha = (f = hoy()) => (ajuste(f).siesta?.min ?? 0) / 60
export const suenoTotal = (f = hoy()) => { const s = suenoDe(f), x = siestaHecha(f); return s == null ? null : s + x }
// El banco de sueño de la semana: solo con los días apuntados, a 7 horas cada uno
export const SUENO = 7
export function banco(dia = hoy()) {
  const l = 'LMXJVSD'.split('').map((t, i) => { const f = suma(lunes(dia), i); return { f, t, v: f > dia ? null : suenoTotal(f), noche: turnoDe(suma(f, -1)) === 'noche' } }), si = l.filter((x) => x.v != null), van = si.reduce((s, x) => s + x.v, 0), meta = si.length * SUENO
  return { l, n: si.length, van, meta, falta: Math.max(0, meta - van) }
}
export const pasosDeHoy = (f = hoy()) => deSalud(f).pasos ?? dias.value[f]?.pasos ?? null

// ---------- La comida ----------
const planDe = (c) => nutre(c.opciones[c.r.base] ?? c.o).kcal
// Lo de más: lo que comiste fuera del plan y la diferencia de lo cambiado. Una comida libre o de fiesta no se cuenta
export function excesoDe(f = hoy()) {
  const { comidas, dia } = cuentas(f)
  return Math.max(0, Math.round(comidas.filter((c) => !c.libre && !c.fiesta && (c.hecha || c.r.base != null)).reduce((s, c) => s + c.n.kcal - planDe(c), 0) + (dia.extras ?? []).reduce((s, x) => s + x.kcal, 0)))
}
// Otra opción de la misma comida de su dieta, más ligera y con casi la misma proteína. Nunca menos comida que la que pone el plan
// Al salir vale cualquiera de las que quedan, menos la que se hace fuera («fuera»)
export function ligeraDe(f = hoy(), sale = false, fuera = null) {
  const l = cuentas(f).comidas.filter((c) => !c.hecha && !c.fiesta && !c.fuera && !fuera?.test(c.nombre) && !c.r.alimentos && c.r.base == null && c.opciones.length > 1), otra = (c) => c.opciones.map((o, i) => ({ i, o, n: nutre(o) })).filter((x) => x.i !== c.op && x.n.p >= nutre(c.o).p * .9 && nutre(c.o).kcal - x.n.kcal >= 40).sort((a, b) => a.n.kcal - b.n.kcal)[0]
  const c = l.findLast((x) => (sale || /cena/i.test(x.nombre)) && otra(x)); if (!c) return null
  const op = otra(c)
  return { comida: c.nombre, op: op.i, de: c.op, o: op.o, kcal: Math.round(nutre(c.o).kcal - op.n.kcal) }
}
export function ponLigera(l, f = hoy()) { const { menu, dia } = cuentas(f), r = dia.comidas?.[l.comida] ?? {}; return guardarDia(f, { menu: menu.nombre, comidas: { ...dia.comidas, [l.comida]: { ...r, op: l.op, base: l.de, alimentos: null } } }) }

// ---------- Todo junto ----------
export function hoyMismo(f = hoy(), d = new Date()) {
  const ent = hechos.value.filter((e) => e.fecha === f), t = ahoraMismo(f, d.getHours() * 60 + d.getMinutes()), a = ajuste(f), fi = fiestaDe(f), c = cuentas(f), turno = t?.t ?? turnoDe(f), h = d.getHours() + d.getMinutes() / 60
  const trabaja = turno === 'noche' ? h >= 20 || t?.f !== f : turno === 'dia' && h >= 8 && h < 20
  return {
    hora: h, exceso: excesoDe(f), plan: Math.round(c.meta.kcal), kg: perfil.value?.peso_kg ?? medidas.value.find((m) => m.kg)?.kg ?? null, pasos: pasosDeHoy(f), sueno: suenoTotal(f),
    entreno: ent.some((e) => !pasea(e)), fundido: ent.some(fundido), paseo: ent.filter(pasea).reduce((s, e) => s + minutos(e), 0), turno, trabaja, noche: turno === 'noche' || turnoDe(suma(f, -1)) === 'noche',
    ligera: ligeraDe(f), salida: a.salida ? Math.max(0, a.salida.kcal + (a.salida.ya ?? 0)) : 0, molesta: molesta(f), no: !!a.no, calla: !!fi || ocupa(f) || maloDe(f), toca: tocaHoy(f),
  }
}
export const tuDia = (f = hoy()) => decidir(hoyMismo(f))
// Lo que necesita el servidor para el aviso, y nada más: cambia solo cuando cambia la cuenta
export function notaParaElAviso(f = hoy()) {
  const d = hoyMismo(f), n = { e: d.exceso, l: d.ligera ? { comida: d.ligera.comida, kcal: d.ligera.kcal } : null, plan: d.plan }, v = ajuste(f).nota
  const igual = v && v.e === n.e && v.plan === n.plan && v.l?.comida === n.l?.comida && v.l?.kcal === n.l?.kcal
  if (!igual && (v || n.e)) return ponAjuste({ nota: n }, f)
}
