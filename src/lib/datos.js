// Todo se guarda primero en el móvil y se sube cuando hay cobertura. La nube es la copia y quien habla con la IA.
import { createClient } from '@supabase/supabase-js'
import { signal, computed } from '@preact/signals'
import { calorias } from './calculo.js'
import { juntaOpciones } from './tabla.js'
import { correccion, corrige } from './camara.js'
import { hoy } from './fechas.js'

export const nube = createClient(__NUBE__, __CLAVE__, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'plan-sesion' },
})

const TABLAS = ['entrenos', 'medidas', 'retratos', 'dietas', 'dias', 'semanas', 'platos', 'salud', 'tablas', 'preguntas']
// ---------- Base de datos del móvil ----------
const abierta = new Promise((ok, mal) => {
  const r = indexedDB.open('plan-de-salud', 9)
  r.onupgradeneeded = () => {
    const d = r.result, crea = (n, o) => d.objectStoreNames.contains(n) || d.createObjectStore(n, o)
    for (const t of TABLAS) crea(t, { keyPath: 'id' })
    crea('mejoras', { keyPath: 'id' }); crea('cola', { keyPath: 'clave' }); crea('fotos'); crea('kv')
  }
  // Si se abre una versión más nueva en otra ventana, esta suelta la base para no bloquearla
  r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result) }; r.onerror = () => mal(r.error)
})
const op = async (s, modo, f) => { const d = await abierta; return new Promise((ok, mal) => { const t = d.transaction(s, modo), q = f(t.objectStore(s)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => mal(t.error) }) }
export const bd = {
  leer: (s, k) => op(s, 'readonly', (o) => o.get(k)),
  todos: (s) => op(s, 'readonly', (o) => o.getAll()),
  poner: (s, v, k) => op(s, 'readwrite', (o) => k === undefined ? o.put(v) : o.put(v, k)),
  quitar: (s, k) => op(s, 'readwrite', (o) => o.delete(k)),
  vaciar: (s) => op(s, 'readwrite', (o) => o.clear()),
}

// ---------- Estado ----------
export const listo = signal(false)
export const quien = signal(localStorage.getItem('plan-quien'))
export const correo = signal(localStorage.getItem('plan-correo') || '')
export const perfil = signal(null)
export const todos = signal([])
export const todasMedidas = signal([])
export const todosRetratos = signal([])
export const todasDietas = signal([])
export const todosDias = signal([])
export const todasSemanas = signal([])
export const todosPlatos = signal([])
export const todaSalud = signal([])
export const todasTablas = signal([])
export const todasPreguntas = signal([])
export const todasMejoras = signal([])
export const cola = signal(new Set())
export const sinc = signal('bien') // bien · subiendo · sinred · error
export const ia = signal(null) // { clave, gastado, tope }
export const toast = signal(null)
// Cuántas veces ha terminado de bajar en esta visita: lo que dependa de tenerlo todo al día espera a que cambie
export const bajadas = signal(0)
export const primeraBajada = signal(!!localStorage.getItem('plan-bajado'))

const porFecha = (a, b) => b.fecha.localeCompare(a.fecha) || String(b.creado || '').localeCompare(String(a.creado || ''))
export const entrenos = computed(() => todos.value.filter((e) => !e.borrado).sort(porFecha))
export const hechos = computed(() => entrenos.value.filter((e) => e.fase === 'hecho'))
export const aMedias = computed(() => entrenos.value.filter((e) => e.fase !== 'hecho'))
export const medidas = computed(() => todasMedidas.value.filter((m) => !m.borrado).sort(porFecha))
export const dietas = computed(() => todasDietas.value.filter((d) => !d.borrado).sort((a, b) => String(b.desde || '').localeCompare(String(a.desde || '')) || String(b.creado || '').localeCompare(String(a.creado || ''))))
export const dieta = computed(() => dietas.value.find((d) => d.activa) ?? null)
export const dias = computed(() => Object.fromEntries(todosDias.value.map((d) => [d.fecha, d])))
// Las semanas, por su lunes
export const semanas = computed(() => Object.fromEntries(todasSemanas.value.filter((x) => !x.borrado).map((x) => [x.lunes, x])))
export const platos = computed(() => todosPlatos.value.filter((x) => !x.borrado).sort(porFecha))
// Las tablas de entreno guardadas, para repetirlas
export const tablas = computed(() => todasTablas.value.filter((x) => !x.borrado).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')))
// Lo que le has preguntado a Aplomo, lo último primero
export const preguntas = computed(() => todasPreguntas.value.filter((x) => !x.borrado).sort((a, b) => String(b.creado || '').localeCompare(String(a.creado || ''))))
export const retratos = computed(() => todosRetratos.value.filter((m) => !m.borrado).sort(porFecha))
export const avisar = (texto, accion, hacer) => { const id = Date.now(); toast.value = { id, texto, accion, hacer }; setTimeout(() => { if (toast.value?.id === id) toast.value = null }, accion ? 7000 : 3500) }

// ---------- Lo que escribe la app (lo demás es del servidor) ----------
const CAMPOS = {
  perfil: ['nombre', 'nacimiento', 'sexo', 'altura_cm', 'peso_kg', 'sesion_min', 'calentamiento_min', 'dias_semana', 'objetivo', 'cuidado', 'avisos', 'fiestas', 'camara', 'copia', 'turnos', 'regla', 'salud', 'frente', 'suplementos', 'dibujos', 'rumbo', 'compra', 'cara', 'sabe'],
  entrenos: ['id', 'fecha', 'empezado', 'tabla_desde', 'titulo', 'tipo', 'bloques', 'texto', 'calentamiento_min', 'tabla_min', 'esfuerzo', 'peso_kg', 'kcal', 'kcal_reloj', 'nota', 'fase', 'tiene_foto', 'leida', 'respuesta', 'deporte', 'km', 'cuenta', 'borrado'],
  medidas: ['id', 'fecha', 'kg', 'grasa', 'cintura', 'pecho', 'cadera', 'cuello', 'brazo_i', 'brazo_d', 'muslo_i', 'muslo_d', 'hombros', 'antebrazo_i', 'antebrazo_d', 'gemelo_i', 'gemelo_d', 'origen', 'borrado'],
  retratos: ['id', 'fecha', 'pose', 'ancho', 'alto', 'borrado'],
  dietas: ['id', 'nombre', 'desde', 'hasta', 'activa', 'menus', 'suplementos', 'nota', 'capturas', 'leida', 'borrado'],
  dias: ['id', 'fecha', 'menu', 'comidas', 'extras', 'antojos', 'suplementos', 'agua', 'sueno', 'pasos', 'animo', 'energia', 'hambre', 'nota', 'fiesta', 'turno', 'frente', 'estres', 'ajuste', 'borrado'],
  semanas: ['id', 'lunes', 'resumen', 'plan', 'borrado'],
  platos: ['id', 'fecha', 'hora', 'comida', 'fotos', 'nota', 'titulo', 'items', 'kcal', 'p', 'h', 'g', 'leida', 'apuntado', 'antes', 'elegida', 'contexto', 'afina', 'real', 'ajuste', 'borrado'],
  tablas: ['id', 'nombre', 'tipo', 'bloques', 'borrado'],
  preguntas: ['id', 'fecha', 'hora', 'texto', 'previa', 'contexto', 'borrado'],
  salud: [], // solo la escribe el servidor, con lo que manda el atajo del iPhone
}
const elegir = (o, ks) => Object.fromEntries(ks.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]))
const senal = { entrenos: todos, medidas: todasMedidas, retratos: todosRetratos, dietas: todasDietas, dias: todosDias, semanas: todasSemanas, platos: todosPlatos, salud: todaSalud, tablas: todasTablas, preguntas: todasPreguntas }
const meter = (t, fila) => { const s = senal[t], hay = s.value.some((x) => x.id === fila.id); s.value = hay ? s.value.map((x) => x.id === fila.id ? fila : x) : [...s.value, fila] }

