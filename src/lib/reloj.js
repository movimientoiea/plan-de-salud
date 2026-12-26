// El reloj de un bloque: cada minuto (EMOM), las rondas que salgan, por tiempo y superseries.
// Va por marcas de hora y no contando segundos: si cambias de app o se bloquea el móvil, al volver marca lo que toca.
import { signal } from '@preact/signals'
import { mismo } from './calculo.js'

export const FORMAS = { emom: 'Cada minuto', rondas: 'Rondas', tiempo: 'Por tiempo', super: 'Superserie' }
export const DE_SERIE = { emom: { tipo: 'emom', min: 10, cada: 60 }, rondas: { tipo: 'rondas', min: 12 }, tiempo: { tipo: 'tiempo', vueltas: 3, min: 15 }, super: { tipo: 'super', vueltas: 4, descanso: 90 } }
export const mm = (s) => { const n = Math.max(0, Math.floor(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` }
const veces = (n, uno, varias = `${uno}s`) => `${n} ${n === 1 ? uno : varias}`
export const cadaTxt = (s) => s === 60 ? 'Cada minuto' : s % 60 ? `Cada ${mm(s)}` : `Cada ${s / 60} minutos`

// Cómo se dice, con palabras que «lee» vuelve a entender
export const texto = (c) => c.tipo === 'emom' ? `${cadaTxt(c.cada)}, ${veces(c.min, 'minuto')}`
  : c.tipo === 'rondas' ? `Todas las rondas que salgan, ${veces(c.min, 'minuto')}`
    : c.tipo === 'tiempo' ? ['Por tiempo', c.vueltas > 1 && veces(c.vueltas, 'vuelta'), c.min && `tope ${veces(c.min, 'minuto')}`].filter(Boolean).join(', ')
      : `Superserie, ${veces(c.vueltas, 'vuelta')}`
export const explica = (c) => c.tipo === 'emom' ? `Al empezar cada ${c.cada === 60 ? 'minuto' : 'tramo'}, haces lo tuyo y descansas lo que sobre.` : c.tipo === 'rondas' ? 'Sin parar, todas las rondas que salgan.' : c.tipo === 'tiempo' ? `Acabarlo cuanto antes${c.min ? `, con ${veces(c.min, 'minuto')} de tope` : ''}.` : `Un ejercicio detrás de otro y descansas al final: ${mm(c.descanso)}.`

// Lo que pone la tabla del gimnasio, entendido. Si no está claro, no hay reloj
export function lee(formato, ejercicios = []) {
  const t = mismo(formato).replace(/[’´]/g, "'"); if (!t) return null
  const n = (r) => { const m = r.exec(t); return m ? Number(m[1]) : null }, tope = (x, a) => Math.max(1, Math.min(a, x))
  const min = n(/(\d+)\s*(?:min|m\b|'(?!'))/), suelto = n(/(\d+)/)
  let m = /\be(\d*)mom\b/.exec(t) ?? /\bcada (?:(\d+) ?)?(?:min(?:uto)?s?|')/.exec(t)
  const reloj = /\bcada (\d+):(\d\d)/.exec(t), seg = /\bcada (\d+) ?(?:s\b|seg)/.exec(t)
  if (/tabata/.test(t)) return { tipo: 'emom', min: tope(min ?? 4, 60), cada: 30 }
  if (m || reloj || seg) {
    const cada = reloj ? Number(reloj[1]) * 60 + Number(reloj[2]) : seg ? Number(seg[1]) : Number(m[1] || 1) * 60, que = (m ?? reloj ?? seg)[0], resto = t.replace(que, ' '), por = /(?:x|por) ?(\d+)|(\d+) ?(?:rondas|vueltas|veces|series)/.exec(resto), total = /(\d+)/.exec(resto)
    if (cada < 10 || cada > 600) return null
    const largo = por && !/min/.test(resto) ? Math.ceil(Number(por[1] ?? por[2]) * cada / 60) : total ? Number(total[1]) : 10
    return { tipo: 'emom', min: tope(largo, 90), cada }
  }
  const v = n(/(\d+) ?(?:rondas?|vueltas?|rounds?|rft|series)\b/)
  if (/for time|por tiempo|contrarreloj|contra ?reloj|\brft\b/.test(t)) return { tipo: 'tiempo', vueltas: tope(v ?? 1, 50), min: min ?? n(/(?:tope|cap|limite)\D{0,8}(\d+)/) }
  if (/amrap|todas las rondas|rondas que salgan|rondas posibles|max(?:imas?|\.)? (?:de )?rondas|^rondas? (?:en|durante)/.test(t)) return { tipo: 'rondas', min: tope(min ?? suelto ?? 12, 90) }
  if (/super ?-?series?|super ?set|\bbi ?-?series?|\btri ?-?series?|serie gigante|giant set/.test(t) || /^(?:x ?)?\d+ ?(?:rondas?|vueltas?|rounds?)\b/.test(t)) {
    const d = /descans\w*\D{0,6}(\d+) ?(min|m\b|'(?!'))?/.exec(t), s = Math.max(0, ...ejercicios.map((x) => x.series || 0))
    return { tipo: 'super', vueltas: tope(v ?? (s || n(/x ?(\d+)/) || 3), 20), descanso: d ? Math.max(10, Math.min(600, Number(d[1]) * (d[2] ? 60 : 1))) : 90 }
  }
  return null
}
// Lo que has elegido manda sobre lo que pone la tabla. Con «false», ese bloque va sin reloj
export const relojDe = (b) => b?.reloj === false ? null : b?.reloj ?? lee(b?.formato, b?.ejercicios)

// ---------- El que está en marcha ----------
// Uno cada vez. «ini» es cuándo empieza a contar; «para», cuándo lo paraste; «n», las rondas o vueltas hechas; «desc», desde cuándo descansas
const PREPARA = 10
const guardado = () => { try { return JSON.parse(localStorage.getItem('plan-reloj')) } catch { return null } }
export const marcha = signal(guardado())
const pon = (x) => { marcha.value = x; if (x) localStorage.setItem('plan-reloj', JSON.stringify(x)); else localStorage.removeItem('plan-reloj') }
export const deEste = (id) => marcha.value?.id === id ? marcha.value : null
export const empezar = (id, c, ahora = Date.now()) => pon({ id, c, ini: ahora + (c.tipo === 'super' ? 0 : PREPARA * 1000), para: null, n: 0, desc: null, fin: false })
export const quitar = (id) => { if (deEste(id)) pon(null) }
export const parar = (ahora = Date.now()) => { const x = marcha.value; if (x && !x.para) pon({ ...x, para: ahora }) }
export const seguir = (ahora = Date.now()) => { const x = marcha.value; if (x?.para) pon({ ...x, ini: x.ini + ahora - x.para, desc: x.desc && x.desc + ahora - x.para, para: null }) }
export const ronda = (k = 1) => { const x = marcha.value; if (x) pon({ ...x, n: Math.max(0, x.n + k) }) }
export const vuelta = (ahora = Date.now()) => { const x = marcha.value; if (!x) return; const n = x.n + 1, fin = n >= x.c.vueltas; pon({ ...x, n, desc: fin ? null : ahora, fin, para: fin ? ahora : null }) }
export const saltar = () => { const x = marcha.value; if (x) pon({ ...x, desc: null }) }
export const acabar = (ahora = Date.now()) => { const x = marcha.value; if (x) pon({ ...x, para: x.para ?? ahora, fin: true }) }

// Qué se ve en este momento. «quedan» son los segundos hasta el próximo aviso y «tramo» cambia cuando hay que sonar largo
export function lectura(x, ahora = Date.now()) {
  const { c } = x, a = x.para ?? ahora, t = (a - x.ini) / 1000, total = c.min ? c.min * 60 : null
  if (c.tipo === 'super') {
    const q = x.desc ? c.descanso - (a - x.desc) / 1000 : 0
    if (x.fin) return { fase: 'fin', dice: 'Superserie hecha', cifra: veces(x.n, 'vuelta'), parte: 0, quedan: null, tramo: 'fin' }
    if (q > 0) return { fase: 'descansa', dice: `Descansa. Luego, la ${x.n + 1} de ${c.vueltas}`, cifra: mm(Math.ceil(q)), parte: q / c.descanso, quedan: q, tramo: `d${x.n}` }
    return { fase: 'trabaja', dice: x.n ? 'Toca otra vez' : 'Empiezas', cifra: `${x.n + 1} de ${c.vueltas}`, parte: 0, quedan: null, tramo: `v${x.n}` }
  }
  if (t < 0) return { fase: 'prepara', dice: 'Prepárate', cifra: String(Math.ceil(-t)), parte: Math.min(1, -t / PREPARA), quedan: -t, tramo: 'pre' }
  if (x.fin || (total && t >= total)) {
    const s = total ? Math.min(t, total) : t, tope = !x.fin
    return { fase: 'fin', dice: c.tipo === 'tiempo' ? tope ? 'Has llegado al tope' : 'Lo has acabado en' : 'Tiempo', cifra: mm(c.tipo === 'tiempo' ? s : total && !tope ? s : total), parte: 0, quedan: null, tramo: 'fin', tope, seg: Math.floor(s) }
  }
  if (c.tipo === 'emom') { const i = Math.floor(t / c.cada), q = Math.min(c.cada - t % c.cada, total - t), de = Math.ceil(total / c.cada); return { fase: 'trabaja', dice: `${c.cada === 60 ? 'Minuto' : 'Tramo'} ${i + 1} de ${de}`, cifra: mm(Math.ceil(q)), parte: q / c.cada, quedan: q, tramo: `m${i}` } }
  if (c.tipo === 'rondas') return { fase: 'trabaja', dice: 'Quedan', cifra: mm(Math.ceil(total - t)), parte: 1 - t / total, quedan: total - t, tramo: 'r' }
  return { fase: 'trabaja', dice: 'Llevas', cifra: mm(t), parte: total ? 1 - t / total : 0, quedan: total ? total - t : null, tramo: 't' }
}
// Lo que se guarda en el bloque al acabarlo: rondas o tiempo. De lo demás no hay marca que comparar
export function salio(x, ahora = Date.now()) {
  if (!x) return null
  const l = lectura(x, ahora)
  if (x.c.tipo === 'rondas') return x.n > 0 ? { tipo: 'rondas', n: x.n, min: x.c.min } : null
  if (x.c.tipo === 'tiempo') return l.fase === 'prepara' ? null : { tipo: 'tiempo', seg: Math.floor(Math.max(0, Math.min((x.para ?? ahora) - x.ini, x.c.min ? x.c.min * 60000 : Infinity) / 1000)), vueltas: x.c.vueltas, tope: l.fase === 'fin' && !!l.tope }
  return null
}
export const comoSalio = (s) => !s ? '' : s.tipo === 'rondas' ? veces(s.n, 'ronda') : s.tope ? `sin acabar en ${mm(s.seg)}` : `acabado en ${mm(s.seg)}`
// La última vez que hiciste ese mismo bloque: los mismos ejercicios y el mismo reloj
const huella = (b) => (b.ejercicios || []).map((x) => mismo(x.nombre)).sort().join('|')
export function ultimaVez(hechos, b, c, id) {
  if (!c) return null
  const h = huella(b), vale = (s) => s?.tipo === c.tipo && (c.tipo === 'rondas' ? s.min === c.min : s.vueltas === c.vueltas)
  const e = [...hechos].sort((x, y) => y.fecha.localeCompare(x.fecha)).find((x) => x.id !== id && (x.bloques || []).some((y) => vale(y.salio) && huella(y) === h))
  return e ? { fecha: e.fecha, ...e.bloques.find((y) => vale(y.salio) && huella(y) === h).salio } : null
}

// ---------- Que suene y que no se apague ----------
// El iPhone solo deja abrir el sonido con un toque y lo cierra si recarga la app o te llaman: se despierta en cada toque.
// Si no se puede, «callado» lo dice y sale un botón. No se pide sonar con el móvil en silencio: te pararía la música
let ac = null, luz = null, mira = 0
export const callado = signal(false)
export const mudo = signal(localStorage.getItem('plan-reloj-mudo') === '1')
export const ponMudo = (si) => { mudo.value = si; if (si) localStorage.setItem('plan-reloj-mudo', '1'); else localStorage.removeItem('plan-reloj-mudo') }
const suena = () => ac?.state === 'running'
// Se espera un poco antes de decirlo: abrirlo tarda unas décimas
const revisa = () => { clearTimeout(mira); if (suena()) callado.value = false; else mira = setTimeout(() => { callado.value = !!ac && !suena() }, 700) }
export async function abreSonido() {
  try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.addEventListener('statechange', revisa) } revisa(); if (!suena()) await ac.resume() } catch { /* sin sonido */ }
  return suena()
}
export async function pita(largo) {
  if (mudo.value || !ac || !(suena() || await Promise.race([abreSonido(), new Promise((r) => setTimeout(r, 400, false))]))) return
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime, d = largo ? .5 : .12
  o.frequency.value = largo ? 988 : 659; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .01); g.gain.setValueAtTime(.5, t + d - .04); g.gain.exponentialRampToValueAtTime(.0001, t + d)
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d)
}
// La pantalla encendida también pide un toque: mientras corre, cada toque despierta las dos cosas
export function alTocar() { const f = () => { abreSonido(); enciende() }; document.addEventListener('click', f); return () => document.removeEventListener('click', f) }
export async function enciende() { if (luz || !navigator.wakeLock || document.hidden) return; luz = 'pide'; try { const l = await navigator.wakeLock.request('screen'); if (luz !== 'pide') { l.release(); return } luz = l; l.addEventListener('release', () => { if (luz === l) luz = null }) } catch { luz = null } }
export function apaga() { const l = luz; luz = null; l?.release?.().catch?.(() => {}) }
