import { signal } from '@preact/signals'
import { useState } from 'preact/hooks'
import { Boton, Campo, Fichas, Fila, Hoja, Icono } from './basicas.jsx'
import { DibujoDeAhora, HojaDibujo } from './dibujo.jsx'
import { AlReloj, esIphone } from './alarma.jsx'
import { Callado } from './reloj.jsx'
import { callado, pregunta } from '../lib/sonido.js'
import { Marca, Regla } from './marca.jsx'
import { MUSCULOS, ejercicios, marcas, mismo, ultimoPeso } from '../lib/calculo.js'
import { hechos, perfil } from '../lib/datos.js'
import { carga } from '../lib/fuerza.js'
import { nivel } from '../lib/refuerzo.js'
import { cambiado, choca, comoEstaba, cualDe, llevaPeso, porElegir } from '../lib/tabla.js'
import { abreSonido, comoSalio, mm, mudo, ponMudo, relojDe, texto } from '../lib/reloj.js'
import { CUANTO, comoFueron, con, cuanto, cuentaReps, hechasDe, kilosDe, mas, ponCuanto, porSeries, sigue, tocan } from '../lib/series.js'
import { enLetra, hoy, leerNum, lista, mayus, minus, num } from '../lib/fechas.js'

export const cuenta = (x) => x.series ? `${x.series}×${x.reps || '?'}` : x.reps || ''
let n = 0
const clave = () => `m${Date.now().toString(36)}${n++}`
// «Prensa hecha», «Fondos hechos»: el botón dice el ejercicio que acabas
export function hecho(nombre) {
  const p = nombre.split(' ')[0].toLowerCase()
  return `${nombre} ${/(as|iones)$/.test(p) ? 'hechas' : /(a|ión|^bici)$/.test(p) ? 'hecha' : /s$/.test(p) && !/(press|cross)$/.test(p) ? 'hechos' : 'hecho'}`
}
// El que toca: el primero sin hacer
export const elQueToca = (e) => ejercicios(e).find((x) => !x.hecho)
export const cambiaEn = (bloques, k, c) => (bloques || []).map((b) => ({ ...b, ejercicios: b.ejercicios.map((x) => x.k === k ? { ...x, ...c } : x) }))

// Elegir una de las que da la tabla, y volver a verlas todas si no era esa
export const elige = (x, i) => ({ ojo: null, cambio: null, para: null, ...x.opciones[i], k: x.k, opciones: x.opciones, elegida: true, hecho: false, puesto: false, visto: false, antes: null })
export function Elige({ x, alElegir, hecho, explica }) {
  const t = cualDe(x, hecho)
  return <section class="banda elige" aria-label={t}><h2>{t}</h2>{explica && <p class="gris">Toca una y se queda solo esa. Luego puedes cambiarla.</p>}
    <ul>{x.opciones.map((o, i) => <li key={i}><button type="button" onClick={() => alElegir(elige(x, i))}><b>{o.nombre}</b><span>{cuenta(o)}</span>{o.ojo && <small><Icono n="ojo" t={18} />{o.ojo}</small>}</button></li>)}</ul></section>
}
// La misma duda en varias filas se dice y se arregla una sola vez
const igual = (x, y) => mismo(x.nombre) === mismo(y.nombre) && cuenta(x) === cuenta(y)
// Con otro nombre ya es otro ejercicio: el aviso y el cambio eran del de antes
const LIMPIO = { ojo: null, cambio: null, para: null, visto: false, antes: null }
const DUDA = (n) => n > 1 ? `No lo tengo claro. Sale ${n} veces.` : 'No lo tengo claro. Míralo.'