// La marca de «pendiente de subir» se pone en el mismo instante en que tocas algo, antes de guardar nada:
// así, lo que esté bajando en ese momento no puede pisar tu cambio
const marcar = (clave) => { if (!cola.value.has(clave)) cola.value = new Set([...cola.value, clave]) }
// El cambio y su sitio en la cola se guardan a la vez: o los dos o ninguno, aunque cierres la app en ese momento
async function encolar(clave, tabla, fila) {
  marcar(clave)
  const d = await abierta
  await new Promise((ok, mal) => {
    const t = d.transaction(tabla ? [tabla, 'cola'] : ['cola'], 'readwrite'), q = t.objectStore('cola'), ya = q.get(clave)
    if (tabla) t.objectStore(tabla).put(fila)
    ya.onsuccess = () => q.put({ clave, orden: ya.result?.orden ?? Date.now(), fallos: 0 })
    t.oncomplete = ok; t.onerror = t.onabort = () => mal(t.error)
  })
}
const desencolar = async (clave) => { const c = new Set(cola.value); c.delete(clave); cola.value = c; await bd.quitar('cola', clave) }

export async function guardar(tabla, cambios) {
  marcar(`${tabla}:${cambios.id}`)
  const viejo = senal[tabla].value.find((x) => x.id === cambios.id)
  const fila = { borrado: false, creado: new Date().toISOString(), ...viejo, ...cambios, _rev: (viejo?._rev ?? 0) + 1 }
  meter(tabla, fila)
  await encolar(`${tabla}:${fila.id}`, tabla, fila)
  sincronizar()
  return fila
}
export async function guardarPerfil(cambios) {
  marcar('perfil')
  perfil.value = { sesion_min: 60, calentamiento_min: 10, dias_semana: 3, tope_ia_usd: 10, ...perfil.value, ...cambios }
  await bd.poner('kv', perfil.value, 'perfil')
  await encolar('perfil')
  sincronizar()
}

