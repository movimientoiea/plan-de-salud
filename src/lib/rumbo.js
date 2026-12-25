// «¿Voy bien?»: cuatro preguntas, cada una con su respuesta y qué hacer. Son cuentas sobre lo que has apuntado, sin IA.
// Aquí solo se calcula: los datos los junta voy.js. Nunca se propone comer menos, saltarse comidas ni compensar.
// Los umbrales son los del criterio de nutrición y entreno, los mismos del semáforo del domingo
import { ejercicios, mismo } from './calculo.js'
import { dias as entre, di, enLetra, hace, lunes, mayus, num, suma } from './fechas.js'

// Lo mismo, dicho en «Tus datos»
export const FRASE = { bajar: 'Perder grasa', ganar: 'Ganar músculo', dos: 'Perder grasa y ganar músculo', mantener: 'Mantenerme en forma' }
export const QUE = [['bajar', 'Perder grasa'], ['ganar', 'Ganar músculo'], ['dos', 'Las dos cosas'], ['mantener', 'Mantenerme']]
export const N = { pesadas: 5, dias: 14, viejo: 21, ritmo: .01, quieto: .0015, cumple: .75, sabe: 5, sube: 1.01, cae: .95, noches: 4, sueno: 7, poco: 6, sano: 18.5 }
const media = (l) => l.reduce((s, n) => s + n, 0) / l.length

// La recta que mejor pasa por tus pesos: kilos al día, y cuánto puede bailar. l: [{ x días, y kilos }]
export function recta(l) {
  const n = l.length, mx = media(l.map((p) => p.x)), my = media(l.map((p) => p.y)), sxx = l.reduce((s, p) => s + (p.x - mx) ** 2, 0)
  if (n < 3 || !sxx) return null
  const b = l.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / sxx, sse = l.reduce((s, p) => s + (p.y - my - b * (p.x - mx)) ** 2, 0)
  return { b, error: Math.max(0.4, Math.sqrt(sse / (n - 2))) / Math.sqrt(sxx), en: (x) => my + b * (x - mx) }
}
// Más de un 1 % de tu peso por semana, tres semanas seguidas. l: los pesos de los últimos 21 días
export function deprisa(l) { const r = l.length >= N.pesadas && l.at(-1).x - l[0].x >= N.dias ? recta(l) : null; return !!r && -r.b * 7 > media(l.map((p) => p.y)) * N.ritmo }

// ---------- El objetivo ----------
// { que, kg, desde: { f, kg }, sueno }. Lo pones tú, con lo hablado con tu nutricionista
export const sinPeso = (que) => que === 'mantener' || que === 'dos'
export function revisa({ que, kg }, { ahora, altura } = {}) {
  if (!que) return 'Elige qué buscas.'
  if (kg == null) return sinPeso(que) ? null : 'Pon a qué peso quieres llegar.'
  if (kg < 30 || kg > 300) return 'Revisa el peso: en kilos, como 72.'
  if (altura && kg / (altura / 100) ** 2 < N.sano) return 'Ese peso queda por debajo de lo sano para tu altura. Háblalo antes con tu médico.'
  if (que === 'bajar' && ahora && kg >= ahora) return 'Para perder grasa, pon un peso más bajo que el de ahora.'
  if (que === 'ganar' && ahora && kg <= ahora) return 'Para ganar músculo, pon un peso más alto que el de ahora.'
  return null
}

