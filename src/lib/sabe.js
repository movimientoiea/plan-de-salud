// «Lo que sé de ti»: una lista corta que solo crece si dices que sí. Va en tu perfil y la IA la lee para no aconsejarte a ciegas
import { guardarPerfil, perfil } from './datos.js'
import { hoy } from './fechas.js'

export const CABEN = 12, LARGO = 140
const NOES = 20 // de lo que dijiste que no, solo lo último: para no volver a proponértelo
const todo = () => Array.isArray(perfil.value?.sabe) ? perfil.value.sabe : []
const guarda = (l) => { const si = l.filter((x) => x.si).slice(-CABEN), no = l.filter((x) => !x.si).slice(-NOES); return guardarPerfil({ sabe: [...si, ...no] }) }
export const sabido = () => todo().filter((x) => x.si)
export const lleno = () => sabido().length >= CABEN
// l: el lunes de la semana del informe que lo propuso. Sin él, lo has escrito tú
export const contestado = (l) => todo().find((x) => x.l === l) ?? null
export const apunta = (dice, si = true, l) => guarda([...todo().filter((x) => !l || x.l !== l), { id: crypto.randomUUID().slice(0, 8), dice: dice.replace(/\s+/g, ' ').trim().slice(0, LARGO), si, f: hoy(), ...(l ? { l } : {}) }])
// Borrar es borrar: la frase desaparece. Si la propuso un informe, solo queda que ya contestaste esa semana
export const borra = (id) => guarda(todo().flatMap((x) => x.id !== id ? [x] : x.l ? [{ id, l: x.l, si: false, f: x.f }] : []))
export const vuelve = (x) => guarda([...todo().filter((y) => y.id !== x.id), x])