// ---------- Entrenos ----------
export async function nuevoEntreno({ foto, texto, base, fecha = hoy() } = {}) {
  const id = crypto.randomUUID()
  if (foto) await bd.poner('fotos', foto, id)
  const e = await guardar('entrenos', {
    id, fecha, fase: 'borrador', titulo: base?.titulo ?? '', tipo: base?.tipo ?? 'fuerza', bloques: base ? structuredClone(base.bloques) : [],
    leida: !!base, tiene_foto: !!foto, texto: texto ?? null, empezado: null, tabla_desde: null, calentamiento_min: null, tabla_min: null, esfuerzo: null, kcal: null, kcal_reloj: null, nota: null, peso_kg: null,
  })
  if (foto) await encolar(`foto:${id}`)
  if (foto || texto) await pedirIA('leer', id)
  return e
}
export async function pedirIA(accion, id) {
  marcar(`${accion}:${id}`)
  const col = accion === 'leer' ? 'lectura' : 'analisis', e = todos.value.find((x) => x.id === id)
  if (e) { const f = { ...e, [`${col}_estado`]: 'leyendo', [`${col}_error`]: null, [`${col}_desde`]: new Date().toISOString() }; meter('entrenos', f); await bd.poner('entrenos', f) }
  await encolar(`${accion}:${id}`)
  sincronizar()
}
export async function cambiarFoto(id, foto) {
  await bd.poner('fotos', foto, id)
  await guardar('entrenos', { id, tiene_foto: true, leida: false })
  await encolar(`foto:${id}`)
  await pedirIA('leer', id)
}
export async function cerrarEntreno(id, c) {
  const peso_kg = c.peso_kg ?? perfil.value?.peso_kg ?? null
  const k = calorias({ ...c, peso_kg })
  await guardar('entrenos', { ...c, id, peso_kg, kcal: k?.kcal ?? null, fase: 'hecho' })
  await pedirIA('analizar', id)
}
// Un paseo se guarda ya hecho, y sin pedir nada a la IA
export function guardarPaseo({ id, fecha, minutos, esfuerzo, peso_kg }) {
  const kg = peso_kg ?? perfil.value?.peso_kg ?? null, c = { fecha, tabla_min: minutos, calentamiento_min: 0, esfuerzo, peso_kg: kg, kcal: calorias({ tipo: 'andar', esfuerzo, tabla_min: minutos, peso_kg: kg })?.kcal ?? null }
  return guardar('entrenos', id ? { id, ...c } : { id: crypto.randomUUID(), fase: 'hecho', titulo: 'Paseo', tipo: 'andar', bloques: [], leida: true, tiene_foto: false, texto: null, empezado: null, tabla_desde: null, kcal_reloj: null, nota: null, ...c })
}
// Un deporte, igual: ya hecho y sin IA. «cuenta» dice si gasta uno de tus días de la semana
export function guardarDeporte({ id, fecha, deporte, titulo, minutos, esfuerzo, km = null, cuenta, nota = null, peso_kg }) {
  const kg = peso_kg ?? perfil.value?.peso_kg ?? null, c = { fecha, deporte, titulo, tabla_min: minutos, calentamiento_min: 0, esfuerzo, km, cuenta, nota, peso_kg: kg, kcal: calorias({ tipo: 'deporte', deporte, esfuerzo, tabla_min: minutos, peso_kg: kg, km })?.kcal ?? null }
  return guardar('entrenos', id ? { id, ...c } : { id: crypto.randomUUID(), fase: 'hecho', tipo: 'deporte', bloques: [], leida: true, tiene_foto: false, texto: null, empezado: null, tabla_desde: null, kcal_reloj: null, ...c })
}
export async function guardarMedida(m) {
  const fila = await guardar('medidas', m)
  const ultima = medidas.value.find((x) => x.kg)
  if (ultima && ultima.kg !== perfil.value?.peso_kg) await guardarPerfil({ peso_kg: ultima.kg })
  return fila
}
const bajando = new Map()
function traerFoto(id) {
  if (bajando.has(id)) return bajando.get(id)
  const p = (async () => {
    const b = await bd.leer('fotos', id); if (b) return b
    const { data } = await nube.storage.from('fotos').download(`${quien.value}/${id}.jpg`)
    if (data) await bd.poner('fotos', data, id)
    return data ?? null
  })().finally(() => bajando.delete(id))
  bajando.set(id, p); return p
}
export const fotoDe = async (e) => (await bd.leer('fotos', e.id)) ?? (e.tiene_foto ? traerFoto(e.id) : null)
export const retratoDe = (id, mini) => traerFoto(`cuerpo/${id}${mini ? '-m' : ''}`)
export async function guardarRetrato({ fecha, pose, foto, mini, ancho, alto }) {
  const id = crypto.randomUUID()
  await bd.poner('fotos', foto, `cuerpo/${id}`); await bd.poner('fotos', mini, `cuerpo/${id}-m`)
  await encolar(`retrato:${id}`)
  return guardar('retratos', { id, fecha, pose, ancho, alto })
}

// La foto de perfil. Cada una lleva su nombre: así otro aparato sabe que ha cambiado y nunca enseña la de antes
export const caraDe = (v) => v ? traerFoto(v) : null
export async function guardarCara(foto) {
  const antes = perfil.value?.cara, v = `perfil-${Date.now()}`
  await bd.poner('fotos', foto, v); await encolar(`cara:${v}`); await guardarPerfil({ cara: v }); if (antes) await olvidarCara(antes)
}
export async function quitarCara() { const v = perfil.value?.cara; if (!v) return; await guardarPerfil({ cara: null }); await olvidarCara(v) }
async function olvidarCara(v) { await desencolar(`cara:${v}`); await bd.quitar('fotos', v); await encolar(`sincara:${v}`); sincronizar() }

