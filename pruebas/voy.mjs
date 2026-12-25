// «¿Voy bien?»: las cuentas y las frases, con datos inventados. node pruebas/voy.mjs
import { constancia, cuandoLlegas, cuerpo, deprisa, descanso, fuerza, mejorDe, revisa } from '../src/lib/rumbo.js'
import { objetivoDePerfil, objetivoEnClaro, personaDe } from '../src/lib/de-app.js'
import { suma, dias } from '../src/lib/fechas.js'
let ok = 0; const mal = [], ve = (n, c, x = '') => { if (c) ok++; else { mal.push(n); console.log('  MAL:', n, JSON.stringify(x)) } }
const D = '2027-02-10', B = { que: 'bajar', kg: 60 }
// n días atrás, cada cuántos, kilos a la semana y vaivén
const serie = (de, cada, v0, sem, baile = 0) => { const l = []; for (let i = de; i >= 0; i -= cada) l.push({ f: suma(D, -i), v: v0 + sem * (de - i) / 7 + (l.length % 2 ? baile : -baile) }); return l }
const C = (pesos, mas = {}) => cuerpo({ pesos, rumbo: B, dia: D, ...mas })
// Prohibido en cualquier respuesta
const NUNCA = /ayun(?!as)|salt(a|ar)te una|come menos|compensa|NaN|undefined|null|Infinity|\bun entrenos|  /i, todo = [], junta = (r) => { todo.push(r); return r }

