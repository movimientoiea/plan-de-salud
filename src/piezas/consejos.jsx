// Lo que dicen las reglas, a la vista: tres como mucho, qué hacer con cada una y en qué se basan
import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Fila, Hoja } from './basicas.jsx'
import { avisar } from '../lib/datos.js'
import { dias as entre, hoy, lista, mayus, minus } from '../lib/fechas.js'
import { C, deDieta, deEntreno, deSemana, enTexto, preguntas, trae } from '../lib/reglas.js'

export const useReglas = () => { useEffect(() => { trae() }, []); return C.value }
const unaVez = (l) => [...new Map(l.flatMap((x) => x.fuentes ?? []).map((f) => [f[0], f])).values()]
function Consejo({ x, dieta }) {
  const pide = dieta && x.nivel !== 'para' && /\?$/.test(x.haz ?? '')
  return <li><h3>{x.t}</h3><p>{x.dice} {x.porque}</p>{x.haz && <p class="haz-esto">{pide ? <><b>Pregúntale:</b> {x.haz}</> : <b>{x.haz}</b>}</p>}</li>
}
export const Fuentes = ({ l, titulo = 'En qué me baso' }) => <section><h3>{titulo}</h3><ul class="llano fuentes">{unaVez(l).map(([t, u]) => <li key={t}>{u ? <a href={u} target="_blank" rel="noreferrer">{t}</a> : t}</li>)}</ul></section>
function Lista({ r, titulo, intro, dieta, corta }) {
  const [todo, setTodo] = useState(false), grave = r.ver.some((x) => x.nivel === 'para'), q = dieta ? preguntas(r) : []
  const copia = async () => { try { await navigator.clipboard.writeText(enTexto(q)); avisar('Preguntas copiadas') } catch { setTodo(true); avisar('No he podido copiarlas. Aquí las tienes para copiarlas a mano.') } }
  const copiar = q.length > 0 && <Boton tipo="borde" onClick={copia}>{q.length === 1 ? 'Copiar la pregunta' : `Copiar las ${q.length} preguntas`}</Boton>
  if (grave) return <Aviso tono="ojo" icono="ojo">{r.ver.map((x) => `${x.dice} ${x.haz ?? ''}`).join(' ')}</Aviso>
  const hoja = <Hoja titulo={titulo} abierta={todo} alCerrar={() => setTodo(false)}>{todo && <><ul class="consejos">{[...r.ver, ...r.resto].map((x) => <Consejo key={x.id} x={x} dieta={dieta} />)}</ul>
    {r.bien.length > 0 && <section><h3>Lo que va bien</h3><ul class="llano">{r.bien.map((x) => <li key={x.id}>{x.dice}</li>)}</ul></section>}{corta && copiar}<Fuentes l={[...r.ver, ...r.resto, ...r.bien]} /></>}</Hoja>
  // Una dieta que ya llevas tiempo siguiendo: en una línea, para que los menús queden cerca
  if (corta) return <div class="veo"><ul class="filas"><Fila icono="carta" t={titulo} d={r.ver.length ? mayus(lista(r.ver.map((x) => minus(x.t)))) : intro} hacer={() => setTodo(true)} /></ul>{hoja}</div>
  return (<section class="banda veo"><h2 class="titular">{titulo}</h2>{intro && <p class="gris">{intro}</p>}
    <ul class="consejos">{r.ver.map((x) => <Consejo key={x.id} x={x} dieta={dieta} />)}</ul>
    {copiar}
    <Boton tipo="texto" onClick={() => setTodo(true)}>{r.resto.length ? 'Ver todo y en qué me baso' : 'En qué me baso'}</Boton>
    {hoja}</section>)
}
export function ComoLaVeo({ d }) {
  if (!useReglas()) return null
  const r = deDieta(d); if (!r) return null
  const corta = !!d.creado && entre(d.creado.slice(0, 10), hoy()) > 14
  if (!r.ver.length) return r.bien.length || r.resto.length ? <Lista r={r} titulo="La veo bien" intro="No le cambiaría nada importante." dieta corta={corta} /> : null
  return <Lista r={r} titulo="Cómo la veo" intro={r.ver[0].id === 'A1' ? null : 'La dieta la manda tu nutricionista. Esto es lo que yo le preguntaría.'} dieta corta={corta} />
}
// Donde aún no ha escrito la IA, o si no puede: las reglas aconsejan igual, sin cobertura y sin gastar
export function TrasEntrenar({ e }) { if (!useReglas()) return null; const r = deEntreno(e); return r?.ver.length ? <Lista r={r} titulo="Lo que yo miraría" /> : null }
export function DeLaSemana({ l }) { if (!useReglas()) return null; const r = deSemana(l); return r?.ver.length ? <Lista r={r} titulo="Lo que yo miraría" /> : null }
