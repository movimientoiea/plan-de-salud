// «Ha cambiado algo hoy»: lo que se cuenta con palabras pasa a cambios concretos, con las reglas de tu semana, y nada se guarda sin tu sí.
// La IA solo entiende lo dicho o lee la foto del cuadrante. A qué día va un entreno lo deciden las reglas de plan.js, no la IA.
import { dias, dieta, guardarDia, guardarPerfil, nube, perfil } from './datos.js'
import { di, hoy, lunes, suma, dias as entre } from './fechas.js'
import { mesaCon } from './mesa.js'
import { MINUTOS, aceptada, cambia, deUno, enLista, estoyMalo, huecos, laSemana, maloDe, cuadraSalida, nombreDeSalidas, salidasDe, toca, turnoPrevisto } from './plan.js'
import { TURNOS, puestos, sigueElDia } from './turno.js'

export const FALLOS = { no_se_lee: 'Ahí no veo ningún cuadrante.', sin_clave: 'Falta la clave de la IA.', sin_foto: 'La foto no ha llegado. Prueba otra vez.', clave_mala: 'La clave de la IA no vale: hay que poner otra.', sin_saldo: 'Se ha acabado el crédito de la IA de este mes.', tope: 'Has llegado a tu tope de gasto de este mes.', ocupada: 'La IA está saturada. Prueba en un minuto.', red: 'Sin cobertura no puedo leerlo.', fallo: 'Algo ha fallado. Prueba otra vez.' }
async function llama(cuerpo) {
  if (!navigator.onLine) return { error: 'red' }
  try { const r = await nube.functions.invoke('cambios', { body: cuerpo }); return r.error || !r.data ? { error: r.error?.context?.status ? 'fallo' : 'red' } : r.data } catch { return { error: 'red' } }
}
const nomT = (t) => TURNOS.find(([k]) => k === t)?.[1] ?? '', dia = (f) => di(f, 'dia').split(' ')[0]
const deLaSemana = (f, si) => laSemana(lunes(f), si).d[entre(lunes(f), f)], finVentana = () => suma(lunes(hoy()), 13)
const ventana = () => { const l = []; for (let f = hoy(); f <= finVentana(); f = suma(f, 1)) l.push(f); return l }

// ---------- Con tus palabras ----------
// Va solo lo justo: turnos, minutos puestos y salidas de estos días. Ni peso, ni comida, ni medidas
export const entiende = (texto) => llama({ accion: 'imprevisto', texto, dias: ventana().map((f, i) => { const d = deLaSemana(f); return `${f}, ${di(f, 'dia')}${i ? '' : ' (hoy)'}: ${[nomT(d.t).toLowerCase(), d.hecho ? 'ya ha entrenado' : toca(d) ? `entreno de ${d.m} minutos` : 'sin entreno', nombreDeSalidas(d.s).toLowerCase()].filter(Boolean).join(', ')}` }) })

