// La foto del plato: se calcula, se corrige con un toque, entra en tu día y se cuadra lo que queda.
import { SacaFotos } from '../piezas/sacafotos.jsx'
import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Cabecera, Campo, Fichas, Fila, Icono, Proponer, ir } from '../piezas/basicas.jsx'
import { Cifra, Espera, Margen } from '../piezas/marca.jsx'
import { deAlimento, encuentra, nutre, suma } from '../lib/alimentos.js'
import { avisar, calculando, calcularPlato, cola, dias, fotoPlato, guardar, guardarDia, nuevoPlato, platos, ponerFotos } from '../lib/datos.js'
import { di, hoy, leerNum, mayus, num } from '../lib/fechas.js'
import { diaDe, prepararFoto } from '../lib/foto.js'
import { Dia, alDia, deDia } from '../piezas/dia.jsx'
import { fiestaDe } from '../lib/fiestas.js'
import { Macros, conArticulo, cuentas, limpio, reparto } from './comida.jsx'
import { Consulta, Elegido, enConsulta } from './quecomo.jsx'
import { medida } from '../lib/camara.js'

export const FALLOS = { no_se_lee: 'Ahí no veo nada de comer.', sin_clave: 'Falta la clave de la IA. Tu foto está guardada: en cuanto esté puesta, lo calculo solo.', sin_foto: 'La foto no ha llegado a subirse.', clave_mala: 'La clave de la IA no vale: hay que poner otra.', sin_saldo: 'Se ha acabado el crédito de la IA de este mes.', tope: 'Has llegado a tu tope de gasto de este mes.', ocupada: 'La IA está saturada. Prueba en un minuto.', fallo: 'Algo ha fallado al calcularlo.' }
export const redondo = (n) => Math.round(n / 10) * 10
const enMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }
const ahora = () => new Date().toTimeString().slice(0, 5)
export const totales = (items) => { const t = suma(...(items ?? []).map(deAlimento)); return { kcal: Math.round(t.kcal), p: Math.round(t.p), h: Math.round(t.h), g: Math.round(t.g) } }

// ---------- Empezar ----------
const TIPICA = [[/desayuno/i, 540], [/media ma|almuerzo/i, 690], [/comida/i, 870], [/snack|merienda/i, 1110], [/cena/i, 1290]]
// La comida que toca a esta hora. Si no cae cerca de ninguna, es algo suelto
export function cualToca(f = hoy()) {
  if (f !== hoy()) return null
  const a = enMin(ahora()), l = cuentas(f).comidas.filter((c) => !c.hecha).map((c) => [Math.abs((/^\d\d?:\d\d$/.test(c.hora) ? enMin(c.hora) : TIPICA.find(([r]) => r.test(c.nombre))?.[1] ?? 9999) - a), c.nombre]).sort((x, y) => x[0] - y[0])[0]
  return l && l[0] <= 120 ? l[1] : null
}
const abre = async (f, comida, mas) => ir(`/comida/plato/${await nuevoPlato({ fecha: f, hora: f === hoy() ? ahora() : null, comida: comida === undefined ? cualToca(f) : comida, ...mas })}`)
export const encoge = async (l) => { const r = []; for (const a of l.slice(0, 4)) r.push(await prepararFoto(a, 1280)); return r }
export const conPlato = async (archivos, f = hoy(), comida) => {
  try {
    // La foto de la cena de ayer va a ayer, salvo que la hayas hecho desde una comida concreta
    const suyo = f === hoy() && comida === undefined ? await diaDe(archivos[0], 13) : null; await abre(suyo ?? f, comida, { fotos: await encoge(archivos) })
    if (suyo) avisar(`La foto es ${deDia(suyo)}: lo pongo en ese día`)
  } catch { avisar('Esa imagen no se puede abrir. Prueba con otra foto.') }
}
export const BotonPlato = ({ f, comida, tipo, icono, children }) => <BotonFoto varias tipo={tipo} icono={icono} alElegir={(l) => conPlato(l, f, comida)}>{children}</BotonFoto>

