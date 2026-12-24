// «¿Qué como?»: se pregunta antes de comer. La carta de un bar, lo que hay en casa o una duda; tú eliges y al acabar solo confirmas.
import { useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Cabecera, Campo, Fichas, Icono, ir } from '../piezas/basicas.jsx'
import { nutre, suma } from '../lib/alimentos.js'
import { avisar, calculando, calcularPlato, cola, enUnidades, fotoPlato, guardar, nuevoPlato, platos, ponerFotos } from '../lib/datos.js'
import { di, hoy, num, suma as suma_ } from '../lib/fechas.js'
import { prepararFoto } from '../lib/foto.js'
import { cuentas, limpio } from './comida.jsx'
import { FALLOS, Mini, apuntar, conPlato, cualToca, quitar, redondo, totales } from './plato.jsx'

const ahora = () => new Date().toTimeString().slice(0, 5)
const minus = (t) => t ? t[0].toLowerCase() + t.slice(1) : t
const rango = (o) => { const k = totales(o.items).kcal, m = (o.margen ?? 30) / 100; return `${num(redondo(k * (1 - m)))} a ${num(redondo(k * (1 + m)))} kcal` }
// «2 cañas de cerveza», «1 caña», «220 g de merluza»
const dice = (i) => !i.cuanto ? `${num(i.gr)} g de ${minus(i.n)}` : minus(i.cuanto).includes(minus(i.n).slice(0, 4)) ? i.cuanto : `${i.cuanto} de ${minus(i.n)}`
const lleva = (l) => l.map(dice).join(', ')

// ---------- Lo que queda para esa comida ----------
// Lo del día menos lo que ya llevas y lo que aún te toca. Aunque te hayas salido, a una comida no se le quita más de un tercio
export function huecoDe(comida, f = hoy()) {
  const { comidas, lleva: va, meta, fi } = cuentas(f), c = comidas.find((x) => x.nombre === comida), otras = comidas.filter((x) => !x.hecha && !x.fiesta && x !== c), r = suma(va, ...otras.map((x) => x.n)), k = meta.kcal - r.kcal, p = meta.p - r.p
  if (!comidas.length) return null
  if (c?.fiesta) return { c, otras, fiesta: fi }
  return { c, otras, kcal: redondo(Math.max(k, c ? c.n.kcal * 0.67 : 0)), p: Math.round(Math.max(p, c ? c.n.p * 0.8 : 0)) }
}
function contexto(comida) {
  const h = huecoDe(comida)
  return {
    dia: di(hoy()), hora: ahora(), para: comida ? `su «${comida}»` : 'algo suelto, fuera de sus comidas', ...(h?.kcal != null ? { hueco: { kcal: h.kcal, proteina_g: h.p } } : {}),
    ...(h?.fiesta ? { fiesta: { que: h.fiesta.nombre, sus_dos_caprichos: h.fiesta.caprichos } } : {}),
    ...(h?.c && !h.fiesta ? { su_plan_para_esta_comida: h.c.opciones.slice(0, 6).map((o, i) => `Opción ${i + 1} (${num(nutre(o).kcal)} kcal): ${o.alimentos.map((a) => `${a.gr} g de ${limpio(a.n)}`).join(', ')}`) } : {}),
    ...(h?.otras.length ? { ya_descontado_para_despues: h.otras.map((x) => `${x.nombre}, ${num(x.n.kcal)} kcal`) } : {}),
  }
}
const encoge = async (l) => { const r = []; for (const a of l.slice(0, 5)) r.push(await prepararFoto(a, 2000)); return r }
async function pregunta({ antes, comida, archivos = [], nota = null }) {
  let fotos; try { fotos = await encoge(archivos) } catch { return avisar('Esa imagen no se puede abrir. Prueba con otra foto.') }
  const id = await nuevoPlato({ hora: ahora(), comida, antes, elegida: null, nota, contexto: contexto(comida), fotos })
  await calcularPlato(id); ir(`/comida/plato/${id}`, true)
}
export const BotonQueComo = ({ tipo = 'borde', icono, children = '¿Qué como?' }) => <a class={`boton ${tipo}`} href="#/comida/pregunta">{icono && <Icono n={icono} />}<span>{children}</span></a>

