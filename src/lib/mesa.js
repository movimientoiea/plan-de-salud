// «La semana en la mesa»: reparte las opciones de tu dieta en siete días, según tus turnos, y de ahí sale la compra. No cambia nada de la dieta: solo elige entre lo que ya pone.
// Va en perfil.turnos.mesa, muy corto: { '2027-02-10': { t: 'noche', o: '021' } }, una cifra por comida con la opción elegida
import { busca } from './alimentos.js'
import { mismo } from './calculo.js'
import { dias, guardarDia, guardarPerfil, perfil, primeraBajada } from './datos.js'
import { hoy, suma } from './fechas.js'
import { ponTurno, turnoFijo } from './plan.js'
import { cuentas, limpio } from '../pantallas/comida.jsx'
import { horasDe, min, valeHora } from './turno.js'
import { papelMenu } from './eventos.js'
import { medidasDe, paraComprar } from './medidas-caseras.js'
import { enEnvases } from './envases.js'
import { enva } from './compra.js'

const guardada = (f) => perfil.value?.turnos?.mesa?.[f] ?? null
// La opción que tocaba esa comida, si ese día se decidió en la mesa
// «m» es el menú de ese día: si luego se come con otro, lo decidido ya no vale
export const opDeMesa = (f, i, m = 0) => { const g = guardada(f), n = parseInt(g?.o?.[i], 36); return g && (g.m ?? 0) === m && Number.isInteger(n) ? n : null }

export const PASILLOS = ['Fruta y verdura', 'Carnicería', 'Pescadería', 'Frío', 'Despensa']
export function pasillo(n) {
  const c = busca(n)?.c, t = mismo(n)
  if (c === 'verdura' || c === 'fruta' || /patata|boniato|aguacate/.test(t)) return 0
  if (/al natural|en lata|en conserva|polvo|whey/.test(t)) return 4
  if (/merluza|bacalao|lubina|dorada|salmon|pez|emperador|atun|sardina|calamar|sepia|gamba|langostino|mejillon|pescado|trucha|rape/.test(t)) return 2
  if (c === 'lacteo' || /huevo|clara|fiambre|jamon|tofu|lonchas|tortilla (?!de trigo)/.test(t)) return 3
  return c === 'proteina' ? 1 : 4
}
const come = (o) => o.alimentos.map((x) => x.n)
// Lo que aguanta en un táper: todo menos el pescado. Lo rápido: conserva, huevo, fiambre o pan
const viaja = (o) => !come(o).some((n) => pasillo(n) === 2), rapida = (o) => come(o).some((n) => /cocid|lata|natural|huevo|tortilla|fiambre|jamon|pan\b/.test(mismo(n)))
const enSala = (c, t) => { if (t !== 'dia' && t !== 'noche') return false; const h = horasDe(t), m = valeHora(c.hora) ? min(c.hora) : null; return m != null && (t === 'dia' ? m >= min(h.de) && m < min(h.a) : m >= min(h.de)) }

