// Pruebas de postura: node pruebas.mjs
import { COSAS, EJERCICIOS, ZONAS, cosasDe, encuentra, familia, pregunta, dudosos, firmaDe, mira, articulaciones as A, busca, claveEn, dentro, marco, pinta } from '../src/lib/dibujos.js'
let mal = 0; const ok = (q, v, d = '') => { if (!v) mal++; if (!v || process.argv[2]) console.log(v ? 'bien' : 'MAL ', q, d) }
const N = 400, T = [...Array(N)].map((_, i) => i / N), ds = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), ang = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / ds(a, b) / ds(c, b)))) * 180 / Math.PI }
const VIEJOS = ['sentadilla', 'wall-ball', 'zancadas', 'remo', 'oso', 'sit-up', 'carrera', 'bici-estatica', 'ski', 'sentadilla-barra', 'peso-muerto', 'press-banca', 'press-militar', 'remo-barra', 'dominadas', 'flexiones', 'plancha', 'swing']
for (const k in EJERCICIOS) {
  const f = T.map((t) => A(k, t)), E = EJERCICIOS[k]
  if (!E.frente) ok(k + ': los huesos no se estiran', f.every((j) => Math.abs(ds(j.cadera, j.rodilla) - 37) < .1 && Math.abs(ds(j.rodilla, j.tobillo) - 37) < .1))
  let salto = 0, do_ = ''; f.forEach((j, i) => { const s = f[(i + 1) % N]; for (const p of ['cadera', 'hombro', 'rodilla', 'tobillo', ...(VIEJOS.includes(k) ? [] : ['codo', 'mano'])]) { if (!j[p]) continue; if (k === 'zancadas' && p !== 'hombro' && p !== 'cadera' && (i === N / 2 - 1 || i === N - 1)) continue; const d = ds(j[p], s[p]); if (d > salto) { salto = d; do_ = p + ' ' + (i / N).toFixed(3) } } })
  ok(k + ': sin saltos, tampoco al repetir', salto < (k === 'salto-horizontal' ? 8 : 7.5), salto.toFixed(2) + ' ' + do_)
  ok(k + ': sin números rotos', T.every((t) => !/NaN|undefined|Infinity/.test(dentro(k, t))))
  if (!E.frente && !VIEJOS.includes(k)) ok(k + ': la rodilla no se dobla al revés', f.every((j) => { const c = (j.rodilla[0] - j.cadera[0]) * (j.tobillo[1] - j.rodilla[1]) - (j.rodilla[1] - j.cadera[1]) * (j.tobillo[0] - j.rodilla[0]); return (j.espejo ? -c : c) < 120 }), Math.max(...f.map((j) => (j.rodilla[0] - j.cadera[0]) * (j.tobillo[1] - j.rodilla[1]) - (j.rodilla[1] - j.cadera[1]) * (j.tobillo[0] - j.rodilla[0]))).toFixed(0))
  ok(k + ': tres claves', E.claves.length === 3 && new Set(T.map((t) => claveEn(k, t))).size === 3)
}
const s = A('sentadilla', .5), w = A('wall-ball', 0), z = A('zancadas', .265), c = A('remo', 0), fi = A('remo', .39), o = A('oso', .25), u = A('sit-up', .5), g = (x) => x.toFixed(0)
ok('sentadilla: muslo paralelo al suelo', Math.abs(s.cadera[1] - s.rodilla[1]) < 2.5, (s.cadera[1] - s.rodilla[1]).toFixed(1))
const inS = Math.atan2(s.rodilla[0], s.rodilla[1] - 6) * 180 / Math.PI; ok('sentadilla: espinilla y tronco casi paralelos', Math.abs(inS - s.tronco) < 12, g(inS) + ' y ' + g(s.tronco))
ok('sentadilla: el hombro, siempre encima del pie', T.every((t) => { const x = A('sentadilla', t).hombro[0]; return x > 0 && x < 13 }))
ok('wall ball: cadera por debajo de la rodilla', w.cadera[1] < w.rodilla[1] - 2, (w.cadera[1] - w.rodilla[1]).toFixed(1))
ok('wall ball: el balón sale con las piernas estiradas', ang(A('wall-ball', .37).cadera, A('wall-ball', .37).rodilla, A('wall-ball', .37).tobillo) > 168, g(ang(A('wall-ball', .37).cadera, A('wall-ball', .37).rodilla, A('wall-ball', .37).tobillo)))
ok('zancadas: rodilla de delante a 90 grados', Math.abs(ang(z.cadera, z.rodilla, z.tobillo) - 90) < 7, g(ang(z.cadera, z.rodilla, z.tobillo)))
ok('zancadas: rodilla de delante encima del tobillo', Math.abs(z.rodilla[0] - z.tobillo[0]) < 3, (z.rodilla[0] - z.tobillo[0]).toFixed(1))
ok('zancadas: la rodilla de atrás casi toca', z.atras[1] - 6 > .3 && z.atras[1] - 6 < 5, (z.atras[1] - 6).toFixed(1))
ok('remo: espinillas rectas y sin pasarse', T.every((t) => A('remo', t).rodilla[0] <= A('remo', t).tobillo[0] + 1) && c.rodilla[0] > -4, c.rodilla[0].toFixed(1))
ok('remo: primero las piernas (brazos rectos hasta estirarlas)', ang(A('remo', .2).hombro, A('remo', .2).codo, A('remo', .2).mano) > 165 && A('remo', .2).cadera[0] < -58)
ok('remo: al acabar, un poco hacia atrás', fi.tronco < -10 && fi.tronco > -25, g(fi.tronco))
ok('remo: al volver, las manos pasan la rodilla antes de doblarla', T.filter((t) => t > .62 && t < .97).every((t) => A('remo', t).mano[0] > A('remo', t).rodilla[0] + 4))
ok('oso: rodillas sin tocar', T.every((t) => Math.min(A('oso', t).rodilla[1], A('oso', t).rodillaLejos[1]) - 6 > 2.5), Math.min(...T.map((t) => A('oso', t).rodilla[1] - 6)).toFixed(1) + ' a ' + Math.max(...T.map((t) => A('oso', t).rodilla[1] - 6)).toFixed(1))
ok('oso: cadera y hombros a la misma altura', Math.abs(o.cadera[1] - o.hombro[1]) < 1)
ok('sit-up: arriba, hombros encima de la cadera', Math.abs(u.hombro[0] - u.cadera[0]) < 5, (u.hombro[0] - u.cadera[0]).toFixed(1))
ok('sit-up: rodillas a unos 90 grados', Math.abs(ang(u.cadera, u.rodilla, u.tobillo) - 80) < 20, g(ang(u.cadera, u.rodilla, u.tobillo)))
// Segunda tanda
const V = (k, f) => T.every((t) => f(A(k, t), t)), Z = (k, f) => T.map((t) => f(A(k, t)))
ok('sentadilla con barra: barra siempre sobre el medio del pie', V('sentadilla-barra', (j) => j.barra[0] > 0 && j.barra[0] < 9))
{ const j = A('sentadilla-barra', .5); ok('sentadilla con barra: cadera a la altura de la rodilla o más abajo', j.cadera[1] <= j.rodilla[1] + .5, (j.cadera[1] - j.rodilla[1]).toFixed(1)) }
ok('peso muerto: barra casi vertical y sobre el medio del pie', V('peso-muerto', (j) => j.barra[0] >= 7.5 && j.barra[0] <= 10.5))
ok('peso muerto: la barra sale del suelo', Math.abs(A('peso-muerto', 0).barra[1] - 19.3) < 1.2, A('peso-muerto', 0).barra[1].toFixed(1))
ok('peso muerto: al empezar, hombros un poco por delante de la barra', A('peso-muerto', 0).hombro[0] - 8 > 0 && A('peso-muerto', 0).hombro[0] - 8 < 5)
ok('peso muerto: la barra no atraviesa la espinilla', V('peso-muerto', (j) => { const y = Math.min(j.barra[1], j.rodilla[1]), x = j.tobillo[0] + (j.rodilla[0] - j.tobillo[0]) * (y - 6) / (j.rodilla[1] - 6); return j.barra[1] > j.rodilla[1] || x < j.barra[0] }))
ok('peso muerto: arriba, recto y sin echarse atrás', A('peso-muerto', .5).tronco > -1 && A('peso-muerto', .5).tronco < 4, A('peso-muerto', .5).tronco.toFixed(1))
ok('press de banca: antebrazo siempre vertical', V('press-banca', (j) => Math.abs(j.barra[0] - j.codo[0]) < .1))
{ const j = A('press-banca', .49); ok('press de banca: la barra llega al pecho', j.barra[1] - j.hombro[1] < 16 && j.barra[0] - j.hombro[0] > 8 && j.barra[0] - j.hombro[0] < 16, (j.barra[1] - j.hombro[1]).toFixed(1)) }
ok('press militar: arriba, barra sobre los pies y brazos estirados', A('press-militar', .5).barra[0] < 9 && ang(A('press-militar', .5).hombro, A('press-militar', .5).codo, A('press-militar', .5).barra) > 160)
ok('press militar: la barra no toca la cara', V('press-militar', (j) => { const y = j.barra[1] - j.hombro[1]; return y < 10 || y > 32 || j.barra[0] - j.hombro[0] > 13.5 }))
ok('remo con barra: tronco entre 40 y 60 grados y quieto', V('remo-barra', (j) => j.tronco >= 40 && j.tronco <= 60))
ok('remo con barra: el codo acaba por detrás del cuerpo', A('remo-barra', .45).codo[0] < A('remo-barra', .45).barra[0] - 10)
ok('dominadas: la barbilla pasa la barra', A('dominadas', .48).barbilla > 190, A('dominadas', .48).barbilla.toFixed(1))
ok('dominadas: abajo, brazos estirados', 190 - A('dominadas', 0).hombro[1] > 52)
ok('flexiones: cuerpo recto todo el rato', V('flexiones', (j) => ang(j.tobillo, j.cadera, j.hombro) > 178)); ok('flexiones: el pecho baja hasta casi tocar', Math.min(...Z('flexiones', (j) => j.hombro[1])) < 19)
ok('flexiones: manos debajo de los hombros', Math.abs(A('flexiones', 0).hombro[0] - A('flexiones', 0).mano[0]) < 4, (A('flexiones', 0).hombro[0] - A('flexiones', 0).mano[0]).toFixed(1))
ok('plancha: recto de tobillo a hombro', ang(A('plancha', .5).tobillo, A('plancha', .5).cadera, A('plancha', .5).hombro) > 172, g(ang(A('plancha', .5).tobillo, A('plancha', .5).cadera, A('plancha', .5).hombro))); ok('plancha: codo debajo del hombro', V('plancha', (j) => Math.abs(j.codo[0] - j.hombro[0]) < 2.5))
ok('swing: espinilla casi vertical atrás', Math.abs(A('swing', 0).rodilla[0]) < 9, A('swing', 0).rodilla[0].toFixed(1)); ok('swing: la pesa no pasa del hombro', V('swing', (j) => j.pesa[1] <= j.hombro[1] + 1))
{ let i = 0; const f = T.map((t) => A('carrera', t)); ok('carrera: el pie cae cerca de la vertical de la cadera', f.filter((j) => j.fase < .02).every((j) => j.tobillo[0] - j.cadera[0] < 9)); ok('carrera: el pie no se hunde', f.every((j) => j.tobillo[1] > 5.4), Math.min(...f.map((j) => j.tobillo[1])).toFixed(1)); ok('carrera: codos a unos 90 grados', f.every((j) => Math.abs(ang(j.hombro, j.codo, j.mano) - 90) < 12)) }
{ const f = T.map((t) => A('bici-estatica', t)), d = f.map((j) => 180 - ang(j.cadera, j.rodilla, j.tobillo)); ok('bici: abajo, rodilla algo doblada', Math.min(...d) > 5 && Math.min(...d) < 36, g(Math.min(...d))); const q = f.filter((j) => Math.abs(j.giro - 90) < 4); ok('bici: rodilla sobre el pedal', q.every((j) => Math.abs(j.rodilla[0] - j.pedal[0]) < 6), (q[0].rodilla[0] - q[0].pedal[0]).toFixed(1)) }
ok('ski: empieza con el codo a unos 90 grados', Math.abs(ang(A('ski', 0).hombro, A('ski', 0).codo, A('ski', 0).mano) - 90) < 12, g(ang(A('ski', 0).hombro, A('ski', 0).codo, A('ski', 0).mano))); ok('ski: acaba con las manos junto al muslo', Math.abs(A('ski', .38).mano[0] + 5) < 2 && A('ski', .38).mano[1] < 66)
for (const k in EJERCICIOS) { const [, y0, w, h] = marco(k).split(' ').map(Number); let ar = 999, iz = 999, de = -1; for (let i = 0; i < 60; i++) for (const m of dentro(k, i / 60).matchAll(/M([\d.-]+) ([\d.-]+)/g)) { ar = Math.min(ar, +m[2]); iz = Math.min(iz, +m[1]); de = Math.max(de, +m[1]) } ok(k + ': cabe en su marco', ar > y0 + 2 && iz > 4 && de < w - 4, Math.round(ar - y0)) }
{ const v = {}; for (const [k, e] of Object.entries(EJERCICIOS)) for (const o of new Set([k.replace('-', ' '), e.nombre.toLowerCase(), ...e.otros])) (v[o] ||= []).push(k); const d = Object.entries(v).filter(([o, l]) => l.length > 1 && !(mira(o).clave === null && l.every((k) => mira(o).opciones.includes(k)))); ok('si un nombre vale para dos dibujos, se pregunta', !d.length, JSON.stringify(d)); ok('claves cortas', Object.values(EJERCICIOS).every((e) => e.claves.length === 3 && e.claves.every(([x]) => x.length <= 36))) }
for (const [n, m, e] of [['Sit Up', [], 'sit-up'], ['Sit-ups', [], 'sit-up'], ['REMO', ['cardio'], 'remo'], ['Remo', ['espalda'], null], ['Remo con barra', ['espalda'], 'remo-barra'], ['Wall Balls', [], 'wall-ball'], ['Paso del oso', [], null], ['Bear crawl', [], 'oso'], ['Inchworm', [], 'gusano'], ['Sentadilla con barra', [], 'sentadilla-barra'], ['Push-Ups', [], 'flexiones'], ['Zancada', [], null], ['', [], null], [null, [], null]]) ok('nombre: ' + n, busca(n, m) === e, busca(n, m))
// Técnica de lo nuevo, según las fuentes del LEEME
{ const a = (j) => ang(j.cadera, j.rodilla, j.tobillo), b = (j) => ang(j.hombro, j.codo, j.mano), M = (k, f) => Math.min(...Z(k, f)), X = (k, f) => Math.max(...Z(k, f))
  for (const k of ['sentadilla-frontal', 'overhead-squat', 'thruster', 'clean', 'snatch', 'goblet', 'thruster-mancuernas', 'pistol']) { const q = T.reduce((x, t) => A(k, t).cadera[1] < A(k, x).cadera[1] ? t : x, 0), t0 = k === 'clean' || k === 'snatch' ? .45 : q; ok(k + ': la cadera baja hasta la rodilla o más', A(k, t0).cadera[1] <= A(k, t0).rodilla[1] + 1.5, (A(k, t0).cadera[1] - A(k, t0).rodilla[1]).toFixed(1)) }
  for (const k of ['thruster', 'push-press', 'push-jerk', 'clean-and-jerk', 'power-snatch', 'snatch', 'hang-power-snatch', 'snatch-mancuerna']) { const t = T.reduce((x, t) => A(k, t).mano[1] > A(k, x).mano[1] ? t : x, 0), j = A(k, t); ok(k + ': arriba, brazos rectos, piernas rectas y sobre el pie', b(j) > 155 && a(j) > 160 && j.mano[0] > -2 && j.mano[0] < 9, g(b(j)) + ' ' + g(a(j)) + ' ' + g(j.mano[0])) }
  for (const k of ['power-clean', 'clean', 'hang-power-clean', 'power-snatch', 'snatch', 'hang-power-snatch', 'clean-and-jerk']) ok(k + ': la barra no se aleja del cuerpo', X(k, (j) => j.mano[0]) < 20 && M(k, (j) => j.mano[0]) > 0, g(X(k, (j) => j.mano[0])))
  for (const k of ['power-clean', 'power-snatch', 'clean', 'snatch']) { const j = A(k, 0); ok(k + ': en el suelo, cadera sobre la rodilla y hombro sobre la cadera', j.cadera[1] > j.rodilla[1] && j.hombro[1] > j.cadera[1] && j.hombro[0] > j.mano[0]) }
  ok('rumano: rodillas casi quietas', X('rumano', (j) => 180 - a(j)) < 45, g(X('rumano', (j) => 180 - a(j)))); ok('búlgara: la rodilla de delante no se escapa', X('bulgara', (j) => j.rodilla[0] - j.tobillo[0]) < 16, g(X('bulgara', (j) => j.rodilla[0] - j.tobillo[0])))
  ok('plancha alta: cuerpo recto', ang(A('plancha-alta', .5).tobillo, A('plancha-alta', .5).cadera, A('plancha-alta', .5).hombro) > 172); ok('dominadas supinas: brazos rectos abajo', b(A('dominadas-supinas', 0)) > 155, g(b(A('dominadas-supinas', 0))))
  ok('jalón: tronco 30 grados como mucho', X('jalon', (j) => -j.tronco) <= 30, g(X('jalon', (j) => -j.tronco))); ok('press inclinado: banco a 30 grados', Math.abs(A('press-inclinado', 0).tronco + 60) < 1)
  ok('bici de aire: abajo, rodilla algo doblada', 180 - X('bici-aire', a) > 10 && 180 - X('bici-aire', a) < 36, g(180 - X('bici-aire', a))) }
