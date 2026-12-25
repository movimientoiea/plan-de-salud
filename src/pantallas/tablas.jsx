// Mis tablas: guardarlas, montarlas y empezarlas con un toque. Y el reloj suelto. Las reglas, en lib/tablas.js y lib/reloj.js
import { useState } from 'preact/hooks'
import { Boton, Cabecera, Campo, Fichas, Fila, Hoja, Icono, ir } from '../piezas/basicas.jsx'
import { Editor, cuenta } from '../piezas/pizarra.jsx'
import { Forma, HojaReloj, Reloj } from '../piezas/reloj.jsx'
import { DE_TABLA, TIPOS, ejercicios, mismo, ultimoPeso } from '../lib/calculo.js'
import { avisar, guardar, hechos, primeraBajada, tablas, todasTablas } from '../lib/datos.js'
import { conNombre, conocidos, empezarTabla, guardarTabla, noGuardar, repetida, sePuede, ultimaDe } from '../lib/tablas.js'
import { DE_SERIE, deEste, marcha, quitar, relojDe, texto } from '../lib/reloj.js'
import { porElegir } from '../lib/tabla.js'
import { cuando, minus, num } from '../lib/fechas.js'

const cuantos = (n) => `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}`, resumen = (t) => { const u = ultimaDe(t); return `${cuantos(ejercicios(t).length)}. ${u ? `La última, ${cuando(u.fecha)}` : 'Sin estrenar'}` }
const empieza = async (t) => { const e = await empezarTabla(t); ir(`/entreno/${e.id}`) }
const nueva = () => ir(`/entrenos/tabla/${crypto.randomUUID()}`)

// ---------- La lista ----------
const vale = (t) => ejercicios(t).length > 0
export function MisTablas() {
  const l = tablas.value.filter((t) => t.nombre || vale(t)), [, otra] = useState(0), r = repetida()
  return (
    <main class="pantalla">
      <Cabecera titulo="Mis tablas" atras="/entrenos" />
      <p>{l.length ? 'Elige una y empiezas, con los kilos de la última vez.' : 'Guarda aquí las tablas que repites y empiézalas con un toque. Vale una que ya hayas hecho o una nueva.'}</p>
      {r && <section class="banda"><h2>{r.titulo}</h2><p>La has repetido. ¿La guardo aquí?</p><div class="dos"><Boton tipo="tinta" onClick={async () => { const t = await guardarTabla(r, r.titulo); avisar('Guardada en tus tablas', 'Deshacer', () => guardar('tablas', { id: t.id, borrado: true })) }}>Guardarla</Boton><Boton tipo="borde" onClick={() => { noGuardar(r.titulo); otra((n) => n + 1) }}>No, gracias</Boton></div></section>}
      {l.length > 0 && <ul class="filas mis-tablas">{l.map((t) => <li key={t.id}><div><a href={`#/entrenos/tabla/${t.id}`}><b>{t.nombre || 'Sin nombre'}</b><small>{resumen(t)}</small></a>{vale(t) && <button type="button" class="boton borde pastilla" aria-label={`Empezar ${t.nombre || 'esta tabla'}`} onClick={() => empieza(t)}><span>Empezar</span></button>}</div></li>)}</ul>}
      <div class="junto"><Boton tipo={l.length ? 'borde' : 'lleno'} icono="mas" onClick={nueva}>Montar una nueva</Boton>
        <Boton tipo="borde" icono="reloj" onClick={() => ir('/entrenos/reloj')}>Solo el reloj</Boton></div>
    </main>)
}

