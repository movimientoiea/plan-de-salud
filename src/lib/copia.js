// La copia de seguridad de cada semana, vista desde la app: la llave, las que se han hecho y devolver lo que falte.
// Aquí solo se guarda la mitad pública de la llave, que sirve para cerrar. La que abre no se guarda en ningún sitio.
import { signal } from '@preact/signals'
import { bd, cola, guardarPerfil, nube, perfil, quien, sincronizar } from './datos.js'
import { dias, hoy, iso } from './fechas.js'
import { abrir, piezas, texto } from './llave.js'

export const copias = signal(null) // las hechas con la llave de ahora, de la última a la primera
export const laLlave = () => perfil.value?.copia?.pub ? perfil.value.copia : null
const dia = (t) => iso(new Date(t))
// La última copia de lo apuntado, y los días que han pasado desde ella (o desde que se encendió)
export const ultima = () => copias.value?.find((x) => x.que === 'datos') ?? null
export const parada = () => { const c = laLlave(); return c && copias.value ? dias(dia(ultima()?.hecha ?? c.desde), hoy()) : 0 }
export const TARDE = 10
export async function repasarCopias() {
  const c = laLlave(); if (!quien.value || !c) { copias.value = null; return }
  if (!copias.value) copias.value = (await bd.leer('kv', 'copias'))?.[c.pub.x] ?? null
  const r = await nube.from('copias').select('id,que,mes,parte,nombre,bytes,piezas,enlace,hecha').eq('llave', c.pub.x.slice(0, 12)).order('hecha', { ascending: false }).limit(60)
  if (!r.error) { copias.value = r.data; await bd.poner('kv', { [c.pub.x]: r.data }, 'copias') }
}
// Lo hecho cada día, junto
export function porDia() {
  const r = []
  for (const x of copias.value ?? []) { const f = dia(x.hecha); let d = r.find((y) => y.f === f); if (!d) r.push(d = { f, bytes: 0, fotos: 0, datos: false, enlace: null }); d.bytes += x.bytes; if (x.que === 'datos') d.datos = true; else d.fotos += x.piezas; d.enlace = x.que === 'datos' ? x.enlace ?? d.enlace : d.enlace ?? x.enlace }
  return r
}

export async function encenderCopia(pub) {
  if (!navigator.onLine) throw new Error('red')
  await guardarPerfil({ copia: { pub, desde: new Date().toISOString() } })
  for (let i = 0; i < 4 && cola.value.has('perfil'); i++) await sincronizar()
  if (cola.value.has('perfil')) throw new Error('red')
  copias.value = []
}
// Pide una copia de verdad y la abre con la llave que has pegado
export async function probarLlave(llave) {
  const r = await nube.functions.invoke('copia', { body: { accion: 'mia' } }); if (r.error) throw new Error('red')
  const q = await fetch(r.data.url); if (!q.ok) throw new Error('red')
  return JSON.parse(await texto(piezas((await abrir(await q.blob(), llave)).zip).get('datos.json')))
}