// De lo que se ha entendido, los cambios de verdad: [{ k, que, f, t, d, … }]. Lo que ya está así no sale
export function losCambios(r) {
  const h = hoy(), fin = finVentana(), vale = (f) => /^\d{4}-\d\d-\d\d$/.test(f ?? '') && f >= h && f <= fin, l = [], si = {}, pon = (x) => { if (!l.some((y) => y.k === x.k)) l.push(x) }
  const cuando = (f) => f === h ? 'Hoy' : f === suma(h, 1) ? 'Mañana' : `El ${dia(f)}`, junto = (f, c) => { si[f] = { ...si[f], ...c } }
  for (const x of r.turnos ?? []) if (vale(x.dia) && nomT(x.turno) && x.turno !== turnoPrevisto(x.dia)) { junto(x.dia, { t: x.turno }); pon({ k: `t${x.dia}`, que: 'turno', f: x.dia, v: x.turno, t: 'Turno', d: `${cuando(x.dia)}, ${nomT(x.turno).toLowerCase()}` }) }
  // Las salidas de un día se suman a las que ya tenía, o se quitan una a una
  const sale = {}; for (const x of r.salidas ?? []) if (vale(x.dia)) { const s = sale[x.dia] ?? salidasDe(x.dia); sale[x.dia] = x.si ? [...s, x.que] : s.filter((k) => k !== x.que) }
  for (const [f, s] of Object.entries(sale)) if (nombreDeSalidas(s) !== nombreDeSalidas(salidasDe(f))) { junto(f, { s }); pon({ k: `s${f}`, que: 'salida', f, v: enLista(s), t: 'Salida', d: s.length ? `${cuando(f)}, ${nombreDeSalidas(s).toLowerCase()}` : `${cuando(f)}, al final no sales` }) }
  if (r.malo && !maloDe()) pon({ k: 'malo', que: 'malo', t: 'Descanso', d: 'Sin entrenos, paseos ni avisos hasta que digas que estás bien. Si va a más, médico' })
  // Con la semana sin aceptar, tocar un entreno deja quietos los demás días, como se ven
  const fija = (f) => { if (!aceptada(lunes(f))) for (const d of laSemana(lunes(f), si).d) if (si[d.f]?.m == null) junto(d.f, { m: d.m }) }
  const quita = (f, p, a) => {
    const d = deLaSemana(f, si); if (d.hecho || !toca(d)) return
    fija(f)
    const valeA = (x) => vale(x) && x > f && lunes(x) === lunes(f) && !toca(deLaSemana(x, si)), b = p === 'duele' ? null : valeA(a) ? deLaSemana(a, si) : huecos(f, si)[0]
    if (b) { const m = deUno(b, d.m); junto(f, { m: 0 }); junto(b.f, { m, e: null }); pon({ k: `e${f}`, que: 'pasa', f, a: b.f, m, p, t: 'Entreno', d: `Del ${dia(f)} al ${dia(b.f)}, ${m} minutos` }) } else { junto(f, { m: 0 }); pon({ k: `e${f}`, que: 'deja', f, p, t: 'Entreno', d: p === 'duele' ? `${cuando(f)}, descanso. No te cuenta en contra. Si dura, médico` : `${cuando(f)} no, y esta semana ya no queda hueco` }) }
  }
  const mins = (m) => MINUTOS.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a)
  for (const x of r.entrenos ?? []) if (vale(x.dia) && !(r.malo && x.dia === h)) {
    const d = deLaSemana(x.dia, si)
    if (x.hace === 'no') quita(x.dia, r.duele && x.dia === h ? 'duele' : x.motivo, x.a)
    else if (!d.hecho) { const m = mins(x.minutos > 0 ? x.minutos : toca(d) ? d.m : 45); if (!toca(d) || d.m !== m) { fija(x.dia); junto(x.dia, { m, e: null }); pon({ k: `e${x.dia}`, que: 'minutos', f: x.dia, m, t: 'Entreno', d: `${cuando(x.dia)}, ${m} minutos` }) } }
  }
  if (r.duele && !r.malo) { quita(h, 'duele'); if (!l.some((x) => x.p === 'duele')) pon({ k: 'duele', que: 'molestia', t: 'Molestia', d: 'Apuntada. Mañana te pregunto. Si dura o va a más, médico' }) }
  // En un día de sala de día no se propone entreno: si el turno nuevo lo pisa, se mueve
  for (const x of l.filter((y) => y.que === 'turno' && y.v === 'dia')) quita(x.f, null)
  if (r.dormido >= 1 && r.dormido <= 14) {
    const v = Math.round(r.dormido * 2) / 2, d = deLaSemana(h, si)
    if (dias.value[h]?.sueno !== v) pon({ k: 'sueno', que: 'sueno', v, t: 'Sueño', d: `${String(v).replace('.', ',')} horas esta noche` })
    if (v < 5 && !r.malo && !d.hecho && toca(d) && d.m > 45) pon({ k: `e${h}`, que: 'minutos', f: h, m: 45, t: 'Entreno', d: 'Hoy, 45 minutos y sin subir kilos' })
  }
  // Lo que trae consigo entrar de noche: se enseña, no se cambia nada
  const n = l.find((x) => x.que === 'turno' && x.v === 'noche'), trae = []
  if (n && dieta.value?.menus?.length) trae.push({ t: 'Cena', d: 'La de tu dieta, en táper' })
  if (n && sigueElDia() && (si[suma(n.f, 1)]?.t ?? turnoPrevisto(suma(n.f, 1))) !== 'dia') trae.push({ t: n.f === h ? 'Mañana' : 'Al día siguiente', d: 'Sales de noche: siesta después de comer' })
  return { l, trae }
}