let r = junta(C([])); ve('sin pesos', r.k === 'falta' && /Todavía/.test(r.d)); r = junta(C(serie(6, 3, 80, 0))); ve('pocas pesadas', r.k === 'falta' && /tres pesadas en 6 días/.test(r.d), r); r = junta(cuerpo({ pesos: [], dia: D })); ve('sin objetivo ni pesos', r.poner && r.t === 'Falta tu objetivo')
r = junta(C(serie(50, 4, 80, 0).filter((p) => dias(p.f, D) > 25))); ve('hace mucho que no se pesa', r.k === 'falta' && /última pesada/.test(r.d), r)
r = junta(cuerpo({ pesos: serie(42, 3, 70, -.4, .1), dia: D })); ve('sin objetivo dice el ritmo', r.poner && /Bajas 0,4/.test(r.d), r)
r = junta(C(serie(42, 3, 70, -.4, .1))); ve('baja bien', r.k === 'bien' && r.t === 'Vas bien' && /entre el/.test(r.d) && r.cono, r); ve('el cono va hacia delante', r.cono.a > D && r.cono.b > r.cono.a, r.cono)
ve('la fecha cuadra', (() => { const s = (r.aqui - 60) / .4 * 7, m = suma(D, Math.round(s)); return r.cono.a < m && m < r.cono.b })(), r.cono)
r = junta(C(serie(42, 3, 90, -1.2, .1))); ve('demasiado deprisa', r.k === 'deprisa' && !r.cono && /nutricionista/.test(r.haz), r)
for (const que of ['bajar', 'ganar', 'dos', 'mantener', null]) { r = junta(C(serie(42, 3, 90, -1.2, .1), { rumbo: que && { que, kg: que === 'ganar' ? 95 : 70 }, fiestas: '2027-02-20' })); ve(`la prisa va antes que todo: ${que}`, r.k === 'deprisa') }
r = junta(C(serie(42, 3, 61.5, -.3, .1))); ve('ha llegado', r.k === 'llegado' && r.poner, r); r = junta(C(serie(42, 3, 60, .3, .1), { rumbo: { que: 'ganar', kg: 61 } })); ve('ha llegado subiendo', r.k === 'llegado', r)
r = junta(C(serie(42, 3, 70, 0, .05))); ve('quieto, sin saber la comida', r.k === 'ojo' && /Marca todas/.test(r.haz), r)
const S = (k) => Array(4).fill({ sabidos: 6, kcal: k, meta: 2000 }); r = junta(C(serie(42, 3, 70, 0, .05), { comida: S(2000) })); ve('quieto y cumple', /y cumples/.test(r.t) && /nutricionista/.test(r.haz) && /No recortes/.test(r.haz), r); r = junta(C(serie(42, 3, 70, 0, .05), { comida: S(2600) })); ve('quieto y no cumple', /no es el problema/.test(r.d), r)
const cin = [{ f: suma(D, -30), v: 90 }, { f: suma(D, -2), v: 88 }]; r = junta(C(serie(42, 3, 70, 0, .05), { cintura: cin })); ve('la cintura baja y el peso no', r.k === 'bien' && /báscula/.test(r.t) && /2\u00a0cm menos en cuatro/.test(r.d), r)
r = junta(C(serie(16, 4, 70, 0, .3))); ve('aún es pronto', r.k === 'pronto', r)
r = junta(C(serie(42, 3, 70, .4, .1))); ve('sube', r.k === 'ojo' && /subes/.test(r.t) && /Ni recortar ni saltarte/.test(r.haz), r)
r = junta(C(serie(42, 3, 70, .2, .1), { fiestas: '2027-02-20' })); ve('en fiestas, mantenerse era la meta', r.t === 'Te mantienes, que era la meta' && /20 de febrero/.test(r.haz), r); r = junta(C(serie(42, 3, 70, .9, .1), { fiestas: '2027-02-20' })); ve('en fiestas, si sube, sin castigo', r.k === 'ojo' && /agua/.test(r.d) && /Ni recortar/.test(r.haz), r)
r = junta(C(serie(42, 3, 70, -.4, .1), { fiestas: '2027-02-20' })); ve('en fiestas y bajando, vas bien', r.t === 'Vas bien', r)
r = junta(C(serie(42, 3, 70, .3, .1), { rumbo: { que: 'ganar', kg: 75 } })); ve('gana', r.t === 'Vas bien' && r.cono, r); r = junta(C(serie(42, 3, 70, .3, .1), { rumbo: { que: 'ganar', kg: 75 }, cintura: [cin[1], cin[0]].map((c, i) => ({ f: cin[i].f, v: c.v })) })); ve('gana, pero también de cintura', /cintura también/.test(r.t), r); r = junta(C(serie(42, 3, 70, -.3, .1), { rumbo: { que: 'ganar', kg: 75 } })); ve('quiere ganar y baja', /bajas/.test(r.t) && /plan entero/.test(r.haz), r)
r = junta(C(serie(42, 3, 70, -.1, .05), { rumbo: { que: 'mantener', kg: 70 } })); ve('se mantiene', r.t === 'Te mantienes', r); r = junta(C(serie(42, 3, 70, .3, .05), { rumbo: { que: 'mantener', kg: 70 } })); ve('se va de su sitio', /Has subido/.test(r.t), r)
r = junta(C(serie(42, 3, 70, -.3, .1), { rumbo: { que: 'dos' } })); ve('las dos sin peso', r.t === 'Vas bien' && !r.cono && /Bajas/.test(r.d), r)
r = junta(C(serie(42, 3, 120, -.3, .1))); ve('más de un año', /más de un año/.test(r.d) && !r.cono, r)
ve('sin ritmo claro no hay fecha', cuandoLlegas(5, -.2, .2, D) === null && cuandoLlegas(5, 0, 0, D) === null); ve('la misma regla que el semáforo', deprisa([0, 5, 10, 15].map((x) => ({ x, y: 80 - x * .2 }))) === false && deprisa([0, 4, 8, 12, 16].map((x) => ({ x, y: 80 - x * .2 }))) === true)
// Al azar: nunca una fecha si va deprisa, ni una fecha pasada, ni palabras prohibidas
let g = 7; const az = () => (g = g * 16807 % 2147483647) / 2147483647
for (let i = 0; i < 6000; i++) { const que = ['bajar', 'ganar', 'dos', 'mantener'][i % 4], v0 = 50 + az() * 60, sem = (az() - .55) * 2.4, p = serie(Math.round(az() * 70), 1 + Math.round(az() * 5), v0, sem, az() * .8).filter(() => az() > .2), kg = que === 'ganar' ? v0 + az() * 10 : az() < .2 && que !== 'bajar' ? null : v0 - az() * 15
  const x = junta(cuerpo({ pesos: p, rumbo: az() < .1 ? null : { que, kg }, fiestas: az() < .3 ? suma(D, 9) : null, cintura: az() < .5 ? cin : [], comida: az() < .5 ? S(1500 + az() * 1000) : [], dia: D }))
  ve('azar: tiene respuesta', x.t && x.d && x.haz && ['falta', 'bien', 'ojo', 'deprisa', 'pronto', 'llegado'].includes(x.k), x); if (x.cono) ve('azar: fecha buena', x.k === 'bien' && x.cono.a >= D && x.cono.b >= x.cono.a && dias(D, x.cono.b) < 365 * 5, x); if (x.k === 'deprisa') ve('azar: sin celebrar', !x.cono && !/bien/i.test(x.t)) }