// ---------- Una tabla ----------
function Anadir({ alElegir, alEscribir }) {
  const [q, setQ] = useState(''), t = mismo(q), l = conocidos().filter((x) => !t || mismo(x.nombre).includes(t)), exacto = l.some((x) => mismo(x.nombre) === t)
  return (<div class="junto"><Campo t="Busca un ejercicio"><input type="search" value={q} maxLength={60} autocomplete="off" onInput={(e) => setQ(e.currentTarget.value)} /></Campo>
    {!l.length && !t && <p>Aún no tienes ejercicios apuntados. Escribe el primero.</p>}
    <ul class="filas">{t && !exacto && <Fila t={`Añadir «${q.trim()}»`} d="Pones tú las series" signo="mas" hacer={() => alEscribir(q.trim())} />}{l.slice(0, t ? 12 : 20).map((x) => <Fila key={x.nombre} t={x.nombre} d={[cuenta(x), x.kg && `${num(x.kg, 2)} kg`].filter(Boolean).join(', ') || null} signo="mas" hacer={() => alElegir(x)} />)}</ul></div>)
}
let n = 0
const clave = () => `t${Date.now().toString(36)}${n++}`
export function UnaTabla({ id }) {
  const vieja = todasTablas.value.find((x) => x.id === id), t = vieja ?? { id, nombre: '', tipo: 'fuerza', bloques: [] }, bloques = t.bloques || []
  const [suma, setSuma] = useState(null), [edita, setEdita] = useState(null), [reloj, setReloj] = useState(null)
  if (vieja?.borrado || (!vieja && !primeraBajada.value)) return <main class="pantalla"><Cabecera titulo={vieja ? 'Esta tabla ya no está' : 'Buscando tu tabla…'} atras="/entrenos/tablas" /></main>
  const pon = (c) => guardar('tablas', { ...(vieja ? {} : t), ...c, id }), cambia = (i, f) => pon({ bloques: bloques.map((b, j) => j === i ? f(b) : b) })
  const mete = (i, x) => { const y = { ...x, k: clave() }; if (bloques[i]) cambia(i, (b) => ({ ...b, ejercicios: [...b.ejercicios, y] })); else pon({ bloques: [...bloques, { nombre: '', formato: '', ejercicios: [y] }] }) }
  const guardaEj = (x) => { if (edita.k) cambia(edita.i, (b) => ({ ...b, ejercicios: b.ejercicios.map((y) => y.k === x.k ? x : y) })); else mete(edita.i, x); setEdita(null) }
  const fuera = (i, x) => { const eran = bloques; pon({ bloques: bloques.map((b, j) => j === i ? { ...b, ejercicios: b.ejercicios.filter((y) => y.k !== x.k) } : b).filter((b) => b.ejercicios.length) }); avisar(`${x.nombre}, fuera`, 'Deshacer', () => pon({ bloques: eran })) }
  const borra = async () => { await pon({ borrado: true }); ir('/entrenos/tablas', true); avisar('Tabla quitada. Tus entrenos siguen igual', 'Deshacer', () => pon({ borrado: false })) }
  const otra = conNombre(t.nombre), repe = t.nombre && otra && otra.id !== id, kg = (x) => ultimoPeso(hechos.value, x.nombre)?.kg ?? x.kg
  return (
    <main class="pantalla">
      <Cabecera titulo={t.nombre || 'Tabla nueva'} atras="/entrenos/tablas" />
      {vale(t) && <Boton icono="barra" disabled={!t.nombre} onClick={() => empieza(t)}>{t.nombre ? 'Empezar esta tabla' : 'Ponle un nombre'}</Boton>}
      <Campo t="Nombre" ayuda={repe ? 'Ya tienes otra con este nombre.' : undefined}><input value={t.nombre} maxLength={80} placeholder="Espalda y bíceps" autocomplete="off" onChange={(e) => pon({ nombre: e.currentTarget.value.trim() })} /></Campo>
      {bloques.map((b, i) => { const c = relojDe(b); return (
        <section key={i} class="bloque"><div class="cab-bloque"><h2>{b.nombre || (bloques.length > 1 ? `Bloque ${i + 1}` : 'Ejercicios')}</h2><button type="button" class="enlace" onClick={() => setReloj(i)}>{c ? texto(c) : 'Poner un reloj'}</button></div>
          <ul class="filas con-quitar">{b.ejercicios.map((x) => <li key={x.k}><div><button type="button" disabled={porElegir(x)} onClick={() => setEdita({ ...x, i })}><b>{porElegir(x) ? 'Por elegir al empezar' : x.nombre}</b><small>{[cuenta(x), kg(x) && `${num(kg(x), 2)} kg`].filter(Boolean).join(', ') || 'Sin series puestas'}</small></button><button type="button" class="redondo" aria-label={`Quitar ${x.nombre}`} onClick={() => fuera(i, x)}><Icono n="papelera" t={20} /></button></div></li>)}</ul>
          <Boton tipo="borde" icono="mas" onClick={() => setSuma(i)}>Añadir ejercicio</Boton></section>) })}
      {!bloques.length ? <Boton icono="mas" onClick={() => setSuma(0)}>Añadir el primer ejercicio</Boton> : <Boton tipo="texto" onClick={() => setSuma(bloques.length)}>Añadir otro bloque</Boton>}
      {bloques.length > 0 && <section><h2>Tipo de entreno</h2><Fichas etiqueta="Tipo de entreno" opciones={DE_TABLA} valor={t.tipo} alCambiar={(tipo) => pon({ tipo })} /></section>}
      {vieja && <Boton tipo="texto" icono="papelera" onClick={borra}>Quitar esta tabla</Boton>}
      <Hoja titulo="Añadir ejercicio" abierta={suma != null} alCerrar={() => setSuma(null)}>{suma != null && <Anadir alElegir={(x) => { mete(suma, x); setSuma(null) }} alEscribir={(nombre) => { setSuma(null); setEdita({ nombre, series: null, reps: '', kg: null, detalle: '', musculos: [], dudoso: false, i: suma }) }} />}</Hoja>
      <Hoja titulo={edita?.k ? 'Cambiar ejercicio' : 'Añadir ejercicio'} abierta={!!edita} alCerrar={() => setEdita(null)}>{edita && <Editor x={edita} key={edita.k ?? 'nuevo'} alGuardar={({ i: _, ...x }) => guardaEj(x)} alQuitar={edita.k ? () => { fuera(edita.i, edita); setEdita(null) } : null} />}</Hoja>
      <HojaReloj abierta={reloj != null} c={reloj != null ? relojDe(bloques[reloj]) : null} alCerrar={() => setReloj(null)} alGuardar={(c) => cambia(reloj, (b) => conReloj(b, c))} />
    </main>)
}
// Al elegir reloj, el bloque se llama como lo que se hace. Sin reloj, se queda lo que ponía
export const conReloj = (b, c) => c ? { ...b, reloj: c, formato: texto(c) } : { ...b, reloj: false, formato: b.reloj ? '' : b.formato }

