// La compra con lo tuyo y la historia de cada ejercicio: las cuentas, con datos inventados. node pruebas/compra.mjs
import { TOPE, anade, cadaSemana, coge, enCasa, limpia, ponCasa, quita, reparte, trocea, tuyo } from '../src/lib/compra.js'
import { casa, claveDe, cuenta, enCorto, losEjercicios } from '../src/lib/historia.js'
import { suma } from '../src/lib/fechas.js'
let ok = 0; const mal = [], ve = (n, c, x = '') => { if (c) ok++; else { mal.push(n); console.log('  MAL:', n, JSON.stringify(x)) } }
const D = '2027-02-10', ns = (c, d = D) => tuyo(c, d).map((x) => x.n + (x.si ? '*' : ''))

// ---------- Lo que añades ----------
ve('se separa por comas y líneas, no por «y»', trocea(' café ,sal y pimienta;  papel  de cocina\n\n').join('|') === 'Café|Sal y pimienta|Papel de cocina', trocea(' café ,sal y pimienta;  papel  de cocina\n\n'))
ve('vacío', !trocea('').length && !trocea(null).length && !trocea(' , ,').length); ve('lo largo se corta', trocea('a'.repeat(400))[0].length === 50)
for (const c of [null, undefined, {}, { l: 3, casa: 'x' }, { l: [null, 4, {}], casa: [1] }, []]) ve('lo roto no rompe', !limpia(c).l.length && !limpia(c).casa.length && !tuyo(c, D).length, c)
let a = anade(null, 'café, Papel de cocina', D); ve('añade', ns(a.c).join() === 'Café,Papel de cocina' && a.nuevos.length === 2, a)
let b = anade(a.c, 'CAFE, leche, leche', D); ve('sin repetir, ni con otra tilde', ns(b.c).join() === 'Café,Papel de cocina,Leche' && b.habia.length === 1 && b.nuevos.length === 1, b)
let c = coge(b.c, 'tuyo:cafe', true, D); ve('se coge', ns(c).join() === 'Café*,Papel de cocina,Leche', ns(c)); ve('y se suelta', ns(coge(c, 'tuyo:cafe', false, D)).join() === 'Café,Papel de cocina,Leche')
ve('al día siguiente ya no sale', ns(c, suma(D, 1)).join() === 'Papel de cocina,Leche'); ve('y se va al guardar', limpia(coge(c, 'tuyo:leche', true, suma(D, 1))).l.length === 2)
ve('cogido hoy, se puede volver a pedir', ns(anade(c, 'café', D).c).join() === 'Papel de cocina,Leche,Café', anade(c, 'café', D))
c = cadaSemana(c, 'tuyo:cafe', true, D); ve('cada semana: sale hoy', ns(c)[0] === 'Café*'); for (let i = 1; i < 6; i++) ve('cada semana: descansa', !ns(c, suma(D, i)).includes('Café'), i); ve('cada semana: vuelve a los seis días, sin marcar', ns(c, suma(D, 6))[0] === 'Café'); ve('y no se pierde al guardar otra cosa', limpia(coge(c, 'tuyo:leche', true, suma(D, 2))).l.some((x) => x.t === 'Café' && x.c))
const otra = anade(c, 'café', suma(D, 2)); ve('si lo pides antes, sale ya y sigue siendo de cada semana', ns(otra.c, suma(D, 2)).includes('Café') && limpia(otra.c).l.find((x) => x.t === 'Café').c === 1, otra)
ve('se quita', !ns(quita(b.c, 'tuyo:cafe', D)).includes('Café')); ve('no se toca lo que entra', ns(b.c).length === 3)
const muchos = anade(null, Array.from({ length: TOPE + 5 }, (_, i) => `Cosa ${i}`).join(','), D); ve('avisa si se llena', muchos.llena && limpia(muchos.c).l.length === TOPE); ve('cabe en la base', JSON.stringify({ l: Array.from({ length: TOPE }, () => ({ t: 'ñ'.repeat(50), c: 1, y: D })), casa: Array.from({ length: TOPE }, () => 'x'.repeat(40)) }).length < 11500)
// ---------- En casa y por pasillos ----------
const P = ['Fruta y verdura', 'Carnicería', 'Pescadería', 'Frío', 'Despensa'], donde = (n) => /pl[aá]tano/i.test(n) ? 0 : /yogur/i.test(n) ? 3 : 4, l = [{ k: 'arroz', n: 'Arroz', gr: 400, p: 4 }, { k: 'aceite de oliva', n: 'Aceite de oliva', gr: 70, p: 4 }, { k: 'tomate', n: 'Tomate', gr: 900, p: 0 }]
let cc = ponCasa(b.c, 'aceite de oliva', true); ve('en casa', enCasa(cc, 'aceite de oliva') && !enCasa(cc, 'arroz') && limpia(cc).l.length === 3); let r = reparte(l, cc, donde, P, D); ve('lo de casa no sale', !r.todo.some((x) => x.k === 'aceite de oliva') && r.casa.length === 1); ve('lo tuyo, al final si no sé dónde va', r.partes.at(-1)[0] === 'Lo demás' && r.partes.at(-1)[1].some((x) => x.n === 'Papel de cocina'), r.partes)
ve('y vuelve', reparte(l, ponCasa(cc, 'aceite de oliva', false), donde, P, D).todo.length === 6); r = reparte(l, anade(null, 'Plátano', D).c, donde, P, D); ve('en su pasillo si lo conozco', r.partes[0][1].some((x) => x.n === 'Plátano' && x.tuyo), r.partes); ve('sin dieta también vale', reparte([], b.c, donde, P, D).todo.length === 3 && !reparte([], null, donde, P, D).partes.length)
ve('coger no toca lo de casa', enCasa(coge(cc, 'tuyo:cafe', true, D), 'aceite de oliva'))

