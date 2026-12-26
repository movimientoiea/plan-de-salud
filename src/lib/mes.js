// El repaso del mes: lo que has apuntado, ordenado como lo leería un nutricionista. Son cuentas tuyas, sin IA y sin gastar
import { deporteDe, diasEntrenados, entrena, minutos, pasea } from './calculo.js'
import { dias, dieta, hechos, medidas, perfil, preguntas as hechas } from './datos.js'
import { dias as entre, di, hoy, lista, mayus, minus, num, suma } from './fechas.js'
import { fiestaDe } from './fiestas.js'
import { deDieta, preguntas } from './reglas.js'
import { comido } from './semana.js'
import { turnoDe } from './turno.js'

const media = (l) => { const x = l.filter((n) => n != null); return x.length ? x.reduce((s, n) => s + Number(n), 0) / x.length : null }
const signo = (n, u) => Math.abs(n) < .05 ? 'igual' : `${n > 0 ? '+' : '−'}${num(Math.abs(n), 1)} ${u}`
export const mesDe = (f) => f.slice(0, 7)
export const otroMes = (m, n) => { const [a, b] = m.split('-').map(Number), d = new Date(a, b - 1 + n, 1, 12); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
export const nombreDe = (m) => new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(new Date(+m.slice(0, 4), +m.slice(5) - 1, 1, 12))
export const primerMes = () => mesDe([...hechos.value.map((e) => e.fecha), ...Object.keys(dias.value), ...medidas.value.map((m) => m.fecha)].sort()[0] ?? hoy())
const losDias = (m) => { const l = []; for (let f = `${m}-01`; mesDe(f) === m && f <= hoy(); f = suma(f, 1)) l.push(f); return l }

function cuentas(m) {
  const ds = losDias(m), ini = `${m}-01`, fin = ds.at(-1) ?? ini, co = ds.map(comido).filter(Boolean), sab = co.filter((d) => d.entero && !d.libre), ent = hechos.value.filter((e) => mesDe(e.fecha) === m && e.fecha <= hoy()), gym = ent.filter(entrena), and = ent.filter(pasea), v = (k) => ds.map((f) => dias.value[f]?.[k]).filter((n) => n != null)
  const an = ds.flatMap((f) => dias.value[f]?.antojos ?? []), cer = an.filter((x) => x.fin), horas = {}, ex = {}
  for (const a of an) { const h = Math.floor(parseInt(a.h, 10) / 2) * 2; if (h >= 0) horas[h] = (horas[h] ?? 0) + 1 }
  for (const f of ds) for (const x of dias.value[f]?.extras ?? []) { const e = (ex[minus(x.n)] ??= { n: x.n, v: 0, kcal: 0 }); e.v++; e.kcal += x.kcal ?? 0 }
  // De la primera a la última del mes. Si solo hay una, frente a la de antes, si no queda lejos
  const cambio = (k) => { const l = medidas.value.filter((x) => x[k] != null).sort((a, b) => a.fecha.localeCompare(b.fecha)), d = l.filter((x) => mesDe(x.fecha) === m), z = d.at(-1), a = d.length > 1 ? d[0] : l.filter((x) => x.fecha < ini && z && entre(x.fecha, z.fecha) <= 45).at(-1); return z ? { v: Number(z[k]), f: z.fecha, a: a ? Number(a[k]) : null, de: a?.fecha, n: d.length } : null }
  return { ds, ini, fin, apuntados: ds.filter((f) => comido(f) || dias.value[f]?.sueno != null || ent.some((e) => e.fecha === f)).length, co, plan: co.filter((d) => d.plan).length, sab, an, cer, horas, ex: Object.values(ex).sort((a, b) => b.kcal - a.kcal), ent, dEnt: diasEntrenados(gym, ini, fin), min: gym.reduce((s, e) => s + minutos(e), 0), and, v, cambio }
}
// La cifra y su unidad, siempre en la misma línea
const junta = (t) => t.replace(/(\d) (?=(h|kg|cm|g|%|kcal|L)(?![a-záéíóú]))/g, '$1\u00a0')
// Los días en que soltaste alguna comida no entran en esta cuenta
const deP = (x) => x.co.filter((d) => !d.suelto).length
const veces = (n) => n === 1 ? 'una vez' : `${n} veces`
// Los grupos del repaso: [título, [[qué, detalle, dato]]]. Lo que no has apuntado no sale: un hueco no es un cero
export function repasoDe(m, conCuerpo = true) {
  const x = cuentas(m), a = cuentas(otroMes(m, -1)), antes = nombreDe(otroMes(m, -1)), frente = (hay, t) => hay ? `En ${antes}, ${t}` : null, une = (...l) => l.filter(Boolean).join('. ')
  const cuerpo = ['kg', 'grasa', 'cintura', 'cadera'].map((k) => { const c = conCuerpo && x.cambio(k), u = { kg: 'kg', grasa: '%', cintura: 'cm', cadera: 'cm' }[k]; return c && [{ kg: 'Peso', grasa: 'Grasa', cintura: 'Cintura', cadera: 'Cadera' }[k], c.a == null ? `Medido el ${di(c.f, 'suelta')}` : `De ${num(c.a, 1)} a ${num(c.v, 1)} ${u}, del ${mesDe(c.de) === mesDe(c.f) ? +c.de.slice(8) : di(c.de, 'suelta')} al ${di(c.f, 'suelta')}`, c.a == null ? `${num(c.v, 1)} ${u}` : signo(c.v - c.a, u)] })
  const top = Object.entries(x.horas).sort((p, q) => q[1] - p[1])[0], bien = x.cer.filter((y) => y.fin !== 'comi').length, fi = x.ds.map((f) => fiestaDe(f)).filter(Boolean).length, dep = {}
  for (const e of x.ent) if (e.tipo === 'deporte') { const k = deporteDe(e).t; dep[k] = (dep[k] ?? 0) + 1 }
  const comida = [
    deP(x) > 0 && ['Días con todo el plan', une(`De ${deP(x) === 1 ? 'un día apuntado' : `${deP(x)} días apuntados`}`, frente(deP(a) >= 7, `${a.plan} de ${deP(a)}`)), `${x.plan} de ${deP(x)}`],
    x.sab.length > 0 && ['Calorías al día', `De media, en ${x.sab.length === 1 ? 'el único día completo' : `los ${x.sab.length} días completos`}. El plan pide ${num(media(x.sab.map((d) => d.meta)))}`, `${num(media(x.sab.map((d) => d.kcal)))} kcal`],
    x.sab.length > 0 && ['Proteína al día', `De media, en los mismos días. El plan da unos ${num(media(x.sab.map((d) => d.metaP)))} g`, `${num(media(x.sab.map((d) => d.p)))} g`],
    x.ex.length > 0 && ['Fuera del plan', `Lo que más pesa: ${lista(x.ex.slice(0, 3).map((e) => `${minus(e.n)} (${veces(e.v)})`))}`, `${num(x.ex.reduce((s, e) => s + e.kcal, 0))} kcal`],
    x.an.length > 0 && ['Antojos', une(top && top[1] > 1 && `Sobre todo, de ${top[0]} a ${+top[0] + 2} h`, x.cer.length > 0 && `${bien} de ${x.cer.length}, sin picar`), num(x.an.length)],
    fi > 0 && ['Días de fiesta', 'Esas comidas no se cuentan', num(fi)],
  ]
  const entreno = [
    x.dEnt > 0 && ['Días de entreno', une(`${num(x.min)} minutos en total`, frente(a.dEnt > 0, a.dEnt === 1 ? 'un día' : `${a.dEnt} días`)), num(x.dEnt)],
    Object.keys(dep).length > 0 && ['Otros deportes', lista(Object.entries(dep).map(([t, n]) => `${mayus(t)} (${veces(n)})`)), num(Object.values(dep).reduce((s, n) => s + n, 0))],
    x.and.length > 0 && ['Paseos', `${num(x.and.reduce((s, e) => s + minutos(e), 0))} minutos en total`, num(x.and.length)],
    x.v('pasos').length > 0 && ['Pasos al día', `De media, en ${x.v('pasos').length === 1 ? 'un día' : `${x.v('pasos').length} días`}`, num(media(x.v('pasos')))],
  ]
  const noches = x.ds.filter((f) => turnoDe(f) === 'noche').length, sue = x.v('sueno'), cinco = [['hambre', 'Hambre'], ['energia', 'Energía'], ['animo', 'Ánimo']].filter(([k]) => x.v(k).length >= 3)
  const descanso = [
    sue.length > 0 && ['Sueño', une(`De media, en ${sue.length === 1 ? 'una noche' : `${sue.length} noches`}`, frente(a.v('sueno').length >= 7, `${num(media(a.v('sueno')) ?? 0, 1)} h`)), `${num(media(sue), 1)} h`],
    noches > 0 && ['Noches de trabajo', 'Con el sueño y las comidas cambiados', num(noches)],
    x.v('agua').length > 0 && ['Agua al día', `De media, en ${x.v('agua').length === 1 ? 'un día' : `${x.v('agua').length} días`}`, `${num(media(x.v('agua')), 1)} L`],
    ...cinco.map(([k, t]) => [t, 'De media, del 1 al 5', num(media(x.v(k)), 1)]),
  ]
  const g = [['Cuerpo', cuerpo], ['Comida', comida], ['Entreno', entreno], ['Descanso y sensaciones', descanso]].map(([t, l]) => [t, l.filter(Boolean).map((y) => y.map(junta))]).filter(([, l]) => l.length)
  return { m, ini: x.ini, fin: x.fin, hasta: x.ds.length, apuntados: x.apuntados, grupos: g, poco: x.apuntados < 7 }
}
// Lo que dicen las reglas de tu dieta y lo que te dejó escrito Aplomo ese mes, sin repetir. Cinco como mucho
export function preguntasDe(m) {
  const r = dieta.value && deDieta(dieta.value), l = [...(r ? preguntas(r).filter((x) => x.nivel !== 'para').map((x) => `${x.dice} ${x.haz}`) : []), ...hechas.value.filter((x) => mesDe(x.fecha) === m && x.respuesta?.pregunta).map((x) => x.respuesta.pregunta)]
  return [...new Set(l)].slice(0, 5)
}
// Lo que no espera a una cita (una dieta de muy pocas calorías): se ve en la pantalla, no va en la hoja
export const antesQueNada = () => { const r = dieta.value && deDieta(dieta.value); return r ? [...r.ver, ...r.resto].filter((x) => x.nivel === 'para').map((x) => `${x.dice} ${x.haz ?? ''}`.trim()) : [] }
export const titulos = (r) => ({ titulo: `Repaso de ${nombreDe(r.m)}`, fechas: `Del 1 al ${di(r.fin, 'suelta')} de ${r.m.slice(0, 4)}`, nombre: perfil.value?.nombre || '', pie: `Con lo que apunto cada día: ${r.apuntados} de ${r.hasta} días con algo apuntado. Lo que no está apuntado no sale.` })
export function enPalabras(r, q) {
  const t = titulos(r)
  return [`${t.titulo}${t.nombre ? `, de ${t.nombre}` : ''}`, t.fechas, ...r.grupos.flatMap(([g, l]) => ['', g.toUpperCase(), ...l.map(([a, b, c]) => `- ${a}: ${c}.${b ? ` ${b}.` : ''}`)]), ...(q.length ? ['', 'LO QUE QUIERO PREGUNTARTE', ...q.map((x) => `- ${x}`)] : []), '', t.pie].join('\n')
}