for (const n of ['Paso del oso', 'paso de oso 3x10', 'PASOS DE OSO']) ok('duda: ' + n, mira(n).clave === null && mira(n).opciones.slice(0, 2).join() === 'gusano,oso')
ok('lo elegido una vez ya no se pregunta', mira('Pasos del oso 4x8', { mios: { [firmaDe('paso del oso')]: 'gusano' } }).clave === 'gusano')
ok('una elección guardada que ya no existe no rompe nada', mira('paso del oso', { mios: { [firmaDe('paso del oso')]: 'no-existe' } }).opciones.length === 3)
for (const [n, o] of dudosos()) ok('duda: ' + n, o.every((k) => EJERCICIOS[k]) && (o.length === 1 || mira(n).clave === null), JSON.stringify(mira(n)))
ok('sentadilla a secas, sin peso; con kilos, pregunta', mira('Sentadilla').clave === 'sentadilla' && mira('Sentadilla', { kilos: 60 }).opciones.length > 3 && !mira('Sentadilla 60 kg').opciones.includes('sentadilla'))
for (const n of ['xyz raro', '', null, 'press marciano de luna', 'calentar bien']) ok('sin inventar: ' + n, mira(n).clave === null, JSON.stringify(mira(n)))
for (const n of ['Zancada', 'zancadas 3x12', 'LUNGES', 'Zancadas 20 kg', 'zancada con mancuernas 4x10']) { const p = pregunta(n); ok('zancada: pregunta con todas, ' + n, p.clave === null && p.opciones.length >= 7 && ['zancada-atras', 'zancada-adelante', 'zancadas', 'zancada-estatica'].every((k) => p.opciones.some((o) => o.clave === k && o.nota)), JSON.stringify(p).slice(0, 160)) }
for (const [n, k] of [['Zancada hacia atrás', 'zancada-atras'], ['zancadas adelante', 'zancada-adelante'], ['Walking lunge', 'zancadas'], ['zancadas caminando', 'zancadas'], ['Zancada en el sitio', 'zancada-estatica'], ['zancada búlgara', 'bulgara']]) ok('si lo dice claro, no pregunta: ' + n, busca(n) === k, busca(n))
{ const E = EJERCICIOS, p = pregunta('zancada', { comunes: { zancadas: 5, 'zancada-lateral': 2 } }); ok('lo que más eligen va primero, pero sigue preguntando', p.clave === null && p.opciones[0].clave === 'zancadas' && p.opciones[0].elegida && p.opciones[1].clave === 'zancada-atras'); ok('con menos de tres personas no se dice nada', pregunta('zancada', { comunes: { zancadas: 2 } }).opciones.every((o) => !o.elegida))
  for (const k in E) { const f = familia(k); ok('«No es este» da salida: ' + k, f.opciones.length > 0 && f.opciones.every((o) => E[o.clave] && o.clave !== k && (o.nota ?? '').length <= 36), JSON.stringify(f).slice(0, 120)) }
  const v = new Set(); for (const z in ZONAS) { ok('zona ' + z, cosasDe(z).every((c) => COSAS[c] && encuentra({ zona: z, cosa: c }).every((k) => { v.add(k); return E[k] }))) }
  ok('en dos toques se llega a cualquiera', Object.keys(E).every((k) => v.has(k)), Object.keys(E).filter((k) => !v.has(k)).join()) }
{ const m = { [firmaDe('Sentadilla 60 kg')]: 'sentadilla-barra' }; ok('con peso y sin peso se recuerdan aparte', mira('Sentadilla', { kilos: 40, mios: m }).clave === 'sentadilla-barra' && mira('Sentadilla', { mios: m }).clave === 'sentadilla') }
console.log(mal ? mal + ' MAL' : 'TODO BIEN', '·', Math.round(pinta('remo', 0).length / 1024 * 10) / 10, 'KB por dibujo'); process.exit(mal ? 1 : 0)