// ---------- Recuperar ----------
// De días y semanas solo hay uno por fecha
const TABLAS = { entrenos: null, medidas: null, retratos: null, dietas: null, dias: 'fecha', semanas: 'lunes', platos: null, tablas: null, preguntas: null }
const PERFIL = ['nombre', 'nacimiento', 'sexo', 'altura_cm', 'peso_kg', 'objetivo', 'cuidado', 'avisos', 'fiestas', 'camara', 'turnos', 'regla', 'salud', 'frente', 'suplementos', 'dibujos', 'rumbo', 'compra', 'cara', 'sabe']
// Se mira en la nube, que es lo que se puede perder, y no en este móvil
async function filasQueHay(t, k) { const r = []; for (let i = 0; ; i += 1000) { const { data, error } = await nube.from(t).select(k ? `id,${k}` : 'id').order('id').range(i, i + 999); if (error) throw new Error('red'); r.push(...data); if (data.length < 1000) return r } }
async function fotosQueHay() {
  const r = new Set()
  for (const c of ['', 'cuerpo/', 'dieta/', 'plato/']) for (let i = 0; ; i += 1000) { const { data, error } = await nube.storage.from('fotos').list(quien.value + (c ? '/' + c.slice(0, -1) : ''), { limit: 1000, offset: i }); if (error) throw new Error('red'); for (const x of data) if (x.id) r.add(c + x.name); if (data.length < 1000) break }
  return r
}
// Abre los archivos, de uno en uno para no llenar la memoria, y mira qué llevan y qué falta ahora en la nube.
// Si algo está en varias copias, vale lo de la más nueva
export async function mirarCopia(archivos, llave) {
  const r = { hechas: [], hay: {}, falta: {}, perfil: {}, fotos: [], faltanFotos: [], zip: null }, copias = []
  for (const a of archivos) {
    const x = await abrir(a, llave), p = piezas(x.zip); r.hechas.push(x.hecha); if (archivos.length === 1) r.zip = { nombre: a.name, zip: x.zip }
    copias.push({ a, h: x.hecha, ...(x.que === 'fotos' ? { fotos: [...p.keys()].filter((n) => n.startsWith('fotos/')).map((n) => n.slice(6)) } : { d: JSON.parse(await texto(p.get('datos.json'))) }) })
  }
  r.hechas.sort(); copias.sort((x, y) => y.h.localeCompare(x.h)); const vistas = new Set()
  for (const { a, d, fotos } of copias) {
    for (const n of fotos ?? []) if (!vistas.has(n)) { vistas.add(n); r.fotos.push({ n, a }) }
    if (!d) continue
    for (const [t, k] of Object.entries(TABLAS)) { const l = (d[t] ?? []).filter((y) => !y.borrado), ya = r.falta[t] ?? []; r.hay[t] = Math.max(r.hay[t] ?? 0, l.length); r.falta[t] = [...ya, ...l.filter((y) => !ya.some((z) => z.id === y.id || k && z[k] === y[k]))] }
    for (const k of PERFIL) if (r.perfil[k] == null && d.perfil?.[k] != null) r.perfil[k] = d.perfil[k]
  }
  if (!navigator.onLine) throw Object.assign(new Error('red'), { que: 'red' })
  await sincronizar()
  for (const [t, k] of Object.entries(TABLAS)) if (r.falta[t]?.length) { const ya = await filasQueHay(t, k), ids = new Set(ya.map((y) => y.id)), f = new Set(k ? ya.map((y) => y[k]) : []); r.falta[t] = r.falta[t].filter((y) => !ids.has(y.id) && !(k && f.has(y[k]))) }
  r.perfil = Object.fromEntries(Object.entries(r.perfil).filter(([k]) => perfil.value?.[k] == null))
  if (r.fotos.length) { const ya = await fotosQueHay(); r.faltanFotos = r.fotos.filter((y) => !ya.has(y.n)) }
  return r
}
export const cuantoFalta = (r) => Object.values(r.falta).reduce((s, l) => s + l.length, 0) + r.faltanFotos.length
// Solo añade lo que no está. Lo que hay ahora no se toca
export async function devolver(r, llave, alIr) {
  const total = cuantoFalta(r); let n = 0; const va = (k) => { n += k; alIr?.(n, total) }
  for (const [t, l] of Object.entries(r.falta)) for (let i = 0; i < l.length;) {
    let j = i, peso = 0; while (j < l.length && j - i < 200 && peso < 800_000) peso += JSON.stringify(l[j++]).length
    const q = await nube.functions.invoke('copia', { body: { accion: 'devolver', tabla: t, filas: l.slice(i, j) } }); if (q.error) throw new Error('red')
    va(j - i); i = j
  }
  for (const a of new Set(r.faltanFotos.map((y) => y.a))) {
    const p = piezas((await abrir(a, llave)).zip)
    for (const y of r.faltanFotos) if (y.a === a) { const { error } = await nube.storage.from('fotos').upload(`${quien.value}/${y.n}`, new Blob([await p.get('fotos/' + y.n)()], { type: 'image/jpeg' }), { contentType: 'image/jpeg' }); if (error && !/exist|duplicate/i.test(error.message)) throw new Error('red'); va(1) }
  }
  if (Object.keys(r.perfil).length) await guardarPerfil(r.perfil)
  await sincronizar()
}
