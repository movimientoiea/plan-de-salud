// «Carga la barra»: cada cosa hecha suma kilos. Sale siempre de lo apuntado, sin guardar nada aparte, y los kilos no se restan nunca.
// Suma lo que se hace y se apunta, no comer menos ni pesar menos: un exceso apuntado vale lo mismo que un día de plan
import { computed } from '@preact/signals'
import { entrena, pasea } from './calculo.js'
import { dias, hechos } from './datos.js'
import { molesta, pasosDeHoy, tocado } from './dia.js'
import { hoy, lunes, suma } from './fechas.js'
import { fiestaDe } from './fiestas.js'
import { ocupa } from './frente.js'
import { cerrado, comido } from './semana.js'

export const POR_NIVEL = 300, COMODINES = 2, PREMIO = { semana: 20, reto: 30 }
// Un paseo suma por sus pasos, no otra vez como entreno
const COSAS = [
  ['toques', 'Tres toques', 'Al levantarte', 5, tocado],
  ['comida', 'Comida apuntada', 'Dentro o fuera del plan, vale igual', 10, (f) => !!comido(f)],
  ['entreno', 'Entreno', 'Tu tabla o tu deporte del día', 20, (f, ent) => ent.some(entrena)],
  ['pasos', '7.000 pasos', 'Con 10.000, otros 5', 5, (f) => (pasosDeHoy(f) ?? 0) >= 7000],
  ['mas', '10.000 pasos', 'El extra', 5, (f) => (pasosDeHoy(f) ?? 0) >= 10000],
  ['cierre', 'Cierre del día', 'Un momento, por la noche', 5, cerrado],
]
// Un reto por semana, desde el segundo nivel. Los de andar no salen si ha habido molestias
const RETOS = [
  { t: 'Tres paseos antes del lunes', meta: 3, andar: true, van: (d) => d.ent.filter(pasea).length },
  { t: 'Cinco mañanas con tus tres toques', meta: 5, van: (d) => +d.hay.toques },
  { t: 'Tres días de 7.000 pasos', meta: 3, andar: true, van: (d) => +d.hay.pasos },
  { t: 'Cierra el día cuatro noches', meta: 4, van: (d) => +d.hay.cierre },
  { t: 'Cinco días con la comida apuntada', meta: 5, van: (d) => +d.hay.comida },
]
export function cuenta(dia = hoy()) {
  const ent = {}; for (const e of hechos.value) if (e.fecha <= dia) (ent[e.fecha] ??= []).push(e)
  const primero = [...Object.keys(ent), ...Object.keys(dias.value).filter((f) => f <= dia)].sort()[0] ?? dia
  const deUno = (f) => { const e = ent[f] ?? [], l = COSAS.map(([k, t, d, kg, si]) => ({ k, t, d, kg, si: si(f, e) })); return { f, ent: e, l, hay: Object.fromEntries(l.map((x) => [x.k, x.si])), kg: l.reduce((s, x) => s + (x.si ? x.kg : 0), 0) } }
  let total = 0, antes = null, empezo = false, van = null, semanas = 0, ultimo = null
  for (let l = lunes(primero); l <= dia; l = suma(l, 7)) {
    const nivel = Math.floor(total / POR_NIVEL) + 1, dd = [], fin = suma(l, 6)
    for (let i = 0; i < 7; i++) {
      const f = suma(l, i); if (f > dia) break
      const d = deUno(f)
      // Volver después de un día en blanco vale el doble
      d.doble = empezo && antes?.kg === 0 && d.kg > 0; d.suma = d.kg * (d.doble ? 2 : 1); total += d.suma
      if (d.kg) empezo = true
      dd.push(d); antes = d; ultimo = d
    }
    const cuentan = dd.filter((d) => d.f >= primero), vacios = cuentan.filter((d) => !d.kg && d.f < dia).length
    const calla = dd.some((d) => fiestaDe(d.f)) || ocupa(dd.at(-1).f), mal = dd.some((d) => molesta(d.f)), sin = RETOS.filter((r) => !r.andar)
    const mira = (r) => { const n = Math.min(r.meta, dd.reduce((s, d) => s + r.van(d), 0)); return { t: r.t, meta: r.meta, van: n, hecho: n >= r.meta } }
    // Lo conseguido se queda, aunque después haya molestias o una fiesta
    const r = RETOS[semanas % RETOS.length]; let reto = nivel > 1 ? mira(r) : null
    if (reto && !reto.hecho) reto = calla ? null : r.andar && mal ? mira(sin[semanas % sin.length]) : reto
    if (reto?.hecho) total += PREMIO.reto
    // Con dos días en blanco como mucho, la semana entera también suma. Los comodines son esos dos días
    const entera = l >= primero && fin < dia && vacios <= COMODINES; if (entera) total += PREMIO.semana
    van = { comodines: Math.max(0, COMODINES - vacios), reto, entera: l >= primero, premio: l >= primero && vacios <= COMODINES }; semanas++
  }
  const nivel = Math.floor(total / POR_NIVEL) + 1, carga = total % POR_NIVEL
  return { total, nivel, carga, faltan: POR_NIVEL - carga, hoy: ultimo ?? deUno(dia), ...van }
}
let de = null, senal = null
export function laBarra() { const d = hoy(); if (de !== d) { de = d; senal = computed(() => cuenta(d)) } return senal.value }
