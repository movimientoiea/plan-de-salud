// El sonido de los relojes: que se oiga esté como esté el móvil, con la app a la vista o con el móvil bloqueado.
// Una web no puede poner una alarma del sistema, pero sí un audio largo, como una canción: silencio y, a su hora, los pitidos («la pista»).
// Un audio normal suena con el botón de silencio puesto y en no molestar, y sigue con el móvil bloqueado. A cambio, para la música de otra app: se puede elegir.
// El motor de sonido queda de reserva: en una app de la pantalla de inicio puede decir que suena y estar parado (WebKit 291892 y 263627), y se comprueba que avanza.
// Lo que ningún navegador sabe es si tú lo has oído: por eso se pregunta una vez.
import { signal } from '@preact/signals'

const PITIDOS = { paso: [[0, .3, 880], [.42, .3, 880], [.84, .4, 1175]], largo: [[0, .5, 1175]], corto: [[0, .14, 784]] }, RITMO = 8000
const leeModos = () => { try { return JSON.parse(localStorage.getItem('plan-sonido')) ?? {} } catch { return {} } }
let sitio = 'entreno', ac = null, audios = null, pista = null, plan = null, viejo = false, abiertos = false, mira = 0, fuera = 0, debe = null, sale = 0, ultimo = ''
/** Por reloj: { oido, via: 'audio' o 'motor', musica: true si prefieres que no pare la tuya } */
export const modos = signal(leeModos())
export const callado = signal(false)
/** null: no hay nada que preguntar. Un número: cuántas maneras de sonar se han probado ya. «vista» o «bloq»: si el último aviso de verdad se ha oído, con la app a la vista o con el móvil bloqueado; una sola vez cada uno */
export const pregunta = signal(null)
const de = (s = sitio) => modos.value[s] ?? {}
const camino = () => de().musica ? 'suave' : de().via === 'motor' ? 'motor' : 'audio'
const guarda = (x) => { modos.value = { ...modos.value, [sitio]: { ...de(), ...x } }; localStorage.setItem('plan-sonido', JSON.stringify(modos.value)) }
const sesion = (t) => { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t } catch { /* no lo tiene */ } }
const espera = (ms) => new Promise((r) => setTimeout(r, ms))

// ---------- Los archivos de sonido, hechos aquí ----------
// 8.000 muestras por segundo de un byte: una hora son 28 MB, y el silencio se repite sin copiarlo. Con un armónico, para el altavoz de un móvil
const onda = (que) => {
  const l = PITIDOS[que], o = new Uint8Array(Math.ceil((Math.max(...l.map(([a, d]) => a + d)) + .05) * RITMO)).fill(128)
  for (const [a, d, f] of l) for (let i = 0; i < d * RITMO; i++) { const t = i / RITMO, w = 2 * Math.PI * f * t; o[Math.floor(a * RITMO) + i] = 128 + Math.round(126 * Math.min(1, t / .008, (d - t) / .03) * (Math.sin(w) * .74 + Math.sin(3 * w) * .26)) }
  return o
}
const cabeza = (n) => {
  const v = new DataView(new ArrayBuffer(44)), pon = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  pon(0, 'RIFF'); v.setUint32(4, 36 + n, true); pon(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RITMO, true); v.setUint32(28, RITMO, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); pon(36, 'data'); v.setUint32(40, n, true)
  return v.buffer
}
const NADA = new Uint8Array(RITMO * 10).fill(128)
/** Un audio con cada pitido en su segundo. l: [[segundo, cuál]], en orden */
export function archivo(l) {
  const trozos = []; let n = 0
  const calla = (hasta) => { while (n < hasta) { const k = Math.min(NADA.length, hasta - n); trozos.push(k === NADA.length ? NADA : NADA.subarray(0, k)); n += k } }
  for (let [s, que] of l) { const o = onda(que), en = Math.round(s * RITMO); if (en < n) continue; calla(en); trozos.push(o); n += o.length }
  calla(n + RITMO / 2 + (n % 2))
  return new Blob([cabeza(n), ...trozos], { type: 'audio/wav' })
}
const nuevoAudio = (l) => { const a = new Audio(); a.preload = 'auto'; a.setAttribute('playsinline', ''); if (l) a.src = URL.createObjectURL(archivo(l)); return a }