// ---------- Cuerpo ----------
const kilos = (n) => `${num(Math.abs(n), 1)}\u00a0kg`
const DIRECCION = (sem) => Math.abs(sem) < .05 ? 'Sigues igual' : `${sem < 0 ? 'Bajas' : 'Subes'} ${num(Math.abs(sem), 1)}\u00a0kg por semana`
// Cuándo llegas, entre dos fechas: el ritmo, con lo que puede bailar y nunca menos de un 20 %. Si baila tanto que no vale, null
export function cuandoLlegas(falta, sem, error, dia) {
  const v = Math.abs(sem), m = Math.max(v * .2, error)
  if (!(v > 0) || m > v * .6) return null
  const a = Math.round(falta / (v + m) * 7), b = Math.round(falta / (v - m) * 7)
  return { a: suma(dia, a), b: suma(dia, b), lejos: a > 365 }
}
const conAno = (f, dia) => f.slice(0, 4) === dia.slice(0, 4) ? di(f, 'suelta') : `${di(f, 'suelta')} de ${f.slice(0, 4)}`
const entreFechas = (c, dia) => c.lejos ? 'A este ritmo tardas más de un año.' : entre(c.a, c.b) < 7 ? `A este ritmo llegas hacia el ${conAno(c.b, dia)}.` : `A este ritmo llegas entre el ${conAno(c.a, dia)} y el ${conAno(c.b, dia)}.`
// pesos y cintura: [{ f, v }], del más viejo al último. comida: las cuatro últimas semanas enteras, { sabidos, kcal, meta }. fiestas: hasta qué día, si estás en ellas
export function cuerpo({ pesos = [], cintura = [], rumbo = null, comida = [], fiestas = null, dia }) {
  const todos = pesos.filter((p) => p.f <= dia && entre(p.f, dia) <= 56), u = todos.at(-1), poner = !rumbo?.que
  const falta = (d, haz) => ({ k: 'falta', t: poner ? 'Falta tu objetivo' : 'Aún no lo sé', d, haz: poner ? `Ponlo con lo que hayas hablado con tu nutricionista. ${haz}` : haz, poner, puntos: todos })
  if (!u) return falta(pesos.length ? 'Llevas más de dos meses sin pesarte.' : 'Todavía no has apuntado tu peso.', 'Pésate dos o tres mañanas por semana, en ayunas.')
  if (entre(u.f, dia) > N.viejo) return falta(`Tu última pesada es de ${hace(entre(u.f, dia))}.`, 'Pésate dos o tres mañanas esta semana, en ayunas.')
  const x = (l) => l.map((p) => ({ x: entre(todos[0].f, p.f), y: p.v })), cerca = todos.filter((p) => entre(p.f, u.f) < 28), vale = (l) => l.length >= N.pesadas && entre(l[0].f, l.at(-1).f) >= N.dias, w = vale(cerca) ? cerca : todos
  if (!vale(w)) { const dura = entre(todos[0].f, u.f), n = todos.length; return falta(`Llevas ${n === 1 ? 'una pesada' : `${enLetra(n, true)} pesadas en ${dura === 1 ? 'un día' : `${num(dura)} días`}`}. Me hacen falta ${enLetra(N.pesadas)}, repartidas en dos semanas.`, 'Pésate dos o tres mañanas por semana, en ayunas.') }
  const r = recta(x(w)), sem = r.b * 7, error = r.error * 7, aqui = r.en(entre(todos[0].f, u.f)), rel = sem / aqui, dura = entre(w[0].f, u.f)
  const base = { sem, aqui, puntos: todos, linea: [{ f: w[0].f, v: r.en(entre(todos[0].f, w[0].f)) }, { f: u.f, v: aqui }], meta: rumbo?.kg ?? null, poner }
  const c1 = cintura.filter((p) => p.f <= dia).at(-1), c0 = c1 && cintura.filter((p) => { const n = entre(p.f, c1.f); return n >= 21 && n <= 49 }).at(-1), cm = c0 && entre(c1.f, dia) <= 21 ? Math.round((c1.v - c0.v) * 10) / 10 : null
  const di_ = (k, t, d, haz, mas) => ({ ...base, k, t, d, haz, cm, ...mas })
  // Lo primero, siempre, la prisa: no se celebra, sea cual sea el objetivo
  if (deprisa(x(todos.filter((p) => entre(p.f, dia) < 21)))) return di_('deprisa', 'Vas demasiado deprisa', 'Llevas tres semanas perdiendo más de un 1\u00a0% de tu peso por semana. Así también se va músculo.', 'Cómete el plan entero, sin saltarte nada, y cuéntaselo a tu nutricionista.')
  if (poner) return di_('falta', 'Falta tu objetivo', `${DIRECCION(sem)}. Para decirte si vas bien, me falta saber a dónde quieres ir.`, 'Ponlo con lo que hayas hablado con tu nutricionista. Es un minuto y no cambia tu dieta.')
  const { que, kg } = rumbo, baja = que === 'bajar' || que === 'dos', quieto = Math.abs(rel) < N.quieto, llegado = kg != null && que !== 'mantener' && (baja ? aqui <= kg : aqui >= kg)
  const ESPERA = 'Sigue tu plan tal cual y mira si se repite la semana que viene. Ni recortar ni saltarte comidas.', PESATE = 'Nada que cambiar. Sigue pesándote en ayunas.'
  if (que === 'mantener') {
    const de = kg ?? rumbo.desde?.kg ?? aqui, va = aqui - de
    return Math.abs(va) <= de * N.ritmo ? di_('bien', 'Te mantienes', `Estás a menos de un 1\u00a0% del peso que quieres mantener.`, PESATE, { meta: de }) : di_('ojo', va > 0 ? 'Has subido un poco' : 'Has bajado un poco', `Estás ${kilos(va)} por ${va > 0 ? 'encima' : 'debajo'} del peso que quieres mantener.`, fiestas && va > 0 ? 'En fiestas, casi todo suele ser agua. Tu plan de siempre, y vuelve a mirar pasada una semana.' : 'Sigue tu plan tal cual. Si en tres o cuatro semanas sigue igual, háblalo con tu nutricionista.', { meta: de })
  }
  if (llegado) return di_('llegado', 'Has llegado', 'Tu peso de verdad, sin los vaivenes de cada día, ya está en tu objetivo.', 'Ahora toca mantenerlo. Habla con tu nutricionista del siguiente paso y cambia aquí tu objetivo.', { poner: true })
  if (baja && fiestas && sem > -.1) return sem <= .5 ? di_('bien', 'Te mantienes, que era la meta', 'En fiestas no se trata de bajar, y lo estás consiguiendo.', `Sigue así hasta el ${di(fiestas, 'suelta')}.`) : di_('ojo', 'Has subido algo', 'En fiestas, casi todo suele ser agua.', 'Mañana, tu plan normal. Ni recortar ni saltarte comidas: vuelve a mirar pasada una semana.')
  if (quieto || Math.abs(sem) < error && dura < 27) {
    if (cm != null && cm <= -1 && baja) return di_('bien', 'Vas bien, aunque no lo diga la báscula', `El peso no baja, pero tu cintura sí: ${num(-cm, 1)}\u00a0cm menos en ${enLetra(Math.round(entre(c0.f, c1.f) / 7), true)} semanas.`, 'Nada que cambiar. Sigue midiéndote la cintura una vez por semana.')
    if (dura < 27) return di_('pronto', 'Aún es pronto', `Llevas ${enLetra(Math.round(dura / 7), true)} semanas sin un cambio claro. Con cuatro te lo digo.`, 'Sigue tu plan y pésate dos o tres mañanas por semana, en ayunas.')
    const sabe = comida.length === 4 && comida.every((s) => s.sabidos >= N.sabe && s.kcal && s.meta), cumple = sabe ? comida.filter((s) => Math.abs(s.kcal - s.meta) <= s.meta * .1).length / 4 : null
    if (cumple >= N.cumple && sabe) return di_('ojo', 'Todo sigue igual, y cumples', 'Cuatro semanas haciendo tu plan sin que el peso se mueva.', 'Cuéntaselo a tu nutricionista: ajustar la dieta es cosa suya. No recortes por tu cuenta.')
    if (sabe) return di_('ojo', 'Todo sigue igual', 'Hay semanas fuera de lo previsto: el plan no es el problema.', 'Elige el momento que más se te complica y deja eso preparado.')
    return di_('ojo', 'Todo sigue igual', 'Llevas cuatro semanas en el mismo peso.', 'Marca todas las comidas cinco días por semana: así sé si es el plan o es cumplirlo.')
  }
  if (baja ? sem < 0 : sem > 0) {
    if (!baja && cm != null && cm > 1) return di_('ojo', 'Subes, y la cintura también', `${DIRECCION(sem)}, y tu cintura ha crecido ${num(cm, 1)}\u00a0cm.`, 'Coméntaselo a tu nutricionista: puede que sobre algo en el plan.')
    const c = kg != null ? cuandoLlegas(Math.abs(aqui - kg), sem, error, dia) : null
    return di_('bien', 'Vas bien', kg == null ? `${DIRECCION(sem)}${cm != null && cm < 0 ? `, y tu cintura baja ${num(-cm, 1)}\u00a0cm` : ''}.` : c ? entreFechas(c, dia) : `${DIRECCION(sem)}. Tu peso aún baila mucho para darte una fecha.`, PESATE, { cono: c && !c.lejos ? c : null })
  }
  return baja ? di_('ojo', 'Estos días subes', `${DIRECCION(sem)}. ${fiestas ? 'En fiestas, casi todo suele ser agua.' : 'Puede ser agua, sal o cansancio.'}`, ESPERA) : di_('ojo', 'Estos días bajas', `${DIRECCION(sem)}, y tú quieres subir.`, 'Cómete el plan entero. Si no puedes con todo, cuéntaselo a tu nutricionista.')
}

