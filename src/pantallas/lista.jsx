import { useState } from 'preact/hooks'
import { Boton, Cabecera, Fichas, Icono, ir } from '../piezas/basicas.jsx'
import { Cuerpo, Fotos } from './cuerpo.jsx'
import { DeComida, Semana } from './semana.jsx'
import { TIPOS, banda, diasEntrenados, kcalDe, logros, marcas, minutos, musculos, racha, semanas } from '../lib/calculo.js'
import { aMedias, hechos, medidas, perfil } from '../lib/datos.js'
import { di, hace, hoy, lunes, mayus, num } from '../lib/fechas.js'

// ---------- Todos los entrenos ----------
export function Entrenos() {
  const [cuantos, setCuantos] = useState(40)
  const l = hechos.value, meses = []
  for (const e of l.slice(0, cuantos)) { const m = e.fecha.slice(0, 7); if (meses.at(-1)?.m !== m) meses.push({ m, l: [] }); meses.at(-1).l.push(e) }
  return (
    <main class="pantalla">
      <Cabecera titulo="Tus entrenos" />
      {aMedias.value.map((e) => <a key={e.id} class="aviso info" href={`#/entreno/${e.id}`}><Icono n="barra" /><div><p><b>Uno a medias.</b> {e.titulo || 'Tu tabla'}: toca para seguir.</p></div></a>)}
      {!l.length && <p>Aquí verás cada entreno con su tabla, sus calorías y lo que te digo de él. Empieza por la foto, en Hoy.</p>}
      {meses.map(({ m, l }) => {
        const del = hechos.value.filter((e) => e.fecha.startsWith(m))
        return (
          <section key={m}>
            <h2>{mayus(di(m + '-01', 'mes'))}</h2>
            <p class="nota">{del.length === 1 ? '1 entreno' : `${del.length} entrenos`}, {num(del.reduce((s, e) => s + minutos(e), 0))} minutos y {num(del.reduce((s, e) => s + kcalDe(e), 0))} kcal</p>
            <ul class="filas">{l.map((e) => (
              <li key={e.id}><a href={`#/entreno/${e.id}`}>
                <i class={`disco mini d-${banda(e.esfuerzo || 1)}`} aria-hidden="true"><b>{e.esfuerzo}</b></i>
                <span><b>{e.titulo || TIPOS[e.tipo]}</b><small>{mayus(di(e.fecha, 'dia'))}<span class="solo-voz">, esfuerzo {e.esfuerzo} de 10</span></small></span>
                <span class="dato">{num(kcalDe(e))} kcal<small>{minutos(e)} min</small></span></a></li>))}</ul>
          </section>)
      })}
      {l.length > cuantos && <Boton tipo="borde" onClick={() => setCuantos(cuantos + 60)}>Ver anteriores</Boton>}
    </main>)
}

