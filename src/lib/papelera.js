// La papelera: lo que has quitado en los últimos 30 días, para devolverlo a su sitio. Nada se borra al quitarlo: solo deja de salir
import { computed } from '@preact/signals'
import { cola, guardar, guardarMedida, medidas, todasDietas, todasMedidas, todasPreguntas, todasTablas, todos, todosPlatos, todosRetratos } from './datos.js'
import { apuntar } from '../pantallas/plato.jsx'
import { MEDIDAS } from '../pantallas/cuerpo.jsx'
import { di, enLetra, mayus, num } from './fechas.js'

export const GUARDA = 30
const conAlgo = (m) => MEDIDAS.filter(([k]) => m[k] != null)
const deDia = (f) => f ? mayus(di(f, 'corta')) : 'Sin fecha'
const cuantos = (n, uno, varios) => n ? `${enLetra(n)} ${n === 1 ? uno : varios}` : ''
const ejercicios = (x) => cuantos((x.bloques ?? []).reduce((n, b) => n + (b.ejercicios?.length ?? 0), 0), 'ejercicio', 'ejercicios')
const CLASES = [
  ['entrenos', todos, 'barra', (x) => x.bloques?.length || x.texto || x.tiene_foto || x.fase === 'hecho', (x) => [x.titulo || 'Entreno', [deDia(x.fecha), ejercicios(x)]]],
  ['tablas', todasTablas, 'carta', () => true, (x) => [x.nombre || 'Tabla', ['Tabla guardada', ejercicios(x)]]],
  ['platos', todosPlatos, 'plato', (x) => x.titulo || x.items?.length || x.fotos, (x) => [x.titulo || 'Un plato', [deDia(x.fecha), x.kcal ? `${num(x.kcal)} kcal` : '']]],
  ['dietas', todasDietas, 'carta', () => true, (x) => [x.nombre || 'Dieta', ['Dieta', x.desde ? `desde el ${di(x.desde, 'corta')}` : '']]],
  ['medidas', todasMedidas, 'bascula', (x) => conAlgo(x).length, (x) => { const l = conAlgo(x); return [l.length === 1 ? l[0][1] : 'Tus medidas', [deDia(x.fecha), l.length === 1 ? `${num(x[l[0][0]], 1)} ${l[0][2]}` : cuantos(l.length, 'dato', 'datos')]] }],
  ['preguntas', todasPreguntas, 'idea', () => true, (x) => [x.texto, ['Una pregunta', deDia(x.fecha)]]],
  ['retratos', todosRetratos, 'camara', () => true, (x) => [`Tu foto de ${x.pose}`, [deDia(x.fecha)]]],
]
// Cuándo se quitó: si aún no ha subido, ahora mismo; si ya subió, lo que dice la nube
const cuando = (t, x) => cola.value.has(`${t}:${x.id}`) ? new Date().toISOString() : x.actualizado ?? x.creado ?? ''
export const papelera = computed(() => { const corte = new Date(Date.now() - GUARDA * 864e5).toISOString()
  return CLASES.flatMap(([t, s, icono, vale, dice]) => s.value.filter((x) => x.borrado && vale(x)).map((x) => ({ t, x, icono, q: cuando(t, x), dice }))).filter((y) => y.q >= corte).sort((a, b) => b.q.localeCompare(a.q))
    .map(({ dice, ...y }) => { const [n, d] = dice(y.x); return { ...y, n, d: d.filter(Boolean).join(', ') } }) })
export const quedan = (q) => Math.min(GUARDA, Math.max(1, GUARDA - Math.floor((Date.now() - new Date(q)) / 864e5)))

// Devuelve a su sitio. Contesta qué decir; con «no», no se ha podido y sigue en la papelera
export async function recupera({ t, x }) {
  if (t === 'platos') { await guardar(t, { id: x.id, borrado: false }); if (x.apuntado) await apuntar({ ...x, borrado: false }); return 'Plato recuperado' }
  if (t === 'dietas') { await guardar(t, { id: x.id, borrado: false }); return 'Dieta recuperada. Está en «Tus dietas»' }
  if (t === 'medidas') {
    const otro = medidas.value.find((m) => m.fecha === x.fecha), l = conAlgo(x).map(([k]) => k)
    if (!otro) { await guardarMedida({ id: x.id, borrado: false }); return 'Medidas recuperadas' }
    if (l.some((k) => otro[k] != null)) return { no: 'Ese día ya tiene otro dato igual. Quita antes el que sobre.' }
    await guardarMedida({ id: otro.id, ...Object.fromEntries(l.map((k) => [k, x[k]])) }); await guardar(t, { id: x.id, ...Object.fromEntries(l.map((k) => [k, null])) }); return 'Medidas recuperadas'
  }
  await guardar(t, { id: x.id, borrado: false }); return { entrenos: 'Entreno recuperado', tablas: 'Tabla recuperada', retratos: 'Foto recuperada', preguntas: 'Pregunta recuperada' }[t]
}