// ---------- Fuerza ----------
const FZA = ['fuerza', 'mixto', 'circuito'], altas = (r) => { const m = String(r ?? '').match(/\d+/g); return m ? Math.max(...m.map(Number)) : null }
// Kilos y repeticiones juntos, para poder comparar. Por encima de 15 repeticiones deja de valer
const vale = (kg, r) => kg > 0 && r > 0 && r <= 15 ? kg * (1 + r / 30) : null
export function mejorDe(x) {
  const l = (x.hechas?.length ? x.hechas.map((s) => ({ kg: Number(s.kg) || Number(x.kg), r: s.r ?? altas(x.reps) })) : [{ kg: Number(x.kg), r: altas(x.reps) }]).map((s) => ({ ...s, v: vale(s.kg, s.r) })).filter((s) => s.v)
  return l.sort((a, b) => b.v - a.v)[0] ?? null
}
const dice = (a, b) => a.kg !== b.kg ? (b.kg > a.kg) === (b.v > a.v) ? `De ${num(a.kg, 2)} a ${num(b.kg, 2)}\u00a0kg` : `De ${num(a.kg, 2)}\u00a0kg × ${a.r} a ${num(b.kg, 2)}\u00a0kg × ${b.r}` : a.r !== b.r ? `${num(b.kg, 2)}\u00a0kg, de ${a.r} a ${b.r} repeticiones` : `Igual, ${num(b.kg, 2)}\u00a0kg`
// frena(x): si en ese ejercicio hay que tener cuidado. Ahí nunca se propone más
export function fuerza({ hechos = [], rumbo = null, frena = () => null, molesta = false, dia }) {
  const s = hechos.filter((e) => FZA.includes(e.tipo) && e.fecha <= dia && entre(e.fecha, dia) <= 63), m = {}
  const ult = hechos.filter((e) => FZA.includes(e.tipo) && e.fecha <= dia).reduce((a, e) => e.fecha > a ? e.fecha : a, '')
  if (!ult) return { k: 'falta', t: 'Aún no lo sé', d: 'Todavía no hay entrenos de fuerza con kilos.', haz: 'Apunta los kilos en tu próximo entreno: con eso empiezo.', l: [] }
  if (entre(ult, dia) > N.viejo) return { k: 'ojo', t: 'Llevas un tiempo parado', d: `Tu último entreno de fuerza fue ${hace(entre(ult, dia))}. Lo perdido vuelve mucho antes que la primera vez.`, haz: 'Empieza con la mitad de series y kilos cómodos, dos semanas.', l: [] }
  for (const e of s) {
    const l = ejercicios(e), marcado = l.some((x) => x.hecho)
    for (const x of l) { if (marcado && !x.hecho || /asistid|goma|banda/.test(mismo(x.nombre))) continue; const b = mejorDe(x); if (b) { const r = m[mismo(x.nombre)] ??= { x, l: [] }; if (e.fecha >= (r.f ?? '')) { r.x = x; r.f = e.fecha } r.l.push({ ...b, h: entre(e.fecha, dia) }) } }
  }
  const de = (r, a, b) => r.l.filter((y) => y.h >= a && y.h <= b).sort((p, q) => q.v - p.v)[0]
  const l = Object.values(m).map((r) => ({ n: r.x.nombre, x: r.x, veces: r.l.length, antes: de(r, 28, 63), ahora: de(r, 0, 20) })).filter((r) => r.antes && r.ahora).sort((a, b) => b.veces - a.veces || b.ahora.v - a.ahora.v).slice(0, 4)
    .map((r) => { const q = r.ahora.v / r.antes.v; return { ...r, va: q >= N.sube ? 1 : q < N.cae ? -1 : 0, dice: dice(r.antes, r.ahora), frena: !!frena(r.x) } })
  if (l.length < 2) return { k: 'falta', t: 'Aún no lo sé', d: 'Para comparar me hacen falta dos ejercicios repetidos, con más de cuatro semanas entre la primera vez y la última.', haz: 'Apunta los kilos cada vez. Repetir los mismos ejercicios es lo que deja ver si subes.', l }
  const sube = l.filter((r) => r.va > 0), cae = l.filter((r) => r.va < 0), igual = l.filter((r) => !r.va), baja = rumbo?.que === 'bajar', de_ = `${enLetra(l.length)} ejercicios que más repites`
  const HAZ = molesta ? 'Con algo que te molesta, los kilos no suben. Si dura o va a más, que lo mire un médico.' : null, quieto = igual.find((r) => !r.frena), cuida = igual.find((r) => r.frena)
  const sigue = HAZ ?? (quieto && !baja ? `${mayus(quieto.n)} lleva más de un mes igual: prueba una repetición más por serie antes que más kilos.` : cuida && !sube.length ? 'Donde tienes que tener cuidado, mantener ya está bien. Los kilos no suben ahí.' : 'Nada que cambiar. En cada entreno te digo con qué kilos probar.')
  if (cae.length >= 2) return { k: 'ojo', t: 'Te ha bajado la fuerza', d: `Has bajado en ${enLetra(cae.length)} de tus ${de_}.`, haz: HAZ ?? `Suele ser cansancio, poco sueño o comer poco. Duerme bien dos noches y repite los kilos.${baja ? ' Si sigue así, cuéntaselo a tu nutricionista.' : ''}`, l }
  if (sube.length * 2 >= l.length) return { k: 'bien', t: 'Estás más fuerte', d: sube.length === l.length ? `Subes en tus ${de_}.` : `Subes en ${enLetra(sube.length)} de tus ${de_}.`, haz: sigue, l }
  return baja ? { k: 'bien', t: 'Aguantas la fuerza', d: 'Bajando de peso, mantener los kilos ya es ganar: es señal de que se va grasa.', haz: sigue, l } : { k: 'igual', t: 'Estás donde estabas', d: sube.length ? `Subes en ${enLetra(sube.length)} de tus ${de_}.` : `Tus ${de_} siguen en los mismos kilos.`, haz: sigue, l }
}

