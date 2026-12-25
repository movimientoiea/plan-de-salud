// Junta lo que has apuntado para contestar «¿Voy bien?». Las cuentas y las frases están en rumbo.js
import { diasEntrenados, entrena } from './calculo.js'
import { hechos, guardarPerfil, medidas, perfil, semanas } from './datos.js'
import { molesta, suenoTotal } from './dia.js'
import { dias as entre, hoy, lunes, suma } from './fechas.js'
import { conf, enFiestas } from './fiestas.js'
import { ocupa } from './frente.js'
import { frena } from './fuerza.js'
import { maloDe, metaDe, planDe } from './plan.js'
import { FRASE, constancia, cuerpo, descanso, fuerza } from './rumbo.js'
import { DE_RUMBO, objetivoDe } from './de-app.js'
import { semanaDe } from './semana.js'
import { horasDe, puestos } from './turno.js'

export const PREGUNTAS = [['cuerpo', 'Cuerpo'], ['fuerza', 'Fuerza'], ['constancia', 'Constancia'], ['descanso', 'Descanso']]
export const elRumbo = () => perfil.value?.rumbo ?? null
export const serieDe = (k) => medidas.value.filter((m) => m[k] != null).map((m) => ({ f: m.fecha, v: Number(m[k]) })).sort((a, b) => a.f.localeCompare(b.f))
const anteriores = (dia, n) => Array.from({ length: n }, (_, i) => suma(lunes(dia), -7 * (n - i)))

const HACE = {
  cuerpo: (dia) => cuerpo({ pesos: serieDe('kg'), cintura: serieDe('cintura'), rumbo: elRumbo(), fiestas: enFiestas(dia) ? conf().hasta : null, comida: anteriores(dia, 4).map((l) => semanaDe(l).comida), dia }),
  fuerza: (dia) => { const c = perfil.value?.cuidado; return fuerza({ hechos: hechos.value, rumbo: elRumbo(), frena: (x) => frena(x, c), molesta: molesta(dia), dia }) },
  constancia: (dia) => {
    const h = hechos.value.filter((e) => entrena(e) && e.fecha <= dia), uno = h.reduce((a, e) => e.fecha < a ? e.fecha : a, dia), este = lunes(dia), van = diasEntrenados(h, este, dia)
    // Solo semanas enteras desde que empezaste
    const l = anteriores(dia, 8).filter((s) => s >= lunes(uno)).map((s) => ({ l: s, n: diasEntrenados(h, s, suma(s, 6)), meta: metaDe(s), fallos: (planDe(s)?.meta != null ? planDe(s).base ?? [] : []).map((m, i) => m > 0 && !['duele', 'malo'].includes(planDe(s).d?.[i]?.p) && !h.some((e) => e.fecha === suma(s, i)) ? i : -1).filter((i) => i >= 0) }))
    return constancia({ semanas: l, malo: maloDe(dia), esta: { van, meta: metaDe(este), quedan: 7 - entre(este, dia) - (h.some((e) => e.fecha === dia) ? 1 : 0) } })
  },
  descanso: (dia) => descanso({ noches: Array.from({ length: 56 }, (_, i) => suma(dia, i - 55)).map((f) => ({ f, h: suenoTotal(f) })), quiere: elRumbo()?.sueno, noche: puestos() && !!horasDe('noche') && Object.values(semanas.value).some((s) => s.lunes >= suma(dia, -28) && s.plan?.d?.some((x) => x?.t === 'noche')), dia }),
}
// Con otra cosa grande entre manos no se pide nada nuevo. La prisa y los parones sí se dicen
export function respuestas(dia = hoy()) {
  return Object.fromEntries(PREGUNTAS.map(([k]) => { const r = HACE[k](dia); return [k, ocupa(dia) && ['ojo', 'igual'].includes(r.k) ? { ...r, haz: 'Nada nuevo por ahora: un solo frente cada vez. Esto puede esperar.' } : r] }))
}
// Hay un solo objetivo: el de aquí y el de «Tus datos» se cambian a la vez, para que la app no aconseje dos cosas opuestas
export const guardarRumbo = (r, palabras) => { const dice = objetivoDe(perfil.value?.objetivo); return guardarPerfil({ rumbo: r, ...(palabras !== undefined ? { objetivo: palabras } : r?.que && dice && dice !== DE_RUMBO[r.que] ? { objetivo: FRASE[r.que] } : {}) }) }
// Lo que hay que cambiar aquí si en «Tus datos» dice otra cosa. El peso al que quería llegar ya no vale: se vuelve a preguntar
export function rumboPara(palabras, kg) {
  const r = elRumbo(), dice = objetivoDe(palabras), que = dice && Object.keys(DE_RUMBO).find((k) => DE_RUMBO[k] === dice)
  return r?.que && que && que !== r.que ? { ...r, que, kg: null, desde: { f: hoy(), kg } } : null
}