// ---------- Progreso ----------
export function Progreso({ parte, mas }) {
  return (
    <main class="pantalla">
      <Fichas clase="partes" etiqueta="Qué progreso" opciones={[['semana', 'Semana'], ['entreno', 'Entreno'], ['comida', 'Comida'], ['cuerpo', 'Cuerpo'], ['fotos', 'Fotos']]} valor={parte} alCambiar={(p) => ir(`/progreso/${p}`, true)} />
      {parte === 'cuerpo' ? <Cuerpo /> : parte === 'fotos' ? <Fotos /> : parte === 'comida' ? <DeComida /> : parte === 'entreno' ? <DeEntreno /> : <Semana desde={mas} key={mas} />}
    </main>)
}
function DeEntreno() {
  const h = hechos.value, dia = hoy(), meta = perfil.value?.dias_semana || 3, r = racha(h, meta), mes = diasEntrenados(h, dia.slice(0, 8) + '01', dia)
  const lg = logros(h, medidas.value, meta), prox = lg.find((x) => !x.hecho)
  return (<>
      <Cabecera titulo={!h.length ? 'Tu progreso' : r > 1 ? `${r} semanas seguidas llegando` : r === 1 ? 'Una semana cumplida' : `Llevas ${diasEntrenados(h, lunes(dia), dia)} de ${meta} esta semana`} />
      {!h.length ? <p>Con tu primer entreno empiezo a contar tus semanas, tus músculos y tus marcas.</p> : <>
        <p>{mes === 1 ? 'Un día entrenado' : `${mes} días entrenados`} este mes y {h.length === 1 ? 'un entreno' : `${h.length} entrenos`} en total. Tu objetivo: {meta} {meta === 1 ? 'día' : 'días'} por semana.</p>
        <Pilas h={h} />
        <Musculos h={h} />
        <Marcas h={h} /></>}
      <section><h2>Logros</h2>
        {prox && <p class="nota">El siguiente: {prox.d.toLowerCase()} ({num(prox.v)} de {num(prox.meta)}).</p>}
        <ul class="logros">{lg.map((x) => <li key={x.t} class={x.hecho ? 'si' : ''}><Icono n={x.hecho ? 'bien' : 'candado'} /><b>{x.t}</b><small>{x.d}</small><span class="solo-voz">{x.hecho ? 'Conseguido' : 'Por conseguir'}</span></li>)}</ul></section>
    </>)
}
function Pilas({ h }) {
  const s = semanas(h, 10), max = Math.max(4, ...s.map((x) => x.entrenos.length)), ult = s.at(-1)
  return (
    <figure class="pilas"><figcaption><h2>Tus 10 últimas semanas</h2><p class="nota">Cada disco es un entreno; el color, su esfuerzo. Esta semana, {num(ult.min)} minutos.</p></figcaption>
      <ol style={{ '--max': max }}>{s.map((x, i) => <li key={x.desde}><span class="pila" aria-hidden="true">{x.entrenos.map((e) => <i key={e.id} class={`disco d-${banda(e.esfuerzo || 1)}`} />)}</span><span class="letra" aria-hidden="true">{i === 9 ? 'Esta' : i % 3 === 0 ? di(x.desde, 'corta') : ''}</span><span class="solo-voz">Semana del {di(x.desde, 'corta')}: {x.entrenos.length} entrenos</span></li>)}</ol>
      <p class="leyenda" aria-hidden="true"><span><i class="disco d-verde" />1 a 4</span><span><i class="disco d-ambar" />5 y 6</span><span><i class="disco d-azul" />7 y 8</span><span><i class="disco d-rojo" />9 y 10</span></p></figure>)
}
function Musculos({ h }) {
  const m = musculos(h); if (!m.length) return null
  const max = Math.max(1, ...m.map((x) => x.series))
  return (<section><h2>Qué has trabajado</h2><p class="nota">Series de los últimos 14 días y cuándo lo tocaste por última vez.</p>
    <ul class="tiras">{m.map((x) => <li key={x.grupo}><span>{mayus(x.grupo)}</span><span class="tira" aria-hidden="true">{x.series > 0 && <i style={{ width: `${x.series / max * 100}%` }} />}</span><span class="dato">{x.series || '–'}<small>{hace(x.dias)}</small></span></li>)}</ul></section>)
}
function Marcas({ h }) {
  const [todas, setTodas] = useState(false), m = marcas(h)
  return (<section><h2>Tus marcas</h2>
    {!m.length ? <p class="nota">Apunta los kilos junto a cada ejercicio y aquí verás cómo suben.</p> : <>
      <ul class="filas">{(todas ? m : m.slice(0, 6)).map((x) => <li key={x.nombre}><div><span><b>{x.nombre}</b><small>{x.ultima === x.mejor ? `Tu mejor peso, ${hace(diasA(x.fecha))}` : `La última vez, ${num(x.ultima, 1)} kg`}</small></span><Linea p={x.puntos} /><span class="dato">{num(x.mejor, 1)} kg{x.mejor > x.primera && <small class="sube">+{num(x.mejor - x.primera, 1)} kg</small>}</span></div></li>)}</ul>
      {m.length > 6 && !todas && <Boton tipo="texto" onClick={() => setTodas(true)}>Ver las {m.length}</Boton>}</>}</section>)
}
const diasA = (f) => Math.round((new Date(hoy() + 'T12:00') - new Date(f + 'T12:00')) / 864e5)
function Linea({ p }) {
  if (p.length < 2) return <span />
  const u = p.slice(-10), v = u.map((x) => x.kg), a = Math.min(...v), b = Math.max(...v), W = 64, H = 26
  const xy = u.map((x, i) => [3 + i * (W - 6) / (u.length - 1), H - 4 - (b === a ? 0.5 : (x.kg - a) / (b - a)) * (H - 8)])
  return <svg class="linea" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={'M' + xy.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L')} /><circle cx={xy.at(-1)[0]} cy={xy.at(-1)[1]} r="3" /></svg>
}
