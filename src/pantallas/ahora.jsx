// Hoy, una sola cosa: lo que toca ahora en grande, el resto del día en el hilo de la plomada y lo demás a un toque
import { useState } from 'preact/hooks'
import { Boton, BotonFoto, Fila, Hoja, Icono, ir, ruta } from '../piezas/basicas.jsx'
import { Plomada } from '../piezas/marca.jsx'
import { avisar, dieta, guardarDia, hechos, tablas } from '../lib/datos.js'
import { hoy, num } from '../lib/fechas.js'
import { enHora } from '../lib/agenda.js'
import { apuntada, salidasDe } from '../lib/plan.js'
import { comidasDe } from '../lib/fiestas.js'
import { HojasDeComida, QueGanas, conArticulo, limpio, marcaHecha, quePlato } from './comida.jsx'

// Lo pasado va en tinta y se recoge; lo que quedó sin marcar se queda a la vista, y se toca
export function Hilo({ l, ya, m, alElegir, children }) {
  const [ve, setVe] = useState(false), corte = l.includes(ya) ? ya.h : m, hechas = l.filter((x) => x.hecha), quedan = l.filter((x) => !x.hecha && x.k !== ya?.k), antes = quedan.filter((x) => x.h < Math.min(corte, m)), luego = quedan.filter((x) => !antes.includes(x))
  const Punto = ({ x, c = '' }) => <li class={c}><i class="pto" aria-hidden="true" />{x.hecha ? <div class="f"><time>{enHora(x.h)}</time><b>{x.t}</b></div> : <button type="button" class="f" onClick={() => alElegir(x.k)} aria-label={`${x.t}, a las ${enHora(x.h)}${c ? ', sin marcar' : ''}. Abrirlo`}><time>{enHora(x.h)}</time><b>{x.t}</b>{c && <small>Sin marcar</small>}</button>}</li>
  return (<ol class="linea" aria-label="Tu día">
    {ve && hechas.map((x) => <Punto key={x.k} x={x} c="fue" />)}
    {hechas.length > 0 && <li class="fue"><i class="pto" aria-hidden="true" /><button type="button" class="f" aria-expanded={ve} onClick={() => setVe(!ve)}><b>{ve ? 'Ver menos' : hechas.length === 1 ? '1 cosa hecha' : `${hechas.length} cosas hechas`}</b></button></li>}
    {antes.map((x) => <Punto key={x.k} x={x} c="falta" />)}
    <li class="ya" aria-current="step"><Plomada alto={64} ancho={24} roja={!!ya} />{children}</li>
    {luego.map((x) => <Punto key={x.k} x={x} />)}
  </ol>)
}
// La comida que toca: su plato, y un toque para marcarla
export function TocaComer({ c, comidas, x, luego, alSalir }) {
  const f = hoy(), fuera = [...salidasDe(f), ...(apuntada()?.que ?? [])].filter((k) => k === 'comida' || k === 'cena').some((k) => comidasDe(k, comidas.map((y) => y.nombre)).includes(c.nombre))
  const hecha = async () => { const v = await marcaHecha(c); avisar(`${c.nombre}, hecha`, 'Deshacer', v) }
  if (fuera) return <div class="tarj"><div class="cuando"><span>{enHora(x.h)}</span><span>Fuera</span></div><h2>{c.nombre} fuera</h2><p>Allí, una foto y a disfrutar.</p><Boton onClick={alSalir}>Preparar el día</Boton><Boton tipo="borde" icono="bien" onClick={hecha}>Ya he comido</Boton></div>
  return (<div class="tarj"><div class="cuando"><span>{enHora(x.h)}</span><span>{num(c.n.kcal)} kcal</span></div><h2>{quePlato({ alimentos: c.al })}</h2>
    <p>{c.al.slice(0, 4).map((a) => `${num(a.gr)} g de ${limpio(a.n).toLowerCase()}`).join(', ')}{c.al.length > 4 ? ` y ${c.al.length - 4} más` : ''}.</p>
    <Boton tipo={luego ? 'tinta' : 'lleno'} icono="bien" onClick={hecha}>Hecha</Boton><div class="dos"><Boton tipo="borde" onClick={() => { location.hash = `/comida/abre/${encodeURIComponent(c.nombre)}` }}>Otra cosa</Boton><Boton tipo="borde" onClick={() => { location.hash = '/comida/pregunta' }}>¿Qué como?</Boton></div></div>)
}
export const nombreAhora = (x, m) => x.tipo === 'cierre' ? 'Cierra el día' : `${x.h > m + 45 ? 'Luego' : 'Ahora'}, ${conArticulo(x.t)}`

// «+»: apuntar cualquier cosa, desde cualquier hora
export function Apuntar({ abierta, alCerrar, conFoto, hacer }) {
  const F = ({ k, ...p }) => <Fila {...p} hacer={() => { alCerrar(); hacer[k]() }} />
  return (<Hoja titulo="Apuntar" abierta={abierta} alCerrar={alCerrar}>{abierta && <>
    {hacer.antojo && <section><h3>¿Tienes antojo?</h3><QueGanas alElegir={(k) => { alCerrar(); hacer.antojo(k) }} /></section>}
    <BotonFoto camara alElegir={(a) => { alCerrar(); conFoto(a) }}>Foto de la tabla</BotonFoto>
    <ul class="filas">
      {hacer.plato && <F k="plato" icono="camara" t="Lo que voy a comer" d="Una foto y sale lo que lleva" />}
      <F k="escribe" icono="lapiz" t="Un entreno, escrito o dictado" d="O solo el tiempo, sin tabla" />
      {hacer.tabla && <F k="tabla" icono="carta" t="Una de mis tablas" d="Con los kilos de la última vez" />}
      <F k="juega" icono="pulso" t="Un deporte" d="Fútbol, pádel, nadar, yoga…" />
      <F k="anda" icono="andar" t="Salir a andar" d="Cuenta desde que sales" />
      {hacer.sale && <F k="sale" icono="hoy" t="Me voy a salir" d="Comida, cena o copas" />}
      <F k="pesa" icono="progreso" t="Peso y medidas" d="A mano o desde una foto" />
      <F k="pregunta" icono="idea" t="Preguntarle a Aplomo" d="Escrito o dictado, con tus datos delante" />
    </ul></>}</Hoja>)
}
// El mismo «+» en las otras cuatro secciones: el antojo se resuelve ahí mismo y lo demás se abre en Hoy
export function Mas({ conFoto }) {
  const [abierta, setAbierta] = useState(false), [ganas, setGanas] = useState(null), a = (k) => () => ir(`/hoy/${k}`)
  return (<><button type="button" class="apunta flota" aria-label="Apuntar algo" onClick={() => setAbierta(true)}><Icono n="mas" t={26} /></button>
    <Apuntar abierta={abierta} alCerrar={() => setAbierta(false)} conFoto={conFoto} hacer={{ pregunta: () => ir('/pregunta'), antojo: dieta.value && setGanas, plato: dieta.value && !ruta.value.startsWith('/comida') && (() => ir('/comida')), escribe: a('escribe'), tabla: tablas.value.some((t) => t.bloques?.length) && a('tabla'), juega: a('juega'), anda: a('anda'), sale: dieta.value && hechos.value.length > 0 && a('sale'), pesa: a('medirse') }} />
    {ganas && <HojasDeComida que="antojo" ganas={ganas} alCerrar={() => setGanas(null)} />}</>)
}