// ---------- Guardar la que has hecho ----------
export function GuardarTabla({ e }) {
  const [abierta, setAbierta] = useState(false), [n, setN] = useState(''); if (!sePuede(e)) return null
  const ya = e.titulo && conNombre(e.titulo), mia = conNombre(n)
  const guarda = async () => { const antes = mia && { ...mia }, t = await guardarTabla(e, n); setAbierta(false); avisar(antes ? 'Tabla cambiada' : 'Guardada en tus tablas', 'Deshacer', () => antes ? guardar('tablas', { id: t.id, nombre: antes.nombre, tipo: antes.tipo, bloques: antes.bloques }) : guardar('tablas', { id: t.id, borrado: true })) }
  return (<><Boton tipo="borde" icono="carta" onClick={() => { setN(e.titulo || TIPOS[e.tipo]); setAbierta(true) }}>{ya ? 'Cambiar la guardada por esta' : 'Guardar en mis tablas'}</Boton>
    <Hoja titulo="Guardar en mis tablas" abierta={abierta} alCerrar={() => setAbierta(false)}>{abierta && <form class="junto" onSubmit={(x) => { x.preventDefault(); if (n.trim()) guarda() }}>
      <p>{cuantos(ejercicios(e).length)}. La próxima vez la empiezas con un toque.</p><Campo t="Nombre"><input value={n} maxLength={80} required autocomplete="off" onInput={(x) => setN(x.currentTarget.value)} /></Campo>
      {mia && <p class="gris">Ya tienes una que se llama así: se cambia por esta.</p>}<Boton type="submit">{mia ? 'Cambiarla' : 'Guardar'}</Boton></form>}</Hoja></>)
}
// Desde el «+» de Hoy: elegir una y a entrenar
export function ElegirTabla({ abierta, alCerrar }) {
  const l = tablas.value.filter(vale)
  return <Hoja titulo="Una de mis tablas" abierta={abierta} alCerrar={alCerrar}>{abierta && <><ul class="filas">{l.map((t) => <Fila key={t.id} t={t.nombre || 'Sin nombre'} d={resumen(t)} hacer={() => { alCerrar(); empieza(t) }} />)}</ul><Boton tipo="texto" onClick={() => { alCerrar(); ir('/entrenos/tablas') }}>Ver mis tablas</Boton></>}</Hoja>
}

// ---------- El reloj suelto ----------
const guardada = () => { try { return JSON.parse(localStorage.getItem('plan-reloj-forma')) } catch { return null } }
export function SoloReloj() {
  const x = deEste('suelto'), [c, set] = useState(x?.c ?? guardada() ?? DE_SERIE.emom), elige = (v) => { set(v); localStorage.setItem('plan-reloj-forma', JSON.stringify(v)) }
  return (
    <main class="pantalla">
      <Cabecera titulo="El reloj" atras="/entrenos/tablas" />
      {marcha.value && !x && !marcha.value.fin && <p class="gris">Tienes otro en marcha en tu entreno: al empezar este, se para.</p>}
      <Reloj id="suelto" c={x?.c ?? c} />
      {x ? <Boton tipo="borde" onClick={() => quitar('suelto')}>Elegir otro reloj</Boton> : <Forma c={c} alCambiar={elige} />}
      <p class="nota">No apunta nada: es solo para contar. Si quieres que quede guardado, empieza una tabla.</p>
    </main>)
}
