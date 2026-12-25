// «Tu semana, viva»: un solo plan, de lunes a domingo, con el turno, el entreno y la salida de cada día. Reglas fijas, sin IA.
// Va en semanas.plan: { meta, base: [7 minutos aceptados], d: [7 × { t turno, m minutos, s [salidas: comida, cena, copas], e 'no', p motivo, a día al que se pasó, pr la comida fuerte si comes y cenas fuera }] }.
// Lo hecho no se guarda aquí: sale siempre de los entrenos. Sin «meta», la semana aún no está aceptada y se propone en vivo.
import { entrena, minutos } from './calculo.js'
import { dias, guardar, guardarDia, hechos, idDe, perfil, semanas } from './datos.js'
import { hoy, lunes, suma, dias as entre } from './fechas.js'
import { fiestaDe } from './fiestas.js'
import { puestos } from './turno.js'

export const MINUTOS = [30, 45, 60, 75, 90]
export const SALIDAS = [['comida', 'Comida fuera'], ['cena', 'Cena fuera'], ['copas', 'Copas']]
// Un día puede llevar varias. Antes era una sola, escrita como texto: se lee igual
export const enLista = (s) => { const l = [].concat(s ?? []); return SALIDAS.map(([k]) => k).filter((k) => l.includes(k)) }
export const nombreDeSalidas = (s) => { const l = enLista(s), f = l.filter((k) => k !== 'copas'), t = f.length > 1 ? 'Comida y cena fuera' : f.length ? SALIDAS.find(([k]) => k === f[0])[1] : ''; return !l.includes('copas') ? t : !t ? 'Copas' : f.length > 1 ? `${t}, y copas` : `${t} y copas` }
const NADA = [], META = 3
const sitio = (f) => { const l = lunes(f); return [l, entre(l, f)] }
export const planDe = (l) => semanas.value[l]?.plan ?? null
export const aceptada = (l) => planDe(l)?.meta != null
const apunte = (f) => { const [l, i] = sitio(f); return planDe(l)?.d?.[i] ?? null }

// ---------- El turno y la salida de cada día ----------
// Lo marcado ese día manda; después, lo previsto en la semana, y si no, lo que se dijo en la mesa
export const turnoFijo = (f) => !puestos() ? null : dias.value[f]?.turno || apunte(f)?.t || perfil.value?.turnos?.mesa?.[f]?.t || null
const finde = (f) => entre(lunes(f), f) > 4
export const turnoPrevisto = (f) => !puestos() ? null : turnoFijo(f) ?? (finde(f) ? 'libre' : 'oficina')
export const salidasDe = (f) => enLista(apunte(f)?.s)
// Con comida y cena fuera el mismo día, cuál es la fuerte. Si no se dice, la cena
export const principalDe = (f) => apunte(f)?.pr === 'comida' ? 'comida' : 'cena'

// ---------- Malo: hasta que digas que estás bien o vuelvas a entrenar ----------
export function maloDesde(f = hoy()) {
  const x = Object.values(dias.value).filter((d) => d.fecha <= f && d.ajuste?.malo != null).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]
  return x?.ajuste.malo && !hechos.value.some((e) => entrena(e) && e.fecha > x.fecha && e.fecha <= f) ? x.fecha : null
}
export const maloDe = (f = hoy()) => !!maloDesde(f)