// Guarda los que has dejado marcados, todos a la vez, y devuelve cómo volver atrás
export async function aplica(l) {
  const h = hoy(), por = {}, junto = (f, c) => { por[f] = { ...por[f], ...c } }, vuelve = [], turnos = l.filter((x) => x.que === 'turno'), NO = { e: null, p: null, a: null }
  const deDia = async (c) => { const era = dias.value[h] ?? {}, antes = Object.fromEntries(Object.keys(c).map((k) => [k, era[k] ?? null])); await guardarDia(h, c); vuelve.push(() => guardarDia(h, antes)) }
  if (turnos.length && !puestos()) { const antes = perfil.value?.turnos ?? null; await guardarPerfil({ turnos: { ...antes, si: true } }); vuelve.push(() => guardarPerfil({ turnos: antes })) }
  for (const x of turnos) junto(x.f, { t: x.v })
  for (const x of l) if (x.que === 'salida') junto(x.f, { s: x.v })
  const mueve = l.filter((x) => ['pasa', 'deja', 'minutos'].includes(x.que)), si = structuredClone(por)
  // Con la semana sin aceptar, tocar un entreno deja fijos los demás días, como se ven
  for (const s of new Set(mueve.map((x) => lunes(x.f)))) if (!aceptada(s)) for (const d of laSemana(s, si).d) junto(d.f, { m: d.m })
  for (const x of mueve) {
    const no = (a) => junto(x.f, aceptada(lunes(x.f)) ? { e: 'no', p: x.p ?? null, a } : { m: 0 })
    if (x.que === 'minutos') junto(x.f, { m: x.m, ...NO }); else if (x.que === 'pasa') { no(x.a); junto(x.a, { m: x.m, ...NO }) } else no(null)
  }
  if (Object.keys(por).length) vuelve.push(await cambia(por))
  if (l.some((x) => x.que === 'salida' && x.f === h)) vuelve.push(await cuadraSalida(h))
  const deHoy = turnos.find((x) => x.f === h); if (deHoy) await deDia({ turno: deHoy.v })
  if (turnos.length) vuelve.push(await mesaCon(turnos.map((x) => x.f)))
  const s = l.find((x) => x.que === 'sueno'); if (s) await deDia({ sueno: s.v })
  if (l.some((x) => x.que === 'molestia' || (x.p === 'duele' && x.f === h))) await deDia({ ajuste: { ...dias.value[h]?.ajuste, molesta: 'duele' } })
  if (l.some((x) => x.que === 'malo')) vuelve.push(await estoyMalo(h))
  return async () => { for (const v of vuelve.reverse()) await v?.() }
}

// ---------- La foto del cuadrante ----------
const aBase64 = (b) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = mal; r.readAsDataURL(b) })
// Unas medidas ya apuntadas en otro sitio. Van solo las fotos y el día de hoy; lo leído se repasa en medidas-leidas.js
export const leeMedidas = async (fotos) => llama({ accion: 'medidas', hoy: `${di(hoy(), 'dia')} (${hoy()})`, fotos: await Promise.all(fotos.map(aBase64)) })
export const leeCuadrante = async (fotos, quien) => llama({ accion: 'cuadrante', hoy: `${di(hoy(), 'dia')} (${hoy()})`, quien, fotos: await Promise.all(fotos.map(aBase64)) })
export const diasDelMes = (mes) => { const [a, m] = mes.split('-').map(Number); return Array.from({ length: new Date(a, m, 0).getDate() }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`) }
const finde = (f) => entre(lunes(f), f) > 4
export const deSerie = (f) => finde(f) ? 'libre' : 'oficina'
// Lo que ya hay puesto ese mes, para corregirlo a mano
export const puestosEn = (mes) => Object.fromEntries(diasDelMes(mes).map((f) => [f, turnoPrevisto(f)]).filter(([f, t]) => t && t !== deSerie(f)))
// «t»: { fecha: turno } de los días que no son de serie. De hoy en adelante; lo que ya ha pasado no se toca
export async function guardaCuadrante(mes, t) {
  const l = diasDelMes(mes).filter((f) => f >= hoy()).map((f) => ({ que: 'turno', f, v: t[f] ?? deSerie(f) })).filter((x) => x.v !== turnoPrevisto(x.f) || !puestos())
  const v = await aplica(l)
  // Un entreno que ya estaba aceptado y ahora cae en sala de día no se mueve solo: se avisa
  return { v, pisa: diasDelMes(mes).filter((f) => f >= hoy() && aceptada(lunes(f))).map((f) => deLaSemana(f)).filter((d) => d.t === 'dia' && toca(d) && !d.hecho) }
}