// ---------- Subir y bajar ----------
class SinRed extends Error {}
const deRed = (e, estado) => estado === 0 || e?.name === 'AuthRetryableFetchError' || e?.name === 'StorageUnknownError' || e?.name === 'FunctionsFetchError' || /failed to fetch|load failed|network|fetch failed|timeout/i.test(e?.message ?? '')
function mirar({ error, status }) {
  if (!error) return
  if (deRed(error, status) || status >= 500 || status === 429) throw new SinRed(error.message)
  throw Object.assign(new Error(error.message), { estado: status })
}
async function hacer(clave) {
  const [que, id] = clave.split(':')
  if (que === 'perfil') {
    const foto = JSON.stringify(perfil.value)
    mirar(await nube.from('perfil').upsert({ user_id: quien.value, ...elegir(perfil.value, CAMPOS.perfil) }, { onConflict: 'user_id' }))
    if (JSON.stringify(perfil.value) === foto) await desencolar(clave)
  } else if (TABLAS.includes(que)) {
    const fila = await bd.leer(que, id)
    if (fila) mirar(await nube.from(que).upsert(elegir(fila, CAMPOS[que]), { onConflict: 'id' }))
    const m = senal[que].value.find((x) => x.id === id)
    if (!fila || !m || m._rev === fila._rev) await desencolar(clave)
  } else if (que === 'dibujo') { await subirAvisoDibujo(id); await desencolar(clave)
  } else if (que === 'mejora' || que === 'vistamejora' || que === 'borramejora') { await subirMejora(que, id); await desencolar(clave)
  } else if (que === 'foto' || que === 'cara') { await subirFoto(id); await desencolar(clave)
  } else if (que === 'sincara') { const r = await nube.storage.from('fotos').remove([`${quien.value}/${id}.jpg`]); mirar({ error: r.error, status: Number(r.error?.statusCode ?? 0) || (r.error && !deRed(r.error) ? 400 : 0) }); await desencolar(clave)
  } else if (que === 'fplato') { await subirFoto(`plato/${id}`); await desencolar(clave)
  } else if (que === 'captura') { await subirFoto(`dieta/${id}`); await desencolar(clave)
  } else if (que === 'retrato') { await subirFoto(`cuerpo/${id}-m`); await subirFoto(`cuerpo/${id}`); await desencolar(clave)
  } else {
    // Si aún se está leyendo la tabla, el análisis espera a tenerla
    if (que === 'analizar') { const e = todos.value.find((x) => x.id === id); if (e && pensando(e, 'lectura')) { vigilar(id); return } }
    const r = await nube.functions.invoke('ia', { body: { accion: que, id } })
    if (r.error) { const st = r.error.context?.status ?? 0; mirar({ error: r.error, status: st }) }
    await desencolar(clave)
    if (que === 'dieta') vigilarFila('dietas', 'lectura', id); else if (que === 'semana') vigilarFila('semanas', 'informe', id); else if (que === 'plato' || que === 'consulta') vigilarFila('platos', 'lectura', id); else if (que === 'pregunta') vigilarFila('preguntas', 'respuesta', id); else vigilar(id)
  }
}
async function subirFoto(id) {
  const b = await bd.leer('fotos', id); if (!b) return
  const r = await nube.storage.from('fotos').upload(`${quien.value}/${id}.jpg`, b, { upsert: true, contentType: 'image/jpeg' })
  mirar({ error: r.error, status: Number(r.error?.statusCode ?? r.error?.status ?? 0) || (r.error && !deRed(r.error) ? 400 : 0) })
}
let corriendo = null, otra = false
export function sincronizar() {
  if (corriendo) { otra = true; return corriendo }
  corriendo = vuelta().finally(() => { corriendo = null; if (otra) { otra = false; sincronizar() } })
  return corriendo
}
async function vuelta() {
  if (!quien.value || !listo.value) return
  if (!navigator.onLine) { sinc.value = 'sinred'; return }
  sinc.value = 'subiendo'
  let mal = false
  try {
    const { data } = await nube.auth.getSession()
    if (!data.session) throw new SinRed('sesion')
    const turno = (t) => ['cara', 'perfil', 'sincara', 'medidas', 'dias', 'platos', 'fplato', 'plato', 'consulta', 'preguntas', 'tablas', 'entrenos', 'foto', 'leer', 'dietas', 'captura', 'dieta', 'analizar', 'semanas', 'semana', 'pregunta', 'retratos', 'retrato', 'mejora', 'vistamejora', 'borramejora', 'dibujo'].indexOf(t.clave.split(':')[0])
    const tareas = (await bd.todos('cola')).sort((a, b) => turno(a) - turno(b) || a.orden - b.orden)
    for (const t of tareas) {
      try { await hacer(t.clave) } catch (e) {
        if (e instanceof SinRed) throw e
        console.error('subir', t.clave, e.estado, e.message)
        mal = true
        if (t.fallos >= 4 && /^(leer|analizar|dieta:|semana:|plato:|consulta:|pregunta:)/.test(t.clave)) await desencolar(t.clave)
        else await bd.poner('cola', { ...t, fallos: (t.fallos || 0) + 1 })
      }
    }
    await bajar()
    sinc.value = mal ? 'error' : 'bien'
  } catch (e) { if (!(e instanceof SinRed)) console.error('sinc', e); sinc.value = e instanceof SinRed ? 'sinred' : 'error' }
}
async function bajar() {
  let maximo = await bd.leer('kv', 'desde') ?? '1970-01-01T00:00:00Z'
  const corte = new Date(new Date(maximo).getTime() - 15_000).toISOString()
  for (const t of TABLAS) {
    for (let i = 0; ; i += 500) {
      const r = await nube.from(t).select('*').gt('actualizado', corte).order('actualizado').range(i, i + 499)
      mirar(r)
      for (const f of r.data) { await mezclar(t, f); if (f.actualizado > maximo) maximo = f.actualizado }
      if (r.data.length < 500) break
    }
  }
  if (!cola.value.has('perfil')) { const r = await nube.from('perfil').select('*').maybeSingle(); mirar(r); if (r.data && !cola.value.has('perfil')) { perfil.value = r.data; await bd.poner('kv', r.data, 'perfil') } }
  await bajarMejoras()
  await bd.poner('kv', maximo, 'desde')
  localStorage.setItem('plan-bajado', '1'); primeraBajada.value = true; bajadas.value++
}
async function mezclar(t, f) {
  const mio = senal[t].value.find((x) => x.id === f.id), pendiente = cola.value.has(`${t}:${f.id}`)
  const fila = { ...f, ...(pendiente && mio ? elegir(mio, CAMPOS[t]) : {}), _rev: mio?._rev ?? 0 }
  if (t === 'dietas' && mio && cola.value.has(`dieta:${f.id}`)) for (const k of ['estado', 'error', 'desde']) fila[`lectura_${k}`] = mio[`lectura_${k}`]
  if (t === 'platos' && mio && (cola.value.has(`plato:${f.id}`) || cola.value.has(`consulta:${f.id}`))) for (const k of ['estado', 'error', 'desde']) fila[`lectura_${k}`] = mio[`lectura_${k}`]
  if (t === 'preguntas' && mio && cola.value.has(`pregunta:${f.id}`)) for (const k of ['estado', 'error', 'desde']) fila[`respuesta_${k}`] = mio[`respuesta_${k}`]
  if (t === 'semanas' && mio && cola.value.has(`semana:${f.id}`)) for (const k of ['estado', 'error', 'desde']) fila[`informe_${k}`] = mio[`informe_${k}`]
  if (t === 'entrenos' && mio) for (const [c, a] of [['lectura', 'leer'], ['analisis', 'analizar']]) if (cola.value.has(`${a}:${f.id}`)) { fila[`${c}_estado`] = mio[`${c}_estado`]; fila[`${c}_error`] = mio[`${c}_error`]; fila[`${c}_desde`] = mio[`${c}_desde`] }
  if (mio && JSON.stringify(mio) === JSON.stringify(fila)) return
  meter(t, fila); await bd.poner(t, fila)
  if (t === 'entrenos') await ponerLectura(fila)
  if (t === 'dietas') await ponerDieta(fila)
  if (t === 'platos') await ponerPlato(fila)
}
let n = 0
// Leer otra vez la foto de una tabla que ya estaba leída: la de antes se puede recuperar
export async function releer(e) {
  const antes = { bloques: e.bloques, titulo: e.titulo, tipo: e.tipo, leida: true }
  await guardar('entrenos', { id: e.id, leida: false, bloques: [], titulo: '' }); await pedirIA('leer', e.id)
  return () => guardar('entrenos', { id: e.id, ...antes })
}
const conId = (bloques, choques) => (bloques || []).map((b) => ({ ...b, ejercicios: juntaOpciones(b.ejercicios, choques).map((x) => ({ k: x.k ?? `${Date.now().toString(36)}${n++}`, ...x })) }))
async function ponerLectura(e) {
  if (e.lectura_estado !== 'lista' || e.leida || !e.lectura) return
  const vacia = !(e.bloques || []).some((b) => b.ejercicios?.length)
  await guardar('entrenos', { id: e.id, leida: true, ...(vacia ? { bloques: conId(e.lectura.bloques, e.lectura.choques), tipo: e.lectura.tipo, titulo: e.titulo || e.lectura.titulo } : {}) })
}