// ---------- Constancia ----------
const LOS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos']
// semanas: las ocho últimas enteras, { l, n días, meta, fallos: [0 a 6] }. esta: { van, meta, quedan días }
export function constancia({ semanas = [], esta, malo = false }) {
  const l = semanas.slice(-8), n = l.length, si = l.filter((s) => s.n >= s.meta).length, faltan = Math.max(0, esta.meta - esta.van)
  const ahora = malo ? 'Ahora, recupérate. Lo que no entrenes por estar malo no cuenta en contra.' : !faltan ? 'Esta semana ya está hecha. Lo que venga, de más.' : faltan <= esta.quedan ? `Esta semana llevas ${esta.van ? enLetra(esta.van).replace(/^un$/, 'uno') : 'cero'} de ${enLetra(esta.meta).replace(/^un$/, 'uno')}. ${esta.quedan === 1 ? 'Queda hoy' : `Quedan ${enLetra(esta.quedan)} días`}, y te da tiempo.` : `${esta.meta === 1 ? 'Esta semana ya no sale' : `Esta semana no salen los ${enLetra(esta.meta)}`}, y no pasa nada. ${esta.quedan ? 'Uno más ya cuenta.' : 'El lunes, de cero.'}`
  if (n < 2) return { k: 'falta', t: 'Aún no lo sé', d: 'Necesito dos semanas enteras para decirte algo.', haz: ahora, l }
  const caen = [0, 0, 0, 0, 0, 0, 0]; for (const s of l) if (s.n < s.meta) for (const i of s.fallos ?? []) caen[i]++
  const max = Math.max(...caen), cual = max >= 2 && caen.filter((c) => c === max).length === 1 ? caen.indexOf(max) : -1, q = si / n
  const d = si === n ? `Has cumplido las ${enLetra(n, true)} últimas semanas.` : si ? `Has cumplido ${enLetra(si, true)} de las ${enLetra(n, true)} últimas semanas.` : `En las ${enLetra(n, true)} últimas semanas no has llegado a tus días.`
  const haz = malo ? ahora : cual >= 0 ? `Lo que más se te cae son los ${LOS[cual]}. Prueba a pasar ese entreno a otro día.` : q < .5 && esta.meta > 1 && faltan ? `${ahora} Si te cuesta llegar, pon uno menos: cumplir poco vale más que fallar mucho.` : ahora
  return { k: q >= .75 ? 'bien' : q >= .5 ? 'igual' : 'ojo', t: q === 1 ? 'No fallas' : q >= .75 ? 'Casi siempre' : q >= .5 ? 'Más veces sí que no' : 'Te está costando', d, haz, l, cual }
}