// ---------- Abrirlo: solo vale dentro de un toque ----------
const motorVa = () => ac?.state === 'running'
const listo = () => camino() === 'audio' ? abiertos && (!plan || pistaVa()) : motorVa() && !viejo
const revisa = () => { clearTimeout(mira); if (listo()) callado.value = false; else mira = setTimeout(() => { callado.value = !listo() }, 900) }
function abreMotor() {
  try {
    // El de antes de salir de la app puede haberse quedado parado diciendo que va: se cambia por uno nuevo
    if (viejo && ac) { ac.onstatechange = null; ac.close().catch(() => {}); ac = null }
    if (!ac) { ac = new (window.AudioContext ?? window.webkitAudioContext)(); ac.onstatechange = revisa }
    if (!motorVa()) return ac.resume().then(revisa, () => {})
  } catch { /* sin motor de sonido */ }
}
function abreAudios(menos) {
  if (audios && abiertos) return
  audios ??= Object.fromEntries(Object.keys(PITIDOS).map((k) => [k, nuevoAudio([[0, k]])])); pista ??= nuevoAudio([[0, 'corto']])
  // Una pasada muda a cada uno, en el toque: después el reloj ya puede hacerlos sonar solo. Una sola vez: dos a la vez y la segunda se oye
  for (const [k, a] of [...Object.entries(audios), ['pista', pista]]) if (k !== menos && a.paused && a.src && !a._abre) {
    a._abre = a.muted = true
    const deja = (bien) => { a._abre = false; if (a.muted) { a.pause(); a.currentTime = 0; a.muted = false } if (bien) { abiertos = true; revisa() } }
    a.play().then(() => deja(true), () => deja(false))
  }
}
/** En cada toque mientras hay un reloj en marcha: abre lo que haga falta, sin que se oiga. */
export function despierta(donde = sitio, menos) {
  sitio = donde; const m = camino(); if (m === 'suave') sesion('auto'); else if (plan) sesion('playback')
  if (m !== 'suave') abreAudios(menos)
  const p = abreMotor(); viejo = false
  // Con la pista, el motor espera dormido
  if (m === 'audio') Promise.resolve(p).then(() => { if (camino() === 'audio' && motorVa()) ac.suspend().catch(() => {}) })
  if (m === 'audio' && plan && !pistaVa()) lanza()
  revisa()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { viejo = true; sale = Date.now(); return }
  if (camino() === 'audio' && plan?.l.some(([en, q]) => q !== 'corto' && en > sale && en < Date.now())) pide('bloq')
  if (ac || audios) revisa()
})
// La pregunta espera a que haya un reloj a la vista
const pide = (que) => { if (de()[que] == null) { debe = que; asoma() } }, asoma = () => { if (debe && pregunta.value == null && plan) { pregunta.value = debe; debe = null } }