// ---------- La historia ----------
const x = (nombre, kg, m = {}) => ({ nombre, kg, series: 4, reps: '10', ...m }), e = (h, ...ejercicios) => ({ id: `e${h}`, fecha: suma(D, -h), bloques: [{ ejercicios }] })
const H = [e(60, x('Press banca', 40), x('Burpees', null)), e(30, x('press  bánca', 50)), e(3, x('Press banca', 47.5), x('Remo', 30)), e(1, x('Burpees', null), x('Remo', 30), x('Curl', 12))], L = losEjercicios(H), de = (n) => L.find((r) => r.k === claveDe(n))
ve('uno por nombre, sin tildes ni espacios de más', L.length === 4, L.map((y) => y.k)); ve('el último, arriba', L[0].f === suma(D, -1)); ve('los kilos', de('press banca').primera.kg === 40 && de('press banca').ultima.kg === 47.5 && de('press banca').mejor.kg === 50 && de('press banca').veces === 3)
ve('frase: sube', /^Empezaste con 40\skg el 12 de diciembre( de 2026)?\. Ahora, 47,5\skg, y tu mejor día fueron 50\skg\.$/.test(cuenta(de('press banca'))), cuenta(de('press banca'))); ve('frase: sin kilos', cuenta(de('burpees')) === 'Lo has hecho dos veces, sin kilos apuntados.', cuenta(de('burpees'))); ve('frase: igual', /^Siempre con 30\skg/.test(cuenta(de('remo'))), cuenta(de('remo'))); ve('frase: un día', /^Un día con kilos: 12\skg/.test(cuenta(de('curl'))), cuenta(de('curl')))
ve('en corto', /^De 40 a 47,5\skg$/.test(enCorto(de('press banca'))) && enCorto(de('burpees')) === 'Dos veces' && /^Sigues en 30/.test(enCorto(de('remo'))) && /^12\skg$/.test(enCorto(de('curl'))), L.map(enCorto))
ve('frase: baja, sin reñir', /La última vez, 30\skg\.$/.test(cuenta(losEjercicios([e(9, x('A', 40)), e(2, x('A', 30))])[0]))); ve('frase: vuelve al principio', /estás ahí otra vez/.test(cuenta(losEjercicios([e(9, x('A', 40)), e(5, x('A', 45)), e(2, x('A', 40))])[0])))
ve('lo que no marcaste no cuenta', losEjercicios([e(2, x('A', 40, { hecho: true }), x('B', 20))]).length === 1); ve('sin marcar nada, cuenta todo', losEjercicios([e(2, x('A', 40), x('B', 20))]).length === 2)
const dos = losEjercicios([e(2, x('A', 40), x('A', 45), x('A', 42))])[0]; ve('dos veces el mismo día, una con lo mayor', dos.veces === 1 && dos.ultima.kg === 45, dos); ve('sin entrenos', !losEjercicios([]).length); ve('entrenos raros', !losEjercicios([{ id: 'z', fecha: D }, { id: 'y', fecha: D, bloques: [{}] }]).length)
ve('busca', casa('Press banca', 'pre ban') && casa('Remo con máquina', 'maquina') && casa('Sentadilla', 'SENTA') && !casa('Press banca', 'anca') && !casa('Remo', 'remo alto') && casa('Remo', '  '))
for (const y of L) for (const t of [cuenta(y), enCorto(y)]) ve('nada roto en las frases', !/NaN|undefined|null| {2}/.test(t), t)
console.log(`${ok} bien, ${mal.length} mal`); process.exit(mal.length ? 1 : 0)
