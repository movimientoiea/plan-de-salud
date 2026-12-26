// «¿Qué como?»: se pregunta antes de comer. La carta de un bar, lo que hay en casa o una duda; tú eliges y al acabar solo confirmas.
import { useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Cabecera, Campo, Fichas, Fila, Icono, ir } from '../piezas/basicas.jsx'
import { Cifra, Espera, Margen } from '../piezas/marca.jsx'
import { nutre, suma } from '../lib/alimentos.js'
import { avisar, calculando, calcularPlato, cola, enUnidades, fotoPlato, guardar, nuevoPlato, platos, ponerFotos } from '../lib/datos.js'
import { di, hoy, minus, num, suma as suma_ } from '../lib/fechas.js'
import { prepararFoto } from '../lib/foto.js'
import { conArticulo as sinArticulo, cuentas, limpio } from './comida.jsx'
import { FALLOS, Mini, apuntar, conPlato, cualToca, quitar, redondo, totales } from './plato.jsx'

const ahora = () => new Date().toTimeString().slice(0, 5)
const entreDos = (o) => { const k = totales(o.items).kcal, m = (o.margen ?? 30) / 100; return [redondo(k * (1 - m)), redondo(k * (1 + m))] }
// «2 cañas de cerveza», «1 caña», «220 g de merluza»
const dice = (i) => !i.cuanto ? `${num(i.gr)} g de ${minus(i.n)}` : minus(i.cuanto).includes(minus(i.n).slice(0, 4)) ? i.cuanto : `${i.cuanto} de ${minus(i.n)}`
const lleva = (l) => l.map(dice).join(', ').replace(/(\d) (?=(g|ml|kg)\b)/g, '$1\u00a0')

