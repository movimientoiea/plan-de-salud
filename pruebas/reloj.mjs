// Lo que entiende el reloj de cada tabla y lo que marca en cada momento. node pruebas/reloj.mjs
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null }, setItem(k, v) { this.d[k] = v }, removeItem(k) { delete this.d[k] } }
const R = await import('../src/lib/reloj.js')
let ok = 0, mal = 0; const ve = (n, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { mal++; console.log('MAL', n, JSON.stringify(a), 'y no', JSON.stringify(b)) } }
const L = (t, e) => { const r = R.lee(t, e); return r && [r.tipo, r.min ?? null, r.cada ?? r.vueltas ?? null, r.descanso ?? null] }
for (const [t, r] of [['EMOM 10', ['emom', 10, 60, null]], ["EMOM 12'", ['emom', 12, 60, null]], ['EMOM 16 min', ['emom', 16, 60, null]], ['E2MOM 12 min', ['emom', 12, 120, null]], ['Cada 2 min x 5', ['emom', 10, 120, null]], ['Cada minuto, 8 minutos', ['emom', 8, 60, null]], ['Cada 90 segundos, 6 rondas', ['emom', 9, 90, null]], ['Tabata', ['emom', 4, 30, null]],
  ['AMRAP 12 min', ['rondas', 12, null, null]], ["AMRAP 20'", ['rondas', 20, null, null]], ['15 min AMRAP', ['rondas', 15, null, null]], ['Todas las rondas que salgan, 12 minutos', ['rondas', 12, null, null]],
  ['For time', ['tiempo', null, 1, null]], ['3 rounds for time', ['tiempo', null, 3, null]], ['5 RFT', ['tiempo', null, 5, null]], ['Por tiempo, tope 15', ['tiempo', 15, 1, null]], ['4 rondas por tiempo (cap 20 min)', ['tiempo', 20, 4, null]],
  ['3 rondas', ['super', null, 3, 90]], ['4 vueltas, descanso 2 min', ['super', null, 4, 120]], ['Superserie', ['super', null, 3, 90]], ['Superserie x4', ['super', null, 4, 90]], ['Biserie, descanso 60 s', ['super', null, 3, 60]],
  ['', null], ['A', null], ['Descanso 90 s', null], ['4 series', null], ['Calentamiento', null], ['Pecho y hombro', null], ['Core', null]]) ve(t, L(t), r)
ve('las series del bloque', L('Superserie', [{ series: 5 }, { series: 5 }]), ['super', null, 5, 90])
// Lo que escribe lo vuelve a entender
for (const c of [...Object.values(R.DE_SERIE), { tipo: 'emom', min: 1, cada: 60 }, { tipo: 'emom', min: 12, cada: 90 }, { tipo: 'emom', min: 9, cada: 180 }, { tipo: 'emom', min: 4, cada: 30 }, { tipo: 'tiempo', vueltas: 1, min: 10 }, { tipo: 'rondas', min: 1 }, { tipo: 'super', vueltas: 1, descanso: 90 }]) ve('ida y vuelta: ' + R.texto(c), R.lee(R.texto(c)), c)
ve('quitado a mano', R.relojDe({ formato: 'EMOM 10', reloj: false }), null)
// En marcha
const T0 = 1e12, S = (s) => T0 + s * 1000, en = (s) => { const l = R.lectura(R.marcha.value, S(s)); return [l.fase, l.dice, l.cifra] }
R.empezar('a', R.DE_SERIE.emom, T0); ve('prepara', en(0), ['prepara', 'Prepárate', '10']); ve('primer minuto', en(10), ['trabaja', 'Minuto 1 de 10', '1:00']); ve('a mitad', en(40.5), ['trabaja', 'Minuto 1 de 10', '0:30']); ve('segundo', en(70), ['trabaja', 'Minuto 2 de 10', '1:00']); ve('acaba', en(610), ['fin', 'Tiempo', '10:00'])
R.parar(S(40)); ve('parado no avanza', en(400), en(40)); R.seguir(S(400)); ve('sigue donde estaba', en(400), ['trabaja', 'Minuto 1 de 10', '0:30'])
R.empezar('b', { tipo: 'emom', min: 4, cada: 90 }, T0); ve('último tramo, más corto', en(10 + 180), ['trabaja', 'Tramo 3 de 3', '1:00'])
R.empezar('c', R.DE_SERIE.rondas, T0); R.ronda(); R.ronda(); R.ronda(-1); ve('rondas', en(70), ['trabaja', 'Quedan', '11:00']); ve('sale', R.salio(R.marcha.value, S(800)), { tipo: 'rondas', n: 1, min: 12 }); R.ronda(-5); ve('nunca menos de cero', R.marcha.value.n, 0)
R.empezar('d', R.DE_SERIE.tiempo, T0); ve('antes de empezar no hay marca', R.salio(R.marcha.value, S(5)), null); R.acabar(S(10 + 754)); ve('por tiempo', en(9999), ['fin', 'Lo has acabado en', '12:34']); ve('se guarda', R.salio(R.marcha.value, S(9999)), { tipo: 'tiempo', seg: 754, vueltas: 3, tope: false })
R.empezar('d', R.DE_SERIE.tiempo, T0); ve('al tope', en(10 + 900), ['fin', 'Has llegado al tope', '15:00']); ve('sin acabar', R.comoSalio(R.salio(R.marcha.value, S(2000))), 'sin acabar en 15:00')
R.empezar('e', { tipo: 'super', vueltas: 2, descanso: 90 }, T0); ve('superserie', en(5), ['trabaja', 'Empiezas', '1 de 2']); R.vuelta(S(60)); ve('descansa', en(70), ['descansa', 'Descansa. Luego, la 2 de 2', '1:20']); ve('vuelve sola', en(151), ['trabaja', 'Toca otra vez', '2 de 2']); R.vuelta(S(200)); ve('hecha', en(201), ['fin', 'Superserie hecha', '2 vueltas'])
const b = { ejercicios: [{ nombre: 'Flexiones' }, { nombre: 'Remo' }] }, h = [{ id: 1, fecha: '2026-01-01', bloques: [{ ...b, salio: { tipo: 'rondas', n: 6, min: 12 } }] }, { id: 2, fecha: '2026-01-08', bloques: [{ ...b, salio: { tipo: 'rondas', n: 7, min: 10 } }] }]
ve('la última vez, con el mismo reloj', R.ultimaVez(h, { ejercicios: [...b.ejercicios].reverse() }, R.DE_SERIE.rondas)?.n, 6); ve('otro ejercicio, otra marca', R.ultimaVez(h, { ejercicios: [{ nombre: 'Remo' }] }, R.DE_SERIE.rondas), null)
R.quitar('otro'); ve('solo quita el suyo', !!R.marcha.value, true); R.quitar('e'); ve('a cero', R.marcha.value, null)
console.log(`${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0)