// Lo que sale al tocar «He comido otra cosa» en una comida de tu plan
export function OtraCosa({ f, comida, alAcabar }) {
  return (<>
    <p>Dime qué ha sido y lo cuento en vez de tu {comida.toLowerCase()}.</p>
    <BotonPlato f={f} comida={comida}>Hacerle una foto</BotonPlato>
    <Boton tipo="borde" icono="lapiz" onClick={() => abre(f, comida)}>Contarlo o escribirlo</Boton>
    <Repetir f={f} comida={comida} alAcabar={alAcabar} /></>)
}
// Los platos que más repites, con lo que corregiste: se apuntan de un toque y sin IA
const repetidos = () => {
  const v = {}
  for (const x of platos.value) if (x.apuntado && x.items?.length && x.titulo) { const k = x.titulo.toLowerCase(); (v[k] ??= { x, n: 0 }).n++; if (!conFoto(v[k].x) && conFoto(x)) v[k].foto = x }
  return Object.values(v).sort((a, b) => b.n - a.n || b.x.fecha.localeCompare(a.x.fecha)).slice(0, 5)
}
export const hayRepetidos = () => repetidos().length > 0
export function Repetir({ f, comida = null, sinTitulo, alAcabar }) {
  const l = repetidos(); if (!l.length) return null
  const pon = async ({ x }) => { const id = await nuevoPlato({ fecha: f, hora: f === hoy() ? ahora() : null, comida, titulo: x.titulo, items: x.items, leida: true }); await apuntar(platos.value.find((y) => y.id === id)); alAcabar?.(); ir(`/comida/plato/${id}`) }
  return (<section class="junto">{!sinTitulo && <h3>Repetir un plato</h3>}<ul class="filas">{l.map((r) => { const c = r.foto ?? r.x, t = totales(r.x.items); return (
    <li key={r.x.id}><button type="button" onClick={() => pon(r)}>{conFoto(c) && <Mini id={c.id} clase="foto" />}<span><b>{r.x.titulo}</b><small>{num(t.p)} g de proteína{r.n > 1 ? `, ${r.n} veces` : ''}</small></span><span class="dato">{num(t.kcal)} kcal</span></button></li>) })}</ul></section>)
}
// La foto de una carta o de la nevera no es la del plato
const conFoto = (x) => x.fotos > 0 && !x.antes
export function Mini({ id, i = 0, clase = '', alt = '' }) {
  const [u, setU] = useState(null)
  useEffect(() => { let url, vale = true; fotoPlato(id, i).then((b) => { if (b && vale) setU(url = URL.createObjectURL(b)) }).catch(() => {}); return () => { vale = false; if (url) URL.revokeObjectURL(url) } }, [id, i])
  return <span class={clase}>{u && <img src={u} alt={alt} />}</span>
}

// ---------- Apuntar en el día ----------
const sumaDe = (ids) => { const t = suma(...ids.map((id) => platos.value.find((y) => y.id === id)).filter(Boolean)); return { kcal: Math.round(t.kcal), p: Math.round(t.p), h: Math.round(t.h), g: Math.round(t.g), falta: 0 } }
// Quita el plato de donde estuviera ese día. Una comida puede tener varios
function sinPlato(dia, id) {
  const comidas = {}
  for (const [k, v] of Object.entries(dia?.comidas ?? {})) { const l = (v.platos ?? []).filter((y) => y !== id); comidas[k] = !v.platos?.includes(id) ? v : l.length ? { ...v, platos: l, n: sumaDe(l) } : { ...v, hecha: false, platos: null, n: null } }
  return { comidas, extras: (dia?.extras ?? []).filter((e) => e.plato !== id) }
}
export async function apuntar(x) {
  const t = totales(x.items), { menu, comidas } = cuentas(x.fecha), c = comidas.find((y) => y.nombre === x.comida)
  const y = await guardar('platos', { id: x.id, comida: c ? x.comida : null, titulo: x.titulo || x.items[0]?.n || 'Plato', ...t, apuntado: true }), dia = sinPlato(dias.value[x.fecha], x.id)
  if (c) { const v = dia.comidas[c.nombre] ?? {}, l = [...(v.hecha && v.platos ? v.platos : []), x.id]; dia.comidas[c.nombre] = { ...v, op: c.op, hecha: true, suelta: false, libre: false, platos: l, n: sumaDe(l) } } else dia.extras.push({ n: y.titulo, cuanto: x.antes === 'carta' ? 'De la carta' : conFoto(x) ? 'Por foto' : 'A ojo', ...t, plato: x.id })
  await guardarDia(x.fecha, { ...(menu ? { menu: menu.nombre } : {}), ...dia })
}
export async function quitar(x) {
  if (x.apuntado) await guardarDia(x.fecha, sinPlato(dias.value[x.fecha], x.id))
  await guardar('platos', { id: x.id, borrado: true }); ir('/comida', true)
  avisar(x.antes && !x.apuntado ? 'Quitado' : 'Plato quitado', 'Deshacer', async () => { await guardar('platos', { id: x.id, borrado: false }); if (x.apuntado) await apuntar(x) })
}

