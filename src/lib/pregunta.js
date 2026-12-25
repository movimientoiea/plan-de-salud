// Lo que la app sabe calcular y el servidor no: tu día de hoy, tus cinco últimas semanas y lo que las reglas dicen de tu dieta
import { cuentas } from '../pantallas/comida.jsx'
import { dieta } from './datos.js'
import { hoy, lunes, suma } from './fechas.js'
import { deDieta, trae } from './reglas.js'
import { resumenDe } from './semana.js'

const n0 = (n) => Math.round(n ?? 0)
export async function paraPreguntar() {
  await trae()
  const f = hoy(), { menu, comidas, lleva, falta, fi } = cuentas(f), l = lunes(f), r = dieta.value && deDieta(dieta.value)
  return {
    hoy: menu ? { su_menu_de_hoy: menu.nombre, ...(fi ? { fiesta: fi.nombre } : {}), comidas: comidas.map((c) => ({ comida: c.nombre, hora: c.hora || undefined, hecha: !!c.hecha, kcal: n0(c.n.kcal), proteina_g: n0(c.n.p) })), lleva: { kcal: n0(lleva.kcal), proteina_g: n0(lleva.p) }, le_queda_de_su_plan: { kcal: n0(falta.kcal), proteina_g: n0(falta.p) } } : {},
    semanas: Array.from({ length: 5 }, (_, i) => suma(l, -7 * i)).map((x) => ({ lunes: x, ...resumenDe(x) })),
    dieta: r ? [...r.ver, ...r.resto, ...r.bien].slice(0, 12).map(({ id, nivel, t, dice, porque, haz, conf }) => ({ id, nivel, t, dice, porque, haz: haz ?? null, conf })) : [],
  }
}

// Lo que no espera a la IA: sale al momento, también sin cobertura, y diga lo que diga la respuesta
const PRIMERO = [
  [/suicid|quitarme la vida|(quiero|quisiera|ganas de) morir|quiero matarme|no quiero (seguir viviendo|seguir viv[oa]|vivir)\b(?! (a base|a dieta|pendiente|contando)\b)|acabar con (todo|mi vida)|(hacerme dano|lesionarme) (a mi mism|a proposito)|autolesi|cortarme (los brazos|las venas)/, 'Pide ayuda ahora, por favor. Llama al 024: es gratis, a cualquier hora. Si hay peligro ahora, al 112.'],
  [/(duel|dolor|apriet|opresion|oprim|pinchaz)[^.?!]{0,25}\bpecho\b|\bpecho\b[^.?!]{0,20}(duel|apriet|oprim)|desmay|perdi el conocimiento|(no puedo|me cuesta) respirar|falta (el )?aire/, 'Si es un dolor en el pecho, un desmayo o te falta el aire, para ahora y llama al 112.'],
  [/(orin|\bpis\b|\bmeo)[^.?!]{0,30}(oscur|marron|negr)/, 'Orina oscura después de entrenar: ve hoy a urgencias.'],
  [/laxante|vomit[^.?!]{0,40}(engord|adelgaz|bajar|perder|comer|cenar)|(engord|adelgaz)[^.?!]{0,40}vomit|\bdias?\b[^.?!]{0,10}sin comer/, 'Eso no lo lleves a solas: cuéntaselo a tu médico cuanto antes. Si te encuentras mal ahora, al 112.'],
  [/\bduel|dolor|lesion|hinchad|\bmare(o|a)|me molesta/, 'Si algo duele, para ese ejercicio. Si sigue o va a más, que lo vea tu médico o tu fisio.'],
]
export const primero = (t) => { const l = String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return PRIMERO.find(([re]) => re.test(l))?.[1] ?? null }
