// «Pregúntale a Aplomo»: una pregunta escrita o dictada, y la respuesta con tus datos delante. Solo contesta: no cambia nada de tu plan
import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Campo, Fila, Hoja, Icono, ir } from '../piezas/basicas.jsx'
import { Espera } from '../piezas/marca.jsx'
import { Fuentes, useReglas } from '../piezas/consejos.jsx'
import { avisar, cola, dieta, guardar, pensandoPregunta, preguntar, preguntas, preguntarOtraVez } from '../lib/datos.js'
import { di, hoy, lista, mayus, minus } from '../lib/fechas.js'
import { paraPreguntar, primero } from '../lib/pregunta.js'

const EJEMPLOS = ['¿Cuándo subo los kilos?', '¿Estoy durmiendo bastante?', 'Hoy solo tengo 30 minutos. ¿Qué hago?']
const FALLOS = { sin_clave: 'Falta la clave de la IA. En cuanto esté puesta, te contesto.', clave_mala: 'La clave de la IA no vale: hay que poner otra.', sin_saldo: 'Se ha acabado el crédito de la IA de este mes.', tope: 'Has llegado a tu tope de gasto de este mes. El día 1 vuelvo a contestarte.', reserva: 'Lo que queda de la IA este mes lo guardo para leer tus fotos. El día 1 vuelvo a contestarte.', ocupada: 'La IA está saturada. Prueba en un minuto.', fallo: 'Algo ha fallado al contestarte.' }
const cuando = (x) => x.fecha === hoy() ? 'Hoy' : mayus(di(x.fecha, 'corta'))
const enFila = (x) => <Fila key={x.id} href={`#/pregunta/${x.id}`} t={x.texto} d={pensandoPregunta(x) ? 'Contestando…' : x.respuesta_estado === 'lista' ? cuando(x) : 'Sin contestar'} />
const manda = async (texto, previa = null) => { const id = await preguntar({ texto, previa, contexto: await paraPreguntar() }); ir(`/pregunta/${id}`); scrollTo(0, 0) }

export function Pregunta() {
  const [n, set] = useState(''), [va, setVa] = useState(false), [todas, setTodas] = useState(false), l = preguntas.value
  const envia = async (e) => { e.preventDefault(); if (!n.trim() || va) return; setVa(true); await manda(n.trim()) }
  return (<main class="pantalla aire"><Cabecera titulo="Pregúntame" atras={() => history.length > 1 ? history.back() : ir('/hoy')} />
    <form class="pregunta-caja" onSubmit={envia}><label for="pregunta">¿Qué quieres saber?</label>
      <div><textarea id="pregunta" rows={4} maxLength={600} value={n} onInput={(e) => set(e.currentTarget.value)} placeholder="Llevo dos semanas igual. ¿Qué cambio?" /><button type="submit" class="redondo lleno" aria-label="Preguntar" disabled={!n.trim() || va}><Icono n="enviar" /></button></div>
      <p class="nota">Para dictarla, toca el micrófono de tu teclado. Miro tus entrenos, tus días y tu dieta antes de contestar.</p></form>
    <section><h2>Por ejemplo</h2><ul class="filas">{EJEMPLOS.map((t) => <Fila key={t} t={t} signo="mas" etiqueta={`Usar: ${t}`} hacer={() => { set(t); document.getElementById('pregunta')?.focus() }} />)}
      {dieta.value && <Fila icono="carta" href="#/comida/pregunta" t="¿Qué como?" d="Con una foto de la carta o de tu nevera" />}</ul></section>
    {l.length > 0 && <section><h2>Lo que me has preguntado</h2><ul class="filas">{(todas ? l : l.slice(0, 5)).map(enFila)}</ul>{l.length > 5 && !todas && <Boton tipo="texto" onClick={() => setTodas(true)}>Ver las {l.length}</Boton>}</section>}
    <p class="nota">No soy médico. Si algo te duele o te preocupa, díselo a uno.</p></main>)
}