// ---------- Preguntar ----------
export function Preguntar() {
  const pend = cuentas().comidas.filter((c) => !c.hecha), [comida, setComida] = useState(() => cualToca() ?? pend[0]?.nombre ?? null), [n, set] = useState(''), [va, setVa] = useState(false), h = huecoDe(comida), manda = async (x) => { setVa(true); await pregunta({ comida, ...x }); setVa(false) }
  return (<main class="pantalla"><Cabecera titulo="¿Qué como?" atras={() => ir('/comida')} />
    <p>{h?.fiesta ? 'Esa comida es de fiesta: no se cuenta. Te digo con qué disfrutar tus dos caprichos y qué dejar pasar.' : h && comida ? <>Pregúntame antes de pedir. Para {sinArticulo(comida)} te quedan <b>{num(h.kcal)} kcal</b> y {num(h.p)} g de proteína.</> : h ? <>Pregúntame antes de picar. Con lo que aún te toca comer, hoy te quedan <b>{num(h.kcal)} kcal</b> libres.</> : 'Pregúntame antes de pedir o de ponerte a cocinar.'}</p>
    {pend.length > 0 && <div class="escala"><span class="etiqueta">¿Para qué comida?</span><Fichas etiqueta="Para qué comida" opciones={[...pend.map((c) => [c.nombre, c.nombre]), [null, 'Es algo de más']]} valor={comida} alCambiar={setComida} /></div>}
    <div class="acciones"><BotonFoto varias tipo="lleno" icono="carta" alElegir={(archivos) => manda({ antes: 'carta', archivos })}>Foto de la carta</BotonFoto><BotonFoto varias tipo="borde" alElegir={(archivos) => manda({ antes: 'casa', archivos })}>Foto de lo que tengo en casa</BotonFoto></div>
    <Campo t="O cuéntamelo" ayuda="Lo que tienes en la nevera, lo que hay en la carta o una duda. También puedes dictarlo."><textarea rows={3} maxLength={600} value={n} onInput={(e) => set(e.currentTarget.value)} placeholder="¿Me puedo tomar dos cañas esta noche?" /></Campo>
    <Boton tipo="borde" disabled={!n.trim() || va} onClick={() => manda({ antes: 'duda', nota: n.trim() })}>Preguntar</Boton>
    <p class="nota">Si la carta tiene varias hojas, mándalas a la vez; si es un código QR, ábrela y mándame una captura. Es para cuadrar tu día, no para alergias: eso pregúntalo siempre en la cocina.</p></main>)
}
const sinArticulo = (c) => /^(snack|desayuno|almuerzo|postre)/i.test(c) ? `el ${minus(c)}` : `la ${minus(c)}`