// Pasarlo a otro día: sale de las cuentas de uno y entra en las del otro. Si allí esa comida ya está hecha con tu plan, entra como algo de más
export async function pasarPlato(x, f, comida = x.comida) {
  const c = cuentas(f).comidas.find((y) => y.nombre === comida), cabe = c && (!c.hecha || c.r.platos), estaba = platos.value.find((y) => y.id === x.id)
  if (estaba.apuntado) await guardarDia(estaba.fecha, sinPlato(dias.value[estaba.fecha], x.id))
  const y = await guardar('platos', { id: x.id, fecha: f, comida: cabe ? comida : null }); if (estaba.apuntado) await apuntar(y)
}
const DiaDelPlato = ({ x }) => (x.antes && !x.apuntado) || x.afina ? null : <Dia f={x.fecha} d="El día que te lo comiste" alCambiar={async (f) => { const { fecha, comida } = x; await pasarPlato(x, f); avisar(`Pasado ${alDia(f)}`, 'Deshacer', () => pasarPlato(x, fecha, comida)) }} />

// ---------- Cuadrar lo que queda ----------
// Primero, otra opción de tu propio plan. Si no llega, un poco menos de hidratos o grasa. La proteína no se toca y ninguna comida se salta.
export function cuadrar(f = hoy()) {
  const { comidas, lleva, meta } = cuentas(f), pend = comidas.filter((c) => !c.hecha && !c.fiesta), total = (l) => suma(lleva, ...l), es = total(pend.map((c) => c.n)), pasa = es.kcal - meta.kcal, poca = meta.p - es.p, base = { es, meta, pasa, poca, cambios: [], quita: [], queda: es, pend }
  if (!pend.length || (pasa < 80 && poca < 15)) return base
  const valor = (t, n) => Math.max(0, t.kcal - meta.kcal) / 40 + Math.max(0, meta.kcal - t.kcal) / 150 + Math.max(0, meta.p - t.p) / 3 + n * 1.5
  let mejor = { v: valor(es, 0), ops: pend.map(() => null), t: es }
  const prueba = (i, ops, l) => {
    if (i === pend.length) { const t = total(l), v = valor(t, ops.filter((o) => o != null).length); if (v < mejor.v - 0.3) mejor = { v, ops, t }; return }
    prueba(i + 1, [...ops, null], [...l, pend[i].n]); if (!pend[i].fuera && !pend[i].al.some((x) => x.mas)) pend[i].opciones.forEach((o, k) => { if (k !== pend[i].op) prueba(i + 1, [...ops, k], [...l, nutre(o)]) })
  }
  prueba(0, [], [])
  const con = comidas.map((c) => { const k = mejor.ops[pend.indexOf(c)]; return k == null ? c : { ...c, op: k, o: c.opciones[k], al: c.opciones[k].alimentos, n: nutre(c.opciones[k]) } }), resto = mejor.t.kcal - meta.kcal, r = resto > 60 ? reparto(resto, con, meta) : { quita: [], ahorra: 0 }
  const mas = suma(...r.quita.map((q) => { const a = deAlimento({ n: q.n, gr: q.de }), b = deAlimento({ n: q.n, gr: q.a }); return { p: a.p - b.p, h: a.h - b.h, g: a.g - b.g } }))
  return { ...base, cambios: pend.map((c, i) => ({ comida: c.nombre, antes: c.r.base ?? c.op, op: mejor.ops[i], al: mejor.ops[i] == null ? [] : c.opciones[mejor.ops[i]].alimentos })).filter((x) => x.op != null), quita: r.quita, con, queda: { kcal: mejor.t.kcal - r.ahorra, p: mejor.t.p - mas.p, h: mejor.t.h - mas.h, g: mejor.t.g - mas.g } }
}
async function aplica(f, c) {
  const v = { ...(dias.value[f]?.comidas ?? {}) }
  for (const x of c.cambios) v[x.comida] = { ...(v[x.comida] ?? {}), op: x.op, base: x.antes, alimentos: null }
  for (const q of c.quita) { const m = c.con.find((x) => x.nombre === q.comida), ya = v[q.comida]?.alimentos ?? m.al; v[q.comida] = { ...(v[q.comida] ?? {}), op: m.op, alimentos: ya.map((x, i) => i === q.i ? { ...x, gr: q.a } : x) } }
  await guardarDia(f, { comidas: v })
}
export function Cuadra({ f }) {
  const [fin, setFin] = useState(null), c = cuadrar(f), hay = c.cambios.length + c.quita.length > 0, bien = <Icono n="bien" />
  if (fin) return <div class="aviso">{bien}<div><p><b>{fin === 'si' ? 'Hecho.' : 'Tu plan sigue igual.'}</b> {fin === 'si' ? 'Ya lo tienes así en Comida.' : 'Por un día no cambia nada.'}</p></div></div>
  if (fiestaDe(f)) return <div class="aviso">{bien}<div><p><b>Hoy es fiesta: no hay nada que cuadrar.</b> Mañana, tu plan de siempre.</p></div></div>
  if (!c.pend.length) return <div class="aviso">{bien}<div><p><b>Ya has hecho todas las comidas de hoy.</b> {c.pasa > 80 ? 'No hay nada que compensar: mañana, tu plan de siempre.' : 'Mañana, más.'}</p></div></div>
  if (!hay) return <div class="aviso">{bien}<div><p><b>{c.pasa < 80 && c.poca < 15 ? 'Tu día sigue cuadrado.' : 'Con lo que te queda no hay más que ajustar.'}</b> Sigue con tu plan tal cual.</p></div></div>
  return (<section class="medio"><h2>{mayus([c.pasa >= 80 && `te pasas unas ${num(redondo(c.pasa))} kcal`, c.poca >= 15 && `te faltan unos ${num(c.poca)} g de proteína`].filter(Boolean).join(' y '))}</h2>
    <p>{c.pasa >= 80 ? 'No hace falta compensarlo todo. Si quieres, lo que te queda hoy va así:' : 'Con esto los recuperas sin salirte de tu plan:'}</p>
    <ul class="filas">{c.cambios.map((x) => <li key={x.comida}><div><span><b>{x.comida}: la opción {x.op + 1}</b><small>{x.al.slice(0, 4).map((a) => limpio(a.n)).join(', ')}</small></span></div></li>)}
      {c.quita.map((q, i) => <li key={i}><div><span><b>{limpio(q.n)}</b><small>{q.comida}</small></span><span class="dato">{num(q.a)} g<small>eran {num(q.de)} g</small></span></div></li>)}</ul>
    <p class="nota">Acabarías en unas {num(redondo(c.queda.kcal))} kcal y {num(c.queda.p)} g de proteína; tu plan pide {num(redondo(c.meta.kcal))} y {num(c.meta.p)}. Ninguna comida se salta.</p>
    <Boton onClick={async () => { await aplica(f, c); setFin('si') }}>Cuadrar lo que queda</Boton><Boton tipo="texto" onClick={() => setFin('no')}>Dejar mi plan como está</Boton></section>)
}

