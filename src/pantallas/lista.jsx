import { useState } from 'preact/hooks'
import { metaDe } from '../lib/plan.js'
import { Boton, Cabecera, Campo, Fila, Hoja, Icono, ir, Ejemplo } from '../piezas/basicas.jsx'
import { Chispa, Peso } from '../piezas/marca.jsx'
import { Cuerpo, Fotos } from './cuerpo.jsx'
import { DeComida, Semana } from './semana.jsx'
import { Carta, LaBarra, TuContraTi } from './avance.jsx'
import { Repaso } from './mes.jsx'
import { Aprendido, Banco } from './ritmo.jsx'
import { Voy } from './voy.jsx'
import { Tira } from './plan.jsx'
import { Hallado, aHistoria } from './historia.jsx'
import { claveDe } from '../lib/historia.js'
import { TIPOS, diasEntrenados, entrena, kcalDe, logros, marcas, minutos, musculos, pasea, racha, semanas } from '../lib/calculo.js'
import { aMedias, hechos, medidas, tablas } from '../lib/datos.js'
import { di, enLetra, hace, hoy, lista, lunes, mayus, num, suma } from '../lib/fechas.js'

const cuantos = (n) => `${n} ${n === 1 ? 'entreno' : 'entrenos'}`, paseos = (n) => `${n} ${n === 1 ? 'paseo' : 'paseos'}`,
  // Los paseos y el deporte que no gasta día se cuentan aparte: suman minutos y calorías, pero no son días de entreno
  aparte = (l) => { const p = l.filter(pasea).length, r = l.filter((e) => !entrena(e)).length - p; return [p && paseos(p), r && `${r} ${r === 1 ? 'rato de deporte' : 'ratos de deporte'}`].filter(Boolean) },
  deTodo = (l) => { const n = l.filter(entrena).length; return lista([n && cuantos(n), ...aparte(l)].filter(Boolean)) || cuantos(0) }, total = (l, f) => l.reduce((s, e) => s + f(e), 0)
