// Hoy, una sola cosa: lo que toca ahora en grande, el resto del día en el hilo de la plomada y lo demás a un toque
import { useState } from 'preact/hooks'
import { Boton, BotonFoto, Fila, Hoja, Icono, ir, ruta } from '../piezas/basicas.jsx'
import { Plomada } from '../piezas/marca.jsx'
import { avisar, dieta, guardarDia, hechos, tablas } from '../lib/datos.js'
import { hoy, lista, minus, num } from '../lib/fechas.js'
import { enHora } from '../lib/agenda.js'
import { apuntada, salidasDe } from '../lib/plan.js'
import { comidasDe } from '../lib/fiestas.js'
import { HojasDeComida, QueGanas, conArticulo, limpio, marcaHecha, quePlato } from './comida.jsx'

// Lo de ahora cuelga de la plomada. Lo que viene detrás es una línea, y al tocarla se abre para adelantar algo
export function LoDeAhora({ luego, alElegir, children }) {
  const [ve, setVe] = useState(false)
  return (<section class="linea" aria-label="Lo de ahora"><div class="ya"><Plomada alto={64} ancho={24} />{children}</div>
    {luego.length > 0 && <button type="button" class="despues" aria-expanded={ve} onClick={() => setVe(!ve)}><span><b>Después</b> {luego.map((x) => `${enHora(x.h)} ${minus(x.t)}`).join(', ')}</span><Icono n={ve ? 'menos' : 'mas'} t={20} /></button>}
    {ve && <ul class="filas">{luego.map((x) => <Fila key={x.k} t={x.t} d={`A las ${enHora(x.h)}`} hacer={() => { setVe(false); alElegir(x.k) }} />)}</ul>}</section>)
}
// Lo decidido se recoge en pastillas: cada una lleva a su sitio, que es donde se cambia
// Lo que se quedó sin marcar va aparte: las comidas, a Comida; el entreno sube aquí mismo, que es donde se hace o se descarta
export function Decidido({ l, sin, alElegir }) {
  if (!l.length && !sin.length) return null
  const comidas = sin.filter((x) => x.tipo === 'comida'), nombres = lista(comidas.map((x) => minus(x.t))), otros = sin.filter((x) => x.tipo !== 'comida')
  return (<div class="decidido">{comidas.length > 0 && <a class="falta" href="#/comida" aria-label={`Sin marcar: ${nombres}. Decidirlo en Comida`}><span>Sin marcar: <b>{nombres}</b></span><Icono n="sigue" t={18} /></a>}
    {otros.map((x) => <button type="button" class="falta" key={x.k} aria-label={`Sin marcar: ${minus(x.t)}. Decidirlo ahora`} onClick={() => alElegir(x.k)}><span>Sin marcar: <b>{minus(x.t)}</b></span><Icono n="sigue" t={18} /></button>)}
    {l.map(({ t, d, href, hacer, libre }) => { const p = <><Icono n={libre ? 'repetir' : 'bien'} t={18} w={libre ? 2 : 3} /><span>{t}: <b>{d}</b></span></>, di = `${t}: ${d}. Cambiarlo`; return href ? <a key={t} href={href} aria-label={di}>{p}</a> : <button type="button" key={t} aria-label={di} onClick={hacer}>{p}</button> })}</div>)
}
export const TodoDecidido = ({ manana, falta }) => <section class="limpio"><Plomada alto={120} ancho={34} roja={false} /><p>{falta ? 'Por hoy ya está.' : 'No te falta nada.'} {manana}</p></section>
// La comida que toca: su plato, y un toque para marcarla
export function TocaComer({ c, comidas, x, luego, alSalir }) {
  const f = hoy(), fuera = [...salidasDe(f), ...(apuntada()?.que ?? [])].filter((k) => k === 'comida' || k === 'cena').some((k) => comidasDe(k, comidas.map((y) => y.nombre)).includes(c.nombre))
  const hecha = async () => { const v = await marcaHecha(c); avisar(`${c.nombre}, hecha`, 'Deshacer', v) }
  if (fuera) return <div class="tarj"><div class="cuando"><span>{enHora(x.h)}</span><span>Fuera</span></div><h2>{c.nombre} fuera</h2><p>Allí, una foto y a disfrutar.</p><Boton onClick={alSalir}>Preparar el día</Boton><Boton tipo="borde" icono="bien" onClick={hecha}>Ya he comido</Boton></div>
  return (<div class="tarj"><div class="cuando"><span>{enHora(x.h)}</span><span>{num(c.n.kcal)} kcal</span></div><h2>{quePlato({ alimentos: c.al })}</h2>
    <p>{c.al.slice(0, 4).map((a) => `${num(a.gr)} g de ${limpio(a.n).toLowerCase()}`).join(', ')}{c.al.length > 4 ? ` y ${c.al.length - 4} más` : ''}.</p>
    <Boton tipo={luego ? 'tinta' : 'lleno'} icono="bien" onClick={hecha}>Hecha</Boton><div class="dos"><Boton tipo="borde" onClick={() => { location.hash = `/comida/abre/${encodeURIComponent(c.nombre)}` }}>Otra cosa</Boton><Boton tipo="borde" onClick={() => { location.hash = '/comida/pregunta' }}>¿Qué como?</Boton></div></div>)
}
export const nombreAhora = (x, m) => x.tipo === 'cierre' ? 'Ahora, cierra el día' : `${x.h > m + 45 ? 'Luego' : 'Ahora'}, ${conArticulo(x.t)}`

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