// ---------- La pista: suena también con el móvil bloqueado ----------
// Nada a más de cuatro horas: con la hora del móvil cambiada, sería un audio de gigas
const LEJOS = 14400
const faltan = () => plan ? plan.l.map(([en, que]) => [(en - Date.now()) / 1000, que]).filter(([s]) => s > .05 && s < LEJOS) : []
// Viva: avanza y va a su hora. Si te llaman o el móvil la para, deja de estarlo
function pistaVa() { return !!pista && !pista.paused && !pista.error && !pista.ended && pista.readyState > 1 && Math.abs((Date.now() - pista._en) / 1000 - pista.currentTime) < 1.2 }
const quitaPista = () => { if (!pista?.src) return; pista.pause(); URL.revokeObjectURL(pista.src); pista.removeAttribute('src'); try { navigator.mediaSession.metadata = null } catch { /* no lo tiene */ } }
function lanza() {
  const l = faltan(); if (!l.length) return quitaPista()
  if (pista?.src) { pista.pause(); URL.revokeObjectURL(pista.src) }
  pista ??= nuevoAudio(); pista.src = URL.createObjectURL(archivo(l)); const va = pista, en = Date.now(); va._en = en
  let v = 0; sesion('playback'); va.muted = false
  // Si ha tardado en arrancar, o la has parado y seguido desde la pantalla bloqueada, salta a su hora
  va.onplaying = () => { const d = (Date.now() - va._en) / 1000 - va.currentTime; if (d > .25 && d < va.duration && v++ < 9) va.currentTime += d; abiertos = true; revisa() }
  va.onpause = va.onerror = revisa
  va.play().then(() => {}, () => revisa())
  try { navigator.mediaSession.metadata = new MediaMetadata({ title: plan.titulo, artist: 'Aplomo', artwork: [{ src: 'icono-512.png', sizes: '512x512', type: 'image/png' }] }) } catch { /* no lo tiene */ }
}
/** Los avisos que quedan: [[hora en milisegundos, cuál]]. Vacío, ninguno. */
export function programa(donde, l, titulo = 'Reloj en marcha') {
  clearTimeout(fuera); sitio = donde
  if (!l.length) return luego(calla)
  const igual = plan && camino() === 'audio' && pistaVa() && l.every(([en, q]) => plan.l.some(([e, k]) => k === q && Math.abs(e - en) < 400)) && plan.l.filter(([e]) => e > Date.now() + 500).length <= l.length
  plan = { l, titulo }; asoma(); if (igual) return
  if (camino() === 'audio') lanza(); else quitaPista()
  revisa()
}
const calla = () => { plan = null; quitaPista(); sesion('auto') }
// El último pitido se deja acabar; y si enseguida empieza otro reloj, no se corta nada
const luego = (f) => { clearTimeout(fuera); const u = plan?.l.findLast(([en]) => en <= Date.now() + 300)?.[0]; fuera = setTimeout(f, Math.max(60, u ? Math.min(1500, u + 1400 - Date.now()) : 0)) }
/** Al parar el reloj: se suelta el sonido y tu música puede seguir. */
export const duerme = () => luego(() => { calla(); clearTimeout(mira); callado.value = false; pregunta.value = null; ac?.suspend().catch(() => {}) })

// ---------- Sonar en este momento ----------
async function conMotor(que) {
  if (!ac) return false
  if (!motorVa()) await Promise.race([ac.resume().catch(() => {}), espera(400)])
  if (!motorVa()) return false
  const x = ac, t = x.currentTime
  for (const [a, d, f] of PITIDOS[que]) for (const [arm, vol] of [[1, .7], [3, .25]]) {
    const o = x.createOscillator(), g = x.createGain(), i = t + .05 + a
    o.frequency.value = f * arm; g.gain.setValueAtTime(.0001, i); g.gain.exponentialRampToValueAtTime(vol, i + .01); g.gain.setValueAtTime(vol, i + d - .04); g.gain.exponentialRampToValueAtTime(.0001, i + d); o.connect(g).connect(x.destination); o.start(i); o.stop(i + d + .01)
  }
  await espera(300); return x.currentTime > t + .05
}
async function conAudio(que) {
  const a = audios?.[que]; if (!a) return false
  try {
    a.muted = false; a.volume = 1; if (!a.paused) a.pause(); if (a.currentTime) a.currentTime = 0
    if (!await Promise.race([a.play().then(() => true), espera(500).then(() => false)])) return false
    for (let i = 0; i < 14; i++) { await espera(50); if (a.currentTime > .02 || a.ended) return abiertos = true }
    return false
  } catch { return false }
}
const vibra = (que) => navigator.userActivation?.hasBeenActive !== false && navigator.vibrate?.(que === 'paso' ? [200, 100, 200] : que === 'largo' ? 200 : 60)
/** Suena por el camino elegido y, si no avanza, por el otro. Dice por cuál ha sonado, o null. */
export async function pitar(que) {
  if (camino() !== 'suave') sesion('playback')
  const m = camino(), si = async (k) => k === 'audio' ? conAudio(que) : conMotor(que)
  vibra(que)
  const otro = m === 'audio' ? 'motor' : 'audio'; ultimo = await si(m) ? m : await si(otro) ? otro : ''
  if (ultimo !== m) { if (m === 'audio') { abiertos = false; if (ultimo) setTimeout(() => ac?.suspend().catch(() => {}), 1600) } else viejo = true; revisa() }
  return ultimo || null
}
/** A su hora, con la app a la vista: si la pista va, ya lo dice ella. */
export const toca = (que) => { if (camino() !== 'audio' || !pistaVa()) return pitar(que); vibra(que); if (que !== 'corto') pide('vista') }

