import { render } from 'preact'
import { useEffect } from 'preact/hooks'
import { effect, signal, untracked } from '@preact/signals'
import { Icono, ayuda, ir, propone, ruta, sePropone } from './piezas/basicas.jsx'
import { Espera } from './piezas/marca.jsx'
import { bajadas, arrancar, deEnlace, listo, perfil, primeraBajada, quien, recuperando, sinc, toast } from './lib/datos.js'
import { TuSemana } from './pantallas/plan.jsx'
import { Cuadrante } from './pantallas/cambios.jsx'
import { Hoy, conFoto } from './pantallas/hoy.jsx'
import { Mas } from './pantallas/ahora.jsx'
import { Cerrar, Entreno } from './pantallas/entreno.jsx'
import { MisTablas, SoloReloj, UnaTabla } from './pantallas/tablas.jsx'
import { Entrenos, Progreso } from './pantallas/lista.jsx'
import { BorrarCuenta, Clave, Puerta, Yo } from './pantallas/yo.jsx'
import { Bienvenida } from './pantallas/primero.jsx'
import { Comida, Dieta, Dietas } from './pantallas/comida.jsx'
import { Plato } from './pantallas/plato.jsx'
import { Preguntar } from './pantallas/quecomo.jsx'
import { Pregunta, Respuesta } from './pantallas/pregunta.jsx'
import { Camara } from './pantallas/camara.jsx'
import { MisEjercicios } from './pantallas/ejercicios.jsx'
import { HojaMejora, Propuestas } from './pantallas/mejoras.jsx'
import { Dedo, Guia, Guias, HojaAyuda, Novedades, Palabras, PonerIcono } from './pantallas/ayuda.jsx'
import { Copia } from './pantallas/copia.jsx'
import { Papelera } from './pantallas/papelera.jsx'
import { repasarAvisos } from './lib/avisos.js'
import { Suplementos } from './pantallas/suplementos.jsx'
import { Frente } from './pantallas/frente.jsx'
import { Salud } from './pantallas/salud.jsx'
import { Mesa, Prevision, Respira } from './pantallas/ritmo.jsx'
import { Compra } from './pantallas/compra.jsx'
import { Historia, Historias } from './pantallas/historia.jsx'
import { Aprende, Cocina, Tanda } from './pantallas/cocina.jsx'
import { asentar } from './lib/salud.js'
import { repasarCopias } from './lib/copia.js'
import { arrancaLetra } from './lib/letra.js'

arrancaLetra() // antes de pintar nada, para que no salte

const nueva = signal(null)
// El enlace del correo para poner otra contraseña, al abrir la app o con ella abierta
const enlace = () => { deEnlace(); if (recuperando.value) ruta.value = '/hoy' }
enlace(); addEventListener('hashchange', enlace)
effect(() => { if (bajadas.value) untracked(asentar) })
const MENU = [['/hoy', 'hoy', 'Hoy'], ['/entrenos', 'barra', 'Entrenos'], ['/comida', 'plato', 'Comida'], ['/progreso', 'progreso', 'Progreso'], ['/yo', 'yo', 'Yo']]