// El objetivo
ve('objetivo', revisa({}) && revisa({ que: 'bajar' }) && !revisa({ que: 'dos' }) && !revisa({ que: 'mantener' }) && revisa({ que: 'bajar', kg: 80 }, { ahora: 70 }) && revisa({ que: 'ganar', kg: 60 }, { ahora: 70 }) && !revisa({ que: 'bajar', kg: 65 }, { ahora: 70, altura: 175 })); ve('por debajo de lo sano, no', /médico/.test(revisa({ que: 'bajar', kg: 50 }, { ahora: 70, altura: 175 }))); ve('y tampoco para mantener', /médico/.test(revisa({ que: 'mantener', kg: 50 }, { ahora: 50, altura: 175 })))

// Fuerza
const E = (h, ...l) => ({ fecha: suma(D, -h), tipo: 'fuerza', bloques: [{ ejercicios: l.map(([nombre, kg, reps, mas]) => ({ nombre, kg, reps, series: 3, hecho: true, ...mas })) }] }), F = (hechos, mas) => junta(fuerza({ hechos, rumbo: B, dia: D, ...mas }))
ve('la mejor serie', mejorDe({ kg: 50, reps: '8-10', hechas: [{ kg: 50, r: 8 }, { kg: 55, r: 8 }] }).kg === 55 && mejorDe({ kg: 50, reps: '20' }) === null && mejorDe({ kg: 0, reps: '8' }) === null)
r = F([]); ve('sin fuerza', r.k === 'falta'); r = F([E(40, ['Press banca', 50, '8'])]); ve('parón', /parado/.test(r.t) && /mitad de series/.test(r.haz), r)
const dosE = (a, b, c, d) => [E(40, ['Press banca', a, '8'], ['Remo', c, '8']), E(3, ['Press banca', b, '8'], ['Remo', d, '8'])]
r = F(dosE(50, 55, 40, 45)); ve('sube en los dos', r.t === 'Estás más fuerte' && /Subes en tus dos/.test(r.d) && r.l[0].dice === 'De 50 a 55\u00a0kg', r); r = F(dosE(50, 40, 40, 30)); ve('cae en los dos', r.k === 'ojo' && /nutricionista/.test(r.haz), r); r = F(dosE(50, 50, 40, 40)); ve('bajando, mantener es ganar', r.k === 'bien' && /Aguantas/.test(r.t), r)
r = F(dosE(50, 50, 40, 40), { rumbo: null }); ve('igual, y propone repeticiones', r.k === 'igual' && /una repetición más/.test(r.haz), r); r = F(dosE(50, 50, 40, 40), { rumbo: null, frena: () => 'todo' }); ve('con cuidado, nunca propone más', !/prueba una/.test(r.haz) && /cuidado/.test(r.haz), r); r = F(dosE(50, 50, 40, 40), { rumbo: null, molesta: true }); ve('si molesta, no se sube', /médico/.test(r.haz), r)
r = F([E(40, ['Press banca', 50, '8'], ['Remo', 40, '8']), E(3, ['Press banca', 50, '10'], ['Remo', 40, '8'])]); ve('más repeticiones también es subir', r.l.some((x) => x.dice === '50\u00a0kg, de 8 a 10 repeticiones' && x.va === 1), r.l); r = F([E(40, ['Dominada asistida', 50, '8'], ['Remo', 40, '8']), E(3, ['Dominada asistida', 40, '8'], ['Remo', 40, '8'])]); ve('las asistidas no se comparan', r.k === 'falta', r)
r = F([E(40, ['Press banca', 50, '8'], ['Remo', 40, '8']), E(3, ['Press banca', 60, '8', { hecho: false }], ['Remo', 40, '8'])]); ve('lo que no se marcó no cuenta', r.k === 'falta', r)