// ---------- Las reglas ----------
export const toca = (d) => !!d.hecho || (d.m > 0 && d.e !== 'no' && !d.malo)
const seguidos = (s, i) => { let n = 1; for (let j = i - 1; j >= 0 && toca(s[j]); j--) n++; for (let j = i + 1; j < 7 && toca(s[j]); j++) n++; return n }
// Lo bueno que es un día para entrenar. Cero: no se propone
function vale(d) {
  if (d.t === 'dia' || d.malo) return 0
  let v = d.t === 'libre' ? 6 : d.t === 'noche' ? 3 : 5
  if (d.saliente) v = Math.min(v, 3)
  return d.s.length || d.fiesta ? v - 1 : v
}
export const deUno = (d, min) => d.saliente ? Math.min(45, min) : min
function propon(s, meta, min, desde) {
  const van = s.filter((d) => d.hecho).length
  for (let k = van; k < meta; k++) {
    let mejor = -1, mv = 0
    for (let i = desde; i < 7; i++) {
      if (s[i].m || s[i].hecho) continue
      const v = vale(s[i]), n = seguidos(s, i); if (!v) continue
      const nota = v - (n > 3 ? 6 : n > 2 ? 1 : 0) - i * .01
      if (nota > mv) { mv = nota; mejor = i }
    }
    if (mejor < 0) break
    s[mejor].m = deUno(s[mejor], min)
  }
  return s
}
// «si»: cómo quedaría con otros cambios, { fecha: { t, s, m } }, sin guardar nada
export function laSemana(l = lunes(hoy()), si = {}) {
  const p = planDe(l), h = hoy(), base = Array.from({ length: 7 }, (_, i) => ({ ...p?.d?.[i], ...si[suma(l, i)] })), turno = (f) => si[f]?.t ?? turnoPrevisto(f)
  const s = Array.from({ length: 7 }, (_, i) => {
    const f = suma(l, i), x = base[i], ent = hechos.value.filter((e) => e.fecha === f && entrena(e)), t = turno(f)
    return { f, i, t, m: x.m ?? 0, s: enLista(x.s), e: x.e, p: x.p, a: x.a, hecho: ent.length > 0, min: ent.reduce((n, e) => n + minutos(e), 0), saliente: turno(suma(f, -1)) === 'noche', fiesta: fiestaDe(f), malo: f <= h && maloDe(f), pasado: f < h, hoy: f === h }
  })
  // Sin aceptar y sin tocar los entrenos, se reparte solo lo que queda de semana
  if (p?.meta == null && !base.some((x) => x?.m != null)) propon(s, perfil.value?.dias_semana ?? META, perfil.value?.sesion_min ?? 60, Math.max(0, Math.min(7, entre(l, h))))
  const van = s.filter((d) => d.hecho).length, quedan = s.filter((d) => !d.hecho && !d.pasado && toca(d))
  return { l, d: s, aceptada: p?.meta != null, meta: metaDe(l), hechos: van, quedan: quedan.length, total: van + quedan.length, min: quedan.reduce((n, d) => n + d.m, 0) }
}
// Los días que hay que cumplir esa semana. Lo que se quita por malestar o dolor no cuenta en contra
export const quitados = (l) => (planDe(l)?.d ?? NADA).filter((x, i) => { const f = suma(l, i); return x?.m > 0 && f <= hoy() && ((x.e === 'no' && (x.p === 'duele' || x.p === 'malo')) || (x.e !== 'no' && maloDe(f))) && !hechos.value.some((e) => e.fecha === f && entrena(e)) }).length
export const metaDe = (l = lunes(hoy())) => { const p = planDe(l); return p?.meta != null ? Math.max(0, p.meta - quitados(l)) : perfil.value?.dias_semana ?? META }
export const diaDePlan = (f = hoy()) => { const [l, i] = sitio(f); return aceptada(l) ? laSemana(l).d[i] : null }
// Lo que hoy está puesto y aún no se ha hecho. Sin la semana aceptada no se da nada por hecho
export const tocaHoy = (f = hoy()) => { const d = diaDePlan(f); return !!d && toca(d) && !d.hecho }
export const minutosPrevistos = (f) => { const x = apunte(f); return aceptada(lunes(f)) && x?.m > 0 ? x.m : null }
// Ayer tocaba y no hay nada apuntado: se pregunta, no se da por perdido
export function sinContar(f = hoy()) { const a = suma(f, -1), d = diaDePlan(a); return d && !d.hecho && toca(d) ? d : null }

