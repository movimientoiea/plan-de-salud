// Cada ejercicio, en el tiempo: con qué kilos empezaste, por dónde vas y todos los días que lo hiciste
import { useState } from 'preact/hooks'
import { Boton, Cabecera, Campo, Fila, ir } from '../piezas/basicas.jsx'
import { HojaDibujo } from '../piezas/dibujo.jsx'
import { trae } from '../lib/ejercicio.js'
import { TIPOS, minutos } from '../lib/calculo.js'
import { hechos } from '../lib/datos.js'
import { cuando, di, enLetra, hoy, mayus, num } from '../lib/fechas.js'
import { casa, cuenta, enCorto, losEjercicios } from '../lib/historia.js'
import { comoFueron } from '../lib/series.js'
import { Curva } from './cuerpo.jsx'

export const aHistoria = (k) => `#/entrenos/ejercicio/${encodeURIComponent(k)}`
const FilaDe = ({ r }) => <Fila href={aHistoria(r.k)} t={r.n} d={`La última, ${cuando(r.f)}`} b={enCorto(r)} />
export function Historias() {
  const [q, set] = useState(''), [todos, setTodos] = useState(false), l = losEjercicios(hechos.value), v = q.trim() ? l.filter((r) => casa(r.n, q)) : l, ve = todos || q.trim() ? v : v.slice(0, 20)
  return (<main class="pantalla"><Cabecera titulo="Ejercicio a ejercicio" atras="/entrenos" />
    {!l.length ? <><p>Cuando acabes tu primer entreno, aquí verás cada ejercicio: con qué kilos empezaste y por dónde vas.</p><Boton tipo="borde" onClick={() => ir('/hoy')}>Ir a Hoy</Boton></> : <>
      {l.length > 5 && <Campo t="Buscar"><input type="search" value={q} onInput={(e) => set(e.currentTarget.value)} autocomplete="off" enterkeyhint="search" placeholder="Press banca" /></Campo>}
      {v.length ? <ul class="filas historias">{ve.map((r) => <FilaDe key={r.k} r={r} />)}</ul> : <p>No lo encuentro. Prueba con una sola palabra.</p>}
      {ve.length < v.length && <Boton tipo="texto" onClick={() => setTodos(true)}>Ver los {v.length}</Boton>}</>}
  </main>)
}
export function Historia({ k }) {
  const [x, setX] = useState(null), [todo, setTodo] = useState(false), r = losEjercicios(hechos.value).find((y) => y.k === k)
  if (!r) return <main class="pantalla"><Cabecera titulo="Sin historia" atras="/entrenos/ejercicios" /><p>No tengo ningún día con ese ejercicio. Si le has cambiado el nombre, búscalo por el nuevo.</p><Boton tipo="borde" onClick={() => ir('/entrenos/ejercicios', true)}>Ver todos</Boton></main>
  // Un punto por día: si lo hiciste en dos entrenos, el de más kilos
  const s = Object.values(r.l.filter((y) => y.kg).reduce((m, y) => ({ ...m, [y.f]: { fecha: y.f, v: Math.max(y.kg, m[y.f]?.v ?? 0) } }), {})), l = [...r.l].reverse(), sube = s.some((y) => y.v !== s[0].v)
  const como = (y) => { const h = comoFueron(y.x); return h || [y.x.series, y.x.reps].filter(Boolean).join(' × ') }
  return (<main class="pantalla"><Cabecera titulo={r.n} atras="/entrenos/ejercicios" />
    <p class="grande-p">{cuenta(r)}</p>
    {s.length > 1 && sube && <Curva s={s} u="kg" />}
    <section><h2>{r.veces === 1 ? 'El día que lo hiciste' : `Las ${enLetra(r.veces, true)} veces`}</h2><ul class="filas">{(todo ? l : l.slice(0, 10)).map((y) => <Fila key={y.e.id} href={`#/entreno/${y.e.id}`} t={mayus(di(y.f, y.f.slice(0, 4) === hoy().slice(0, 4) ? 'corta' : 'suelta')) + (y.f.slice(0, 4) === hoy().slice(0, 4) ? '' : ` de ${y.f.slice(0, 4)}`)} d={[como(y), y.kg && y === r.mejor && r.veces > 1 && sube && 'tu mejor día'].filter(Boolean).join(', ') || undefined} b={y.kg ? `${num(y.kg, 2)} kg` : undefined} />)}</ul>
      {l.length > 10 && !todo && <Boton tipo="texto" onClick={() => setTodo(true)}>Ver las {l.length}</Boton>}</section>
    <Boton tipo="borde" onClick={() => { trae(); setX(r.l.at(-1).x) }}>Cómo se hace</Boton>
    <HojaDibujo x={x} alCerrar={() => setX(null)} />
  </main>)
}
// En Entrenos: lo que se busca puede ser un ejercicio, el título de un entreno o un deporte
export function Hallado({ q }) {
  const e = losEjercicios(hechos.value).filter((r) => casa(r.n, q)).slice(0, 8), t = hechos.value.filter((x) => casa(`${x.titulo || ''} ${TIPOS[x.tipo] ?? ''} ${di(x.fecha, 'larga')} ${x.fecha.slice(0, 4)}`, q)), l = t.slice(0, 12)
  if (!e.length && !l.length) return <p role="status">No lo encuentro. Prueba con una sola palabra, o con un mes.</p>
  return <>{e.length > 0 && <section><h2>Ejercicios</h2><ul class="filas historias">{e.map((r) => <FilaDe key={r.k} r={r} />)}</ul></section>}
    {l.length > 0 && <section><h2>Entrenos</h2><ul class="filas">{l.map((x) => <Fila key={x.id} href={`#/entreno/${x.id}`} t={x.titulo || TIPOS[x.tipo]} d={`${mayus(di(x.fecha, 'suelta'))}${x.fecha.slice(0, 4) === hoy().slice(0, 4) ? '' : ` de ${x.fecha.slice(0, 4)}`}, ${minutos(x)} min`} />)}</ul>{t.length > l.length && <p class="nota">Y {t.length - l.length} más. Escribe algo más para acercarte.</p>}</section>}</>
}