// ---------- Descanso ----------
const HM = (h) => { const m = Math.round(h * 12) * 5; return `${Math.floor(m / 60)}\u00a0h${m % 60 ? ` ${m % 60}` : ''}` }
// noches: [{ f, h }] de las ocho últimas semanas. noche: si trabajas de noche algún día
export function descanso({ noches = [], quiere = N.sueno, noche = false, dia }) {
  const l = noches.filter((n) => n.h != null && n.f <= dia), cerca = l.filter((n) => entre(n.f, dia) < 28), este = lunes(dia)
  const sem = Array.from({ length: 8 }, (_, i) => { const a = suma(este, -7 * (7 - i)), x = l.filter((n) => n.f >= a && n.f <= suma(a, 6)); return { l: a, h: x.length >= 3 ? media(x.map((n) => n.h)) : null } })
  while (sem.length > 1 && sem[0].h == null) sem.shift()
  if (cerca.length < N.noches) return { k: 'falta', t: 'Aún no lo sé', d: `Me hacen falta ${enLetra(N.noches)} noches apuntadas de este último mes. Llevas ${cerca.length ? enLetra(cerca.length, true) : 'cero'}.`, haz: 'Por la mañana, en Hoy, toca cuánto has dormido. También puede entrar solo desde Apple Salud.', l: sem, quiere }
  const h = media(cerca.map((n) => n.h)), d = `Duermes ${HM(h)} de media. Quieres ${HM(quiere)}.`, siesta = noche ? ' Al salir de noche, la siesta también cuenta.' : ''
  if (h >= quiere - .09) return { k: 'bien', t: 'Descansas bien', d, haz: `Nada que cambiar.${siesta}`, h, l: sem, quiere }
  if (h >= N.poco) return { k: 'ojo', t: 'Aquí flojeas', d, haz: `Gana media hora esta semana, no dos. Empieza por dos noches.${siesta}`, h, l: sem, quiere }
  return { k: 'ojo', t: 'Duermes poco', d: `${d} Dormir poco da hambre y quita fuerza.`, haz: `Media hora más esta semana ya se nota.${siesta} Si puedes dormir y no te sale, cuéntaselo a tu médico.`, h, l: sem, quiere }
}