const otroMes = (m, n) => { const [a, b] = m.split('-').map(Number), d = new Date(a, b - 1 + n, 1, 12); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
const nombreMes = (m) => { const t = di(m + '-01', 'mes'); return m.slice(0, 4) === hoy().slice(0, 4) ? t.split(' ')[0] : t.replace(' de ', ' ') }

// ---------- Todos los entrenos ----------
export function Entrenos() {
  const [mes, setMes] = useState(hoy().slice(0, 7)), [q, setQ] = useState(''), l = hechos.value, este = hoy().slice(0, 7), del = l.filter((e) => e.fecha.startsWith(mes)), n = del.filter(entrena).length, min = total(del, minutos), kcal = total(del, kcalDe)
  const antes = l.find((e) => e.fecha.slice(0, 7) < mes)?.fecha.slice(0, 7), luego = l.findLast((e) => e.fecha.slice(0, 7) > mes)?.fecha.slice(0, 7) ?? (mes < este ? este : null), va = (m) => { setMes(m); scrollTo(0, 0) }
  const DeMes = ({ m }) => { const x = l.filter((e) => e.fecha.startsWith(m)); return <Fila t={mayus(nombreMes(m))} d={x.length ? `${deTodo(x)}, ${num(total(x, minutos))} minutos` : 'Este mes'} b={x.length ? `${num(total(x, kcalDe))} kcal` : ''} hacer={() => va(m)} /> }
  return (
    <main class="pantalla">
      <Cabecera titulo={n ? `${mayus(enLetra(n))} ${n === 1 ? 'entreno' : 'entrenos'}` : del.length ? mayus(deTodo(del)) : l.length ? 'Aún sin entrenos' : 'Tus entrenos'} dato={nombreMes(mes)} />
      {l.length > 0 && <Tira />}
      {aMedias.value.map((e) => <a key={e.id} class="aviso info" href={`#/entreno/${e.id}`}><Icono n="barra" /><div><p><b>Uno a medias.</b> {e.titulo || 'Tu tabla'}: toca para seguir.</p></div></a>)}
      {!l.length ? <><p>Aquí se guarda cada entreno que hagas, con su tabla y sus calorías. Quedará así:</p><Ejemplo><Fila antes={<span class="antes"><Peso n={8} /></span>} t="Pierna" d="Lunes, 50 min" b="310 kcal" /><Fila antes={<span class="antes"><Peso n={5} /></span>} t="Espalda" d="Miércoles, 45 min" b="260 kcal" /></Ejemplo><Boton icono="camara" onClick={() => ir('/hoy')}>Hacer mi primer entreno</Boton></> : del.length > 0 && <p>{num(min)} minutos y {num(kcal)} kcal{n > 0 && del.length > n && `, con ${lista(aparte(del))}`}.</p>}
      {l.length > 3 && <Campo t="Buscar un ejercicio o un entreno"><input type="search" value={q} onInput={(e) => setQ(e.currentTarget.value)} autocomplete="off" enterkeyhint="search" placeholder="Press banca" /></Campo>}
      {q.trim() ? <Hallado q={q} /> : <>
      <ul class="filas">{l.length > 0 && <Fila icono="progreso" t="Ejercicio a ejercicio" d="Con qué kilos empezaste y por dónde vas" href="#/entrenos/ejercicios" />}<Fila icono="carta" t="Mis tablas" d={tablas.value.length ? `${tablas.value.length} ${tablas.value.length === 1 ? 'guardada' : 'guardadas'}, y el reloj` : 'Guarda las que repites, y el reloj'} href="#/entrenos/tablas" /></ul>
      {l.length > 0 && <Mes mes={mes} l={del} />}
      {del.length > 0 && <p class="nota">Cada disco, una vez que te has movido. Más grande, más esfuerzo.</p>}
      {l.length > 0 && <ul class="filas">{del.map((e) => <Fila key={e.id} href={`#/entreno/${e.id}`} antes={<span class="antes"><Peso n={e.esfuerzo || 1} /><span class="solo-voz">Esfuerzo {e.esfuerzo} de 10.</span></span>} t={e.titulo || TIPOS[e.tipo]} d={`${mayus(di(e.fecha, 'dia'))}, ${minutos(e)} min`} b={`${num(kcalDe(e))} kcal`} />)}
        {antes && <DeMes m={antes} />}{luego && <DeMes m={luego} />}</ul>}</>}
    </main>)
}
// El mes, con un disco en cada día que has entrenado y, en rojo, hoy
function Mes({ mes, l }) {
  const [a, m] = mes.split('-').map(Number), n = new Date(a, m, 0).getDate(), hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7
  const [ve, setVe] = useState(null), varios = ve ? l.filter((e) => e.fecha === ve) : []
  return (<>
    <div class="mes" role="group" aria-label={`${mayus(nombreMes(mes))}: ${deTodo(l)}`}>{[...'LMXJVSD'].map((d) => <span key={d} class="sem" aria-hidden="true">{d}</span>)}{Array.from({ length: hueco }, (_, i) => <span key={'h' + i} />)}
      {Array.from({ length: n }, (_, i) => { const f = `${mes}-${String(i + 1).padStart(2, '0')}`, del = l.filter((e) => e.fecha === f), mayor = del.reduce((x, e) => (e.esfuerzo || 1) > (x?.esfuerzo || 0) ? e : x, null)
        // Con dos o más en un día, el mayor y detrás el otro; al tocarlo, salen todos
        if (del.length > 1) return <button key={f} type="button" class="varios" onClick={() => setVe(f)} aria-label={`${mayus(di(f, 'dia'))}: ${deTodo(del)}. Verlos`}><Peso n={mayor.esfuerzo || 1} t={26 + (mayor.esfuerzo || 1) * 2} rojo={f === hoy()} /><i aria-hidden="true">{del.length}</i></button>
        return mayor ? <a key={f} href={`#/entreno/${mayor.id}`} aria-label={`${mayus(di(f, 'dia'))}: ${mayor.titulo || TIPOS[mayor.tipo]}, esfuerzo ${mayor.esfuerzo}`}><Peso n={mayor.esfuerzo || 1} t={26 + (mayor.esfuerzo || 1) * 2} rojo={f === hoy()} /></a>
          : f === hoy() ? <span key={f}><i class="hoy">{i + 1}</i></span> : <span key={f}>{i + 1}</span> })}</div>
    <Hoja titulo={ve ? mayus(di(ve, 'dia')) : ''} abierta={!!ve} alCerrar={() => setVe(null)}><ul class="filas">{varios.map((e) => <Fila key={e.id} href={`#/entreno/${e.id}`} t={e.titulo || TIPOS[e.tipo]} d={`${minutos(e)} min`} b={`${num(kcalDe(e))} kcal`} />)}</ul></Hoja></>)
}

// ---------- Progreso ----------
export function Progreso({ parte, mas }) {
  if (!parte) return <main class="pantalla"><Voy /></main>
  if (parte === 'sueno' || parte === 'aprendido') return <main class="pantalla">{parte === 'sueno' ? <Banco /> : <Aprendido />}</main>
  if (parte === 'mes') return <Repaso mes={mas} key={mas} />
  if (['barra', 'carta', 'antes'].includes(parte)) return <main class="pantalla">{parte === 'barra' ? <LaBarra /> : parte === 'carta' ? <Carta l={mas} key={mas} /> : <TuContraTi />}</main>
  return (
    <main class="pantalla">
      <nav class="pestanas" aria-label="Progreso">{[['semana', 'Semana'], ['entreno', 'Entreno'], ['comida', 'Comida'], ['cuerpo', 'Cuerpo'], ['fotos', 'Fotos']].map(([k, t]) => <a key={k} href={`#/progreso/${k}`} onClick={(e) => { e.preventDefault(); ir(`/progreso/${k}`, true) }} aria-current={parte === k ? 'page' : undefined}>{t}</a>)}</nav>
      {parte === 'cuerpo' ? <Cuerpo /> : parte === 'fotos' ? <Fotos /> : parte === 'comida' ? <DeComida /> : parte === 'entreno' ? <DeEntreno /> : <Semana desde={mas} key={mas} />}
    </main>)
}
function DeEntreno() {
  const h = hechos.value.filter(entrena), dia = hoy(), meta = metaDe(lunes(dia)), r = racha(h, metaDe), diez = semanas(h, 10), n10 = diez.reduce((s, x) => s + x.entrenos.length, 0)
  const lg = logros(h, medidas.value, metaDe), prox = lg.find((x) => !x.hecho)
  return (<>
    <div class="junto poco"><Cabecera titulo={!h.length ? 'Tu progreso' : r > 1 ? `${mayus(enLetra(r, true))} semanas completas` : r === 1 ? 'Una semana completa' : `Llevas ${diasEntrenados(h, lunes(dia), dia)} de ${meta} esta semana`} />
      <p>{!h.length ? 'Con tu primer entreno empiezo a contar tus semanas, tus músculos y tus marcas.' : `${cuantos(n10)} en diez semanas. Tu objetivo ${meta === 1 ? 'es un día' : `son ${enLetra(meta)} días`}.`}</p></div>
    {h.length > 0 && <><Pilas s={diez} /><Musculos h={h} /><Marcas h={h} /></>}
    <section><h2 class="titular">Tus logros</h2>
      {prox && <p class="gris">El siguiente: {prox.d.toLowerCase()} ({num(prox.v)} de {num(prox.meta)}).</p>}
      <ul class="logros">{lg.map((x) => <li key={x.t} class={x.hecho ? 'si' : ''}><span class={`marca-ok ${x.hecho ? 'si' : ''}`} aria-hidden="true">{x.hecho && <Icono n="bien" t={18} w={3} />}</span><span><b>{x.t}</b><small>{x.d}</small></span><span class="solo-voz">{x.hecho ? 'Conseguido' : 'Por conseguir'}</span></li>)}</ul></section>
  </>)
}
function Pilas({ s }) {
  const deHoy = s.at(-1).entrenos.some((e) => e.fecha === hoy())
  return (
    <figure class="pilas"><ol>{s.map((x) => <li key={x.desde}>{x.entrenos.map((e) => <Peso key={e.id} n={e.esfuerzo || 1} t={13 + (e.esfuerzo || 1) * 2} sin rojo={e.fecha === hoy()} />)}<span class="solo-voz">Semana del {di(x.desde, 'corta')}: {cuantos(x.entrenos.length)}</span></li>)}</ol>
      <div class="pie-pilas" aria-hidden="true"><span>{di(s[0].desde, 'corta')}</span><span>{di(s[5].desde, 'corta')}</span><b>esta</b></div>
      <figcaption class="nota">Cada disco, un entreno. Más grande, más esfuerzo.{deHoy && ' El rojo es el de hoy.'}</figcaption></figure>)
}
function Musculos({ h }) {
  const m = musculos(h); if (!m.length) return null
  const max = Math.max(1, ...m.map((x) => x.series))
  return (<section><div class="junto poco"><h2 class="titular">Qué has trabajado</h2><p class="gris">Series de los últimos 14 días.</p></div>
    <ul class="tiras">{m.map((x) => <li key={x.grupo}><span>{mayus(x.grupo)}</span><span class="tira">{x.series > 0 && <i aria-hidden="true" style={{ width: `${x.series / max * 100}%` }} />}<small>{hace(x.dias)}</small></span><b>{x.series || '–'}</b></li>)}</ul></section>)
}
function Marcas({ h }) {
  const [todas, setTodas] = useState(false), m = marcas(h)
  return (<section><h2 class="titular">Tus marcas</h2>
    {!m.length ? <p class="gris">Apunta los kilos de cada ejercicio y aquí verás cómo suben.</p> : <>
      <ul class="filas">{(todas ? m : m.slice(0, 6)).map((x) => <li key={x.nombre}><a class="con-linea" href={aHistoria(claveDe(x.nombre))}><span><b>{x.nombre}</b><small>{mayus(di(x.fecha, x.fecha > suma(hoy(), -28) ? 'dia' : 'corta'))}</small></span><Chispa v={x.puntos.slice(-10).map((p) => p.kg)} /><span class="dato">{num(x.mejor, 1)} kg{x.mejor > x.primera && <small>+{num(x.mejor - x.primera, 1)}</small>}</span></a></li>)}</ul>
      {m.length > 6 && !todas && <Boton tipo="texto" onClick={() => setTodas(true)}>Ver las {m.length}</Boton>}</>}</section>)
}