// ---------- Comida ----------
// Un día tiene siempre el mismo identificador, aunque se apunte desde dos aparatos
export async function idDe(t) { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(quien.value + t)))].map((b) => b.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}` }
export async function guardarDia(fecha, cambios) { const d = dias.value[fecha]; return guardar('dias', { ...(d ? {} : { comidas: {}, extras: [], antojos: [], suplementos: {} }), ...cambios, id: d?.id ?? await idDe(fecha), fecha }) }
export async function activarDieta(id) { for (const d of dietas.value) if (d.activa !== (d.id === id)) await guardar('dietas', { id: d.id, activa: d.id === id }) }
export async function nuevaDieta({ nombre, desde, capturas = [], menus = [] }) {
  const id = crypto.randomUUID()
  await guardar('dietas', { id, nombre, desde, menus, suplementos: [], activa: !dieta.value && !capturas.length, capturas: capturas.length, leida: !capturas.length })
  for (let i = 0; i < capturas.length; i++) { await bd.poner('fotos', capturas[i], `dieta/${id}-${i}`); await encolar(`captura:${id}-${i}`) }
  if (capturas.length) await leerDieta(id)
  return id
}
export async function leerDieta(id) {
  marcar(`dieta:${id}`)
  const d = todasDietas.value.find((x) => x.id === id), f = { ...d, leida: false, lectura_estado: 'leyendo', lectura_error: null, lectura_desde: new Date().toISOString() }
  meter('dietas', f); await bd.poner('dietas', f); await guardar('dietas', { id, leida: false }); await encolar(`dieta:${id}`); sincronizar()
}
async function ponerDieta(d) {
  if (d.lectura_estado !== 'lista' || d.leida || !d.lectura) return
  await guardar('dietas', { id: d.id, leida: true, ...(d.menus?.length ? {} : { menus: d.lectura.menus, suplementos: d.lectura.suplementos ?? [], activa: d.activa || !dieta.value }) })
}
async function vigilarFila(tabla, col, id) {
  if (vigilados.has(id)) return
  vigilados.add(id)
  try { for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, i < 14 ? 1500 : 2500)); if (document.hidden) continue; const r = await nube.from(tabla).select('*').eq('id', id).maybeSingle(); if (r.data) { await mezclar(tabla, r.data); if (r.data[`${col}_estado`] !== 'leyendo') { estadoIA(); return } } } } catch (e) { console.error('vigilar', e?.message) } finally { vigilados.delete(id) }
}

// ---------- Platos ----------
// Un plato nace con sus fotos o con lo que cuentas. La IA lo calcula, tú lo corriges y, al apuntarlo, entra en tu día.
export async function nuevoPlato({ fecha = hoy(), hora = null, comida = null, fotos = [], ...mas }) {
  const id = crypto.randomUUID()
  await guardar('platos', { id, fecha, hora, comida, fotos: 0, nota: null, titulo: null, items: [], leida: false, apuntado: false, ...mas })
  if (fotos.length) await ponerFotos(id, fotos)
  return id
}
export const fotoPlato = (id, i = 0) => traerFoto(`plato/${id}-${i}`)
export async function ponerFotos(id, l) {
  for (let i = 0; i < l.length; i++) await bd.poner('fotos', l[i], `plato/${id}-${i}`)
  await guardar('platos', { id, fotos: l.length })
  for (let i = 0; i < l.length; i++) await encolar(`fplato:${id}-${i}`)
  sincronizar()
}
// Con «antes» es una pregunta de antes de comer: la IA propone y tú eliges
export async function calcularPlato(id, cambios = {}) {
  const clave = `${todosPlatos.value.find((x) => x.id === id)?.antes ? 'consulta' : 'plato'}:${id}`
  marcar(clave)
  await guardar('platos', { id, ...cambios, leida: false, items: [], titulo: null, ...(clave[0] === 'c' ? { elegida: null } : {}) })
  const f = { ...todosPlatos.value.find((x) => x.id === id), lectura_estado: 'leyendo', lectura_error: null, lectura_desde: new Date().toISOString() }
  meter('platos', f); await bd.poner('platos', f); await encolar(clave); sincronizar()
}
export const calculando = (x) => pensando(x, 'lectura', x.antes ? 'consulta' : 'plato') && !x.leida
// «6 unidades» se corrige de una en una; lo que no se cuenta, por gramos
export const enUnidades = (x) => { const m = /^(\d+(?:[.,]\d+)?)\s+(\S.*)$/.exec(x.cuanto || ''), un = m && parseFloat(m[1].replace(',', '.')); return un > 0 && un <= 60 ? { ...x, un, de: m[2], gu: Math.round(x.gr / un * 10) / 10 } : { ...x } }
async function ponerPlato(x) {
  if (x.lectura_estado !== 'lista' || x.leida || !x.lectura) return
  // La cámara corrige el tamaño de lo que ve, no lo que pone una etiqueta ni lo que cuentas tú
  const k = !x.fotos || x.lectura.etiqueta ? 1 : correccion()
  await guardar('platos', { id: x.id, leida: true, ...(x.antes || x.afina || x.items?.length ? {} : { titulo: x.titulo || x.lectura.titulo, ajuste: k === 1 ? null : k, items: x.lectura.items.map((i) => enUnidades(corrige(i, k))) }) })
}

// ---------- Pregúntale a Aplomo ----------
export async function preguntar({ texto, previa = null, contexto }) {
  const id = crypto.randomUUID()
  await preguntarOtraVez(id, contexto, { fecha: hoy(), hora: new Date().toTimeString().slice(0, 5), texto, previa }); return id
}
export async function preguntarOtraVez(id, contexto, cambios = {}) {
  marcar(`pregunta:${id}`)
  await guardar('preguntas', { id, ...cambios, contexto })
  const f = { ...todasPreguntas.value.find((x) => x.id === id), respuesta_estado: 'leyendo', respuesta_error: null, respuesta_desde: new Date().toISOString() }
  meter('preguntas', f); await bd.poner('preguntas', f); await encolar(`pregunta:${id}`); sincronizar()
}
export const pensandoPregunta = (x) => pensando(x, 'respuesta', 'pregunta')

// ---------- La semana ----------
export const guardarSemana = async (lunes, resumen) => guardar('semanas', { id: semanas.value[lunes]?.id ?? await idDe('semana' + lunes), lunes, resumen })
export async function pedirSemana(lunes, resumen) {
  const s = await guardarSemana(lunes, resumen); marcar(`semana:${s.id}`); const f = { ...s, informe_estado: 'leyendo', informe_error: null, informe_desde: new Date().toISOString() }
  meter('semanas', f); await bd.poner('semanas', f); await encolar(`semana:${s.id}`); sincronizar()
}

// ---------- Proponer una mejora ----------
// Solo tipo, texto, sección, pantalla y versión. No se cambia después de mandarla: el estado y la respuesta son del servidor
export const mejoras = computed(() => todasMejoras.value.filter((x) => !cola.value.has(`borramejora:${x.id}`)).sort((a, b) => String(b.creado).localeCompare(String(a.creado))))
const meterMejora = (x) => { todasMejoras.value = [...todasMejoras.value.filter((y) => y.id !== x.id), x] }
export async function proponerMejora({ tipo, texto, seccion, pantalla }) {
  const x = { id: crypto.randomUUID(), tipo, texto: texto.trim().slice(0, 1000), seccion, pantalla, version: __VERSION__, creado: new Date().toISOString(), estado: 'recibida', respuesta: null, hecha_en: null, contestado: null, visto: false }
  meterMejora(x); await encolar(`mejora:${x.id}`, 'mejoras', x); sincronizar(); return x
}
export async function vistaMejora(id) { const x = todasMejoras.value.find((y) => y.id === id); if (!x?.contestado || x.visto) return; const y = { ...x, visto: true }; meterMejora(y); await encolar(`vistamejora:${id}`, 'mejoras', y); sincronizar() }
export async function borrarMejora(id) { await encolar(`borramejora:${id}`); sincronizar() }
const quitarMejora = async (id) => { todasMejoras.value = todasMejoras.value.filter((x) => x.id !== id); await bd.quitar('mejoras', id) }
async function subirMejora(que, id) {
  const x = todasMejoras.value.find((y) => y.id === id)
  if (que === 'borramejora') { mirar(await nube.from('mejoras').delete().eq('id', id)); return quitarMejora(id) }
  if (!x) return
  if (que === 'vistamejora') return mirar(await nube.from('mejoras').update({ visto: true }).eq('id', id))
  try { mirar(await nube.from('mejoras').upsert(elegir(x, ['id', 'tipo', 'texto', 'seccion', 'pantalla', 'version']), { onConflict: 'id', ignoreDuplicates: true })) } catch (e) {
    if (e instanceof SinRed || !/demasiadas/.test(e.message)) throw e
    await quitarMejora(id); avisar('Hoy ya has mandado muchas. Mañana más')
  }
}
async function bajarMejoras() {
  const r = await nube.from('mejoras').select('*').order('creado', { ascending: false }).limit(500); mirar(r)
  const mias = todasMejoras.value.filter((x) => cola.value.has(`mejora:${x.id}`)), l = [...mias, ...r.data.filter((x) => !mias.some((y) => y.id === x.id)).map((x) => cola.value.has(`vistamejora:${x.id}`) ? { ...x, visto: true } : x)]
  if (JSON.stringify(l) === JSON.stringify(todasMejoras.value)) return
  await bd.vaciar('mejoras'); for (const x of l) await bd.poner('mejoras', x); todasMejoras.value = l
}

// ---------- Lo que falla en los dibujos ----------
// Qué nombre no tenía dibujo, cuál se cambió por cuál o cuál está mal. Sin series, kilos ni texto libre. Espera en el móvil hasta que hay cobertura y no se vuelve a bajar
export async function avisaDibujo({ tipo, nombre, clave = null, elegida = null, zona = null, cosa = null, motivo = null }) {
  const id = crypto.randomUUID(); await bd.poner('kv', { id, tipo, nombre: nombre.trim().slice(0, 60), clave, elegida, zona, cosa, motivo }, `dibujo/${id}`); await encolar(`dibujo:${id}`); sincronizar()
}
async function subirAvisoDibujo(id) {
  const x = await bd.leer('kv', `dibujo/${id}`); if (!x) return
  // Al llegar al tope del día, los demás no se guardan: solo sirven para mejorar los dibujos
  try { mirar(await nube.from('ejercicios_avisos').upsert(x, { onConflict: 'id', ignoreDuplicates: true })) } catch (e) { if (e instanceof SinRed || !/demasiados/.test(e.message)) throw e }
  await bd.quitar('kv', `dibujo/${id}`)
}

// ---------- Esperar a la IA ----------
const vigilados = new Set()
export async function vigilar(id) {
  if (vigilados.has(id)) return
  vigilados.add(id)
  try {
    for (let i = 0; i < 75; i++) {
      await new Promise((r) => setTimeout(r, i < 20 ? 2000 : 3500))
      if (document.hidden) continue
      const r = await nube.from('entrenos').select('*').eq('id', id).maybeSingle()
      if (r.data) { await mezclar('entrenos', r.data); if (r.data.lectura_estado !== 'leyendo' && r.data.analisis_estado !== 'leyendo') { estadoIA(); if (cola.value.size) sincronizar(); return } }
    }
  } catch (e) { console.error('vigilar', e?.message) } finally { vigilados.delete(id) }
}
export const pensando = (e, col, clave = col === 'lectura' ? 'leer' : 'analizar') => e[`${col}_estado`] === 'leyendo' && (cola.value.has(`${clave}:${e.id}`) || Date.now() - new Date(e[`${col}_desde`] || 0) < 200_000)
export async function estadoIA() { const r = await nube.functions.invoke('ia', { body: { accion: 'estado' } }).catch(() => ({})); if (r.data && 'clave' in r.data) { ia.value = r.data; bd.poner('kv', r.data, 'ia'); if (r.data.clave) await sinClave() } }
// Lo que se quedó esperando la clave se pide solo en cuanto está puesta
async function sinClave() {
  for (const e of todos.value) if (!e.borrado) { if (e.lectura_error === 'sin_clave' && !e.leida) await pedirIA('leer', e.id); if (e.analisis_error === 'sin_clave' && e.fase === 'hecho') await pedirIA('analizar', e.id) }
  for (const d of dietas.value) if (d.lectura_error === 'sin_clave' && !d.leida) await leerDieta(d.id)
  for (const x of platos.value) if (x.lectura_error === 'sin_clave' && !x.leida && !x.apuntado && !x.items?.length && (!x.antes || x.fecha === hoy())) await calcularPlato(x.id)
  for (const x of preguntas.value) if (x.respuesta_error === 'sin_clave' && x.fecha === hoy()) await preguntarOtraVez(x.id, x.contexto)
  for (const x of Object.values(semanas.value)) if (x.informe_error === 'sin_clave' && x.resumen) await pedirSemana(x.lunes, x.resumen)
}

// ---------- Entrar y salir ----------
const vaciarTodo = async () => { for (const s of [...TABLAS, 'mejoras', 'cola', 'fotos', 'kv']) await bd.vaciar(s); todos.value = []; todasMedidas.value = []; todosRetratos.value = []; todasDietas.value = []; todosDias.value = []; todasSemanas.value = []; todosPlatos.value = []; todaSalud.value = []; todasTablas.value = []; todasPreguntas.value = []; todasMejoras.value = []; perfil.value = null; cola.value = new Set(); ia.value = null; localStorage.removeItem('plan-bajado'); primeraBajada.value = false }
export async function entrar(email, clave) {
  const { data, error } = await nube.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: clave })
  if (error) throw error
  const antes = await bd.leer('kv', 'quien')
  if (antes && antes !== data.user.id) await vaciarTodo()
  await bd.poner('kv', data.user.id, 'quien')
  localStorage.setItem('plan-quien', data.user.id); localStorage.setItem('plan-correo', data.user.email)
  correo.value = data.user.email; quien.value = data.user.id
  await sincronizar(); estadoIA()
}
// Contraseña olvidada: un correo con un enlace que abre la app para poner otra. Lo que trae el enlace se lee una vez y se quita de la dirección
export const recuperando = signal(null)
export function deEnlace() {
  const q = new URLSearchParams(location.hash.slice(1)); if (q.get('type') !== 'recovery' && !q.get('error_code')) return
  recuperando.value = q.get('access_token') ? { access_token: q.get('access_token'), refresh_token: q.get('refresh_token') } : { caducado: true }
  history.replaceState(null, '', location.pathname + location.search + '#/hoy')
}
export async function pideClave(email) { const { error } = await nube.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: location.origin + location.pathname }); if (error) throw error }
export async function poneClave(clave, llaves) {
  if (llaves) { const { error } = await nube.auth.setSession(llaves); if (error) throw error }
  const { error } = await nube.auth.updateUser({ password: clave }); if (error) throw error
  if (llaves && !quien.value) await nube.auth.signOut({ scope: 'local' }).catch(() => {})
}
export async function cambiaClave(de, a) { const { error } = await nube.auth.signInWithPassword({ email: correo.value, password: de }); if (error) throw error; await poneClave(a) }
export async function alta(codigo, email, clave) {
  const r = await nube.functions.invoke('alta', { body: { codigo, email, clave } })
  if (r.error) { const c = await r.error.context?.json?.().catch(() => null); throw Object.assign(new Error('alta'), { codigo: c?.error ?? 'red' }) }
  await entrar(email, clave)
}
// Borra la cuenta entera en la nube y, solo si ha salido bien, lo de este móvil
export async function borrarCuenta(clave) {
  const r = await nube.functions.invoke('cuenta', { body: { accion: 'borrar', palabra: 'BORRAR', clave } })
  if (r.error) { const c = await r.error.context?.json?.().catch(() => null); throw Object.assign(new Error('cuenta'), { codigo: c?.error ?? 'red' }) }
  localStorage.removeItem('plan-correo'); correo.value = ''; await salir()
}
export async function salir() { await nube.auth.signOut({ scope: 'local' }).catch(() => {}); await vaciarTodo(); for (const k of ['plan-cocina', 'plan-cocina-gustos', 'plan-tanda', 'plan-manana']) localStorage.removeItem(k); localStorage.removeItem('plan-quien'); localStorage.removeItem('plan-llave-salud'); quien.value = null }

export async function arrancar() {
  const [e, m, t, dt, ds, se, pl, sa, tb, pr, c, p, i] = await Promise.all([...TABLAS.map(bd.todos), bd.todos('cola'), bd.leer('kv', 'perfil'), bd.leer('kv', 'ia')])
  todos.value = e; todasMedidas.value = m; todosRetratos.value = t; todasDietas.value = dt; todosDias.value = ds; todasSemanas.value = se; todosPlatos.value = pl; todaSalud.value = sa; todasTablas.value = tb; todasPreguntas.value = pr; cola.value = new Set(c.map((x) => x.clave)); perfil.value = p ?? null; ia.value = i ?? null
  todasMejoras.value = await bd.todos('mejoras')
  listo.value = true
  nube.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT' && quien.value) { localStorage.removeItem('plan-quien'); quien.value = null } })
  const repasar = () => { if (!quien.value) return; sincronizar().then(() => { for (const x of todos.value) if (pensando(x, 'lectura') || pensando(x, 'analisis')) vigilar(x.id); for (const x of todasDietas.value) if (pensando(x, 'lectura', 'dieta')) vigilarFila('dietas', 'lectura', x.id); for (const x of todasSemanas.value) if (pensando(x, 'informe', 'semana')) vigilarFila('semanas', 'informe', x.id); for (const x of todosPlatos.value) if (calculando(x)) vigilarFila('platos', 'lectura', x.id); for (const x of todasPreguntas.value) if (pensandoPregunta(x)) vigilarFila('preguntas', 'respuesta', x.id) }) }
  addEventListener('online', repasar)
  addEventListener('offline', () => { sinc.value = 'sinred' })
  document.addEventListener('visibilitychange', () => { if (!document.hidden) repasar() })
  repasar(); if (quien.value) estadoIA()
}
export async function copiaDeDatos() {
  const limpio = (l) => l.map(({ _rev, ...x }) => x)
  return new Blob([JSON.stringify({ hecho: new Date().toISOString(), perfil: perfil.value, entrenos: limpio(todos.value), medidas: limpio(todasMedidas.value), fotos: limpio(todosRetratos.value), dietas: limpio(todasDietas.value), dias: limpio(todosDias.value), semanas: limpio(todasSemanas.value), platos: limpio(todosPlatos.value), tablas: limpio(todasTablas.value), preguntas: limpio(todasPreguntas.value), mejoras: todasMejoras.value }, null, 2)], { type: 'application/json' })
}
