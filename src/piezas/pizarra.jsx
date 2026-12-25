import { useState } from 'preact/hooks'
import { Boton, Campo, Fichas, Fila, Hoja, Icono } from './basicas.jsx'
import { Marca, Regla } from './marca.jsx'
import { MUSCULOS, ejercicios, marcas, mismo, ultimoPeso } from '../lib/calculo.js'
import { hechos } from '../lib/datos.js'
import { cualDe, llevaPeso, porElegir } from '../lib/tabla.js'
import { hoy, leerNum, mayus, minus, num } from '../lib/fechas.js'

const cuenta = (x) => x.series ? `${x.series}×${x.reps || '?'}` : x.reps || ''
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
export const elige = (x, i) => ({ ...x.opciones[i], k: x.k, opciones: x.opciones, elegida: true, hecho: false, puesto: false })
export function Elige({ x, alElegir, hecho, explica }) {
  const t = cualDe(x, hecho)
  return <section class="banda elige" aria-label={t}><h2>{t}</h2>{explica && <p class="gris">Toca una y se queda solo esa. Luego puedes cambiarla.</p>}
    <ul>{x.opciones.map((o, i) => <li key={i}><button type="button" onClick={() => alElegir(elige(x, i))}><b>{o.nombre}</b><span>{cuenta(o)}</span></button></li>)}</ul></section>
}
// La misma duda en varias filas se dice y se arregla una sola vez
const igual = (x, y) => mismo(x.nombre) === mismo(y.nombre) && cuenta(x) === cuenta(y)
const DUDA = (n) => n > 1 ? `No lo tengo claro. Sale ${n} veces.` : 'No lo tengo claro. Míralo.'

