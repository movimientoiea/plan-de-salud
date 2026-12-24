import { useState } from 'preact/hooks'
import { Boton, Campo, Fichas, Hoja, Icono } from './basicas.jsx'
import { MUSCULOS, ultimoPeso } from '../lib/calculo.js'
import { hechos } from '../lib/datos.js'
import { cuando, leerNum, mayus, num } from '../lib/fechas.js'

const cuenta = (x) => x.series ? `${x.series}×${x.reps || '?'}` : x.reps || ''
let n = 0
const clave = () => `m${Date.now().toString(36)}${n++}`

// La tabla leída, escrita en una pizarra. Se toca para corregir y los kilos se apuntan en la misma línea.
export function Pizarra({ e, alCambiar }) {
  const [edita, setEdita] = useState(null)
  const bloques = e.bloques || []
  const cambia = (k, cambios) => alCambiar(bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.map((x) => x.k === k ? { ...x, ...cambios } : x) })))
  const quita = (k) => alCambiar(bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.filter((x) => x.k !== k) })).filter((b) => b.ejercicios.length))
  const guarda = (x) => {
    if (x.k) cambia(x.k, x)
    else { const nuevo = { ...x, k: clave() }; alCambiar(bloques.length ? bloques.map((b, i) => i === bloques.length - 1 ? { ...b, ejercicios: [...b.ejercicios, nuevo] } : b) : [{ nombre: '', formato: '', ejercicios: [nuevo] }]) }
    setEdita(null)
  }
  return (
    <>
      <div class="pizarra">
        {bloques.map((b, i) => (
          <section key={i}>
            {(b.nombre || b.formato) && <h3>{[b.nombre, b.formato].filter(Boolean).join(', ')}</h3>}
            <ul>{b.ejercicios.map((x) => <Linea key={x.k} x={x} id={e.id} alCambiar={(c) => cambia(x.k, c)} alTocar={() => setEdita(x)} />)}</ul>
          </section>))}
        <button type="button" class="anade" onClick={() => setEdita({ nombre: '', series: null, reps: '', kg: null, detalle: '', musculos: [], dudoso: false })}><Icono n="mas" t={20} /> Añadir ejercicio</button>
      </div>
      <Hoja titulo={edita?.k ? 'Corregir ejercicio' : 'Añadir ejercicio'} abierta={!!edita} alCerrar={() => setEdita(null)}>
        {edita && <Editor x={edita} alGuardar={guarda} alQuitar={edita.k ? () => { quita(edita.k); setEdita(null) } : null} />}
      </Hoja>
    </>)
}
function Linea({ x, id, alCambiar, alTocar }) {
  const antes = ultimoPeso(hechos.value, x.nombre, id)
  return (
    <li>
      <button type="button" class="ejercicio" onClick={alTocar} aria-label={`Corregir ${x.nombre} ${cuenta(x)}`}>
        <span class="nombre">{x.nombre} <span class="cuenta">{cuenta(x)}</span></span>
        {x.dudoso && <span class="duda"><Icono n="ojo" t={16} /> Míralo: no se leía bien</span>}
        {(x.detalle || antes) && <span class="detalle">{[x.detalle, antes && `La última vez, ${num(antes.kg, 1)} kg`].filter(Boolean).join('. ')}</span>}
      </button>
      <label class="kilos"><input inputMode="decimal" aria-label={`Kilos de ${x.nombre}`} placeholder="–" defaultValue={x.kg ? num(x.kg, 2) : ''} key={x.kg ?? 'x'} onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => alCambiar({ kg: leerNum(e.currentTarget.value) || null })} /> kg</label>
    </li>)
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
      {alQuitar && <Boton tipo="texto rojo" icono="papelera" onClick={alQuitar}>Quitar de la tabla</Boton>}
    </form>)
}
export { cuando }