// Lo que choca con lo que cuidas: el porqué y el cambio, de un toque. Nada se cambia solo. Si un ejercicio sale varias veces, se decide una
const tocayo = (x, y) => mismo(x.nombre) === mismo(y.nombre), distintas = (l) => l.map(cuenta).filter((t, i, m) => t && m.indexOf(t) === i)
const cambiaIguales = (bloques, x, hacer) => bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.map((y) => choca(y) && tocayo(x, y) ? { ...y, ...hacer(y) } : y) }))
// Lo que ya has hecho para fortalecer vuelve con el nivel que te toca hoy
const alDia = (x) => { const n = x.cambio?.para && nivel(hechos.value, x.cambio, perfil.value?.cuidado); return n ? { ...x, cambio: { ...x.cambio, ...n } } : x }
function Remedio({ x: suyo, bloques, alCambiar }) {
  const x = alDia(suyo), quita = () => alCambiar(bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.filter((y) => !(choca(y) && tocayo(x, y))) })).filter((b) => b.ejercicios.length), `${x.nombre}, fuera por hoy`)
  const t = x.cambio ? distintas(bloques.flatMap((b) => b.ejercicios).filter((y) => choca(y) && y.cambio && tocayo(x, y)).map((y) => alDia(y).cambio)) : []
  return <div class="remedio">
    {x.cambio ? <Boton tipo="borde" icono="cambio" onClick={() => alCambiar(cambiaIguales(bloques, x, (y) => cambiado(alDia(y))), `Cambiado por ${minus(x.cambio.nombre)}`)}><span>Cambiar por {minus(x.cambio.nombre)}{t.length === 1 && <i> {t[0]}</i>}</span></Boton> : <>{!x.hoyNo && <p class="gris">No tengo claro un cambio: pregúntale a tu entrenador.</p>}<Boton tipo="borde" onClick={quita}>Quitarlo por hoy</Boton></>}
    {x.cambio?.para && <p class="gris">{[x.cambio.para, x.cambio.por].filter(Boolean).join('. ').replace(/([^.])$/, '$1.')}</p>}
    <button type="button" class="enlace" onClick={() => alCambiar(cambiaIguales(bloques, x, () => ({ visto: true })), `Se queda ${minus(x.nombre)}`)}>Dejarlo como está<span class="solo-voz">: {x.nombre}</span></button></div>
}
const deLaTabla = (e, k) => { const { ojo = null, cambio = null } = ejercicios(e).find((x) => x.k === k) ?? {}; return { ojo, cambio } }
export function Choques({ e, hinchadas = [], alCambiar }) {
  // Con una zona hinchada, hoy choca todo lo que la carga. Se mira al momento: no se guarda en la tabla hasta que decides
  const bloques = !hinchadas.length ? e.bloques || [] : (e.bloques || []).map((b) => ({ ...b, ejercicios: b.ejercicios.map((x) => { const z = !x.visto && !porElegir(x) && hinchadas.find((y) => carga(y, x)); return z ? { ...x, ojo: `Con ${z.z} así, hoy mejor no.`, cambio: null, hoyNo: true } : x }) }))
  const l = ejercicios({ bloques }).filter(choca), sin = l.filter((x, i) => l.findIndex((y) => tocayo(x, y)) === i); if (!sin.length) return null
  return <section class="banda choques" aria-label="Ojo con tu tabla de hoy"><h2 class="titular">{sin.length === 1 ? 'Ojo con un ejercicio' : `Ojo con ${enLetra(sin.length)} ejercicios`}</h2>
    <ul>{sin.map((x) => <li key={x.k}><h3>{x.nombre}<i> {lista(distintas(l.filter((y) => tocayo(x, y))))}</i></h3><p>{x.ojo}</p><Remedio x={x} bloques={bloques} alCambiar={(b, t) => alCambiar(b.map((y) => ({ ...y, ejercicios: y.ejercicios.map(({ hoyNo, ...z }) => hoyNo ? { ...z, ...deLaTabla(e, z.k) } : z) })), t)} /></li>)}</ul>
    <p class="gris">Lo miro con lo que pusiste en tus datos. Si algo te duele, para: mandan tu médico o tu fisio.</p></section>
}
// La tabla del gimnasio: lo hecho con su marca, lo que toca en grande y el resto debajo. Todo se toca para corregirlo
export function Pizarra({ e, alCambiar, ahora, antes, hoja, alCerrarHoja, sin, reloj }) {
  const [edita, setEdita] = useState(null), bloques = e.bloques || [], todos = ejercicios(e), marcado = todos.some((x) => x.hecho), acabado = e.fase === 'hecho'
  const cambia = (k, c) => alCambiar(cambiaEn(bloques, k, c)), quita = (k) => alCambiar(bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.filter((x) => x.k !== k) })).filter((b) => b.ejercicios.length))
  const iguales = (x) => todos.filter((y) => igual(x, y)), duda = (x) => { const l = x.dudoso ? iguales(x) : []; return l[0]?.k === x.k ? DUDA(l.length) : null }
  const guarda = (x, varias) => {
    const vieja = x.k && todos.find((y) => y.k === x.k), l = vieja && varias ? iguales(vieja).map((y) => y.k) : []
    if (x.k) alCambiar(cambiaEn(bloques, x.k, vieja && mismo(vieja.nombre) !== mismo(x.nombre) ? { ...x, ...LIMPIO } : x).map((b) => ({ ...b, ejercicios: b.ejercicios.map((y) => l.includes(y.k) ? { ...y, nombre: x.nombre, musculos: x.musculos, dudoso: false, ...(mismo(vieja.nombre) === mismo(x.nombre) ? {} : LIMPIO) } : y) })))
    else { const nuevo = { ...x, k: clave() }; alCambiar(bloques.length ? bloques.map((b, i) => i === bloques.length - 1 ? { ...b, ejercicios: [...b.ejercicios, nuevo] } : b) : [{ nombre: '', formato: '', ejercicios: [nuevo] }]) }
    setEdita(null)
  }
  const nuevo = () => setEdita({ nombre: '', series: null, reps: '', kg: null, detalle: '', musculos: [], dudoso: false }), mejores = acabado ? marcas(hechos.value).filter((m) => m.superadas && m.fecha === e.fecha).map((m) => m.nombre + m.mejor) : []
  const toca = ahora && todos.find((x) => x.k === ahora)
  // Con el reloj delante, el formato no se dice dos veces
  const titulo = (b, suyo) => { const f = suyo && b.formato && b.formato === texto(relojDe(b)) ? '' : b.formato; return (f || (b.nombre && mismo(b.nombre) !== mismo(e.titulo))) && <h2>{[b.nombre, f].filter(Boolean).join(', ')}</h2> }
  return (<>
    {!sin && <div class="tabla">
      {antes}
      {bloques.map((b, i) => (
        <section key={i}>{titulo(b, reloj?.(b, i))}
          {b.salio && <p class="gris">{mayus(comoSalio(b.salio))}.</p>}{reloj?.(b, i)}
          <ul>{b.ejercicios.map((x) => <li key={x.k}>{porElegir(x) ? <Elige x={x} hecho={acabado || e.fecha < hoy()} explica={x === todos.find(porElegir)} alElegir={(c) => cambia(x.k, c)} /> : x === toca ? <Actual x={x} serie={e.fase === 'tabla' && porSeries(x) && !reloj?.(b, i)} duda={duda(x)} id={e.id} alCambiar={(c) => cambia(x.k, c)} alTocar={() => setEdita(x)}>{e.fase === 'tabla' && choca(x) && <><p class="con-ojo"><Icono n="ojo" t={20} />{x.ojo}</p><Remedio x={x} bloques={bloques} alCambiar={(b) => alCambiar(b)} /></>}</Actual>
            : <Linea x={x} duda={duda(x)} volver={x.antes ? `Volver a ${minus(x.antes.nombre)}, como en la tabla` : `Cambiar ${x.nombre} por otra opción de la tabla`} alVolver={x.antes ? () => cambia(x.k, comoEstaba(x)) : x.opciones ? () => cambia(x.k, { elegida: false, hecho: false }) : null} si={acabado && !marcado ? true : !!x.hecho} mejor={mejores.includes(x.nombre + x.kg)} alMarcar={acabado && !marcado ? null : () => cambia(x.k, { hecho: !x.hecho })} alTocar={() => setEdita(x)} />}</li>)}</ul>
        </section>))}
    </div>}
    {!todos.length && <Boton tipo="borde" icono="mas" onClick={nuevo}>Añadir ejercicio</Boton>}
    <Hoja titulo={edita ? edita.k ? 'Corregir ejercicio' : 'Añadir ejercicio' : 'Corregir la tabla'} abierta={!!edita || !!hoja} alCerrar={() => { setEdita(null); alCerrarHoja?.() }}>
      {edita ? <Editor x={edita} iguales={edita.k ? iguales(edita).length : 1} key={edita.k ?? 'nuevo'} alGuardar={guarda} alQuitar={edita.k ? () => { quita(edita.k); setEdita(null) } : null} />
        : hoja && <><p>Toca el que quieras corregir.</p><ul class="filas con-quitar">{todos.map((x) => { const t = porElegir(x) ? mayus(x.opciones.map((o) => minus(o.nombre)).join(', ').replace(/, ([^,]*)$/, ' o $1')) : x.nombre; return <li key={x.k}><div><button type="button" disabled={porElegir(x)} onClick={() => setEdita(x)}><b>{t}</b><small>{porElegir(x) ? 'Por elegir' : [cuenta(x), x.kg && `${num(x.kg, 2)} kg`].filter(Boolean).join(', ')}</small></button><button type="button" class="redondo" aria-label={`Quitar ${t} ${cuenta(x)}`} onClick={() => quita(x.k)}><Icono n="papelera" t={20} /></button></div></li> })}</ul><Boton tipo="borde" icono="mas" onClick={nuevo}>Añadir ejercicio</Boton></>}
    </Hoja>
  </>)
}
function Linea({ x, duda, volver, alVolver, si, mejor, alMarcar, alTocar }) {
  return (
    <div class="fila-e">
      {alMarcar ? <button type="button" class="marcar" role="checkbox" aria-checked={si} aria-label={`${x.nombre}, hecho`} onClick={alMarcar}><Marca si={si} /></button> : <Marca si={si} />}
      <button type="button" class="ejercicio" onClick={alTocar} aria-label={`Corregir ${x.nombre} ${cuenta(x)}`}>
        <span class="nombre">{x.nombre}{duda ? <small class="duda"><Icono n="ojo" t={18} />{duda}</small> : mejor ? <small>Tu mejor marca{comoFueron(x) && <><br />{comoFueron(x)}</>}</small> : x.antes ? <small class="detalle">En la tabla, {minus(x.antes.nombre)}</small> : comoFueron(x) ? <small class="detalle">{comoFueron(x)}</small> : x.detalle && <small class="detalle">{x.detalle}</small>}</span>
        <span class="cuenta">{cuenta(x)}</span><b class="kg">{x.kg ? `${num(x.kg, 2)} kg` : ''}</b>
      </button>
      {alVolver && <button type="button" class="redondo" aria-label={volver} onClick={alVolver}><Icono n="cambio" t={20} /></button>}
    </div>)
}
// La casilla lleva «defaultValue»: con «value», si la pantalla se repinta mientras escribes, se borraría lo escrito
// El ejercicio de ahora, en grande: los kilos se ponen con los botones, escribiéndolos o arrastrando la regla
function Actual({ x, serie, duda, id, alCambiar, alTocar, children }) {
  const u = ultimoPeso(hechos.value, x.nombre, id), v = serie ? kilosDe(x, u) : x.kg ?? null, pon = (kg) => alCambiar({ kg: kg > 0 ? Math.min(500, kg) : null, puesto: false }), texto = v ? num(v, 2) : '', guia = u ? num(u.kg, 2) : '0'
  const con = llevaPeso(x), [como, setComo] = useState(null)
  return (
    <section class="banda actual" aria-label={`Ahora, ${x.nombre}`}>
      <header><h2>{x.nombre}</h2><span>{cuenta(x)}</span></header>
      <DibujoDeAhora x={x} alAbrir={setComo} /><HojaDibujo x={como} alCerrar={() => setComo(null)} />
      {serie && <Series x={x} alCambiar={alCambiar} />}
      {duda && <button type="button" class="enlace con-ojo" onClick={alTocar}><Icono n="ojo" t={20} />{duda}</button>}
      {children}
      {con && <><div class="suma">
        <button type="button" class="redondo borde" aria-label="Bajar 2,5 kg" onClick={() => pon(v == null ? u?.kg ?? 0 : v - 2.5)}><Icono n="menos" w={2.5} /></button>
        <label><input inputMode="decimal" aria-label={`Kilos de ${x.nombre}`} placeholder={guia} defaultValue={texto} key={texto} style={{ width: `${Math.max(1.2, (texto || guia).length * .6)}em` }} onFocus={(e) => e.currentTarget.select()}
          onInput={(e) => { e.currentTarget.style.width = `${Math.max(1.2, (e.currentTarget.value || guia).length * .6)}em` }} onChange={(e) => { const n = leerNum(e.currentTarget.value) || 0; if (!(n > 0)) e.currentTarget.value = ''; pon(n) }} />kg</label>
        <button type="button" class="redondo borde" aria-label="Subir 2,5 kg" onClick={() => pon(v == null ? u?.kg ?? 2.5 : v + 2.5)}><Icono n="mas" w={2.5} /></button>
      </div>
      <Regla valor={v ?? u?.kg ?? 0} alCambiar={pon} nombre={x.nombre} /></>}
      {serie && cuentaReps(x) && hechasDe(x).length < x.series && <Reps x={x} />}
      {((con && u) || x.detalle) && <p class="gris">{[con && u && `La última vez, ${num(u.kg, 2)} kg`, x.detalle].filter(Boolean).join('. ').replace(/([^.])$/, '$1.')}</p>}
      <div class="enlaces">{!con ? <button type="button" class="enlace" onClick={() => alCambiar({ peso: true })}>Hoy lo hago con kilos</button> : v == null && (!u || x.peso === true) && <button type="button" class="enlace" onClick={() => alCambiar({ peso: false })}>Es sin kilos</button>}
        {x.visto && x.cambio && <button type="button" class="enlace" onClick={() => alCambiar(cambiado(x))}>Cambiar por {minus(x.cambio.nombre)}</button>}
        {x.antes ? <button type="button" class="enlace" onClick={() => alCambiar(comoEstaba(x))}>Volver a {minus(x.antes.nombre)}</button> : x.opciones && <button type="button" class="enlace" onClick={() => alCambiar({ elegida: false })}>Elegir otra</button>}</div>
    </section>)
}
// ---------- Serie a serie ----------
// Las repeticiones que ves son las que se apuntan. Se cambian antes de tocar «hecha» y, en la serie siguiente, vuelven a las que tocan
const deAhora = signal(null)
const repsDe = (x) => { const i = hechasDe(x).length, a = deAhora.value; return a?.k === x.k && a.i === i ? a.r : tocan(x, i) ?? hechasDe(x).at(-1)?.r ?? null }
const ponReps = (x, r) => { deAhora.value = { k: x.k, i: hechasDe(x).length, r: Math.max(0, Math.min(200, r)) } }
export const estaSerie = (x, id) => ({ kg: kilosDe(x, ultimoPeso(hechos.value, x.nombre, id)), r: cuentaReps(x) ? repsDe(x) : null })
function Mas({ que, v, alCambiar }) {
  return <div class="suma chica"><button type="button" class="redondo borde" aria-label={`Una ${que} menos`} disabled={!v} onClick={() => alCambiar((v ?? 1) - 1)}><Icono n="menos" w={2.5} /></button><p role="status"><b>{v ?? '–'}</b> {v === 1 ? 'repetición' : 'repeticiones'}</p><button type="button" class="redondo borde" aria-label={`Una ${que} más`} onClick={() => alCambiar((v ?? 9) + 1)}><Icono n="mas" w={2.5} /></button></div>
}
const Reps = ({ x }) => <Mas que="repetición" v={repsDe(x)} alCambiar={(r) => ponReps(x, r)} />
// Un disco por serie: las hechas, con sus repeticiones; la de ahora, con el aro rojo. Las hechas se tocan para corregirlas
function Series({ x, alCambiar }) {
  const [i, setI] = useState(null), l = hechasDe(x), n = Math.max(x.series, l.length), ve = i != null && l[i]
  const pon = (c) => alCambiar(con(x, l.map((s, j) => j === i ? { ...s, ...c } : s)))
  return (<>
    <ol class="discos" aria-label={`Series: ${l.length} de ${x.series} hechas`}>{Array.from({ length: n }, (_, j) => <li key={j}>{l[j] ? <button type="button" class="si" onClick={() => setI(j)} aria-label={`Serie ${j + 1}, hecha${l[j].kg ? `, ${num(l[j].kg, 2)} kilos` : ''}${l[j].r != null ? `, ${l[j].r} repeticiones` : ''}. Corregirla`}>{l[j].r ?? <Icono n="bien" t={20} w={3} />}</button> : <span class={j === l.length ? 'es' : ''}><span class="solo-voz">Serie </span>{j + 1}<span class="solo-voz">{j === l.length ? ', la de ahora' : ', por hacer'}</span></span>}</li>)}</ol>
    <Hoja titulo={`Serie ${(i ?? 0) + 1}`} abierta={!!ve} alCerrar={() => setI(null)}>{ve && <div class="junto">
      {(ve.kg || llevaPeso(x)) && <Campo t="Kilos"><input inputMode="decimal" key={i} defaultValue={ve.kg ? num(ve.kg, 2) : ''} onChange={(e) => pon({ kg: Math.min(500, leerNum(e.currentTarget.value) || 0) || null })} /></Campo>}
      {cuentaReps(x) && <Mas que="repetición" v={ve.r} alCambiar={(r) => pon({ r: Math.max(0, Math.min(200, r)) })} />}
      <Boton onClick={() => setI(null)}>Listo</Boton>
      <Boton tipo="texto" icono="papelera" onClick={() => { alCambiar(con(x, l.filter((_, j) => j !== i))); setI(null) }}>Quitar esta serie</Boton></div>}</Hoja></>)
}
// El descanso, en el pie: se alarga o se salta, y al acabar vuelve el botón de la serie
export function Descanso({ q, luego }) {
  const [son, setSon] = useState(false)
  return (<section class="descanso" aria-label="Descanso">
    <p><span>Descansa. Luego, {luego}</span><button type="button" class="redondo" aria-label={mudo.value ? 'Poner el sonido' : 'Quitar el sonido'} aria-pressed={!mudo.value} onClick={() => { ponMudo(!mudo.value); abreSonido() }}><Icono n={mudo.value ? 'mudo' : 'voz'} /></button></p>
    <b role="timer">{mm(Math.ceil(q.s))}</b><i aria-hidden="true"><u style={{ width: `${Math.min(1, q.parte) * 100}%` }} /></i>
    <div class="dos"><Boton tipo="borde" onClick={() => mas(30)}>30 s más</Boton><Boton tipo="tinta" onClick={sigue}>Sigo ya</Boton></div>{mudo.value ? null : pregunta.value != null || callado.value ? <Callado /> : <div class="enlaces"><button type="button" class="enlace" onClick={() => setSon(true)}>Cómo suena</button><AlReloj corto quedan={() => q.s} para="el final del descanso" /></div>}
    <Hoja titulo="Cómo suena" abierta={son} alCerrar={() => setSon(false)}>{son && <div class="junto"><Callado /><Boton onClick={() => setSon(false)}>Listo</Boton></div>}</Hoja></section>)
}
export const HojaDescanso = ({ abierta, alCerrar }) => <Hoja titulo="Descanso entre series" abierta={abierta} alCerrar={alCerrar}>{abierta && <div class="junto"><Fichas etiqueta="Cuánto descansas" opciones={CUANTO} valor={cuanto.value} alCambiar={ponCuanto} /><p class="gris">Vale para todas tus tablas desde la próxima serie. Suena al acabar, también en silencio, y debería hacerlo con el móvil bloqueado. No cierres la app del todo{esIphone() ? '; si lo haces, usa «Al Reloj del iPhone»' : ''}.</p><Boton onClick={alCerrar}>Listo</Boton></div>}</Hoja>
export const HojaOtro = ({ abierta, l, alElegir, alCerrar }) => <Hoja titulo="Hacer otro antes" abierta={abierta} alCerrar={alCerrar}>{abierta && <><p>Si está ocupado, haz otro. Luego sigo por donde ibas.</p><ul class="filas">{l.map((x) => <Fila key={x.k} t={x.nombre} d={[cuenta(x), hechasDe(x).length > 0 && `llevas ${hechasDe(x).length}`].filter(Boolean).join(', ')} hacer={() => alElegir(x.k)} />)}</ul></>}</Hoja>
export function Editor({ x, iguales = 1, alGuardar, alQuitar }) {
  const [varias, setVarias] = useState(true)
  const [v, set] = useState({ ...x, series: x.series ?? '', kg: x.kg ? num(x.kg, 2) : '' })
  const p = (k) => (e) => set({ ...v, [k]: e.currentTarget.value })
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (v.nombre.trim()) alGuardar({ ...v, nombre: mayus(v.nombre.trim()), series: parseInt(v.series, 10) || null, reps: v.reps.trim(), kg: leerNum(v.kg) || null, detalle: v.detalle.trim(), dudoso: false }, iguales > 1 && varias) }}>
      <Campo t="Ejercicio"><input value={v.nombre} onInput={p('nombre')} required autocomplete="off" /></Campo>
      {iguales > 1 && <Fichas etiqueta="Dónde cambia el nombre" opciones={[[true, `Cambiar los ${iguales} iguales`], [false, 'Solo este']]} valor={varias} alCambiar={setVarias} />}
      <div class="tres">
        <Campo t="Series"><input inputMode="numeric" value={v.series} onInput={p('series')} /></Campo>
        <Campo t="Repeticiones"><input value={v.reps} onInput={p('reps')} autocomplete="off" /></Campo>
        <Campo t="Kilos"><input inputMode="decimal" value={v.kg} onInput={p('kg')} /></Campo>
      </div>
      <Campo t="Detalle"><input value={v.detalle} onInput={p('detalle')} autocomplete="off" /></Campo>
      <span class="etiqueta">Músculos, el principal primero</span>
      <Fichas varias etiqueta="Músculos" opciones={MUSCULOS.map((m) => [m, mayus(m)])} valor={v.musculos || []} alCambiar={(m) => set({ ...v, musculos: m })} />
      <Boton type="submit">Guardar</Boton>
      {alQuitar && <Boton tipo="texto" icono="papelera" onClick={alQuitar}>Quitar de la tabla</Boton>}
    </form>)
}