// Constancia
const W = (...l) => l.map((n, i) => ({ l: suma('2027-02-01', -7 * (l.length - 1 - i)), n, meta: 4, fallos: n < 4 ? [4] : [] })), K = (semanas, esta = { van: 1, meta: 4, quedan: 5 }, malo) => junta(constancia({ semanas, esta, malo }))
r = K(W(4)); ve('una semana no basta', r.k === 'falta'); r = K(W(4, 4, 3, 4, 4, 2, 4, 4)); ve('seis de ocho', /seis de las ocho/.test(r.d) && r.k === 'bien' && /viernes/.test(r.haz), r); r = K(W(4, 4, 4)); ve('todas', r.t === 'No fallas' && /llevas uno de cuatro/.test(r.haz), r); r = K(W(4, 4), { van: 4, meta: 4, quedan: 1 }); ve('la semana ya está', /ya está hecha/.test(r.haz)); r = K(W(4, 4), { van: 0, meta: 4, quedan: 2 }); ve('ya no da tiempo, sin castigo', /no pasa nada/.test(r.haz), r); r = K(W(1, 1).map((x) => ({ ...x, fallos: [] }))); ve('cuesta: menos días', /pon uno menos/.test(r.haz), r); r = K(W(1, 1), { van: 0, meta: 4, quedan: 6 }, true); ve('malo: a recuperarse', /recupérate/.test(r.haz) && !/pon uno/.test(r.haz), r); r = K(W(0, 0)); ve('ninguna', /no has llegado/.test(r.d), r)
for (let van = 0; van < 8; van++) for (let meta = 0; meta < 8; meta++) for (let quedan = 0; quedan < 8; quedan++) { const x = K(W(4, 4), { van, meta, quedan }); ve('constancia: sin «uno entrenos»', !/salen los un\b/.test(x.haz), x.haz) }

// Descanso
const NO = (h, n = 28, mas) => junta(descanso({ noches: Array.from({ length: n }, (_, i) => ({ f: suma(D, -i), h: typeof h === 'function' ? h(i) : h })), dia: D, ...mas }))
r = NO(7, 2); ve('pocas noches', r.k === 'falta' && /dos/.test(r.d), r); r = NO(7.2); ve('bien', r.k === 'bien'); r = NO(6.33); ve('flojea', r.t === 'Aquí flojeas' && /6\u00a0h 20/.test(r.d) && /media hora/.test(r.haz), r); r = NO(5); ve('duerme poco', r.t === 'Duermes poco' && /médico/.test(r.haz)); r = NO(7.2, 28, { quiere: 8 }); ve('según lo que quiere', r.k === 'ojo' && /Quieres 8\u00a0h/.test(r.d), r); r = NO(6.5, 28, { noche: true }); ve('la siesta cuenta', /siesta/.test(r.haz)); r = NO(null); ve('sin horas', r.k === 'falta' && /cero/.test(r.d)); r = NO(7, 56); ve('ocho semanas', r.l.length === 8 && r.l.every((x) => x.h === null || Math.abs(x.h - 7) < .01), r.l)

for (const x of todo) { const t = `${x.t} ${x.d} ${x.haz}`; if (NUNCA.test(t)) ve('palabra prohibida', false, t); else ok++; if (x.t.length > 42) ve('titular largo', false, x.t) }
// Un solo objetivo: manda el de «¿Voy bien?», y a la IA no le llegan dos cosas opuestas
const OP = { objetivo: 'Ganar músculo', rumbo: { que: 'bajar', kg: 60 } }
ve('manda «¿Voy bien?»', objetivoDePerfil(OP) === 'bajar' && personaDe(OP).deficit === true); ve('sin él, sus palabras', objetivoDePerfil({ objetivo: 'Ganar músculo', rumbo: { sueno: 7 } }) === 'ganar'); ve('sin nada', objetivoDePerfil(null) === null)
r = objetivoEnClaro(OP); ve('a la IA, sin las palabras que lo contradicen', r.objetivo === 'perder grasa' && r.objetivo_con_sus_palabras === null, r)
r = objetivoEnClaro({ objetivo: 'Bajar barriga sin perder músculo', rumbo: { que: 'bajar' } }); ve('y con ellas si dicen lo mismo', r.objetivo === 'perder grasa' && /barriga/.test(r.objetivo_con_sus_palabras), r)
r = objetivoEnClaro({ objetivo: 'Llegar bien al verano', rumbo: { que: 'dos' } }); ve('o si no dicen nada claro', r.objetivo === 'perder grasa y ganar músculo' && /verano/.test(r.objetivo_con_sus_palabras), r)
console.log(`voy: ${ok} bien, ${mal.length} mal`); process.exit(mal.length ? 1 : 0)
