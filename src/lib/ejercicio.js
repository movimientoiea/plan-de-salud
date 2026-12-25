// Qué dibujo le toca a cada ejercicio. El catálogo pesa: se trae la primera vez que hace falta y queda en el móvil para usarlo sin cobertura.
// Un nombre que vale para varios nunca se decide por la persona: se le enseñan, elige, y se recuerda solo para ella (perfil.dibujos).
import { signal } from '@preact/signals'
import { avisaDibujo, guardarPerfil, hechos, perfil } from './datos.js'
import { ultimoPeso } from './calculo.js'
import { llevaPeso } from './tabla.js'

export const D = signal(null)
let viene = null
export const trae = () => { viene ??= import('./dibujos.js').then((m) => { D.value = m }).catch((e) => { viene = null; console.error('dibujos', e?.message) }); return viene }

const suyos = () => perfil.value?.dibujos ?? {}
const mapa = () => Object.fromEntries(Object.entries(suyos()).filter(([, v]) => v?.c).map(([f, v]) => [f, v.c]))
// Con peso y sin peso puede ser otro: «Sentadilla» a secas no es la de barra
const kilosDe = (x) => llevaPeso(x) ? x.kg || ultimoPeso(hechos.value, x.nombre)?.kg || 0 : 0
const datosDe = (x) => ({ musculos: x.musculos ?? [], kilos: kilosDe(x), mios: mapa() })
export const firmaDe = (x) => D.value.firmaDe(x.nombre, { kilos: kilosDe(x) })
// { clave } si está claro; { opciones } si hay que elegir; { falta } si ya dijo que no está
export function cualEs(x) {
  if (!D.value) return null
  const r = D.value.pregunta(x.nombre, datosDe(x)); if (r.clave && D.value.EJERCICIOS[r.clave]) return { clave: r.clave, opciones: [] }
  const m = suyos()[firmaDe(x)]; return m && !m.c ? { clave: null, opciones: [], falta: true } : { clave: null, pregunta: r.pregunta, opciones: r.opciones }
}
const TOPE = 300
const pon = (x, c) => { const f = firmaDe(x); if (!f) return; const { [f]: _, ...resto } = suyos(); return guardarPerfil({ dibujos: Object.fromEntries([...Object.entries(resto), [f, { c, n: x.nombre.slice(0, 60) }]].slice(-TOPE)) }) }
export async function elige(x, clave) { const antes = cualEs(x)?.clave; await pon(x, clave); if (antes && antes !== clave) avisaDibujo({ tipo: 'cambiado', nombre: x.nombre, clave: antes, elegida: clave }) }
export async function noEsta(x, zona, cosa) { const antes = cualEs(x)?.clave ?? null; await pon(x, null); avisaDibujo({ tipo: 'no_esta', nombre: x.nombre, clave: antes, zona, cosa: cosa || null }) }
export const MOTIVOS = [['tecnica', 'No se hace así'], ['confuso', 'No se entiende'], ['falta', 'Le falta algo']]
export const estaMal = (x, clave, motivo) => avisaDibujo({ tipo: 'dibujo_mal', nombre: x.nombre, clave, motivo })
export const olvida = (f) => { const { [f]: _, ...resto } = suyos(); return guardarPerfil({ dibujos: resto }) }
export const recordados = () => Object.entries(suyos()).map(([f, v]) => ({ f, ...v })).reverse()
export const recupera = (dibujos) => guardarPerfil({ dibujos })
