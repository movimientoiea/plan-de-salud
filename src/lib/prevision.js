// La previsión del antojo y «lo que he aprendido de ti»: cuentas sobre lo que has apuntado. Sin IA, y siempre como coincidencia, no como causa
import { entrena, pasea } from './calculo.js'
import { dias, hechos } from './datos.js'
import { suenoDe, tocado } from './dia.js'
import { hoy, suma } from './fechas.js'
import { fiestaDe } from './fiestas.js'
import { ocupa } from './frente.js'
import { cerrado, comido } from './semana.js'
import { turnoDe } from './turno.js'

export const DIAS = 28, ANTOJOS = 8, PROBABLE = .3
const PICA = 6.5, hora = (a) => +a.h.slice(0, 2)
const antojosDe = (f) => (dias.value[f]?.antojos ?? []).filter((a) => /^\d\d:\d\d$/.test(a.h ?? ''))
const ent = (f, si) => hechos.value.some((e) => e.fecha === f && (si ? entrena(e) : pasea(e)))
// Los días con algo apuntado de los tres últimos meses. Los de fiesta no cuentan
const validos = (dia) => Array.from({ length: 90 }, (_, i) => suma(dia, -i - 1)).filter((f) => dias.value[f] && !fiestaDe(f) && (antojosDe(f).length || tocado(f) || cerrado(f) || comido(f)))
const RASGOS = {
  sueno: ['Has dormido menos de 6 horas y media', 'luna', (f) => { const s = suenoDe(f); return s == null ? null : s < PICA }],
  libre: ['Hoy aún no has entrenado', 'barra', (f) => !ent(f, true)],
  estres: ['Hoy traes estrés', 'pulso', (f) => dias.value[f]?.estres == null ? null : dias.value[f].estres >= 4],
  noche: ['Hoy sales de noche', 'luna', (f) => turnoDe(suma(f, -1)) === 'noche'],
  finde: ['Es fin de semana', 'reloj', (f) => [0, 6].includes(new Date(f + 'T12:00').getDay())],
}
const tasa = (l) => l.length ? l.filter((f) => antojosDe(f).length).length / l.length : 0
export function prevision(dia = hoy()) {
  if (fiestaDe(dia) || ocupa(dia)) return null
  const v = validos(dia), total = v.reduce((s, f) => s + antojosDe(f).length, 0)
  if (v.length < DIAS || total < ANTOJOS) return { falta: true, van: v.length, antojos: total }
  // Parecidos: los que coinciden en todo lo que se sabe de hoy menos una cosa. Si son pocos, valen todos
  const hoyEs = Object.entries(RASGOS).map(([k, r]) => [k, r[2](dia)]).filter((x) => x[1] != null)
  const cerca = v.filter((f) => hoyEs.filter(([k, si]) => { const y = RASGOS[k][2](f); return y == null || y !== si }).length <= 1), l = cerca.length >= 10 ? cerca : v
  const horas = Array.from({ length: 24 }, (_, h) => l.filter((f) => antojosDe(f).some((a) => hora(a) === h)).length / l.length)
  const h = horas.indexOf(Math.max(...horas)), porque = hoyEs.filter(([k, si]) => { if (!si) return false; const a = v.filter((f) => RASGOS[k][2](f) === true), b = v.filter((f) => RASGOS[k][2](f) === false); return a.length >= 5 && b.length >= 5 && tasa(a) >= tasa(b) * 1.25 && tasa(a) - tasa(b) >= .1 }).map(([k]) => ({ k, t: RASGOS[k][0], ic: RASGOS[k][1] }))
  return { h, p: horas[h], horas, n: l.length, parecidos: l === cerca, probable: horas[h] >= PROBABLE, porque }
}

// ---------- Lo que he aprendido de ti ----------
const K = 'plan-olvidado'
export const olvidado = () => { try { return JSON.parse(localStorage.getItem(K)) ?? [] } catch { return [] } }
export const olvida = (l) => localStorage.setItem(K, JSON.stringify(l))
const SEM = ['Los domingos', 'Los lunes', 'Los martes', 'Los miércoles', 'Los jueves', 'Los viernes', 'Los sábados']
export function aprendido(dia = hoy()) {
  const v = validos(dia), l = []; if (v.length < DIAS) return { l, falta: DIAS - v.length }
  // Compara dos grupos de días, con siete como poco en cada uno
  const parte = (g, si) => g.filter(si).length, frente = (a, b, si) => a.length >= 7 && b.length >= 7 ? { a: parte(a, si) / a.length, b: parte(b, si) / b.length, d: `${parte(a, si)} de ${a.length} días, frente a ${parte(b, si)} de ${b.length}` } : null
  const pon = (k, x, t, mas = true) => { if (x && (mas ? x.a - x.b : x.b - x.a) >= .2) l.push({ k, t, d: x.d }) }
  const con = v.filter((f) => suenoDe(f) != null), pica = (f) => antojosDe(f).length > 0, x = frente(con.filter((f) => suenoDe(f) >= 7), con.filter((f) => suenoDe(f) < 7), pica)
  pon('sueno', x, x && x.a < x.b * .4 ? 'Si duermes 7 horas, muchos menos días con antojo' : x && x.a <= x.b * .6 ? 'Si duermes 7 horas, la mitad de días con antojo' : 'Si duermes 7 horas, menos días con antojo', false)
  const come = v.filter((f) => comido(f) && !comido(f).suelto), plan = (f) => comido(f).plan
  pon('entreno', frente(come.filter((f) => ent(f, true)), come.filter((f) => !ent(f, true)), plan), 'Los días que entrenas, comes más en tu plan')
  pon('paseo', frente(come.filter((f) => ent(f, false)), come.filter((f) => !ent(f, false)), plan), 'Los días que sales a andar, comes más en tu plan')
  const es = v.filter((f) => dias.value[f].estres != null); pon('estres', frente(es.filter((f) => dias.value[f].estres >= 4), es.filter((f) => dias.value[f].estres < 4), (f) => antojosDe(f).some((a) => a.que === 'dulce')), 'Con mucho estrés, te pide dulce')
  const sem = [1, 2, 3, 4, 5, 6, 0].map((d) => { const y = v.filter((f) => new Date(f + 'T12:00').getDay() === d); return { d, n: y.length, si: parte(y, (f) => ent(f, true)) } }).filter((y) => y.n >= 6 && y.si / y.n >= .8).sort((a, b) => b.si / b.n - a.si / a.n)[0]
  if (sem) l.push({ k: `dia-${sem.d}`, t: `${SEM[sem.d]} no fallas al gimnasio`, d: `${sem.si} de ${sem.n}` })
  const no = olvidado(); return { l: l.filter((y) => !no.includes(y.k)), n: v.length }
}