// ---------- ¿Lo has oído? ----------
/** En un toque: se oye ya, y se pregunta si se ha oído. */
export function prueba(donde = sitio, n = 0) { sitio = donde; despierta(donde, 'paso'); pregunta.value = n; return pitar('paso').then((v) => { if (!v) { pregunta.value = null; callado.value = true } }) }
/** Al poner un reloj: la primera vez se prueba y se pregunta; después, solo un pitido corto que dice que va. */
export function alEmpezar(donde) { sitio = donde; if (!de().oido) return prueba(donde); despierta(donde, 'corto'); return pitar('corto') }
/** Un descanso empieza solo, sin tocar su botón: se pregunta también la primera vez. */
export const estrenaSolo = (donde) => { sitio = donde; if (!de().oido && pregunta.value == null) prueba(donde) }
export function loOigo() { const p = pregunta.value; guarda(typeof p === 'string' ? { [p]: true } : { oido: true }); pregunta.value = null; relanza() }
const relanza = () => { if (!plan) return; if (camino() === 'audio') { if (!pistaVa()) lanza() } else quitaPista() }
/** No se ha oído: en ese mismo toque se prueba de otra manera. */
export const MANERAS = 3
export function noLoOigo() {
  if (pregunta.value === 'bloq') { guarda({ bloq: false }); pregunta.value = null; return null }
  if (pregunta.value === 'vista') pregunta.value = 0
  const n = (pregunta.value ?? 0) + 1; guarda({ oido: false, musica: false, via: camino() === 'audio' ? 'motor' : 'audio' })
  if (n >= MANERAS) { pregunta.value = n; return null }
  viejo = true; abiertos = false; audios = null; const p = prueba(sitio, n); relanza(); return p
}
/** Elegir entre que suene siempre o que no pare tu música. En un toque. */
export function conMusica(donde, musica) { sitio = donde; guarda({ musica }); despierta(donde); relanza() }
/** Lo que ayuda a encontrar el fallo, sin nada tuyo: qué sistema es y cómo está cada camino. */
export const parteTecnico = () => { const os = /OS (\d+[_\d]*) like Mac/.exec(navigator.userAgent)?.[1].replaceAll('_', '.') ?? /Version\/([\d.]+)/.exec(navigator.userAgent)?.[1] ?? '?'; return `[sonido ${sitio}: iOS ${os}, ${matchMedia('(display-mode: standalone)').matches ? 'icono' : 'Safari'}, motor ${ac?.state ?? 'no'} ${ac ? Math.round(ac.currentTime * 10) / 10 : ''}, audio ${abiertos ? 'abierto' : 'cerrado'}, pista ${pistaVa() ? 'va' : 'no'}, último ${ultimo || 'ninguno'}, sesión ${navigator.audioSession?.type ?? 'no'}]` }