// ---------- La respuesta ----------
const TITULO = { carta: '¿Qué me pido?', casa: '¿Qué me hago?', duda: 'Tu pregunta' }, ELIJO = { carta: 'Esto me pido', casa: 'Esto me hago', duda: 'Me lo apunto' }
const MIRO = { carta: ['Leyendo la carta…', 'Busco lo que mejor te encaja.'], casa: ['Mirando lo que tienes…', 'Te monto un plato con sus gramos.'], duda: ['Mirando tu día…', 'Te contesto con lo que te queda delante.'] }
const NOSE = { carta: 'Ahí no leo ninguna carta. Acércate un poco y que no haya reflejos.', casa: 'No veo bien qué tienes. Prueba con más luz o escríbelo.', duda: 'No he entendido la pregunta.' }
const Fotitos = ({ x }) => x.fotos > 0 && <span class="fotitos"><Mini id={x.id} clase="foto" />{x.fotos > 1 && <small>y {x.fotos - 1} más</small>}</span>
export function Consulta({ x }) {
  const [n, set] = useState(''), l = x.lectura, h = huecoDe(x.comida, x.fecha), va = calculando(x), espera = va && !navigator.onLine && cola.value.has(`consulta:${x.id}`), bien = !va && x.lectura_estado === 'lista' && l
  const otra = (cambios) => calcularPlato(x.id, { contexto: contexto(x.comida), ...cambios })
  const elige = async (k) => { await guardar('platos', { id: x.id, elegida: k, titulo: l.opciones[k].nombre, items: l.opciones[k].items.map(enUnidades), leida: true }); scrollTo(0, 0); avisar('Apuntado para después. Al acabar, lo confirmas.') }
  const fotosNuevas = async (a, solo) => { try { const antes = solo ? [] : await Promise.all(Array.from({ length: x.fotos }, (_, i) => fotoPlato(x.id, i))); await ponerFotos(x.id, [...antes.filter(Boolean), ...await encoge(a)].slice(0, 6)); await otra({}) } catch { avisar('Esa imagen no se puede abrir') } }
  return (<main class="pantalla"><Cabecera titulo={espera ? 'Guardado para luego' : va ? MIRO[x.antes][0] : TITULO[x.antes]} atras={() => ir('/comida')} />
    {va && <>{x.nota && <p class="cita">{x.nota}</p>}<Fotitos x={x} />{espera ? <Aviso icono="nube">Sin cobertura. Lo tengo guardado: te contesto en cuanto vuelva.</Aviso> : <div class="leyendo" role="status"><span class="carga" aria-hidden="true">{['verde', 'ambar', 'azul', 'rojo'].map((b) => <i key={b} class={`disco d-${b}`} />)}</span><p><b>{MIRO[x.antes][1]}</b> Tardo unos segundos; puedes seguir a lo tuyo.</p></div>}</>}
    {!va && !bien && <><Fotitos x={x} /><Aviso tono="ojo" icono="ojo">{x.lectura_estado === 'leyendo' ? 'Se quedó a medias.' : x.lectura_error === 'no_se_lee' ? `${NOSE[x.antes]}${l?.dudas ? ` ${l.dudas}` : ''}` : x.lectura_error === 'sin_clave' ? 'Falta la clave de la IA. En cuanto esté puesta, te contesto.' : FALLOS[x.lectura_error] ?? FALLOS.fallo}</Aviso>{x.antes !== 'duda' && x.lectura_error === 'no_se_lee' ? <BotonFoto varias tipo="lleno" alElegir={(a) => fotosNuevas(a, true)}>Hacer otra foto</BotonFoto> : <Boton onClick={() => otra({})}>Preguntar otra vez</Boton>}</>}
    {bien && <>
      {x.antes === 'duda' ? <><p class="cita">{x.nota}</p><p class="responde">{l.respuesta}</p></>
        : <div class="con-fotitos"><Fotitos x={x} /><p>{h?.fiesta ? 'Hoy esta comida no se cuenta. ' : h && x.comida ? <>Para {sinArticulo(x.comida)} te quedan <b>{num(h.kcal)} kcal</b> y {num(h.p)} g de proteína. </> : null}{l.respuesta}</p></div>}
      {l.opciones.map((o, k) => <section class="opcion" key={k}><h2>{o.nombre}</h2>{!h?.fiesta && <p class="rango">{rango(o)}</p>}<p>{!h?.fiesta && `Unos ${num(totales(o.items).p)} g de proteína. `}{o.como}</p><p class="nota">Cuento {lleva(o.items)}.</p><Boton tipo={k || x.antes === 'duda' ? 'borde' : 'lleno'} aria-label={`${ELIJO[x.antes]}: ${o.nombre}`} onClick={() => elige(k)}>{ELIJO[x.antes]}</Boton></section>)}
      {l.mejor_otro_dia && <p class="nota">Mejor otro día: {minus(l.mejor_otro_dia).replace(/\.$/, '')}.</p>}
      {l.dudas && <Aviso icono="ojo">{l.dudas}</Aviso>}</>}
    {(bien || (!va && x.antes === 'duda')) && <form class="otra-idea" onSubmit={(e) => { e.preventDefault(); if (n.trim()) otra({ nota: n.trim() }) }}><Campo t={x.antes === 'duda' ? 'Otra pregunta' : '¿Te apetece otra cosa?'}><input value={n} maxLength={300} autocomplete="off" onInput={(e) => set(e.currentTarget.value)} placeholder={x.antes === 'duda' ? '¿Y si pido postre?' : 'Algo de carne, para compartir…'} /></Campo><Boton tipo="borde" type="submit" disabled={!n.trim()}>{x.antes === 'duda' ? 'Preguntar' : 'Buscar otra vez'}</Boton></form>}
    {bien && x.antes !== 'duda' && x.fotos > 0 && x.fotos < 6 && <BotonFoto varias tipo="texto" alElegir={(a) => fotosNuevas(a)}>{x.antes === 'carta' ? 'Falta una hoja de la carta' : 'Añadir otra foto'}</BotonFoto>}
    {bien && <p class="nota">Son estimaciones para cuadrar tu día. No sirven para alergias ni intolerancias.</p>}
    <Boton tipo="texto rojo" icono="papelera" onClick={() => quitar(x)}>{bien && x.antes !== 'duda' ? 'Ninguna: quitarlo' : 'Quitarlo'}</Boton></main>)
}