const CON_MAS = ['/entrenos', '/comida', '/progreso', '/yo']
function App() {
  const r = ruta.value, [, a, b, c] = r.split('/')
  useEffect(() => { document.querySelector('main h1')?.setAttribute('tabindex', '-1') }, [r])
  const puede = listo.value && !recuperando.value && !!quien.value && a !== 'alta' && a !== 'respira' && !!perfil.value?.peso_kg
  useEffect(() => { sePropone.value = puede; propone.value = null; ayuda.value = null }, [puede, r])
  if (!listo.value) return null
  if (recuperando.value) return <><Clave /><Toast /></>
  if (a === 'alta' && b) return <Puerta codigo={b} key="alta" />
  if (!quien.value) return <Puerta key="entrar" />
  if (!perfil.value?.peso_kg) {
    if (!primeraBajada.value && sinc.value !== 'sinred' && sinc.value !== 'error') return <main class="pantalla"><Espera><b>Trayendo tus datos…</b></Espera></main>
    return <><Bienvenida /><Toast /></>
  }
  const dentro = a === 'entreno' || a === 'respira'
  return (<>
    {a === 'entreno' && c === 'cerrar' ? <Cerrar id={b} key={r} /> : a === 'entreno' ? <Entreno id={b} key={r} /> : a === 'respira' ? <Respira /> : a === 'pregunta' ? (b ? <Respuesta id={b} key={r} /> : <Pregunta />) : a === 'entrenos' ? (b === 'tablas' ? <MisTablas /> : b === 'tabla' ? <UnaTabla id={c} key={r} /> : b === 'reloj' ? <SoloReloj /> : b === 'ejercicios' ? <Historias /> : b === 'ejercicio' ? <Historia k={decodeURIComponent(c ?? '')} key={r} /> : <Entrenos />) : a === 'comida' ? (b === 'dietas' ? <Dietas /> : b === 'dieta' ? <Dieta id={c} key={r} /> : b === 'plato' ? <Plato id={c} key={r} /> : b === 'pregunta' ? <Preguntar /> : b === 'camara' ? <Camara /> : b === 'suplementos' ? <Suplementos /> : b === 'mesa' ? <Mesa /> : b === 'cocina' ? <Cocina comida={decodeURIComponent(c ?? '')} key={r} /> : b === 'tanda' ? <Tanda /> : b === 'aprende' ? <Aprende /> : b === 'compra' ? <Compra /> : b === 'prevision' ? <main class="pantalla"><Prevision /></main> : <Comida abre={b === 'abre' ? decodeURIComponent(c ?? '') : null} key={b} />) : a === 'progreso' ? <Progreso parte={b} mas={c} /> : a === 'yo' ? (b === 'papelera' ? <Papelera /> : b === 'borrar' ? <BorrarCuenta /> : b === 'copia' ? <Copia /> : b === 'ejercicios' ? <MisEjercicios /> : b === 'propuestas' ? <Propuestas id={c} key={r} /> : b === 'guias' ? <Guias /> : b === 'guia' ? <Guia id={c} key={r} /> : b === 'palabras' ? <Palabras /> : b === 'novedades' ? <Novedades /> : b === 'icono' ? <PonerIcono /> : b === 'salud' ? <Salud /> : b === 'frente' ? <Frente abre={c} key={r} /> : <Yo abre={b} key={r} />) : a === 'hoy' && b === 'semana' ? <TuSemana l={c} key={r} /> : a === 'hoy' && b === 'cuadrante' ? <Cuadrante /> : <Hoy abre={a === 'hoy' && b !== 'dia' ? b : null} todo={b === 'dia'} />}
    {CON_MAS.includes(r) && <Mas conFoto={conFoto} key={r} />}
    {!dentro && <nav class="menu" aria-label="Secciones">{MENU.map(([h, i, t]) => { const si = r.startsWith(h); return <a key={h} href={'#' + h} class={si ? 'si' : ''} aria-current={si ? 'page' : undefined}><Icono n={i} /><span>{t}</span></a> })}</nav>}
    <Dedo r={r} />
    <HojaAyuda /><HojaMejora />
    <Toast dentro={dentro} />
  </>)
}
function Toast({ dentro }) {
  const t = toast.value
  return (<div class={`toast ${dentro ? 'dentro' : ''}`} role="status" aria-live="polite">
    {nueva.value && !t && <p><span>Hay una versión nueva</span><button type="button" onClick={() => { nueva.value.postMessage('saltar') }}>Actualizar</button></p>}
    {t && <p key={t.id}><span>{t.texto}</span>{t.accion && <button type="button" onClick={() => { toast.value = null; t.hacer?.() }}>{t.accion}</button>}</p>}
  </div>)
}
addEventListener('error', (e) => console.error('app', e.message))
arrancar().then(() => Promise.all([repasarAvisos(), repasarCopias()])).catch((e) => { console.error('arranque', e); document.getElementById('app').innerHTML = '<main class="pantalla"><div class="junto"><h1>No he podido abrir tus datos</h1><p>Cierra la app del todo y vuelve a abrirla. Si sigue igual, bórrala de tu pantalla de inicio y ponla otra vez desde Safari: lo que ya subió a tu nube vuelve al entrar.</p></div></main>' })
render(<App />, document.getElementById('app'))

if ('serviceWorker' in navigator && location.protocol === 'https:' || new URLSearchParams(location.search).has('sw')) {
  let recargado = false
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!recargado && nueva.value) { recargado = true; location.reload() } })
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data?.ir) ir(e.data.ir) })
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const mira = (w) => w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) nueva.value = w })
    if (reg.waiting && navigator.serviceWorker.controller) nueva.value = reg.waiting
    reg.addEventListener('updatefound', () => mira(reg.installing))
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}) })
  }).catch((e) => console.error('sw', e.message))
}
export { ir }
