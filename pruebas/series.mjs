// Serie a serie: qué repeticiones tocan, qué queda apuntado y cuándo frena la subida de kilos. node pruebas/series.mjs
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null }, setItem(k, v) { this.d[k] = v }, removeItem(k) { delete this.d[k] } }
const S = await import('../src/lib/series.js'), { propuesta } = await import('../src/lib/fuerza.js'), { paraOtraVez } = await import('../src/lib/tablas.js').catch(() => ({}))
let ok = 0, mal = 0; const ve = (n, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { mal++; console.log('MAL', n, JSON.stringify(a), 'y no', JSON.stringify(b)) } }
for (const [r, s, i, q] of [['10', 4, 0, 10], ['8-10', 3, 1, 10], ['8 a 10', 3, 0, 10], ['12-10-8', 3, 0, 12], ['12-10-8', 3, 2, 8], ['12-10-8-8', 4, 3, 8], ['12-10', 2, 1, 10], ['12-10-8', 4, 3, 8], ['10 por pierna', 3, 0, 10], ['40 s', 3, 0, null], ['30"', 3, 0, null], ["2'", 3, 0, null], ['400 m', 3, 0, null], ['15 cal', 3, 0, null], ['1 min', 3, 0, null], ['máx', 3, 0, null], ['', 3, 0, null], [null, 3, 0, null], ['10 + 10', 3, 0, 10]]) ve(`tocan ${r}`, S.tocan({ reps: r, series: s }, i), q)
ve('al fallo, se cuentan', [S.cuentaReps({ reps: 'máx' }), S.cuentaReps({ reps: 'al fallo' }), S.cuentaReps({ reps: '40 s' })], [true, true, false])
ve('sin series, entero', [S.porSeries({ series: null }), S.porSeries({ series: 3 }), S.porSeries(null)], [false, true, false])
let x = { k: 'a', nombre: 'Prensa', series: 3, reps: '10', kg: 100, puesto: true }
x = { ...x, ...S.apunta(x, { kg: 100, r: 10 }) }; ve('una', [x.hechas.length, x.hecho, x.puesto, x.kg], [1, false, false, 100])
x = { ...x, ...S.apunta(x, { kg: 110, r: 10 }) }; x = { ...x, ...S.apunta(x, { kg: 105, r: 9 }) }; ve('la última la acaba, con los kilos mayores', [x.hecho, x.kg], [true, 110]); ve('dicho con sus kilos', S.comoFueron(x).replace(/\u00a0/g, ' '), '100 kg × 10, 110 kg × 10 y 105 kg × 9')
ve('dicho sin repetir los kilos', S.comoFueron({ hechas: [{ kg: 20, r: 10 }, { kg: 20, r: 10 }, { kg: 20, r: 9 }] }), '10, 10 y 9'); ve('sin repeticiones ni kilos, nada', S.comoFueron({ hechas: [{ kg: null, r: null }] }), '')
const q = { nombre: 'Prensa', series: 4, reps: '10', kg: 100 }, h = (...r) => r.map((n) => typeof n === 'number' ? { kg: 100, r: n } : n)
for (const [n, y, v] of [['entero', { ...q, hechas: h(10, 10, 10, 10) }, true], ['de más, también', { ...q, hechas: h(12, 10, 10, 10) }, true], ['falta una', { ...q, hechas: h(10, 10, 10, 9) }, false], ['pocas series', { ...q, hechas: h(10, 10) }, false], ['bajó de peso', { ...q, hechas: h(10, 10, 10, { kg: 90, r: 10 }) }, false], ['subiendo de peso', { ...q, hechas: h({ kg: 80, r: 10 }, { kg: 90, r: 10 }, 10, 10) }, true], ['no se sabe', q, null], ['cortado', { ...q, corta: true, hechas: h(10) }, false], ['por escalera', { ...q, series: 3, reps: '12-10-8', hechas: h(12, 10, 8) }, true]]) ve(n, S.salioEntero(y), v)
// El freno: nunca hace subir lo que antes no subía
const dia = '2026-11-20', con = (y, e = 7, c = '') => propuesta([{ id: 'v', fecha: '2026-11-16', fase: 'hecho', tipo: 'fuerza', esfuerzo: e, bloques: [{ ejercicios: [{ ...y, hecho: true }] }] }], { ...q, kg: null }, { dia, id: 'h', cuidado: c })
ve('sale entero, sube', con({ ...q, hechas: h(10, 10, 10, 10) }).kg, 102.5); ve('sin series apuntadas, como siempre', con(q).kg, 102.5)
ve('no salen todas, igual', con({ ...q, hechas: h(10, 10, 9, 8) }), { antes: 100, kg: 100, por: 'Igual: aún no salen todas' }); ve('a medias, igual', con({ ...q, series: 2, de_tabla: 4, corta: true, hechas: h(10, 10) }).por, 'Igual: te quedaron series')
ve('al límite, no sube aunque salgan todas', con({ ...q, hechas: h(10, 10, 10, 10) }, 10).kg, 100); ve('lo que cuidas manda', con({ ...q, hechas: h(10, 10, 10, 10) }, 6, 'tobillo operado').kg, 100)
// Acabar con series a medias
const c = S.cierra({ ...q, kg: 105, hechas: h(10, { kg: 105, r: 8 }), hecho: false }); ve('se guardan las que hiciste', [c.hecho, c.series, c.de_tabla, c.corta, c.kg], [true, 2, 4, true, 105]); ve('sin ninguna, no se toca', S.cierra(q) === q, true)
if (paraOtraVez) ve('para otra vez, la tabla entera', paraOtraVez([{ ejercicios: [c] }])[0].ejercicios[0], { nombre: 'Prensa', series: 4, reps: '10', kg: 105 })
else console.log('(paraOtraVez se mira en la prueba de pantalla)')
// El descanso
const t = 1e12; S.descansa('e', t); ve('90 de serie', S.quedan('e', t + 1000).s, 89); S.mas(30); ve('30 más', S.quedan('e', t + 1000).s, 119); ve('solo en su entreno', S.quedan('otro', t), null); ve('acaba', S.quedan('e', t + 120000), null); S.sigue(); ve('saltado', S.quedan('e', t), null)
S.ponCuanto(0); S.descansa('e', t); ve('sin descanso', S.quedan('e', t), null)
console.log(`${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0)