// La tabla del gimnasio: lo hecho con su marca, lo que toca en grande y el resto debajo. Todo se toca para corregirlo
export function Pizarra({ e, alCambiar, ahora, antes, hoja, alCerrarHoja, sin }) {
  const [edita, setEdita] = useState(null), bloques = e.bloques || [], todos = ejercicios(e), marcado = todos.some((x) => x.hecho), acabado = e.fase === 'hecho'
  const cambia = (k, c) => alCambiar(cambiaEn(bloques, k, c)), quita = (k) => alCambiar(bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.filter((x) => x.k !== k) })).filter((b) => b.ejercicios.length))
  const iguales = (x) => todos.filter((y) => igual(x, y)), duda = (x) => { const l = x.dudoso ? iguales(x) : []; return l[0]?.k === x.k ? DUDA(l.length) : null }
  const guarda = (x, varias) => {
    const vieja = x.k && todos.find((y) => y.k === x.k), l = vieja && varias ? iguales(vieja).map((y) => y.k) : []
    if (x.k) alCambiar(cambiaEn(bloques, x.k, x).map((b) => ({ ...b, ejercicios: b.ejercicios.map((y) => l.includes(y.k) ? { ...y, nombre: x.nombre, musculos: x.musculos, dudoso: false } : y) })))
    else { const nuevo = { ...x, k: clave() }; alCambiar(bloques.length ? bloques.map((b, i) => i === bloques.length - 1 ? { ...b, ejercicios: [...b.ejercicios, nuevo] } : b) : [{ nombre: '', formato: '', ejercicios: [nuevo] }]) }
    setEdita(null)
  }
  const nuevo = () => setEdita({ nombre: '', series: null, reps: '', kg: null, detalle: '', musculos: [], dudoso: false }), mejores = acabado ? marcas(hechos.value).filter((m) => m.superadas && m.fecha === e.fecha).map((m) => m.nombre + m.mejor) : []
  const toca = ahora && todos.find((x) => x.k === ahora)
  return (<>
    {!sin && <div class="tabla">
      {antes}
      {bloques.map((b, i) => (
        <section key={i}>{(b.formato || (b.nombre && mismo(b.nombre) !== mismo(e.titulo))) && <h2>{[b.nombre, b.formato].filter(Boolean).join(', ')}</h2>}
          <ul>{b.ejercicios.map((x) => <li key={x.k}>{porElegir(x) ? <Elige x={x} hecho={acabado || e.fecha < hoy()} explica={x === todos.find(porElegir)} alElegir={(c) => cambia(x.k, c)} /> : x === toca ? <Actual x={x} duda={duda(x)} id={e.id} alCambiar={(c) => cambia(x.k, c)} alTocar={() => setEdita(x)} />
            : <Linea x={x} duda={duda(x)} alVolver={x.opciones ? () => cambia(x.k, { elegida: false, hecho: false }) : null} si={acabado && !marcado ? true : !!x.hecho} mejor={mejores.includes(x.nombre + x.kg)} alMarcar={acabado && !marcado ? null : () => cambia(x.k, { hecho: !x.hecho })} alTocar={() => setEdita(x)} />}</li>)}</ul>
        </section>))}
    </div>}
    {!todos.length && <Boton tipo="borde" icono="mas" onClick={nuevo}>Añadir ejercicio</Boton>}
    <Hoja titulo={edita ? edita.k ? 'Corregir ejercicio' : 'Añadir ejercicio' : 'Corregir la tabla'} abierta={!!edita || !!hoja} alCerrar={() => { setEdita(null); alCerrarHoja?.() }}>
      {edita ? <Editor x={edita} iguales={edita.k ? iguales(edita).length : 1} key={edita.k ?? 'nuevo'} alGuardar={guarda} alQuitar={edita.k ? () => { quita(edita.k); setEdita(null) } : null} />
        : hoja && <><p>Toca el que quieras corregir.</p><ul class="filas con-quitar">{todos.map((x) => { const t = porElegir(x) ? mayus(x.opciones.map((o) => minus(o.nombre)).join(', ').replace(/, ([^,]*)$/, ' o $1')) : x.nombre; return <li key={x.k}><div><button type="button" disabled={porElegir(x)} onClick={() => setEdita(x)}><b>{t}</b><small>{porElegir(x) ? 'Por elegir' : [cuenta(x), x.kg && `${num(x.kg, 2)} kg`].filter(Boolean).join(', ')}</small></button><button type="button" class="redondo" aria-label={`Quitar ${t} ${cuenta(x)}`} onClick={() => quita(x.k)}><Icono n="papelera" t={20} /></button></div></li> })}</ul><Boton tipo="borde" icono="mas" onClick={nuevo}>Añadir ejercicio</Boton></>}
    </Hoja>
  </>)
}
function Linea({ x, duda, alVolver, si, mejor, alMarcar, alTocar }) {
  return (
    <div class="fila-e">
      {alMarcar ? <button type="button" class="marcar" role="checkbox" aria-checked={si} aria-label={`${x.nombre}, hecho`} onClick={alMarcar}><Marca si={si} /></button> : <Marca si={si} />}
      <button type="button" class="ejercicio" onClick={alTocar} aria-label={`Corregir ${x.nombre} ${cuenta(x)}`}>
        <span class="nombre">{x.nombre}{duda ? <small class="duda"><Icono n="ojo" t={18} />{duda}</small> : mejor ? <small>Tu mejor marca</small> : x.detalle && <small class="detalle">{x.detalle}</small>}</span>
        <span class="cuenta">{cuenta(x)}</span><b class="kg">{x.kg ? `${num(x.kg, 2)} kg` : ''}</b>
      </button>
      {alVolver && <button type="button" class="redondo" aria-label={`Cambiar ${x.nombre} por otra opción de la tabla`} onClick={alVolver}><Icono n="cambio" t={20} /></button>}
    </div>)
}
// El ejercicio de ahora, en grande: los kilos se ponen con los botones, escribiéndolos o arrastrando la regla
function Actual({ x, duda, id, alCambiar, alTocar }) {
  const u = ultimoPeso(hechos.value, x.nombre, id), v = x.kg ?? null, pon = (kg) => alCambiar({ kg: kg > 0 ? Math.min(500, kg) : null, puesto: false }), texto = v ? num(v, 2) : '', guia = u ? num(u.kg, 2) : '0'
  const con = llevaPeso(x)
  return (
    <section class="banda actual" aria-label={`Ahora, ${x.nombre}`}>
      <header><h2>{x.nombre}</h2><span>{cuenta(x)}</span></header>
      {duda && <button type="button" class="enlace con-ojo" onClick={alTocar}><Icono n="ojo" t={20} />{duda}</button>}
      {con && <><div class="suma">
        <button type="button" class="redondo borde" aria-label="Bajar 2,5 kg" onClick={() => pon(v == null ? u?.kg ?? 0 : v - 2.5)}><Icono n="menos" w={2.5} /></button>
        <label><input inputMode="decimal" aria-label={`Kilos de ${x.nombre}`} placeholder={guia} value={texto} key={texto} style={{ width: `${Math.max(1.2, (texto || guia).length * .6)}em` }} onFocus={(e) => e.currentTarget.select()}
          onInput={(e) => { e.currentTarget.style.width = `${Math.max(1.2, (e.currentTarget.value || guia).length * .6)}em` }} onChange={(e) => pon(leerNum(e.currentTarget.value) || 0)} />kg</label>
        <button type="button" class="redondo borde" aria-label="Subir 2,5 kg" onClick={() => pon(v == null ? u?.kg ?? 2.5 : v + 2.5)}><Icono n="mas" w={2.5} /></button>
      </div>
      <Regla valor={v ?? u?.kg ?? 0} alCambiar={pon} nombre={x.nombre} /></>}
      {((con && u) || x.detalle) && <p class="gris">{[con && u && `La última vez, ${num(u.kg, 2)} kg`, x.detalle].filter(Boolean).join('. ').replace(/([^.])$/, '$1.')}</p>}
      <div class="enlaces">{!con ? <button type="button" class="enlace" onClick={() => alCambiar({ peso: true })}>Hoy lo hago con kilos</button> : v == null && (!u || x.peso === true) && <button type="button" class="enlace" onClick={() => alCambiar({ peso: false })}>Es sin kilos</button>}
        {x.opciones && <button type="button" class="enlace" onClick={() => alCambiar({ elegida: false })}>Elegir otra</button>}</div>
    </section>)
}
function Editor({ x, iguales = 1, alGuardar, alQuitar }) {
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
