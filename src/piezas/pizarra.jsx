import { useState } from 'preact/hooks'
import { Boton, Campo, Fichas, Fila, Hoja, Icono } from './basicas.jsx'
import { Marca, Regla } from './marca.jsx'
import { MUSCULOS, ejercicios, marcas, ultimoPeso } from '../lib/calculo.js'
import { hechos } from '../lib/datos.js'
import { leerNum, mayus, num } from '../lib/fechas.js'

const cuenta = (x) => x.series ? `${x.series}×${x.reps || '?'}` : x.reps || ''
let n = 0
const clave = () => `m${Date.now().toString(36)}${n++}`
// «Prensa hecha», «Fondos hechos»: el botón dice el ejercicio que acabas
export function hecho(nombre) {
  const p = nombre.split(' ')[0].toLowerCase()
  return `${nombre} ${/(as|iones)$/.test(p) ? 'hechas' : /(a|ión)$/.test(p) ? 'hecha' : /s$/.test(p) && !/(press|cross)$/.test(p) ? 'hechos' : 'hecho'}`
}
// El que toca: el primero sin hacer
export const elQueToca = (e) => ejercicios(e).find((x) => !x.hecho)
export const cambiaEn = (bloques, k, c) => (bloques || []).map((b) => ({ ...b, ejercicios: b.ejercicios.map((x) => x.k === k ? { ...x, ...c } : x) }))