// Siete días desde hoy. Lo decidido se respeta; lo demás se propone, repitiendo lo menos posible
export function laMesa(dia = hoy()) {
  const veces = {}
  return Array.from({ length: 7 }, (_, i) => suma(dia, i)).map((f) => {
    const { comidas, menu, d } = cuentas(f), im = Math.max(0, d?.menus?.indexOf(menu) ?? 0), t = turnoFijo(f)
    const l = comidas.map((c, i) => {
      const clave = `${menu?.nombre}|${c.nombre}`, v = veces[clave] ??= {}, fija = c.hecha || c.r.op != null ? c.op : opDeMesa(f, i, im)
      const nota = (o, k) => (v[k] ?? 0) * 2 + (v.ultima === k ? 1 : 0) + (enSala(c, t) && !viaja(o) ? 3 : 0) + (t === 'oficina' && /comida|almuerzo/i.test(c.nombre) && !rapida(o) ? 1 : 0)
      const op = Math.max(0, Math.min(c.opciones.length - 1, fija ?? c.opciones.map((o, k) => [nota(o, k), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]?.[1] ?? 0))
      v[op] = (v[op] ?? 0) + 1; v.ultima = op
      return { ...c, op, o: c.opciones[op] ?? { alimentos: [] }, al: c.r.alimentos && op === c.op ? c.r.alimentos : c.opciones[op]?.alimentos ?? [], sala: enSala(c, t), fuera: c.deFuera }
    })
    return { f, t, l, m: im, papel: papelMenu(menu), puesta: guardada(f)?.o?.length >= l.length }
  })
}
const guarda = (m) => guardarPerfil({ turnos: { ...perfil.value?.turnos, mesa: Object.fromEntries(m.map((d) => [d.f, { ...(d.t ? { t: d.t } : {}), ...(d.m ? { m: d.m } : {}), o: d.l.map((c) => c.op.toString(36)).join('') }])) } })
export const meVale = () => guarda(laMesa())
export const quitaMesa = () => { const { mesa: _, ...t } = perfil.value?.turnos ?? {}; return guardarPerfil({ turnos: t }) }
export function cambiaMesa(f, i, op) { return guarda(laMesa().map((d) => d.f === f ? { ...d, l: d.l.map((c, j) => j === i ? { ...c, op } : c) } : d)) }
// Con otro turno, ese día se vuelve a repartir; los demás se quedan
export async function cambiaTurno(f, t) { await ponTurno(f, t); if (guardada(f)) return turnoMesa(f, t) }
// Lo mismo con varios días a la vez. Devuelve cómo volver atrás
export async function mesaCon(fechas) {
  const antes = perfil.value?.turnos, l = fechas.filter(guardada); for (const f of l) await turnoMesa(f, turnoFijo(f))
  return () => l.length ? guardarPerfil({ turnos: { ...perfil.value?.turnos, mesa: antes.mesa } }) : null
}
async function turnoMesa(f, t) {
  const m = laMesa(), v = perfil.value?.turnos
  await guardarPerfil({ turnos: { ...v, mesa: { ...Object.fromEntries(m.filter((d) => d.f !== f && d.puesta).map((d) => [d.f, v.mesa[d.f]])), [f]: { ...(t ? { t } : {}), o: '' } } } })
  return meVale()
}

// El turno previsto se pone solo al llegar el día. Si ya se tocó algo, también quitarlo, no se cambia
export function aplicaTurno(f = hoy()) { const t = turnoFijo(f); if (t && primeraBajada.value && dias.value[f]?.turno == null) return guardarDia(f, { turno: t }) }

// La compra: lo que falta por comer en esos siete días, sumado y por pasillos
export function laCompra(m = laMesa()) {
  const tot = {}
  for (const d of m) for (const c of d.l) if (!c.hecha && !c.fiesta && !c.fuera) for (const x of c.al) { const n = limpio(x.n); if (!x.gr || /^(agua|sal\b|especias|hielo)/i.test(n)) continue; const k = mismo(n); (tot[k] ??= { k, n, gr: 0, p: pasillo(n) }).gr += x.gr }
  return Object.values(tot).sort((a, b) => a.p - b.p || a.n.localeCompare(b.n, 'es'))
}
// Lo que pesa lo suyo (su rebanada, su yogur), si lo ha corregido: { 'pan-molde': 40 }
export const pesos = () => perfil.value?.turnos?.pesos ?? {}
export const ponPeso = (id, g) => { const { [id]: _, ...l } = pesos(); return guardarPerfil({ turnos: { ...perfil.value?.turnos, pesos: g ? { ...l, [id]: g } : l } }) }
// En lo que se coge de la estantería. La carne, el pescado y la verdura, en gramos o kilos
const envase = (x) => { const m = medidasDe(x.n, pesos())[0]; return enEnvases(x.n, x.gr, { propios: enva(perfil.value?.compra), pieza: m?.g }) }
export const lleva = (x) => envase(x)?.t ?? paraComprar(x.n, x.gr, pesos()) ?? enGramos(x)
// Lo que hace falta de verdad, si el envase trae otra cosa. Si con menos de medio basta, puede que aún quede en casa
export const hace = (x) => { const e = envase(x); if (!e || Math.abs(e.hay - e.hace) < 1) return; return `Te ${e.u && e.hace === 1 ? 'hace' : 'hacen'} falta ${e.u ? e.hace : enGramos(x)}${!e.u && e.hace <= e.hay / 2 ? ': mira si te queda' : ''}` }
const enGramos = (x) => x.gr >= 1000 ? `${(Math.round(x.gr / 100) / 10).toLocaleString('es-ES')} kg` : `${Math.round(x.gr)} g`
// Lo ya cogido se queda en este móvil y se olvida a la semana
const K = 'plan-cogido'
export const cogido = () => { try { const x = JSON.parse(localStorage.getItem(K)); return x && x.f >= suma(hoy(), -6) ? x.l : [] } catch { return [] } }
export const ponCogido = (l) => localStorage.setItem(K, JSON.stringify({ f: hoy(), l }))