// ---------- Lo que has elegido ----------
const lista = async (x) => { await apuntar(x.items?.length ? x : { ...x, items: x.lectura.opciones[x.elegida].items.map(enUnidades) }); ir(`/comida/plato/${x.id}`); scrollTo(0, 0) }
export function Elegido({ x, alCambiar }) {
  const o = x.lectura?.opciones?.[x.elegida] ?? {}, items = x.items?.length ? x.items : (o.items ?? []), t = totales(items), h = huecoDe(x.comida, x.fecha)
  return (<main class="pantalla"><Cabecera titulo={x.titulo} atras={() => ir('/comida')} />
    {!h?.fiesta && <div class="cuenta"><p class="grande">{num(t.kcal)} <small>kcal</small></p><p class="macros">{num(t.p)} g de proteína, {num(t.h)} de hidratos y {num(t.g)} de grasa</p></div>}
    {!h?.fiesta && <p class="nota">Es una estimación: puede ir de {rango({ items, margen: o.margen })}.</p>}
    {o.como && <div class="salida"><h3>{x.antes === 'casa' ? 'Cómo se hace' : x.antes === 'carta' ? 'Cómo pedirlo' : 'Cómo hacerlo'}</h3><p>{o.como}</p></div>}
    <section><h2>{x.antes === 'casa' ? 'Para pesar, en crudo' : 'Lo que cuento'}</h2><ul class="filas">{items.map((i, k) => <li key={k}><div><span><b>{i.n}</b>{i.cuanto && <small>{i.cuanto}</small>}</span><span class="dato">{num(i.gr)} g</span></div></li>)}</ul></section>
    <Boton icono="bien" onClick={() => lista(x)}>{x.antes === 'duda' ? 'Ya me lo he tomado' : 'Ya me lo he comido'}</Boton>
    <Boton tipo="borde" onClick={alCambiar}>Al final cambió algo</Boton>
    {x.antes !== 'casa' && <BotonFoto varias tipo="texto" alElegir={async (l) => { await conPlato(l, x.fecha, x.comida); await guardar('platos', { id: x.id, borrado: true }) }}>Mejor le hago una foto al plato</BotonFoto>}
    <Boton tipo="texto" onClick={() => guardar('platos', { id: x.id, elegida: null, items: [], titulo: null })}>Elegir otra cosa</Boton>
    <Boton tipo="texto rojo" icono="papelera" onClick={() => quitar(x)}>Quitarlo</Boton></main>)
}
// En Hoy y en Comida: lo que preguntaste y sigue abierto
export function EnConsulta({ x, ayer }) {
  if (cuentas(x.fecha).comidas.find((c) => c.nombre === x.comida)?.hecha) return null
  const va = calculando(x), ve = () => ir(`/comida/plato/${x.id}`), tit = minus(x.titulo ?? '')
  if (x.elegida != null) return (<section class="medio"><h2>{ayer ? `¿Te tomaste ayer ${tit}?` : `Has elegido ${tit}`}</h2>{!ayer && <p>{x.comida ? `Para ${sinArticulo(x.comida)}. ` : ''}Al acabar, dímelo y queda apuntado.</p>}<div class="dos"><Boton onClick={() => lista(x)}>{ayer ? 'Sí' : 'Ya está'}</Boton><Boton tipo="borde" onClick={ayer ? () => quitar(x) : ve}>{ayer ? 'No' : 'Verlo'}</Boton></div></section>)
  if (ayer || (x.antes === 'duda' && !va && x.lectura_estado === 'lista')) return null
  return <section class="medio"><h2>{va ? MIRO[x.antes][0] : x.lectura_estado === 'lista' ? `Tengo ${x.lectura.opciones.length === 1 ? 'una idea' : `${x.lectura.opciones.length} ideas`} para ${x.comida ? sinArticulo(x.comida) : 'ti'}` : 'Tu pregunta se quedó a medias'}</h2><Boton icono="carta" onClick={ve}>{va ? 'Verlo' : x.lectura_estado === 'lista' ? x.lectura.opciones.length === 1 ? 'Verla' : 'Verlas' : 'Seguir'}</Boton></section>
}
// Lo que elegiste anoche y no confirmaste
export const DeAnoche = () => { const f = suma_(hoy(), -1); return platos.value.filter((x) => x.fecha === f && x.antes && x.elegida != null && !x.apuntado).slice(0, 1).map((x) => <EnConsulta x={x} ayer key={x.id} />) }
