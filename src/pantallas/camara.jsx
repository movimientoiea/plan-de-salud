// «Tu cámara»: cuántas fotos lleva, en qué se equivoca contigo y el interruptor para no corregir.
import { Aviso, Boton, BotonFoto, Cabecera, Icono, ir } from '../piezas/basicas.jsx'
import { META, MINIMO, config, correccion, fotos, guardarCamara, lista, medida } from '../lib/camara.js'
import { avisar, calculando, calcularPlato, dieta, guardar, ia, nuevoPlato } from '../lib/datos.js'
import { di, hoy, num } from '../lib/fechas.js'
import { limpio } from './comida.jsx'
import { encoge } from './plato.jsx'

const activa = () => !!config().si && medida.value.hechas < META
// Una comida sirve si sus alimentos cuadran con las calorías que puso el nutricionista
const sirve = (c) => !c.fiesta && !c.n.falta && c.n.kcal > 0
async function afinar(c, archivos) {
  try {
    const id = await nuevoPlato({ fecha: hoy(), hora: new Date().toTimeString().slice(0, 5), comida: c.nombre, afina: true, real: { kcal: Math.round(c.n.kcal), p: Math.round(c.n.p), h: Math.round(c.n.h), g: Math.round(c.n.g), que: c.al.slice(0, 4).map((a) => limpio(a.n)).join(', ') }, fotos: await encoge(archivos) })
    await calcularPlato(id); const n = medida.value.hechas; avisar(n >= META ? 'Era la última. Ya conozco tus platos.' : `Guardada: ${n} de ${META}. Que aproveche.`)
  } catch { avisar('Esa imagen no se puede abrir. Prueba con otra foto.') }
}
// En cada comida pendiente de tu plan
export function ParaAfinar({ c }) {
  if (!activa() || !sirve(c)) return null
  if (fotos.value.some((x) => x.fecha === hoy() && x.comida === c.nombre && x.lectura_estado !== 'error')) return <span class="nota hecho"><Icono n="bien" t={20} /> Foto para afinar, guardada</span>
  return <BotonFoto varias tipo="texto izq" alElegir={(l) => afinar(c, l)}>Foto para afinar, {medida.value.hechas + 1} de {META}</BotonFoto>
}
// La invitación. Solo cuando la IA ya funciona, y una vez
export function InvitaCamara() {
  const c = config(); if (!ia.value?.clave || !dieta.value || c.si || c.no) return null
  return (<section class="medio"><h2>Afina tu cámara</h2><p>Cuando vayas a comer algo de tu plan, hazle una foto antes. Comparo lo que veo con lo que has pesado y aprendo en qué me equivoco contigo. Con {META} fotos se acaba.</p>
    <div class="dos"><Boton onClick={() => { guardarCamara({ si: true }); avisar('Lo tienes en cada comida, debajo de «Hecha»') }}>Empezar</Boton><Boton tipo="borde" onClick={() => guardarCamara({ no: true })}>Ahora no</Boton></div></section>)
}
export const cuanto = () => { const f = correccion(), n = Math.round(Math.abs(1 - f) * 100); return f === 1 ? null : `un ${n} % ${f < 1 ? 'menos' : 'más'}` }

export function Camara() {
  const m = medida.value, c = config(), h = m.hechas, bien = lista(), f = cuanto(), pct = Math.abs(m.pasa)
  return (<main class="pantalla"><Cabecera titulo={!bien ? h ? `${h} de ${META} fotos` : 'Afina tu cámara' : pct < 3 ? 'Contigo acierto' : m.pasa > 0 ? `Contigo me paso un ${pct} %` : `Contigo me quedo corto un ${pct} %`} atras={() => ir('/comida')} />
    <ol class="quince" style={{ '--n': META }} aria-label={`${h} de ${META} fotos`}>{Array.from({ length: META }, (_, i) => <li key={i} aria-hidden="true"><i class={`disco ${i < h ? '' : 'por'}`} />{(i + 1 === MINIMO || i + 1 === META) && <small>{i + 1}</small>}</li>)}</ol>
    <p>{!bien ? `Cuando vayas a comer algo de tu plan, hazle una foto antes. Comparo lo que veo con lo que has pesado. Con ${MINIMO} fotos empiezo a corregir y con ${META} se acaba.`
      : <>Lo sé por {m.n} platos que pesaste. {f ? c.sin ? '' : <>En cada foto apunto <b>{f}</b> de lo que veo. </> : c.sin ? '' : 'No hay nada que corregir. '}Por plato fallaba un {num(m.antes * 100)} %{!c.sin && f ? `; así, un ${num(m.error * 100)} %` : ''}.</>}</p>
    {bien && <ul class="filas checks"><li><div><button type="button" class="marca" role="checkbox" aria-checked={!c.sin} onClick={() => guardarCamara({ sin: !c.sin })}><i class={`check ${c.sin ? '' : 'si'}`}>{!c.sin && <Icono n="bien" t={20} />}</i><span><b>Corregir mis fotos</b><small>{c.sin ? 'Apagado: apunto lo que veo, sin corregir' : 'Desde ahora. Lo que ya tienes apuntado no cambia'}</small></span></button></div></li></ul>}
    {ia.value && !ia.value.clave && <Aviso tono="ojo" icono="candado">Falta la clave de la IA. Hasta que esté puesta no puedo mirar tus fotos.</Aviso>}
    {h < META && (c.si ? <Boton tipo="texto" onClick={() => { guardarCamara({ si: false, no: true }); avisar('Vale. Lo que llevas se queda.') }}>Dejar de hacer fotos</Boton> : <Boton onClick={() => { guardarCamara({ si: true, no: false }); avisar('Lo tienes en cada comida, debajo de «Hecha»') }}>{h ? 'Seguir haciendo fotos' : 'Empezar'}</Boton>)}
    {fotos.value.length > 0 && <section><h2>Tus fotos</h2><ul class="filas">{fotos.value.map((x) => { const y = m.l.find((z) => z.x === x), d = y && Math.round((y.ia / y.real - 1) * 100); return (
      <li key={x.id}><button type="button" onClick={() => { guardar('platos', { id: x.id, borrado: true }); avisar('Foto quitada', 'Deshacer', () => guardar('platos', { id: x.id, borrado: false })) }}><span><b>{x.comida}, {di(x.fecha, 'corta')}</b><small>{y ? `Vi ${num(y.ia)} kcal y eran ${num(y.real)}${y.vale ? '' : '. Se va demasiado: no cuenta'}` : calculando(x) ? 'Mirándola…' : x.lectura_error === 'sin_clave' ? 'Esperando la clave de la IA' : 'No se ve bien: no cuenta'}</small></span><span class="dato">{y ? d === 0 ? 'Igual' : `${d > 0 ? '+' : '−'}${Math.abs(d)} %` : ''}<small class="enlace">Quitar</small></span></button></li>) })}</ul></section>}
    <p class="nota">Solo valen los platos de tu plan, porque son los que pesas. Si una comida no te lo ofrece, es que a su captura le falta algún alimento. Pon el plato entero y un cubierto al lado, como siempre.</p></main>)
}