// ---------- La pantalla ----------
export function Plato({ id }) {
  const x = platos.value.find((y) => y.id === id), [edita, setEdita] = useState(false), [cuenta, setCuenta] = useState(false), elegida = x?.antes && x.elegida != null
  if (!x) return <main class="pantalla"><Cabecera titulo="Ese plato ya no está" atras={() => ir('/comida')} /></main>
  if (x.apuntado && !edita && !cuenta) return <Apuntado x={x} alCorregir={() => setEdita(true)} />
  if (x.antes && !elegida) return <Consulta x={x} key={x.lectura_desde} />
  if (elegida && !edita) return <Elegido x={x} alCambiar={() => setEdita(true)} />
  if (calculando(x)) return <Mirando x={x} />
  return (x.leida || x.items?.length) && !cuenta ? <Cuenta x={x} alGuardar={() => setEdita(false)} alContar={() => setCuenta(true)} /> : <Cuentame x={x} alAcabar={() => setCuenta(false)} />
}
function Fotos({ x, cambia }) {
  const l = Array.from({ length: x.fotos }, (_, i) => i), blobs = () => Promise.all(l.map((i) => fotoPlato(x.id, i))), [v, setV] = useState(0)
  const pon = async (b) => { await ponerFotos(x.id, b.filter(Boolean)); setV(v + 1) }
  if (!x.fotos && !cambia) return null
  return (<><div class={`minis ${cambia ? '' : 'solo'}`}>{l.map((i) => <figure key={`${v}-${i}`}><Mini id={x.id} i={i} alt={`Plato ${i + 1}`} />{cambia && <button type="button" class="redondo" aria-label={`Quitar la foto ${i + 1}`} onClick={async () => pon((await blobs()).filter((_, j) => j !== i))}><Icono n="cerrar" t={20} /></button>}</figure>)}
    {cambia && x.fotos < 4 && <label class="otra"><Icono n="camara" t={28} /><span>{x.fotos ? 'Otra foto' : 'Poner una foto'}</span><input type="file" accept="image/*" multiple onChange={async (e) => { const a = [...e.currentTarget.files]; e.currentTarget.value = ''; if (a.length) try { await pon([...(await blobs()), ...(await encoge(a))].slice(0, 4)) } catch { avisar('Esa imagen no se puede abrir') } }} /></label>}</div>
    {!cambia && <SacaFotos enlace l={l.map((i) => ({ k: i, fecha: x.fecha, nombre: `plato ${i + 1}`, trae: () => fotoPlato(x.id, i) }))} />}</>)
}
function Donde({ x }) {
  const l = cuentas(x.fecha).comidas.filter((c) => !c.hecha || c.r.platos || c.nombre === x.comida)
  if (!l.length) return null
  return <div class="escala"><span class="etiqueta">¿En vez de qué comida?</span><Fichas etiqueta="En vez de qué comida" opciones={[...l.map((c) => [c.nombre, c.nombre]), [null, 'Es algo de más']]} valor={x.comida ?? null} alCambiar={(comida) => guardar('platos', { id: x.id, comida })} /></div>
}
const RAPIDAS = ['Me lo he comido todo', 'La mitad', 'Compartido entre dos', 'Con aceite', 'Sin salsa']
function Cuentame({ x, alAcabar }) {
  const [n, set] = useState(x.nota ?? ''), mal = x.lectura_estado === 'error', dejado = x.lectura_estado === 'leyendo', va = async () => { await calcularPlato(x.id, { nota: n.trim() || null }); alAcabar() }
  return (<main class="pantalla"><Cabecera titulo="¿Qué has comido?" atras={() => ir('/comida')} />
    {(mal || dejado) && <Aviso tono="ojo" icono="ojo">{dejado ? 'Se quedó a medias.' : FALLOS[x.lectura_error] ?? FALLOS.fallo}{x.lectura_error === 'no_se_lee' && x.lectura?.dudas ? ` ${x.lectura.dudas}` : ''}</Aviso>}
    <Fotos x={x} cambia />
    <Campo t={x.fotos ? 'Cuéntame lo que la foto no dice' : 'Cuéntamelo a tu manera'} ayuda="Escríbelo o díctalo. Lo que digas manda sobre la foto."><textarea rows={2} maxLength={600} value={n} onInput={(e) => set(e.currentTarget.value)} placeholder={x.fotos ? 'Medio plato y casi toda la salsa…' : 'Un montadito de lomo, media ración de bravas y una caña…'} /></Campo>
    {x.fotos > 0 && <div class="fichas">{RAPIDAS.map((t) => <button type="button" key={t} onClick={() => set((v) => v.includes(t) ? v : [v.trim().replace(/\.$/, ''), t].filter(Boolean).join('. '))}>{t}</button>)}</div>}
    <DiaDelPlato x={x} /><Donde x={x} />
    <Boton disabled={!x.fotos && !n.trim()} onClick={va}>{mal || dejado ? 'Calcularlo otra vez' : 'Calcular'}</Boton>
    <Boton tipo="texto" onClick={async () => { await guardar('platos', { id: x.id, leida: true, nota: n.trim() || null }); alAcabar() }}>Prefiero ponerlo yo a mano</Boton>
    {x.fotos > 0 && <p class="nota">Con el plato entero y un cubierto al lado mido mejor, y sin nadie en la foto. Si has dejado algo, hazle otra y lo resto.</p>}
    <Boton tipo="texto medio-c" onClick={() => quitar(x)}>No apuntarlo</Boton></main>)
}
// La foto, a sangre arriba, con el volver encima
function Portada({ x, atras }) {
  return <div class="portada"><Mini id={x.id} alt="Tu plato" clase="sin" /><button type="button" class="redondo" aria-label="Volver" onClick={atras}><Icono n="atras" /></button>{x.fotos > 1 && <span class="mas-fotos">{Array.from({ length: x.fotos - 1 }, (_, i) => <Mini key={i} id={x.id} i={i + 1} clase="foto" alt={`Plato ${i + 2}`} />)}</span>}</div>
}
function Mirando({ x }) {
  const espera = !navigator.onLine && cola.value.has(`plato:${x.id}`), t = espera ? 'Guardado para luego' : 'Mirando tu plato…', con = x.fotos > 0, sale = () => ir('/comida')
  return (<main class="pantalla">{con && <Portada x={x} atras={sale} />}<Cabecera titulo={t} atras={con ? undefined : sale} />
    {espera ? <Aviso icono="nube">Sin cobertura. La foto está guardada: lo calculo en cuanto vuelva y te espera en Comida.</Aviso>
      : <Espera><b>Cuento alimentos y mido cantidades.</b>Tardo unos segundos; puedes seguir a lo tuyo.</Espera>}</main>)
}
// «6 unidades», «1 unidad»; «2 raciones», «media ración»
const RAROS = { sobres: 'sobre', nueces: 'nuez', calamares: 'calamar' }
export const palabra = (n, de) => { const [w, ...r] = de.split(' '), uno = RAROS[w.toLowerCase()] ?? w.replace(/ones$/i, 'ón').replace(/([dln])es$/i, '$1').replace(/s$/i, ''), varios = /ón$/i.test(uno) ? uno.replace(/ón$/i, 'ones') : /z$/i.test(uno) ? uno.replace(/z$/i, 'ces') : /[dlrn]$/i.test(uno) ? uno + 'es' : uno + 's'; return [n <= 1 ? uno : varios, ...r].join(' ') }
function Cuenta({ x, alGuardar, alContar }) {
  const l = x.antes ? x.lectura?.opciones?.[x.elegida] : x.lectura, [t, set] = useState(''), tot = totales(x.items), dicho = x.items.some((i) => i.dicho), k = Number(x.ajuste) || 1, visto = k === 1 ? null : `un ${Math.round(Math.abs(1 - k) * 100)} % ${k < 1 ? 'menos' : 'más'}`, m = !l?.items ? 0 : Math.round((visto ? Math.min(45, Math.max(10, medida.value.error * 100)) : l.margen ?? 25) * (dicho ? 0.7 : 1)), lo = redondo(tot.kcal * (1 - m / 100)), hi = redondo(tot.kcal * (1 + m / 100))
  const plan = cuentas(x.fecha).comidas.find((c) => c.nombre === x.comida), n = plan && nutre(plan.o), q = !dicho && l?.pregunta && x.items.findIndex((i) => i.n === l.items[l.pregunta.linea]?.n), pon = (items) => guardar('platos', { id: x.id, items }), cambia = (k, c) => pon(x.items.map((i, j) => j === k ? { ...i, ...c } : i))
  const fuera = (k) => { const antes = x.items; pon(antes.filter((_, j) => j !== k)); avisar(`${antes[k].n}: quitado`, 'Deshacer', () => pon(antes)) }
  const paso = (i) => i.gr < 30 ? 5 : i.gr < 150 ? 10 : 25, mueve = (k, s) => { const i = x.items[k]; if (i.un) { const un = s < 0 && i.un <= 1 ? i.un - 0.5 : i.un < 1 ? i.un + 0.5 : i.un + s; return un <= 0 ? fuera(k) : cambia(k, { un, gr: Math.round(un * i.gu), tocado: true }) } const p = paso(i), gr = s > 0 ? Math.floor(i.gr / p) * p + p : Math.ceil(i.gr / p) * p - p; return gr <= 0 ? fuera(k) : cambia(k, { gr, tocado: true }) }
  const hall = encuentra(t, 6), mas = (a, gr) => { pon([...x.items, { n: a.n, gr, kcal100: a.k, p100: a.p, h100: a.h, g100: a.g, mio: true }]); set('') }, aceite = encuentra('aceite de oliva', 1)[0]
  const guarda = async () => { await apuntar(x); alGuardar?.() }, [linea, setLinea] = useState(null)
  // Otra foto del mismo plato: se mira entero otra vez
  const otraFoto = async (a) => { try { await ponerFotos(x.id, [...(await Promise.all(Array.from({ length: x.fotos }, (_, i) => fotoPlato(x.id, i)))).filter(Boolean), ...(await encoge(a))].slice(0, 4)); await calcularPlato(x.id, {}) } catch { avisar('Esa imagen no se puede abrir') } }
  const sale = x.antes && !x.apuntado ? alGuardar : () => ir('/comida'), portada = !x.antes && x.fotos > 0
  return (<main class="pantalla">{portada && <Portada x={x} atras={sale} />}
    {portada ? <h1 class="titular">{x.titulo || 'Tu plato'}</h1> : <Cabecera titulo={x.titulo || 'Tu plato'} atras={sale} />}
    {x.items.length > 0 && <><Cifra n={num(tot.kcal)}>kcal<br />{num(tot.p)} g de proteína</Cifra>
      <div class="junto poco"><Margen min={lo} max={hi} v={tot.kcal} plan={n?.kcal} />
        <p class="gris">{m > 0 && `Puede ir de ${num(lo)} a ${num(hi)}. `}{n && `La plomada marca tus ${num(n.kcal)}. `}{visto && `Va corregida con lo que he aprendido de tus platos: ${visto} de lo que veo.`}</p></div></>}
    {q >= 0 && q !== false && x.items[q] && <section class="banda"><h2>{l.pregunta.texto}</h2><div class="fichas">{l.pregunta.opciones.map((o) => <button type="button" key={o.t} onClick={() => cambia(q, { gr: Math.round(o.gr * (x.items[q].k ?? 1)), kcal100: o.kcal100, p100: o.p100, h100: o.h100, g100: o.g100, un: null, cuanto: o.t, dicho: true })}>{o.t}</button>)}</div><p class="nota">Es lo que más cambia la cuenta.</p></section>}
    <section><h2>{x.items.length ? x.fotos ? 'Lo que veo' : 'Lo que llevaba' : '¿Qué llevaba?'}</h2>
      {x.items.length > 0 && <ul class="lineas">{x.items.map((i, k) => { const abierto = linea === k, cuanto = i.un ? `${num(i.un, 1)} ${palabra(i.un, i.de)}` : `${num(i.gr)} g`; return <li key={`${i.n}-${k}`}>{!abierto ? <button type="button" class="toca" aria-label={`Corregir ${i.n.toLowerCase()}, ${cuanto}`} onClick={() => setLinea(k)}><span><b>{i.n}</b><small>{[i.un ? `${num(i.gr)} g` : i.cuanto && (i.dicho ? i.cuanto.toLowerCase() : i.cuanto), `${num(deAlimento(i).kcal)} kcal`].filter(Boolean).join(', ')}</small></span><span class="dato">{cuanto}</span><span class="signo"><Icono n="lapiz" t={20} /></span></button>
        : <><div><b>{i.n}</b><small>{num(deAlimento(i).kcal)} kcal</small></div>
          <button type="button" class="redondo borde" aria-label={`Menos ${i.n.toLowerCase()}`} onClick={() => mueve(k, -1)}><Icono n="menos" t={20} /></button>
          {i.un ? <span class="cifra"><b>{num(i.un, 1)}</b><small>{palabra(i.un, i.de)}</small></span> : <label class="cifra"><input inputMode="numeric" aria-label={`Gramos de ${i.n.toLowerCase()}`} defaultValue={i.gr} key={i.gr} onFocus={(e) => e.currentTarget.select()} onChange={(e) => { const g = Math.round(leerNum(e.currentTarget.value) || 0); if (g > 0 && g <= 3000) cambia(k, { gr: g, tocado: true }); else e.currentTarget.value = i.gr }} /><small>g</small></label>}
          <button type="button" class="redondo borde" aria-label={`Más ${i.n.toLowerCase()}`} onClick={() => mueve(k, 1)}><Icono n="mas" t={20} /></button></>}</li> })}</ul>}
      <Campo t={x.items.length ? 'Añadir algo más' : 'Búscalo y añádelo'}><input value={t} onInput={(e) => set(e.currentTarget.value)} autocomplete="off" placeholder="Pan, queso, mayonesa…" /></Campo>
      <div class="fichas">{t.trim() ? hall.map((a) => <button type="button" key={a.n} onClick={() => mas(a, a.c === 'grasa' ? 10 : 100)}>{a.n}</button>) : !x.items.some((i) => /aceite/i.test(i.n)) && <button type="button" onClick={() => mas({ ...aceite, n: 'Aceite de oliva' }, 10)}>Una cucharada de aceite</button>}</div>
      {t.trim().length > 2 && !hall.length && <p class="nota">Ese no lo tengo. Cuéntamelo y lo calculo con la IA.</p>}</section>
    {l?.dudas && <Aviso icono="ojo">{l.dudas}</Aviso>}
    <DiaDelPlato x={x} /><Donde x={x} />
    <div class="junto"><Boton icono="bien" disabled={!x.items.length} onClick={guarda}>{!x.items.length ? 'Pon al menos una cosa' : x.comida ? `Apuntar en ${conArticulo(x.comida)}` : `Apuntar ${num(tot.kcal)} kcal`}</Boton>
      {!x.antes && <Boton tipo="borde" icono="lapiz" onClick={alContar}>{l?.items ? 'Contarme algo más' : 'Contarme qué es'}</Boton>}
      {!x.apuntado && (portada ? <div class="dos"><BotonFoto varias tipo="borde" alElegir={otraFoto}>Otra foto</BotonFoto><Boton tipo="borde" onClick={() => quitar(x)}>No apuntarlo</Boton></div> : <Boton tipo="texto medio-c" onClick={() => quitar(x)}>No apuntarlo</Boton>)}</div>
    <p class="nota">Sirve para la cuenta de tu día, no para alergias ni intolerancias.</p>{portada && <Proponer />}</main>)
}
function Apuntado({ x, alCorregir }) {
  const { lleva, meta, comidas, fi } = cuentas(x.fecha), esHoy = x.fecha === hoy()
  return (<main class="pantalla"><Cabecera titulo={esHoy ? fi ? 'Apuntado' : 'Así va tu día' : `Apuntado, ${di(x.fecha, 'dia')}`} atras={() => ir('/comida')} />
    {comidas.length > 0 && !fi && <><Cifra n={num(lleva.kcal)} letra={72}>de {num(meta.kcal)}<br />kcal</Cifra><Macros lleva={lleva} meta={meta} /></>}
    {esHoy && comidas.length > 0 && <Cuadra f={x.fecha} />}
    <section><h2>{x.titulo}</h2>{!x.antes && <Fotos x={x} />}<p class="gris">{x.comida ? `En vez de tu ${x.comida.toLowerCase()}` : 'Fuera de tu plan'}{x.hora ? `, a las ${x.hora}` : ''}</p>
      <ul class="filas">{x.items.map((i, k) => <Fila key={k} t={i.n} d={`${i.un ? `${num(i.un, 1)} ${palabra(i.un, i.de)}, ` : ''}${num(i.gr)} g`} b={`${num(deAlimento(i).kcal)} kcal`} />)}
        <Fila t="En total" d={`${num(x.p)} g de proteína, ${num(x.h)} de hidratos y ${num(x.g)} de grasa`} b={`${num(x.kcal)} kcal`} /></ul></section>
    <DiaDelPlato x={x} />
    <div class="junto"><Boton tipo="borde" onClick={() => ir('/comida')}>Volver a Comida</Boton><div class="dos"><Boton tipo="borde" icono="lapiz" onClick={alCorregir}>Corregirlo</Boton><Boton tipo="borde" icono="papelera" onClick={() => quitar(x)}>Quitarlo</Boton></div></div></main>)
}
// En Comida: lo que fotografiaste y aún no has apuntado
// Siempre en el mismo orden: el que ya se puede apuntar, el que espera algo tuyo y el que aún se está mirando
const turno = (x) => calculando(x) ? 2 : x.leida && x.items.length ? 0 : 1
export const platosAMedias = (f) => platos.value.filter((x) => x.fecha === f && !x.apuntado && !x.afina).sort((a, b) => turno(a) - turno(b) || (a.hora ?? '').localeCompare(b.hora ?? '')).map((x) => {
  if (x.antes) return enConsulta(x)
  const va = calculando(x), ya = x.leida && x.items.length > 0, t = ya ? `${x.titulo || 'Tu plato'}: ${num(totales(x.items).kcal)} kcal` : va ? 'Mirando tu plato…' : 'Tienes un plato a medias', d = ya ? 'Míralo y apúntalo.' : va ? 'En unos segundos lo tienes.' : 'Falta decirme qué es y apuntarlo.'
  return { k: x.id, t, d: d.replace(/\.$/, ''), v: <section class="medio"><h2>{t}</h2><p>{d}</p><Boton tipo="tinta" icono="plato" onClick={() => ir(`/comida/plato/${x.id}`)}>{ya ? 'Verlo' : 'Seguir'}</Boton></section> }
}).filter(Boolean)
export const nombrePlatos = (ids) => mayus(ids.map((id) => platos.value.find((y) => y.id === id)?.titulo).filter(Boolean).join(' y ').toLowerCase())