// ---------- Lo que queda para esa comida ----------
// Una comida de tu plan lleva siempre la cifra de tu plan: lo que hayas comido de más no se le resta. Algo suelto, lo que quede del día
export function huecoDe(comida, f = hoy()) {
  const { comidas, lleva: va, meta, fi } = cuentas(f), c = comidas.find((x) => x.nombre === comida), otras = comidas.filter((x) => !x.hecha && !x.fiesta && x !== c)
  if (!comidas.length) return null
  if (c?.suelta) return { c, otras, suelta: true }
  if (c?.fiesta) return { c, otras, fiesta: fi }
  if (c) return { c, otras, kcal: Math.round(c.n.kcal), p: Math.round(c.n.p) }
  const r = suma(va, ...otras.map((x) => x.n))
  return { c, otras, kcal: redondo(Math.max(meta.kcal - r.kcal, 0)), p: Math.round(Math.max(meta.p - r.p, 0)) }
}
function contexto(comida) {
  const h = huecoDe(comida)
  return {
    dia: di(hoy()), hora: ahora(), para: comida ? `su «${comida}»` : 'algo suelto, fuera de sus comidas', ...(h?.kcal != null ? { hueco: { kcal: h.kcal, proteina_g: h.p } } : {}),
    ...(h?.fiesta ? { fiesta: { que: h.fiesta.nombre, sus_dos_caprichos: h.fiesta.caprichos } } : {}),
    ...(h?.suelta ? { dia_libre: 'Hoy esta comida es libre: no se cuenta ni se compara con su plan' } : {}),
    ...(h?.c && !h.fiesta && !h.suelta ? { su_plan_para_esta_comida: h.c.opciones.slice(0, 6).map((o, i) => `Opción ${i + 1} (${num(nutre(o).kcal)} kcal): ${o.alimentos.map((a) => `${a.gr} g de ${limpio(a.n)}`).join(', ')}`) } : {}),
    ...(!h?.c && h?.otras.length ? { ya_descontado_para_despues: h.otras.map((x) => `${x.nombre}, ${num(x.n.kcal)} kcal`) } : {}),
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
  return (<main class="pantalla aire"><Cabecera titulo="¿Qué como?" atras={() => ir('/comida')} />
    <div class="junto">{h?.kcal != null ? <Cifra n={num(h.kcal)} letra={72}>{comida ? <>kcal para {sinArticulo(comida)},<br />con {num(h.p)} g de proteína</> : <>kcal libres hoy, con lo<br />que aún te toca comer</>}</Cifra>
      : <p>{h?.fiesta ? 'Esa comida es de fiesta: no se cuenta. Te digo con qué disfrutar tus dos caprichos y qué dejar pasar.' : h?.suelta ? 'Hoy esa comida es libre: no se cuenta. Pregúntame lo que quieras.' : 'Pregúntame antes de pedir o de ponerte a cocinar.'}</p>}
      {pend.length > 0 && <Fichas etiqueta="Para qué comida" opciones={[...pend.map((c) => [c.nombre, c.nombre]), [null, 'Es algo de más']]} valor={comida} alCambiar={setComida} />}</div>
    <div class="dos tarjetas"><BotonFoto varias grande tipo="tarjeta" icono="carta" alElegir={(archivos) => manda({ antes: 'carta', archivos })}>Foto de{' '}<br />la carta</BotonFoto><BotonFoto varias grande tipo="tarjeta-t" icono="nevera" alElegir={(archivos) => manda({ antes: 'casa', archivos })}>Foto de mi nevera</BotonFoto></div>
    <form class="pregunta-caja" onSubmit={(e) => { e.preventDefault(); if (n.trim() && !va) manda({ antes: 'duda', nota: n.trim() }) }}><label for="duda">O pregúntame</label>
      <div><textarea id="duda" rows={3} maxLength={600} value={n} onInput={(e) => set(e.currentTarget.value)} placeholder="¿Me puedo tomar dos cañas esta noche?" /><button type="submit" class="redondo lleno" aria-label="Preguntar" disabled={!n.trim() || va}><Icono n="enviar" /></button></div></form>
    <p class="nota">Si la carta tiene varias hojas, mándalas juntas; si es un código QR, ábrela y mándame una captura. Es para cuadrar tu día, no para alergias: eso pregúntalo siempre en el sitio.</p></main>)
}

// ---------- La respuesta ----------
const TITULO = { carta: '¿Qué me pido?', casa: '¿Qué me hago?', duda: 'Tu pregunta' }, ELIJO = { carta: 'Esto me pido', casa: 'Esto me hago', duda: 'Me lo apunto' }
const MIRO = { carta: ['Leyendo la carta…', 'Busco lo que mejor te encaja.'], casa: ['Mirando lo que tienes…', 'Te monto un plato con sus gramos.'], duda: ['Mirando tu día…', 'Te contesto con lo que te queda delante.'] }
const NOSE = { carta: 'Ahí no leo ninguna carta. Acércate un poco y que no haya reflejos.', casa: 'No veo bien qué tienes. Prueba con más luz o escríbelo.', duda: 'No he entendido la pregunta.' }
const Fotitos = ({ x }) => x.fotos > 0 && <span class="fotitos"><Mini id={x.id} clase="foto" alt={`${x.antes === 'carta' ? 'La carta' : 'Lo que tienes'}${x.fotos > 1 ? `, ${x.fotos} fotos` : ''}`} /></span>
// Cada plato, de lo menos a lo más que puede ser, y la plomada en lo que te queda
function Barras({ l, kcal, para }) {
  const r = l.slice(0, 3).map(entreDos), lo = Math.min(kcal, ...r.map((x) => x[0])), hi = Math.max(kcal, ...r.map((x) => x[1])), a = lo - (hi - lo) * .22, X = (k) => Math.round(10 + (k - a) / ((hi - a) * 1.04 || 1) * 330), y = 8 + r.length * 50, x = Math.max(24, Math.min(326, X(kcal))), der = x > 150
  return (<svg class="tres-barras" viewBox={`0 0 350 ${y + 74}`} role="img" aria-label={`Frente a tus ${num(kcal)} kcal: ${r.map(([m, n], i) => `el ${i + 1}, ${n <= kcal ? 'cabe' : m > kcal ? 'se pasa' : 'puede pasarse'}`).join('; ')}`}>
    {r.map(([m, n], i) => <g key={i}><rect x="0" y={8 + i * 50} width="350" height="40" rx="20" class="f-acero" /><rect x={X(m)} y={8 + i * 50} width={Math.max(40, X(n) - X(m))} height="40" rx="20" class="f-tinta" /><text x={X(m) + 20} y={35 + i * 50} text-anchor="middle" font-size="20" class="f-fondo">{i + 1}</text></g>)}
    <path d={`M${x - 2.5} 0h5V${y + 12}h7v5c8 2 12 7 12 13 0 8-12 25-21.500 38-9.500-13-21.500-30-21.500-38 0-6 4-11 12-13v-5h7z`} class="f-rojo s-fondo" stroke-width="3" paint-order="stroke" />
    <text x={der ? x - 32 : x + 32} y={y + 38} text-anchor={der ? 'end' : 'start'} font-size="24" class="f-tinta">{num(kcal)} kcal</text><text x={der ? x - 32 : x + 32} y={y + 59} text-anchor={der ? 'end' : 'start'} font-size="16" font-weight="400" class="f-gris suave">tienes para {para}</text></svg>)
}
export function Consulta({ x }) {
  const [n, set] = useState(''), l = x.lectura, h = huecoDe(x.comida, x.fecha), va = calculando(x), espera = va && !navigator.onLine && cola.value.has(`consulta:${x.id}`), bien = !va && x.lectura_estado === 'lista' && l
  const otra = (cambios) => calcularPlato(x.id, { contexto: contexto(x.comida), ...cambios })
  const elige = async (k) => { await guardar('platos', { id: x.id, elegida: k, titulo: l.opciones[k].nombre, items: l.opciones[k].items.map(enUnidades), leida: true }); scrollTo(0, 0); avisar('Apuntado para después. Al acabar, lo confirmas.') }
  const fotosNuevas = async (a, solo) => { try { const antes = solo ? [] : await Promise.all(Array.from({ length: x.fotos }, (_, i) => fotoPlato(x.id, i))); await ponerFotos(x.id, [...antes.filter(Boolean), ...await encoge(a)].slice(0, 6)); await otra({}) } catch { avisar('Esa imagen no se puede abrir') } }
  return (<main class="pantalla"><Cabecera titulo={espera ? 'Guardado para luego' : va ? MIRO[x.antes][0] : TITULO[x.antes]} atras={() => ir('/comida')}><Fotitos x={x} /></Cabecera>
    {va && <>{x.nota && <p class="cita">{x.nota}</p>}{espera ? <Aviso icono="nube">Sin cobertura. Lo tengo guardado: te contesto en cuanto vuelva.</Aviso> : <Espera><b>{MIRO[x.antes][1]}</b>Tardo unos segundos; puedes seguir a lo tuyo.</Espera>}</>}
    {!va && !bien && <><Aviso tono="ojo" icono="ojo">{x.lectura_estado === 'leyendo' ? 'Se quedó a medias.' : x.lectura_error === 'no_se_lee' ? `${NOSE[x.antes]}${l?.dudas ? ` ${l.dudas}` : ''}` : x.lectura_error === 'sin_clave' ? 'Falta la clave de la IA. En cuanto esté puesta, te contesto.' : FALLOS[x.lectura_error] ?? FALLOS.fallo}</Aviso>{x.antes !== 'duda' && x.lectura_error === 'no_se_lee' ? <BotonFoto varias tipo="lleno" alElegir={(a) => fotosNuevas(a, true)}>Hacer otra foto</BotonFoto> : <Boton onClick={() => otra({})}>Preguntar otra vez</Boton>}</>}
    {bien && <>
      {x.antes === 'duda' ? <><p class="cita">{x.nota}</p><p class="responde">{l.respuesta}</p></>
        : <p>{h?.fiesta && 'Hoy esta comida no se cuenta. '}{l.respuesta}</p>}
      {h?.kcal != null && l.opciones.length > 0 && x.antes !== 'duda' && <Barras l={l.opciones} kcal={h.kcal} para={x.comida ? sinArticulo(x.comida) : 'picar'} />}
      {l.opciones.length > 0 && <div>{l.opciones.map((o, k) => <section class="opcion" key={k}><header>{l.opciones.length > 1 && <b aria-hidden="true">{k + 1}</b>}<h2>{o.nombre}</h2></header>
        <p>{!h?.fiesta && <><b class="rango">De {entreDos(o).map((n) => num(n)).join(' a ')} kcal</b>, {num(totales(o.items).p)} g de proteína. </>}{o.como} <span class="gris">Cuento {lleva(o.items)}.</span></p>
        <Boton tipo={k || x.antes === 'duda' ? 'borde' : 'lleno'} aria-label={`${ELIJO[x.antes]}: ${o.nombre}`} onClick={() => elige(k)}>{ELIJO[x.antes]}</Boton></section>)}</div>}
      {l.mejor_otro_dia && <p class="nota">Mejor otro día: {minus(l.mejor_otro_dia).replace(/\.$/, '')}.</p>}
      {l.dudas && <Aviso icono="ojo">{l.dudas}</Aviso>}</>}
    {(bien || (!va && x.antes === 'duda')) && <form class="otra-idea" onSubmit={(e) => { e.preventDefault(); if (n.trim()) otra({ nota: n.trim() }) }}><Campo t={x.antes === 'duda' ? 'Otra pregunta' : '¿Te apetece otra cosa?'}><input value={n} maxLength={300} autocomplete="off" onInput={(e) => set(e.currentTarget.value)} placeholder={x.antes === 'duda' ? '¿Y si pido postre?' : 'Algo de carne, para compartir…'} /></Campo><Boton tipo="borde" type="submit" disabled={!n.trim()}>{x.antes === 'duda' ? 'Preguntar' : 'Buscar otra vez'}</Boton></form>}
    {bien && x.antes !== 'duda' && x.fotos > 0 && x.fotos < 6 && <BotonFoto varias tipo="texto" alElegir={(a) => fotosNuevas(a)}>{x.antes === 'carta' ? 'Añadir otra hoja de la carta' : 'Añadir otra foto'}</BotonFoto>}
    {bien && <p class="nota">Son estimaciones para cuadrar tu día. No sirven para alergias ni intolerancias.</p>}
    <Boton tipo="texto" onClick={() => quitar(x)}>{bien && x.antes !== 'duda' ? 'Ninguna: quitarlo' : 'Quitarlo'}</Boton></main>)
}

// ---------- Lo que has elegido ----------
const lista = async (x) => { await apuntar(x.items?.length ? x : { ...x, items: x.lectura.opciones[x.elegida].items.map(enUnidades) }); ir(`/comida/plato/${x.id}`); scrollTo(0, 0) }
export function Elegido({ x, alCambiar }) {
  const o = x.lectura?.opciones?.[x.elegida] ?? {}, items = x.items?.length ? x.items : (o.items ?? []), t = totales(items), h = huecoDe(x.comida, x.fecha), [lo, hi] = entreDos({ items, margen: o.margen })
  return (<main class="pantalla"><Cabecera titulo={x.titulo} atras={() => ir('/comida')} />
    {!h?.fiesta && <><Cifra n={num(t.kcal)}>kcal<br />{num(t.p)} g de proteína</Cifra>
      <div class="junto poco"><Margen min={lo} max={hi} v={t.kcal} plan={h?.kcal} /><p class="gris">Puede ir de {num(lo)} a {num(hi)}.{h?.kcal != null && ` La plomada marca tus ${num(h.kcal)}.`}</p></div></>}
    {o.como && <section class="banda"><h2>{x.antes === 'casa' ? 'Cómo se hace' : x.antes === 'carta' ? 'Cómo pedirlo' : 'Cómo hacerlo'}</h2><p>{o.como}</p></section>}
    <section><h2>{x.antes === 'casa' ? 'Para pesar, en crudo' : 'Lo que cuento'}</h2><ul class="filas">{items.map((i, k) => <Fila key={k} t={i.n} d={i.cuanto} b={`${num(i.gr)} g`} />)}</ul></section>
    <Boton icono="bien" onClick={() => lista(x)}>{x.antes === 'duda' ? 'Ya me lo he tomado' : 'Ya me lo he comido'}</Boton>
    <Boton tipo="borde" onClick={alCambiar}>Al final cambió algo</Boton>
    {x.antes !== 'casa' && <BotonFoto varias tipo="texto" alElegir={async (l) => { await conPlato(l, x.fecha, x.comida); await guardar('platos', { id: x.id, borrado: true }) }}>Mejor le hago una foto al plato</BotonFoto>}
    <Boton tipo="texto" onClick={() => guardar('platos', { id: x.id, elegida: null, items: [], titulo: null })}>Elegir otra cosa</Boton>
    <Boton tipo="texto" onClick={() => quitar(x)}>Quitarlo</Boton></main>)
}
// En Hoy y en Comida: lo que preguntaste y sigue abierto
export function enConsulta(x, ayer) {
  if (cuentas(x.fecha).comidas.find((c) => c.nombre === x.comida)?.hecha) return null
  const va = calculando(x), ve = () => ir(`/comida/plato/${x.id}`), tit = minus(x.titulo ?? '')
  if (x.elegida != null) {
    const t = ayer ? `¿Te tomaste ayer ${tit}?` : `Has elegido ${tit}`
    return { k: x.id, t, d: ayer ? 'Dímelo y queda apuntado' : 'Al acabar, dímelo', v: (<section class="medio"><h2>{t}</h2>{!ayer && <p>{x.comida ? `Para ${sinArticulo(x.comida)}. ` : ''}Al acabar, dímelo y queda apuntado.</p>}<div class="dos"><Boton tipo="tinta" onClick={() => lista(x)}>{ayer ? 'Sí' : 'Ya está'}</Boton><Boton tipo="borde" onClick={ayer ? () => quitar(x) : ve}>{ayer ? 'No' : 'Verlo'}</Boton></div></section>) }
  }
  if (ayer || (x.antes === 'duda' && !va && x.lectura_estado === 'lista')) return null
  const n = x.lectura_estado === 'lista' ? x.lectura.opciones.length : 0, t = va ? MIRO[x.antes][0] : x.lectura_estado === 'lista' ? `Tengo ${n === 1 ? 'una idea' : `${n} ideas`} para ${x.comida ? sinArticulo(x.comida) : 'ti'}` : 'Tu pregunta se quedó a medias'
  return { k: x.id, t, d: va ? 'Unos segundos' : x.lectura_estado === 'lista' ? 'Mira cuál te encaja' : 'Toca para seguir', v: <section class="medio"><h2>{t}</h2><Boton tipo="tinta" icono="carta" onClick={ve}>{va ? 'Verlo' : x.lectura_estado === 'lista' ? n === 1 ? 'Verla' : 'Verlas' : 'Seguir'}</Boton></section> }
}
// Lo que elegiste anoche y no confirmaste
export const deAnoche = () => { const f = suma_(hoy(), -1); return platos.value.filter((x) => x.fecha === f && x.antes && x.elegida != null && !x.apuntado).slice(0, 1).map((x) => enConsulta(x, true)).filter(Boolean) }