// Los huecos que quedan para pasar un entreno, del mejor al peor
export function huecos(f, si) {
  const [l, i] = sitio(f), s = laSemana(l, si).d.map((d) => d.i === i ? { ...d, e: 'no' } : d) // el que se mueve ya no cuenta como seguido
  return s.filter((d) => d.i > i && !d.pasado && !toca(d) && vale(d)).map((d) => { const n = seguidos(s, d.i); return { ...d, v: vale(d) - (n > 3 ? 3 : 0), por: porque(d, n) } }).sort((a, b) => b.v - a.v || a.i - b.i)
}
function porque(d, n) {
  let t = d.saliente ? 'Sales de noche: mejor suave' : d.t === 'libre' ? 'Tienes el día libre' : d.t === 'noche' ? 'Antes de entrar en la sala' : d.t ? 'Día de oficina' : 'No tienes nada puesto'
  if (d.fiesta) t += `, y es ${d.fiesta.nombre}`; else if (d.s.length) t += `, con ${nombreDeSalidas(d.s).toLowerCase()}`
  return n > 3 ? `${t}. Serían ${n} días seguidos` : t
}
export const dura = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ` ${r}` : ''}` : `${r} min` }
// Con menos tiempo, primero lo que más trabaja
export const corta = (m) => m >= 60 ? 'Tu tabla entera.' : m >= 45 ? 'Tu tabla, con una serie menos.' : 'Un empuje, un tirón y una pierna de tu tabla. Lo demás, si te sobra tiempo.'

// ---------- Cambiarla ----------
const limpia = (x) => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined && v !== null && v !== '' && v?.length !== 0))
const siete = (l) => Array.from({ length: 7 }, (_, i) => ({ ...(planDe(l)?.d?.[i] ?? {}) }))
const pon = async (l, plan) => guardar('semanas', { id: semanas.value[l]?.id ?? await idDe('semana' + l), lunes: l, plan })
// Cambia varios días a la vez: { fecha: cambios }. Devuelve cómo volver atrás
export async function cambia(porDia) {
  const antes = new Map()
  for (const [f, c] of Object.entries(porDia)) { const [l, i] = sitio(f); if (!antes.has(l)) antes.set(l, { era: planDe(l), d: siete(l) }); const d = antes.get(l).d; d[i] = limpia({ ...d[i], ...c }) }
  for (const [l, x] of antes) await pon(l, { ...x.era, d: x.d })
  return async () => { for (const [l, x] of antes) await pon(l, x.era) }
}
// Poner o quitar minutos antes de aceptarla deja fijos los demás días, como se ven
export async function ponMinutos(f, m) {
  const [l] = sitio(f), s = laSemana(l), fija = !s.aceptada && !planDe(l)?.d?.some((x) => x.m != null), c = fija ? Object.fromEntries(s.d.map((d) => [d.f, { m: d.m }])) : {}
  const d = s.d[sitio(f)[1]]
  c[f] = m ? { m, e: null, p: null, a: null } : s.aceptada && d.hoy && d.m ? { e: 'no' } : { m: 0, e: null, p: null, a: null }
  return cambia(c)
}
export async function acepta(l) {
  const s = laSemana(l), d = s.d.map((x) => limpia({ ...(planDe(l)?.d?.[x.i] ?? {}), m: x.m, t: x.t }))
  const era = planDe(l); await pon(l, { meta: s.total, base: s.d.map((x) => x.hecho && !x.m ? x.min : x.m), d })
  return () => pon(l, era)
}
export async function ponSalidas(f, s) { const v = await cambia({ [f]: { s: enLista(s) } }), w = await cuadraSalida(f); return async () => { await v(); await w?.() } }
// De cuánto a cuánto suele pasarse cada salida, en kcal sobre tu plan. Son estimaciones redondas: por eso se enseña el margen. Con varias, se suman
const MAS = { cena: [[250, 500], [500, 900], [900, 1400]], copas: [[150, 300], [300, 600], [600, 1000]], comida: [[300, 600], [600, 1000], [1000, 1500]], dulce: [[100, 200], [200, 400], [400, 600]] }
export const margenDe = (que, cuanto) => que.reduce(([a, b], k) => { const [x, y] = MAS[k][cuanto[k] ?? 1]; return [a + x, b + y] }, [0, 0])
// Lo apuntado en «Me voy a salir»: { que: [...], cuanto: { cena: 1 }, kcal, ya }. Lo de antes llevaba un plan solo
export function apuntada(f = hoy()) { const s = dias.value[f]?.ajuste?.salida; if (!s) return null; const que = [].concat(s.que); return { ...s, que, cuanto: typeof s.cuanto === 'object' && s.cuanto ? s.cuanto : { [que[0]]: s.cuanto ?? 1 } } }
// Si hoy ya estaba apuntado y cambian los planes, la cuenta del día cambia con ellos
export async function cuadraSalida(f) {
  const s = apuntada(f), l = salidasDe(f); if (!s) return null
  const era = dias.value[f].ajuste.salida, que = [...l, ...s.que.filter((k) => k === 'dulce')]; if (que.join() === s.que.join()) return null
  const [a, b] = margenDe(que, s.cuanto); await ponAjuste(f, { salida: que.length ? { ...s, que, kcal: (a + b) / 2 } : null }); return () => ponAjuste(f, { salida: era })
}
// Con el día en marcha, el turno se marca además en ese día
export async function ponTurno(f, t) { await cambia({ [f]: { t } }); if (f <= hoy() || dias.value[f]?.turno != null) await guardarDia(f, { turno: t ?? '' }) }

// Hoy no: se pasa a otro día o se deja pasar
export const pasa = (de, a, p) => { const d = laSemana(lunes(de)).d, x = d[entre(lunes(de), de)], y = d[entre(lunes(de), a)]; return cambia({ [de]: { e: 'no', p, a }, [a]: { m: deUno(y, x.m), e: null, p: null, a: null } }) }
export const deja = (f, p) => cambia({ [f]: { e: 'no', p, a: null } })
// Hoy sí: adelantando otro o como uno más. Si ya está hecho, con sus minutos
export const adelanta = (f, de) => { const d = laSemana(lunes(f)).d, x = d[entre(lunes(f), f)], y = d[entre(lunes(f), de)]; return cambia({ [f]: { m: x.hecho ? x.min || y.m : y.m, e: null, p: null, a: null }, [de]: { m: 0, e: null, p: null, a: null } }) }
export const suma1 = (f) => { const x = diaDePlan(f); return cambia({ [f]: { m: x.hecho ? x.min || 45 : 45, e: null, p: null, a: null } }) }
export const porVenir = (f = hoy()) => laSemana(lunes(f)).d.filter((d) => d.f > f && toca(d) && !d.hecho)
// Hecho un día que no tocaba: falta saber si adelanta otro
export const porEncajar = (f = hoy()) => { const d = diaDePlan(f); return !!d?.hecho && (!d.m || d.e === 'no') && porVenir(f).length > 0 }

const ponAjuste = (f, c) => guardarDia(f, { ajuste: { ...(dias.value[f]?.ajuste ?? {}), ...c } })
export async function estoyMalo(f = hoy()) {
  const a = dias.value[f]?.ajuste ?? {}, d = diaDePlan(f), vuelve = d && toca(d) && !d.hecho ? await deja(f, 'malo') : null
  await ponAjuste(f, { malo: true }); return async () => { await vuelve?.(); await ponAjuste(f, { malo: a.malo ?? null }) }
}
export async function yaBien(f = hoy()) {
  const d = apunte(f); if (d?.m > 0 && d.e !== 'no') await deja(f, 'malo') // vuelve todo a su sitio, sin entreno puesto hoy
  return ponAjuste(f, { malo: false })
}