// La primera frase contesta: va grande. Lo demás, el porqué
const parte = (t) => { const m = /^(.+?[.!?…])\s+(?=\S)/s.exec(t); return m ? [m[1], t.slice(m[0].length)] : [t, ''] }
function EnQue({ r, abierta, alCerrar }) {
  const c = useReglas(), reglas = c ? (r.reglas ?? []).map((id) => c.REGLAS.find((x) => x.id === id)).filter(Boolean) : []
  return (<Hoja titulo="En qué me baso" abierta={abierta} alCerrar={alCerrar}>{abierta && <>
    <p>He mirado {lista(['tu día', 'tus últimas semanas', ...(r.miro ?? []).filter((x) => x !== 'Los estudios de la app').map(minus)])}.</p>
    {reglas.length > 0 ? <><ul class="consejos">{reglas.map((x) => <li key={x.id}><h3>{x.t}</h3><p>{x.que}</p></li>)}</ul>
      <Fuentes l={reglas.map((x) => ({ fuentes: x.f.map((k) => c.FUENTES[k]) }))} titulo="De dónde sale" /></> : <p>Esta respuesta sale de tus datos, no de un estudio.</p>}</>}</Hoja>)
}
export function Respuesta({ id }) {
  const x = preguntas.value.find((y) => y.id === id), [n, set] = useState(''), [base, setBase] = useState(false), [va, setVa] = useState(false)
  useEffect(() => { if (!x) ir('/pregunta', true) }, [!x])
  if (!x) return null
  const r = x.respuesta, piensa = pensandoPregunta(x), espera = piensa && !navigator.onLine && cola.value.has(`pregunta:${x.id}`), bien = !piensa && x.respuesta_estado === 'lista' && r, [una, ...mas] = bien ? r.respuesta.split(/\n{2,}/) : [''], [dice, sigue] = parte(una)
  const antes = preguntas.value.find((y) => y.id === x.previa), luego = preguntas.value.filter((y) => y.previa === x.id)
  const copia = async () => { try { await navigator.clipboard.writeText(r.pregunta); avisar('Pregunta copiada') } catch { avisar('No he podido copiarla. Mantén el dedo sobre el texto para copiarlo.') } }
  const otra = async (e) => { e.preventDefault(); if (!n.trim() || va) return; setVa(true); await manda(n.trim(), x.id); set(''); setVa(false) }
  return (<main class="pantalla"><Cabecera titulo={espera ? 'Guardada para luego' : piensa ? 'Mirando tus datos…' : 'Tu pregunta'} atras={() => ir('/pregunta')} />
    <p class="cita">{x.texto}</p>
    {primero(x.texto) && <Aviso tono="ojo" icono="ojo">{primero(x.texto)}</Aviso>}
    {piensa && (espera ? <Aviso icono="nube">Sin cobertura. La tengo guardada: te contesto en cuanto vuelva.</Aviso> : <Espera><b>Busco lo tuyo antes de contestar.</b>Suelo tardar menos de un minuto; puedes seguir a lo tuyo.</Espera>)}
    {!piensa && !bien && <><Aviso tono="ojo" icono="ojo">{x.respuesta_estado === 'leyendo' ? 'Se quedó a medias.' : FALLOS[x.respuesta_error] ?? FALLOS.fallo}</Aviso>{!['tope', 'reserva', 'sin_clave'].includes(x.respuesta_error) && <Boton onClick={async () => preguntarOtraVez(x.id, await paraPreguntar())}>Preguntar otra vez</Boton>}</>}
    {bien && <><div class="contesta" role="status">{r.reserva ? r.respuesta.split(/\n+/).map((t, i) => <p key={i}>{t}</p>) : <><p class="responde">{dice}</p>{[sigue, ...mas].filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}</>}</div>
      {r.haz && <section class="banda"><h2>Qué haría yo</h2><p>{r.haz}</p></section>}
      {r.pregunta && <section class="banda"><h2>Pregúntale a tu nutricionista</h2><p>{r.pregunta}</p><Boton tipo="borde" onClick={copia}>Copiar la pregunta</Boton></section>}
      <Boton tipo="texto" onClick={() => setBase(true)}>En qué me baso</Boton><EnQue r={r} abierta={base} alCerrar={() => setBase(false)} />
      <form class="otra-idea" onSubmit={otra}><Campo t="Sigue preguntando"><input value={n} maxLength={600} autocomplete="off" onInput={(e) => set(e.currentTarget.value)} placeholder="¿Y si esta semana no puedo?" /></Campo><Boton tipo="borde" type="submit" disabled={!n.trim() || va}>Preguntar</Boton></form></>}
    {(antes || luego.length > 0) && <section><h2>De lo mismo</h2><ul class="filas">{[antes, ...luego].filter(Boolean).map(enFila)}</ul></section>}
    {bien && <p class="nota">{r.reserva ? '' : 'Lo escribe una IA con tus datos y puede equivocarse. '}No soy médico: si algo te duele o te preocupa, díselo a uno.</p>}
    <Boton tipo="texto" onClick={() => { guardar('preguntas', { id: x.id, borrado: true }); ir('/pregunta', true); avisar('Quitada', 'Deshacer', () => guardar('preguntas', { id: x.id, borrado: false })) }}>Quitarla</Boton></main>)
}