// La tabla del gimnasio: lo hecho con su marca, lo que toca en grande y el resto debajo. Todo se toca para corregirlo
export function Pizarra({ e, alCambiar, ahora, antes, hoja, alCerrarHoja, sin }) {
  const [edita, setEdita] = useState(null), bloques = e.bloques || [], todos = ejercicios(e), marcado = todos.some((x) => x.hecho), acabado = e.fase === 'hecho'
  const cambia = (k, c) => alCambiar(cambiaEn(bloques, k, c)), quita = (k) => alCambiar(bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.filter((x) => x.k !== k) })).filter((b) => b.ejercicios.length))
  const guarda = (x) => {
    if (x.k) cambia(x.k, x)
    else { const nuevo = { ...x, k: clave() }; alCambiar(bloques.length ? bloques.map((b, i) => i === bloques.length - 1 ? { ...b, ejercicios: [...b.ejercicios, nuevo] } : b) : [{ nombre: '', formato: '', ejercicios: [nuevo] }]) }
    setEdita(null)
  }
  const nuevo = () => setEdita({ nombre: '', series: null, reps: '', kg: null, detalle: '', musculos: [], dudoso: false }), mejores = acabado ? marcas(hechos.value).filter((m) => m.superadas && m.fecha === e.fecha).map((m) => m.nombre + m.mejor) : []
  const toca = ahora && todos.find((x) => x.k === ahora)
  return (<>
    {!sin && <div class="tabla">
      {antes}
      {bloques.map((b, i) => (
        <section key={i}>{(b.nombre || b.formato) && <h2>{[b.nombre, b.formato].filter(Boolean).join(', ')}</h2>}
          <ul>{b.ejercicios.map((x) => <li key={x.k}>{x === toca ? <Actual x={x} id={e.id} alCambiar={(c) => cambia(x.k, c)} alTocar={() => setEdita(x)} />
            : <Linea x={x} si={acabado && !marcado ? true : !!x.hecho} mejor={mejores.includes(x.nombre + x.kg)} alMarcar={acabado && !marcado ? null : () => cambia(x.k, { hecho: !x.hecho })} alTocar={() => setEdita(x)} />}</li>)}</ul>
        </section>))}
    </div>}
    {!todos.length && <Boton tipo="borde" icono="mas" onClick={nuevo}>Añadir ejercicio</Boton>}
    <Hoja titulo={edita ? edita.k ? 'Corregir ejercicio' : 'Añadir ejercicio' : 'Corregir la tabla'} abierta={!!edita || !!hoja} alCerrar={() => { setEdita(null); alCerrarHoja?.() }}>
      {edita ? <Editor x={edita} key={edita.k ?? 'nuevo'} alGuardar={guarda} alQuitar={edita.k ? () => { quita(edita.k); setEdita(null) } : null} />
        : hoja && <><p>Toca el que quieras corregir.</p><ul class="filas">{todos.map((x) => <Fila key={x.k} t={x.nombre} d={[cuenta(x), x.kg && `${num(x.kg, 2)} kg`].filter(Boolean).join(', ')} signo="lapiz" hacer={() => setEdita(x)} />)}</ul><Boton tipo="borde" icono="mas" onClick={nuevo}>Añadir ejercicio</Boton></>}
    </Hoja>
  </>)
}
function Linea({ x, si, mejor, alMarcar, alTocar }) {
  return (
    <div class="fila-e">
      {alMarcar ? <button type="button" class="marcar" role="checkbox" aria-checked={si} aria-label={`${x.nombre}, hecho`} onClick={alMarcar}><Marca si={si} /></button> : <Marca si={si} />}
      <button type="button" class="ejercicio" onClick={alTocar} aria-label={`Corregir ${x.nombre} ${cuenta(x)}`}>
        <span class="nombre">{x.nombre}{x.dudoso ? <small class="duda"><Icono n="ojo" t={18} />Se leía mal. Míralo.</small> : mejor ? <small>Tu mejor marca</small> : x.detalle && <small class="detalle">{x.detalle}</small>}</span>
        <span class="cuenta">{cuenta(x)}</span><b class="kg">{x.kg ? `${num(x.kg, 2)} kg` : ''}</b>
      </button>
    </div>)
}
// El ejercicio de ahora, en grande: los kilos se ponen con los botones, escribiéndolos o arrastrando la regla
function Actual({ x, id, alCambiar, alTocar }) {
  const u = ultimoPeso(hechos.value, x.nombre, id), v = x.kg ?? null, pon = (kg) => alCambiar({ kg: kg > 0 ? Math.min(500, kg) : null, puesto: false }), texto = v ? num(v, 2) : '', guia = u ? num(u.kg, 2) : '0'
  return (
    <section class="banda actual" aria-label={`Ahora, ${x.nombre}`}>
      <header><h2>{x.nombre}</h2><span>{cuenta(x)}</span></header>
      {x.dudoso && <button type="button" class="enlace con-ojo" onClick={alTocar}><Icono n="ojo" t={20} />Se leía mal. Míralo.</button>}
      <div class="suma">
        <button type="button" class="redondo borde" aria-label="Bajar 2,5 kg" onClick={() => pon(v == null ? u?.kg ?? 0 : v - 2.5)}><Icono n="menos" w={2.5} /></button>
        <label><input inputMode="decimal" aria-label={`Kilos de ${x.nombre}`} placeholder={guia} value={texto} key={texto} style={{ width: `${Math.max(1.2, (texto || guia).length * .6)}em` }} onFocus={(e) => e.currentTarget.select()}
          onInput={(e) => { e.currentTarget.style.width = `${Math.max(1.2, (e.currentTarget.value || guia).length * .6)}em` }} onChange={(e) => pon(leerNum(e.currentTarget.value) || 0)} />kg</label>
        <button type="button" class="redondo borde" aria-label="Subir 2,5 kg" onClick={() => pon(v == null ? u?.kg ?? 2.5 : v + 2.5)}><Icono n="mas" w={2.5} /></button>
      </div>
      <Regla valor={v ?? u?.kg ?? 0} alCambiar={pon} nombre={x.nombre} />
      {(u || x.detalle) && <p class="gris">{[u && `La última vez, ${num(u.kg, 2)} kg`, x.detalle].filter(Boolean).join('. ').replace(/([^.])$/, '$1.')}</p>}
    </section>)
}
function Editor({ x, alGuardar, alQuitar }) {
  const [v, set] = useState({ ...x, series: x.series ?? '', kg: x.kg ? num(x.kg, 2) : '' })
  const p = (k) => (e) => set({ ...v, [k]: e.currentTarget.value })
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (v.nombre.trim()) alGuardar({ ...v, nombre: mayus(v.nombre.trim()), series: parseInt(v.series, 10) || null, reps: v.reps.trim(), kg: leerNum(v.kg) || null, detalle: v.detalle.trim(), dudoso: false }) }}>
      <Campo t="Ejercicio"><input value={v.nombre} onInput={p('nombre')} required autocomplete="off" /></Campo>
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
