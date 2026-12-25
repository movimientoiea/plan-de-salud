import { deporteDe, ejercicios, mismo } from './calculo.js'
import { chocaCon } from './deportes.js'
import { dias, hoy } from './fechas.js'
import { carga, zonas } from './fuerza.js'

// ---------- Cómo responde lo que cuidas ----------
// Antes de cada entreno se pregunta por la zona que cargó el último. La primera respuesta es la que cuenta para subir o bajar;
// si no fue buena, otro día se vuelve a preguntar («luego») solo para saber cómo está hoy
const SE_HINCHA = ['la rodilla', 'el tobillo', 'el codo', 'la muñeca']
export const RESPUESTAS = (z) => [['bien', 'Igual o mejor'], ['mal', 'Más dolor'], ...(SE_HINCHA.includes(z) ? [['hinchada', 'Hinchada']] : [])]
const loHecho = (e) => { const l = ejercicios(e), m = l.filter((x) => x.hecho); return m.length ? m : l }
const deAntes = (hechos, id, dia) => hechos.filter((e) => e.id !== id && e.fecha <= dia).sort((a, b) => b.fecha.localeCompare(a.fecha))
const ultima = (r) => r?.luego ?? r?.r
export function comoVa(hechos, cuidado, { id, dia = hoy() } = {}) {
  const l = deAntes(hechos, id, dia)
  return zonas(cuidado).flatMap((zona) => {
    const suyos = l.filter((e) => e.tipo === 'deporte' ? chocaCon(deporteDe(e), zona.z) : loHecho(e).some((x) => carga(zona, x))), e = suyos[0]; if (!e || dias(e.fecha, dia) > 14) return []
    const r = e.respuesta?.[zona.z], pregunta = !r || (ultima(r) !== 'bien' && r.dia < dia), peores = suyos.slice(0, 3).filter((y) => y.respuesta?.[zona.z] && y.respuesta[zona.z].r !== 'bien').length
    return [{ zona, z: zona.z, e, pregunta, otra: !!r, hoy: pregunta ? null : ultima(r), fisio: peores === 3 }]
  })
}
export const responde = (r, v, dia = hoy()) => r ? { ...r, luego: v, dia } : { r: v, dia }

// ---------- Subir poco a poco ----------
// Solo segundos, repeticiones o series: los kilos de lo que cuidas no los sube la app. Una vez por semana como mucho,
// y solo si las veces que lo has hecho así has respondido bien. Si una sentó mal, se baja
const partes = (reps) => { const m = /^(\d+)(?!\s*[-–\d])(.*)$/.exec(String(reps ?? '').trim()); return m ? { n: Number(m[1]), cola: m[2], s: /^\s*s(eg\S*)?\b/.test(m[2]) } : null }
export function sube({ series, reps }) {
  const p = partes(reps); if (!p) return null
  const tope = p.s ? 45 : 15, paso = p.s ? 5 : 2
  if (p.n < tope) return { series, reps: `${Math.min(tope, p.n + paso)}${p.cola}` }
  return (series || 1) < 4 ? { series: (series || 1) + 1, reps } : null
}
export function baja({ series, reps }) {
  const p = partes(reps); if (!p) return null
  const suelo = p.s ? 10 : 5; return p.n > suelo ? { series, reps: `${Math.max(suelo, p.n - (p.s ? 5 : 2))}${p.cola}` } : null
}
export function nivel(hechos, x, cuidado, { id, dia = hoy() } = {}) {
  const veces = deAntes(hechos, id, dia).flatMap((e) => { const y = loHecho(e).find((v) => mismo(v.nombre) === mismo(x.nombre) && v.reps); return y ? [{ e, y }] : [] }); if (!veces.length) return null
  const base = { series: veces[0].y.series ?? null, reps: veces[0].y.reps }, zz = zonas(cuidado).filter((z) => carga(z, x)), dice = (e) => zz.map((z) => e.respuesta?.[z.z]?.r)
  if (dice(veces[0].e).some((r) => r && r !== 'bien')) { const b = baja(base); return { ...(b ?? base), por: b ? 'Baja un poco: la última vez sentó mal' : 'Igual: la última vez sentó mal' } }
  let n = 0; while (n < veces.length && (veces[n].y.series ?? null) === base.series && veces[n].y.reps === base.reps) n++
  const asi = veces.slice(0, n), bien = zz.length > 0 && asi.length > 1 && asi.every((v) => dice(v.e).every((r) => r === 'bien'))
  if (!bien || dias(asi.at(-1).e.fecha, dia) < 7) return { ...base, por: 'Igual que la última vez' }
  const s = sube(base); return s ? { ...s, por: 'Sube un poco: llevas una semana respondiendo bien' } : { ...base, por: 'Estás arriba: el siguiente paso, con tu fisio' }
}
