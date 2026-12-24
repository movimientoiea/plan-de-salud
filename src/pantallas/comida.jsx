import { useMemo, useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Cabecera, Campo, Fichas, Hoja, Icono, ir, useReloj } from '../piezas/basicas.jsx'
import { CLASES, EXTRAS, busca, deAlimento, encuentra, equivalentes, nutre, suma } from '../lib/alimentos.js'
import { activarDieta, avisar, cola, dias, dieta, dietas, guardar, guardarDia, leerDieta, medidas, nuevaDieta, pensando } from '../lib/datos.js'
import { di, dias as entre, hoy, leerNum, mayus, num, suma as suma_ } from '../lib/fechas.js'
import { prepararFoto } from '../lib/foto.js'
import { comidasDe, enFiestas, fiestaDe } from '../lib/fiestas.js'
import { DiaDeFiesta, Tira } from './fiestas.jsx'
import { BotonQueComo } from './quecomo.jsx'
import { InvitaCamara, ParaAfinar } from './camara.jsx'
import { BotonPlato, OtraCosa, PlatosAMedias, Repetir, nombrePlatos } from './plato.jsx'

const SEMANA = [[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']]
const diaSem = (f) => new Date(f + 'T12:00').getDay()
// Junta el antojo, el exceso y la pregunta de después, para poder abrirlos también desde Hoy
export function HojasDeComida({ que, alCerrar }) {
  const [v, set] = useState(que), f = hoy(), pon = (n, c) => { const { dia, menu } = cuentas(f); return guardarDia(f, { menu: menu?.nombre ?? null, comidas: { ...dia.comidas, [n]: { ...(dia.comidas?.[n] ?? {}), ...c } } }) }
  return <Hoja titulo={v === 'extra' ? 'Me he salido del plan' : '¿Qué te pide el cuerpo?'} abierta alCerrar={alCerrar}>{v === 'extra' ? <Extra f={f} pon={pon} alAcabar={alCerrar} /> : <Antojo alAcabar={alCerrar} alComer={() => set('extra')} />}</Hoja>
}
export const menuDe = (d, f) => { const m = d?.menus ?? [], r = dias.value[f]?.menu; return Math.max(0, m.findIndex((x) => x.nombre === r) >= 0 ? m.findIndex((x) => x.nombre === r) : m.findIndex((x) => x.dias?.includes(diaSem(f)))) }
// La opción que elegiste la última vez en esa comida, para no tener que buscarla cada día
const costumbre = (menu, comida) => Object.values(dias.value).filter((d) => d.menu === menu && d.comidas?.[comida]?.op != null).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]?.comidas[comida].op ?? 0
// La dieta que seguías ese día: si después cambia, los días de antes se quedan con la suya
export function dietaDe(f) {
  const a = dieta.value, m = dias.value[f]?.menu, vale = (d) => !m || !!d.menus?.some((x) => x.nombre === m)
  if (!a || f >= hoy() || (vale(a) && (!a.desde || a.desde <= f))) return a
  const l = dietas.value.filter((d) => d !== a && d.menus?.length && vale(d))
  return l.filter((d) => d.desde && d.desde <= f).sort((x, y) => y.desde.localeCompare(x.desde))[0] ?? (vale(a) ? a : l[0] ?? a)
}
export function cuentas(f = hoy()) {
  const d = dietaDe(f), dia = dias.value[f] ?? { comidas: {}, extras: [] }, menu = d?.menus?.[menuDe(d, f)], fi = fiestaDe(f), suyas = fi ? comidasDe(fi.que, (menu?.comidas ?? []).map((c) => c.nombre)) : []
  const comidas = (menu?.comidas ?? []).map((c) => { const r = dia.comidas?.[c.nombre] ?? {}, op = Math.min(r.op ?? costumbre(menu.nombre, c.nombre), c.opciones.length - 1), o = c.opciones[op] ?? { alimentos: [] }, al = r.alimentos ?? o.alimentos, n = r.hecha && r.n ? r.n : r.alimentos ? propias(r.alimentos, o) : nutre(o); return { ...c, r, op, o, al, n, hecha: !!r.hecha, libre: !!r.libre, fiesta: suyas.includes(c.nombre), platos: r.hecha && r.platos?.length ? r.platos : null } })
  const lleva = suma(...comidas.filter((c) => c.hecha && !c.libre && !c.fiesta).map((c) => c.n), ...(dia.extras ?? [])), meta = suma(...comidas.filter((c) => !c.fiesta).map((c) => nutre(c.opciones[c.r.base] ?? c.o)))
  // El objetivo del día no se mueve al cuadrar lo que queda (base es la opción que tenías). Lo que falta es lo que queda de tu plan: si te has salido, no se te resta de la cena.
  // La comida de una fiesta no cuenta en ninguno de los dos
  const falta = suma(...comidas.filter((c) => !c.hecha && !c.fiesta).map((c) => c.n))
  return { d, dia, menu, comidas, lleva, meta, falta, fi }
}
// Si cambias alimentos, se cuenta la diferencia sobre las calorías que puso el nutricionista
const propias = (al, o) => { const a = suma(...al.map(deAlimento)), b = suma(...o.alimentos.map(deAlimento)), n = nutre(o); return { kcal: Math.max(0, n.kcal + a.kcal - b.kcal), p: Math.max(0, n.p + a.p - b.p), h: Math.max(0, n.h + a.h - b.h), g: Math.max(0, n.g + a.g - b.g), falta: n.falta } }

// Las cuentas de una comida se guardan al marcarla: así el histórico no cambia si cambia la dieta
const foto = (n) => ({ kcal: Math.round(n.kcal), p: Math.round(n.p), h: Math.round(n.h), g: Math.round(n.g), falta: Math.round(n.falta ?? 0) })

export function Comida() {
  const [cambia, setCambia] = useState(null), [extra, setExtra] = useState(false), [compra, setCompra] = useState(false), [ganas, setGanas] = useState(false), [otra, setOtra] = useState(null), [atras, setAtras] = useState(0), f = suma_(hoy(), -atras), { d, dia, menu, comidas, lleva, meta, falta, fi } = cuentas(f)
  if (!d || !menu) return <SinDieta />
  const quedan = comidas.filter((c) => !c.hecha && !c.fiesta), pon = (n, c) => guardarDia(f, { menu: menu.nombre, comidas: { ...dia.comidas, [n]: { ...(dia.comidas?.[n] ?? {}), ...c } } })
  const titulo = fi ? fi.nombre : atras ? `${num(lleva.kcal)} de ${num(meta.kcal)} kcal` : !quedan.length ? 'Todas las comidas hechas' : quedan.length === comidas.length && !dia.extras?.length ? `Hoy tocan ${num(meta.kcal)} kcal` : Math.abs(lleva.kcal + falta.kcal - meta.kcal) > 80 ? `${quedan.length === 1 ? 'Queda 1 comida' : `Quedan ${quedan.length} comidas`}: ${num(falta.kcal)} kcal` : `Te quedan ${num(falta.kcal)} kcal`
  return (
    <main class="pantalla">
      <div class="dia"><button type="button" class="redondo" aria-label="Día anterior" disabled={atras >= 13} onClick={() => setAtras(atras + 1)}><Icono n="atras" /></button><span aria-live="polite">{atras === 0 ? 'Hoy, ' : atras === 1 ? 'Ayer, ' : ''}{atras > 1 ? mayus(di(f)) : di(f)}</span><button type="button" class="redondo" aria-label="Día siguiente" disabled={!atras} onClick={() => setAtras(atras - 1)}><Icono n="sigue" /></button></div>
      <Cabecera titulo={titulo}><span class="pastillas">{!atras && <BotonQueComo tipo="borde pastilla" icono="carta" />}<BotonPlato f={f} tipo="lleno rojo pastilla">Foto</BotonPlato></span></Cabecera>
      {fi ? <><Tira c={enFiestas(f)} f={f} /><DiaDeFiesta f={f} fi={fi} key={f} /></> : <BarraDia lleva={lleva} meta={meta} />}
      {!atras && <EnMarcha />}
      <PlatosAMedias f={f} />
      {!atras && !fi && <InvitaCamara />}
      {d.menus.length > 1 && <Fichas etiqueta={atras ? 'Qué menú tocaba' : 'Qué menú toca hoy'} opciones={d.menus.map((m) => [m.nombre, m.nombre])} valor={menu.nombre} alCambiar={(m) => guardarDia(f, { menu: m })} />}
      {comidas.filter((c) => !c.hecha).map((c) => c.fiesta ? <LaDeFiesta key={c.nombre} c={c} fi={fi} /> : <Plato key={c.nombre} c={c} pon={pon} alCambiar={(i) => setCambia({ c, i })} alOtra={() => setOtra(c.nombre)} afina={!atras} />)}
      {atras ? <Boton tipo="borde" onClick={() => setExtra(true)}>Apuntar algo fuera del plan</Boton> : <div class="dos"><Boton tipo="lleno rojo" onClick={() => setGanas(true)}>Tengo antojo</Boton><Boton tipo="borde" onClick={() => setExtra(true)}>Me he salido</Boton></div>}
      {comidas.some((c) => c.hecha) && <section><h2>{atras ? 'Hecho' : 'Hecho hoy'}</h2><ul class="filas">{comidas.filter((c) => c.hecha).map((c) => c.platos ? <li key={c.nombre}><a href={`#/comida/plato/${c.platos.at(-1)}`}><span><b>{c.nombre}</b><small>{nombrePlatos(c.platos)}</small></span><span class="dato">{num(c.n.kcal)} kcal<small class="enlace">Ver el plato</small></span></a></li> : <li key={c.nombre}><button type="button" onClick={() => pon(c.nombre, { hecha: false, libre: false, n: null })}><span><b>{c.nombre}</b><small>{c.libre ? 'Comida libre' : c.al.map((x) => limpio(x.n)).join(', ')}</small></span><span class="dato">{c.libre ? 'Libre' : `${num(c.n.kcal)} kcal`}<small class="enlace">Deshacer</small></span></button></li>)}</ul></section>}
      {dia.extras?.length > 0 && <section><h2>Fuera del plan</h2><ul class="filas">{dia.extras.map((x, i) => x.plato ? <li key={i}><a href={`#/comida/plato/${x.plato}`}><span><b>{x.n}</b><small>{x.cuanto}</small></span><span class="dato">{num(x.kcal)} kcal<small class="enlace">Ver el plato</small></span></a></li> : <li key={i}><button type="button" onClick={() => { const antes = dia.extras; guardarDia(f, { extras: antes.filter((_, j) => j !== i) }); avisar('Quitado', 'Deshacer', () => guardarDia(f, { extras: antes })) }}><span><b>{x.n}</b><small>{x.cuanto}</small></span><span class="dato">{num(x.kcal)} kcal<small class="enlace">Quitar</small></span></button></li>)}</ul></section>}
      {d.suplementos?.length > 0 && <Suplementos l={d.suplementos} dia={dia} f={f} />}
      <ul class="filas"><li><button type="button" onClick={() => setCompra(true)}><span><b>Lista de la compra</b><small>Di cuántas veces comerás cada opción y sumo las cantidades</small></span><Icono n="carro" /></button></li>
        <li><a href="#/comida/dietas"><span><b>Tus dietas</b><small>{d.nombre || 'La de ahora'}{dietas.value.length > 1 ? ` y ${dietas.value.length - 1} más` : ''}</small></span><Icono n="lista" /></a></li></ul>
      <p class="nota">Las calorías de cada opción son las de tu nutricionista. La proteína, los hidratos y la grasa los estimo yo con tablas de alimentos.</p>
      <Hoja titulo="Cambiar alimento" abierta={!!cambia} alCerrar={() => setCambia(null)}>{cambia && <Cambio {...cambia} alAcabar={(al) => { pon(cambia.c.nombre, { op: cambia.c.op, alimentos: al }); setCambia(null) }} />}</Hoja>
      <Hoja titulo="He comido otra cosa" abierta={!!otra} alCerrar={() => setOtra(null)}>{otra && <OtraCosa f={f} comida={otra} alAcabar={() => setOtra(null)} />}</Hoja>
      <Hoja titulo="Me he salido del plan" abierta={extra} alCerrar={() => setExtra(false)}>{extra && <Extra f={f} pon={pon} alAcabar={() => setExtra(false)} />}</Hoja>
      <Hoja titulo="¿Qué te pide el cuerpo?" abierta={ganas} alCerrar={() => setGanas(false)}>{ganas && <Antojo alAcabar={() => setGanas(false)} alComer={() => { setGanas(false); setExtra(true) }} />}</Hoja>
      <Hoja titulo="Lista de la compra" abierta={compra} alCerrar={() => setCompra(false)}>{compra && <Compra d={d} />}</Hoja>
    </main>)
}
export const limpio = (n) => n.replace(/\s+-\s+.*$/, '').replace(/ %/g, '\u00a0%')
const LADOS = [['kcal', 'Calorías', 'rojo', ''], ['p', 'Proteína', 'azul', ' g'], ['h', 'Hidratos', 'ambar', ' g'], ['g', 'Grasa', 'verde', ' g']]
export const BarraDia = ({ lleva, meta }) => (
  <ul class="barra-dia">{LADOS.map(([k, t, b, u]) => { const v = meta[k] ? lleva[k] / meta[k] : 0; return <li key={k}><span class="hueco" aria-hidden="true"><i class={`disco lleno-${b}`} style={{ '--v': Math.min(100, v * 100) }} /></span><b>{num(lleva[k])}</b><small>de {num(meta[k])}{u}</small><span class="letra">{t}</span></li> })}</ul>)
const LaDeFiesta = ({ c, fi }) => <section class="plato"><header><h2>{c.nombre}{c.hora && <small> {c.hora}</small>}</h2><span class="dato">Fiesta</span></header><p>Lo que haya, con tus dos caprichos{fi.caprichos.length === 2 ? `: ${fi.caprichos.join(' y ').toLowerCase()}` : ''}. No se cuenta nada.</p></section>
function Plato({ c, pon, alCambiar, alOtra, afina }) {
  return (
    <section class="plato"><header><h2>{c.nombre}{c.hora && <small> {c.hora}</small>}</h2><span class="dato">{num(c.n.kcal)} kcal</span></header>
      {c.nota && <p class="nota">{c.nota}</p>}
      {c.opciones.length > 1 && <Fichas clase="opciones" etiqueta={`Opciones de ${c.nombre}`} opciones={c.opciones.map((o, i) => [i, String(i + 1)])} valor={c.op} alCambiar={(op) => pon(c.nombre, { op, alimentos: null, base: null })} />}
      <ul class="alimentos">{c.al.map((x, i) => { const puede = busca(x.n) && equivalentes(x).length > 0; return <li key={i}><span class="g">{num(x.gr)} g</span><span>{limpio(x.n)}{x.por && <small> en vez de {limpio(x.por).toLowerCase()}</small>}</span>{puede && <button type="button" class="redondo" aria-label={`Cambiar ${limpio(x.n)} por otro alimento`} onClick={() => alCambiar(i)}><Icono n="cambio" t={22} /></button>}</li> })}</ul>
      {c.n.falta > 0 && <p class="nota">Aquí faltan unas {num(Math.round(c.n.falta / 10) * 10)} kcal: en la captura había algún alimento más.</p>}
      <p class="macros">{num(c.n.p)} g de proteína, {num(c.n.h)} de hidratos y {num(c.n.g)} de grasa</p>
      <div class="dos"><Boton icono="bien" onClick={() => pon(c.nombre, { hecha: true, libre: false, op: c.op, n: foto(c.n) })}>Hecha</Boton><Boton tipo="borde" onClick={() => pon(c.nombre, { hecha: true, libre: true, op: c.op })}>Comida libre</Boton></div>
      <div class="enlaces"><button type="button" class="enlace" onClick={alOtra}>He comido otra cosa</button>{afina && <ParaAfinar c={c} />}</div>
      {c.r.alimentos && <button type="button" class="enlace" onClick={() => pon(c.nombre, { alimentos: null })}>Volver a la opción del plan</button>}
    </section>)
}
function Cambio({ c, i, alAcabar }) {
  const x = c.al[i], [t, set] = useState(''), eq = useMemo(() => equivalentes(x), [x]), q = t.trim() ? new Set(encuentra(t, 40).map((a) => a.n)) : null, l = q ? eq.filter((e) => q.has(e.n)) : eq.slice(0, 8)
  const pon = (e) => alAcabar(c.al.map((y, j) => j === i ? { n: e.n, gr: e.gr, por: x.por ?? x.n } : y))
  return (<><p>En vez de {num(x.gr)} g de {limpio(x.n).toLowerCase()}, lo mismo es:</p>
    <Campo t="Buscar otro"><input value={t} onInput={(e) => set(e.currentTarget.value)} autocomplete="off" /></Campo>
    <ul class="filas">{l.map((e) => <li key={e.n}><button type="button" onClick={() => pon(e)}><span><b>{e.n}</b><small>{Math.abs(e.dk) < 8 ? 'Las mismas calorías' : `${e.dk > 0 ? '+' : '−'}${Math.abs(e.dk)} kcal`}</small></span><span class="dato">{num(e.gr)} g</span></button></li>)}</ul>
    {!l.length && <p class="nota">No tengo ese alimento entre los que hacen lo mismo.</p>}</>)
}

// ---------- Fuera del plan ----------
// Como mucho se reparte un 15 % del día, solo de hidratos y grasas de lo que queda hoy. Nunca proteína ni saltarse una comida.
export function reparto(kcal, comidas, meta) {
  const tope = Math.min(kcal, meta.kcal * 0.15), pend = comidas.filter((c) => !c.hecha), quita = []
  const partes = pend.flatMap((c) => c.al.map((x, i) => ({ c, i, x, a: busca(x.n), k: deAlimento(x).kcal })).filter((y) => y.a && (y.a.c === 'hidrato' || y.a.c === 'grasa') && y.k > 40)), total = partes.reduce((s, y) => s + y.k, 0)
  if (!total) return { quita, ahorra: 0 }
  const f = Math.min(0.5, tope / total)
  for (const y of partes) { const paso = y.x.gr < 20 ? 1 : 5, gr = Math.max(paso, Math.round(y.x.gr * (1 - f) / paso) * paso); if (gr < y.x.gr) quita.push({ comida: y.c.nombre, i: y.i, n: y.x.n, de: y.x.gr, a: gr, k: y.k * (1 - gr / y.x.gr) }) }
  return { quita, ahorra: Math.round(quita.reduce((s, q) => s + q.k, 0)) }
}
function Extra({ f, pon, alAcabar }) {
  const [l, setL] = useState([]), [t, set] = useState(''), [gr, setGr] = useState(''), [sel, setSel] = useState(null), [paso, setPaso] = useState(1), { dia, comidas, meta, fi } = cuentas(f)
  const mas = (x) => setL([...l, x]), total = suma(...l), r = f === hoy() && !fi ? reparto(total.kcal, comidas, meta) : { quita: [] }, hall = encuentra(t, 6)
  const guarda = async () => { await guardarDia(f, { extras: [...(dia.extras ?? []), ...l] }); if (r.quita.length) setPaso(2); else { alAcabar(); avisar(f === hoy() ? 'Apuntado. Sigue con tu plan: un día no cambia nada.' : 'Apuntado') } }
  const ajusta = async () => {
    const c = { ...(dias.value[f]?.comidas ?? {}) }
    for (const q of r.quita) { const m = comidas.find((x) => x.nombre === q.comida), base = c[q.comida]?.alimentos ?? m.al; c[q.comida] = { ...(c[q.comida] ?? {}), op: m.op, alimentos: base.map((x, i) => i === q.i ? { ...x, gr: q.a } : x) } }
    await guardarDia(f, { comidas: c }); alAcabar(); avisar('Ajustado')
  }
  if (paso === 2) return (<><p><b>Apuntado: {num(total.kcal)} kcal.</b> No hace falta compensarlo todo. Si quieres, bajo un poco lo que te queda hoy:</p>
    <ul class="filas">{r.quita.map((q, i) => <li key={i}><div><span><b>{limpio(q.n)}</b><small>{q.comida}</small></span><span class="dato">{num(q.a)} g<small>eran {num(q.de)} g</small></span></div></li>)}</ul>
    <p class="nota">Son unas {num(r.ahorra)} kcal menos. La proteína y la verdura no se tocan, y ninguna comida se salta.</p>
    <Boton onClick={ajusta}>Ajustar lo que queda</Boton><Boton tipo="borde" onClick={() => { alAcabar(); avisar('Tu plan sigue igual') }}>Dejar mi plan como está</Boton></>)
  return (<>
    <p>Apúntalo sin darle vueltas: me sirve para que tus cuentas cuadren.</p>
    {!l.length && <BotonPlato f={f} comida={null} tipo="borde">Hacerle una foto</BotonPlato>}
    <div class="fichas extras">{EXTRAS.map((x) => <button type="button" key={x.n} onClick={() => mas({ n: x.n, cuanto: x.r, kcal: x.kcal, p: x.p, h: x.h, g: x.g })}>{x.n}</button>)}</div>
    <Campo t="¿Otra cosa?"><input value={sel ? sel.n : t} onInput={(e) => { setSel(null); set(e.currentTarget.value) }} autocomplete="off" /></Campo>
    {!sel && hall.length > 0 && <div class="fichas">{hall.map((a) => <button type="button" key={a.n} onClick={() => setSel(a)}>{a.n}</button>)}</div>}
    {sel && <div class="dos"><Campo t="Gramos"><input inputMode="numeric" value={gr} onInput={(e) => setGr(e.currentTarget.value)} /></Campo><Boton tipo="borde" onClick={() => { const g = leerNum(gr); if (!g || g > 3000) return avisar('Pon los gramos'); mas({ n: sel.n, cuanto: `${num(g)} g`, ...deAlimento({ n: sel.n, gr: g }) }); setSel(null); set(''); setGr('') }}>Añadir</Boton></div>}
    {!sel && t.trim().length > 2 && !hall.length && <div class="dos"><Campo t="Calorías, si las sabes"><input inputMode="numeric" value={gr} onInput={(e) => setGr(e.currentTarget.value)} /></Campo><Boton tipo="borde" onClick={() => { const k = leerNum(gr); if (!k || k > 5000) return avisar('Pon unas calorías aproximadas'); mas({ n: mayus(t.trim()), cuanto: 'A ojo', kcal: Math.round(k), p: 0, h: 0, g: 0 }); set(''); setGr('') }}>Añadir</Boton></div>}
    {l.length > 0 && <ul class="filas">{l.map((x, i) => <li key={i}><button type="button" onClick={() => setL(l.filter((_, j) => j !== i))}><span><b>{x.n}</b><small>{x.cuanto}</small></span><span class="dato">{num(x.kcal)} kcal<small class="enlace">Quitar</small></span></button></li>)}</ul>}
    <Boton disabled={!l.length} onClick={guarda}>{l.length ? `Apuntar ${num(total.kcal)} kcal` : 'Elige qué ha sido'}</Boton>
    {!l.length && <Repetir f={f} alAcabar={alAcabar} />}</>)
}

// ---------- El antojo ----------
const GANAS = [['dulce', 'Dulce'], ['patatas', 'Patatas'], ['aburrido', 'Me aburro'], ['cansado', 'Estoy cansado']], ESPERA = 15
const ahora = () => new Date().toTimeString().slice(0, 5)
const enMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }
const nombres = (al) => al.filter((x) => !/^(caf|eritritol|edulcor)/i.test(x.n)).map((x) => limpio(x.n).toLowerCase()).join(', ')
// Una sola salida, y mejor si ya está en tu plan de hoy: así no suma nada
function salida(que) {
  const { comidas } = cuentas(), pend = comidas.filter((c) => !c.hecha && !c.fiesta), clase = (o, k) => o.alimentos.filter((x) => k.includes(busca(x.n)?.c)).length
  const mejor = (l, f) => l.flatMap((c) => c.opciones.map((o, i) => ({ c, o, i, v: f(o) }))).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)[0]
  if (que === 'dulce') {
    const m = mejor(pend.filter((c) => /snack|merienda|media/i.test(c.nombre)), (o) => clase(o, ['fruta']) * 2 + clase(o, ['lacteo']))
    if (m) return { t: `Adelanta tu ${m.c.nombre.toLowerCase()}`, d: `${mayus(nombres(m.o.alimentos))}. Está en tu plan: no suma nada.`, plan: m }
    return { t: 'Yogur +proteínas con canela', d: '120 g. Dulce, frío y se come despacio.', extra: { n: 'Yogur +proteínas de sabor', gr: 120 } }
  }
  if (que === 'patatas') {
    const m = mejor(pend, (o) => o.alimentos.some((x) => /patata|boniato/i.test(x.n)) ? 1 : 0)
    if (m) return { t: `Hoy ya tienes patata en la ${m.c.nombre.toLowerCase()}`, d: 'Hazla en la freidora de aire, con pimentón, y adelántala un rato. Está en tu plan: no suma nada.', plan: m }
    return { t: '200 g de patata en freidora de aire', d: 'Con pimentón y sin aceite: unas 160 kcal. Una bolsa grande de patatas ronda las 800.', extra: { n: 'Patata', gr: 200 } }
  }
  const cena = pend.at(-1)
  if (que === 'cansado') return cena ? { t: 'El cansancio da hambre', d: `Adelanta la ${cena.nombre.toLowerCase()} y acuéstate antes. Mañana el cuerpo te pedirá menos.` } : { t: 'El cansancio da hambre', d: 'Ya lo has comido todo. Una infusión y a la cama: mañana el cuerpo te pedirá menos.' }
  return { t: 'Esto no es hambre', d: 'Un cuarto de hora fuera de la cocina: un paseo tranquilo o esa llamada que tienes pendiente. Luego decides.' }
}
const cierra = (i, fin) => { const a = dias.value[hoy()]?.antojos ?? []; return guardarDia(hoy(), { antojos: a.map((x, j) => j === i ? { ...x, fin } : x) }) }
function Antojo({ alAcabar, alComer }) {
  const [que, setQue] = useState(null), s = que && salida(que), r = resumenAntojos()
  const apunta = (fin) => guardarDia(hoy(), { antojos: [...(dias.value[hoy()]?.antojos ?? []), { h: ahora(), que, fin }] })
  const come = async () => {
    if (s.plan) { const { dia, menu } = cuentas(); await guardarDia(hoy(), { menu: menu.nombre, comidas: { ...dia.comidas, [s.plan.c.nombre]: { op: s.plan.i, hecha: true, n: foto(nutre(s.plan.o)) } } }); await apunta('plan'); avisar('Bien resuelto. Que aproveche.') }
    else { const g = s.extra; await guardarDia(hoy(), { extras: [...(dias.value[hoy()]?.extras ?? []), { n: g.n, cuanto: `${g.gr} g`, ...deAlimento(g) }] }); await apunta('plan'); avisar(`Apuntado: ${num(deAlimento(g).kcal)} kcal`) }
    alAcabar()
  }
  return (<>
    <Fichas clase="dos" etiqueta="Qué te pide el cuerpo" opciones={GANAS} valor={que} alCambiar={setQue} />
    {s && <><div class="salida" aria-live="polite"><h3>{s.t}</h3><p>{s.d}</p></div>
      {(s.plan || s.extra) && <Boton icono="bien" onClick={come}>{s.plan ? 'Me lo tomo ahora' : `Me lo tomo: ${num(deAlimento(s.extra).kcal)} kcal`}</Boton>}
      <Boton tipo={s.plan || s.extra ? 'borde' : 'lleno'} icono="reloj" onClick={async () => { await apunta(null); alAcabar(); avisar(`Van ${ESPERA} minutos. Fuera de la cocina.`) }}>Dame {ESPERA} minutos</Boton>
      <Boton tipo="texto" onClick={async () => { await apunta('comi'); alComer() }}>Ya he comido algo</Boton></>}
    {!s && (r.n >= 3 ? <p class="nota">En los últimos 30 días has podido con {r.bien} de {r.n} antojos.{r.hora != null && ` Tu hora mala: entre las ${r.hora} y las ${r.hora + 2}.`}</p> : <p class="nota">Dilo antes de abrir el armario. Te doy una sola salida y apunto la hora, para ir por delante la próxima vez.</p>)}</>)
}
export function resumenAntojos() {
  const l = Object.values(dias.value).filter((d) => entre(d.fecha, hoy()) < 30).flatMap((d) => d.antojos ?? []), n = l.filter((x) => x.fin).length, bien = l.filter((x) => x.fin && x.fin !== 'comi').length, c = {}
  for (const x of l) { const h = Math.floor(enMin(x.h) / 60); c[h] = (c[h] ?? 0) + 1; c[h - 1] = (c[h - 1] ?? 0) + 0.99 }
  const m = Object.entries(c).sort((a, b) => b[1] - a[1])[0]
  return { n, bien, hora: l.length >= 4 && m[1] >= 2.9 ? +m[0] : null }
}
// Mientras corre el cuarto de hora y, después, la pregunta
export function EnMarcha() {
  useReloj(10_000)
  const l = dias.value[hoy()]?.antojos ?? [], i = l.findLastIndex((x) => x.fin == null); if (i < 0) return null
  const van = enMin(ahora()) - enMin(l[i].h); if (van < 0 || van > 240) return null
  if (van < ESPERA) return <div class="leyendo" role="status"><Icono n="reloj" t={30} /><p><b>{ESPERA - van === 1 ? 'Queda 1 minuto' : `Quedan ${ESPERA - van} minutos`}.</b> Las ganas suben y bajan solas. Fuera de la cocina.</p></div>
  return <div class="aviso info"><Icono n="reloj" /><div><p><b>¿Se te han pasado las ganas?</b></p><div class="dos"><Boton tipo="borde" onClick={async () => { await cierra(i, 'paso'); avisar('Uno menos. Bien hecho.') }}>Sí</Boton><Boton tipo="borde" onClick={async () => { await cierra(i, 'comi'); avisar('Apuntado, sin drama') }}>He comido algo</Boton></div></div></div>
}

// ---------- Suplementos y compra ----------
function Suplementos({ l, dia, f }) {
  const s = dia.suplementos ?? {}
  return (<section><h2>Suplementos</h2><ul class="filas checks">{l.map((x) => { const si = !!s[x.cuando]; return <li key={x.cuando}><button type="button" role="checkbox" aria-checked={si} onClick={() => guardarDia(f, { suplementos: { ...s, [x.cuando]: !si } })}><i class={`check ${si ? 'si' : ''}`}>{si && <Icono n="bien" t={20} />}</i><span><b>{x.cosas.join(', ')}</b><small>{x.cuando}{x.nota ? `. ${x.nota}` : ''}</small></span></button></li> })}</ul></section>)
}
function Compra({ d }) {
  const K = 'plan-compra-' + d.id, [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(K)) ?? {} } catch { return {} } }), [ve, setVe] = useState(false), [m, setM] = useState(d.menus[0]?.nombre)
  const pon = (k, n) => { const x = { ...v, [k]: Math.max(0, Math.min(14, n)) }; setV(x); localStorage.setItem(K, JSON.stringify(x)) }, clave = (a, b, c) => `${a}|${b}|${c}`, tot = {}
  for (const me of d.menus) for (const c of me.comidas) c.opciones.forEach((o, i) => { const n = v[clave(me.nombre, c.nombre, i)] ?? 0; if (n) for (const x of o.alimentos) { const k = limpio(x.n); (tot[k] ??= { n: k, gr: 0, c: busca(x.n)?.c ?? 'otro' }).gr += x.gr * n } })
  const l = Object.values(tot).sort((a, b) => b.gr - a.gr), texto = Object.entries(CLASES).map(([c, t]) => [t, l.filter((x) => x.c === c)]).filter((x) => x[1].length), peso = (g) => g >= 1000 ? `${num(g / 1000, 1)} kg` : `${num(g)} g`
  if (ve) return (<>{texto.map(([t, xs]) => <section key={t}><h3>{t}</h3><ul class="filas">{xs.map((x) => <li key={x.n}><div><span><b>{x.n}</b></span><span class="dato">{peso(x.gr)}</span></div></li>)}</ul></section>)}
    <Boton icono="compartir" onClick={async () => { const s = texto.map(([t, xs]) => `${t}\n${xs.map((x) => `- ${x.n}: ${peso(x.gr)}`).join('\n')}`).join('\n\n'); try { if (navigator.share) await navigator.share({ text: s }); else { await navigator.clipboard.writeText(s); avisar('Lista copiada') } } catch { /* cancelado */ } }}>Compartir la lista</Boton><Boton tipo="texto" onClick={() => setVe(false)}>Cambiar las veces</Boton></>)
  const me = d.menus.find((x) => x.nombre === m) ?? d.menus[0]
  return (<><p>¿Cuántas veces vas a comer cada opción esta semana?</p>
    {d.menus.length > 1 && <Fichas etiqueta="Menú" opciones={d.menus.map((x) => [x.nombre, x.nombre])} valor={me.nombre} alCambiar={setM} />}
    {me.comidas.map((c) => <section key={c.nombre}><h3>{c.nombre}</h3><ul class="filas">{c.opciones.map((o, i) => { const k = clave(me.nombre, c.nombre, i), n = v[k] ?? 0; return <li key={i}><div><span><b>Opción {i + 1}</b><small>{o.alimentos.slice(0, 3).map((x) => limpio(x.n)).join(', ')}</small></span><button type="button" class="redondo borde" aria-label={`Una vez menos la opción ${i + 1} de ${c.nombre}`} onClick={() => pon(k, n - 1)}><Icono n="menos" t={20} /></button><b class="veces">{n}</b><button type="button" class="redondo borde" aria-label={`Una vez más la opción ${i + 1} de ${c.nombre}`} onClick={() => pon(k, n + 1)}><Icono n="mas" t={20} /></button></div></li> })}</ul></section>)}
    <Boton disabled={!l.length} onClick={() => setVe(true)}>{l.length ? 'Ver la lista' : 'Pon al menos una'}</Boton></>)
}

// ---------- Dietas ----------
const SinDieta = () => <main class="pantalla"><Cabecera titulo="Tu dieta" /><p>Haz capturas de la dieta que te pone tu nutricionista y elígelas todas de una vez. Yo las leo y te la monto aquí, con sus opciones.</p><AnadirDieta grande />{dietas.value.length > 0 && <a class="boton borde" href="#/comida/dietas">Ver mis dietas</a>}</main>
function AnadirDieta({ grande }) {
  const [fs, setFs] = useState(null), [desde, setDesde] = useState(hoy()), [nombre, setNombre] = useState(''), [va, setVa] = useState(false)
  const guarda = async (e) => { e.preventDefault(); setVa(true); try { const c = []; for (const f of fs.slice(0, 20)) c.push(await prepararFoto(f, 1700)); const id = await nuevaDieta({ nombre: nombre.trim() || `Dieta del ${di(desde, 'corta')}`, desde, capturas: c }); setFs(null); ir(`/comida/dieta/${id}`) } catch { avisar('Alguna captura no se puede abrir') } setVa(false) }
  return (<><BotonFoto varias icono="fototeca" tipo={grande ? 'lleno rojo' : 'lleno'} alElegir={setFs}>Añadir una dieta con capturas</BotonFoto>
    <Hoja titulo="Nueva dieta" abierta={!!fs} alCerrar={() => setFs(null)}>{fs && <form onSubmit={guarda}><p>{fs.length === 1 ? '1 captura elegida' : `${fs.length} capturas elegidas`}.{fs.length > 20 && ' Leo 20 como mucho cada vez.'}</p><Campo t="¿Desde qué día la sigues?"><input type="date" value={desde} onInput={(e) => setDesde(e.currentTarget.value || hoy())} /></Campo><Campo t="Nombre, si quieres"><input value={nombre} maxLength={80} placeholder={`Dieta del ${di(desde, 'corta')}`} onInput={(e) => setNombre(e.currentTarget.value)} /></Campo><Boton type="submit" disabled={va}>{va ? 'Preparando…' : 'Leer mi dieta'}</Boton></form>}</Hoja></>)
}
const media = (l) => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0
const alDia = (m) => suma(...m.comidas.map((c) => { const n = c.opciones.map(nutre); return { kcal: media(n.map((x) => x.kcal)), p: media(n.map((x) => x.p)), h: media(n.map((x) => x.h)), g: media(n.map((x) => x.g)) } }))
const rango = (l, d = 0) => { const a = Math.min(...l), b = Math.max(...l); return b - a > a * 0.03 ? `${num(a, d)} a ${num(b, d)}` : num(b, d) }
const redondo = (n) => Math.round(n / 10) * 10
// Qué ha pasado con tu cuerpo mientras seguías cada dieta: de la medida más cercana a su primer día a la del último
function resultado(d) {
  if (!d.desde) return null
  const sig = dietas.value.filter((x) => x.desde && x.desde > d.desde).map((x) => x.desde).sort()[0], fin = d.hasta ?? sig ?? hoy()
  const de = (k) => { const l = medidas.value.filter((m) => m[k] != null), cerca = (f) => l.map((m) => [Math.abs(entre(m.fecha, f)), m]).filter((x) => x[0] <= 9).sort((a, b) => a[0] - b[0])[0]?.[1], a = cerca(d.desde), b = cerca(fin); return a && b && a.fecha < b.fecha ? Math.round((b[k] - a[k]) * 10) / 10 : null }
  return { semanas: Math.round(entre(d.desde, fin) / 7), kg: de('kg'), cintura: de('cintura'), sigue: !d.hasta && !sig }
}
const cambio = (n, u) => n === 0 ? `igual de ${u === 'kg' ? 'peso' : 'cintura'}` : `${n < 0 ? '−' : '+'}${num(Math.abs(n), 1)}\u00a0${u === 'kg' ? 'kg' : 'cm de cintura'}`
export function Dietas() {
  const l = dietas.value
  return (<main class="pantalla"><Cabecera titulo="Tus dietas" atras={() => ir('/comida')} />
    <p>{l.length ? 'Todas, con su fecha y lo que cambió tu cuerpo mientras las seguías.' : 'Aquí se guardan todas, con su fecha, para ver cómo ha ido cambiando tu plan.'}</p>
    <ul class="filas dietas">{l.map((d) => { const k = (d.menus ?? []).map(alDia), r = resultado(d), lee = pensando(d, 'lectura', 'dieta') && !d.leida; return <li key={d.id}><a href={`#/comida/dieta/${d.id}`}><span><b>{d.nombre}</b><small>{d.desde ? `Desde el ${di(d.desde, 'corta')}` : 'Sin fecha'}{d.activa ? ', la de ahora' : ''}</small>{r && r.semanas > 0 && (r.kg != null || r.cintura != null) && <small class="fuerte">En {r.semanas === 1 ? '1 semana' : `${r.semanas} semanas`}: {[r.kg != null && cambio(r.kg, 'kg'), r.cintura != null && cambio(r.cintura, 'cm')].filter(Boolean).join(' y ')}</small>}</span>
      <span class="dato">{lee ? <small>Leyendo…</small> : k.length ? <>{rango(k.map((x) => redondo(x.kcal)))}<small>kcal al día</small><small>{rango(k.map((x) => Math.round(x.p)))} g de proteína</small></> : <small class="falta">Sin leer</small>}</span></a></li> })}</ul>
    <AnadirDieta /></main>)
}
const FALLOS = { no_se_lee: 'No he encontrado una dieta en esas capturas.', sin_clave: 'Falta la clave de la IA. Las capturas están guardadas: en cuanto esté puesta, las leo solo.', sin_foto: 'No me ha llegado alguna captura. Prueba otra vez con cobertura.', clave_mala: 'La clave de la IA no vale: hay que poner otra.', sin_saldo: 'Se ha acabado el crédito de la IA de este mes.', tope: 'Has llegado a tu tope de gasto de este mes.', ocupada: 'La IA está saturada. Prueba en un minuto.' }
export function Dieta({ id }) {
  const d = dietas.value.find((x) => x.id === id), [mi, setMi] = useState(0), [ed, setEd] = useState(null), [nom, setNom] = useState(false)
  if (!d) return <main class="pantalla"><Cabecera titulo="Esta dieta ya no está" atras={() => ir('/comida/dietas')} /></main>
  const pon = (c) => guardar('dietas', { id, ...c }), m = d.menus?.[mi] ?? d.menus?.[0], i = d.menus?.indexOf(m) ?? 0, menu = (c) => pon({ menus: d.menus.map((x, j) => j === i ? { ...x, ...c } : x) }), leyendo = pensando(d, 'lectura', 'dieta') && !d.leida, dejada = d.lectura_estado === 'leyendo' && !d.leida && !leyendo, dia = m && alDia(m)
  const guardaOp = (o) => { menu({ comidas: m.comidas.map((c, j) => j === ed.c ? { ...c, opciones: ed.o == null ? [...c.opciones, o] : c.opciones.map((y, k) => k === ed.o ? o : y).filter(Boolean) } : c) }); setEd(null) }
  const quitar = async () => { await pon({ borrado: true, activa: false }); ir('/comida/dietas', true); avisar('Dieta quitada', 'Deshacer', () => pon({ borrado: false, activa: d.activa })) }
  return (<main class="pantalla"><Cabecera titulo={d.nombre || 'Dieta'} atras={() => ir('/comida/dietas')} />
    {leyendo ? (navigator.onLine || !cola.value.has(`dieta:${id}`) ? <div class="leyendo" role="status"><span class="carga" aria-hidden="true"><i class="disco d-verde" /><i class="disco d-ambar" /><i class="disco d-azul" /><i class="disco d-rojo" /></span><p><b>Leyendo tu dieta…</b> Son {d.capturas} capturas: tarda alrededor de un minuto.</p></div> : <Aviso icono="nube">Sin cobertura. La leo en cuanto vuelva.</Aviso>)
      : (dejada || d.lectura_estado === 'error') && !d.menus?.length ? <Aviso tono="ojo" icono="ojo" accion="Leer otra vez" hacer={() => leerDieta(id)}>{dejada ? 'Se quedó a medias.' : FALLOS[d.lectura_error] ?? 'Algo ha fallado al leerla.'}{d.lectura_error === 'no_se_lee' && d.lectura?.dudas ? ` ${d.lectura.dudas}` : ''}</Aviso> : null}
    {!leyendo && m && d.lectura?.dudas && d.nota !== 'visto' && <Aviso icono="ojo" accion="Ya lo he mirado" hacer={() => pon({ nota: 'visto' })}>{d.lectura.dudas}</Aviso>}
    {m && <>
      {!d.activa ? <Boton icono="bien" onClick={async () => { await activarDieta(id); avisar('Esta es ahora tu dieta') }}>Usar esta dieta</Boton> : <p class="nota">Es la que estás siguiendo.</p>}
      {d.menus.length > 1 && <Fichas etiqueta="Menús" opciones={d.menus.map((x, j) => [j, x.nombre])} valor={i} alCambiar={setMi} />}
      <p class="macros">Un día así son unas {num(redondo(dia.kcal))} kcal: {num(dia.p)} g de proteína, {num(dia.h)} de hidratos y {num(dia.g)} de grasa.</p>
      <section><h2>{d.menus.length > 1 ? '¿Qué días toca este menú?' : '¿Qué días la sigues?'}</h2><div class="fichas siete" role="group" aria-label="Días de este menú">{SEMANA.map(([n, l]) => { const si = m.dias?.includes(n); return <button type="button" key={n} class={si ? 'si' : ''} aria-pressed={si} onClick={() => pon({ menus: d.menus.map((x, j) => ({ ...x, dias: j === i ? (si ? x.dias.filter((y) => y !== n) : [...(x.dias ?? []), n]) : (x.dias ?? []).filter((y) => y !== n) })) })}>{l}</button> })}</div></section>
      {m.comidas.map((c, ci) => <section key={ci}><h2>{c.nombre}</h2>{c.nota && <p class="nota">{c.nota}</p>}<ul class="filas">{c.opciones.map((o, oi) => { const n = nutre(o); return <li key={oi}><button type="button" onClick={() => setEd({ c: ci, o: oi, v: o })}><span><b>Opción {oi + 1}</b><small>{o.alimentos.map((x) => `${num(x.gr)} g ${limpio(x.n).toLowerCase()}`).join(', ')}</small>{n.falta > 0 && <small class="falta">Faltan unas {num(n.falta)} kcal: míralo</small>}</span><span class="dato">{num(n.kcal)}<small>kcal</small></span></button></li> })}</ul><Boton tipo="texto" icono="mas" onClick={() => setEd({ c: ci, o: null, v: { kcal: null, alimentos: [] } })}>Añadir opción</Boton></section>)}</>}
    {d.suplementos?.length > 0 && <section><h2>Suplementos</h2><ul class="filas">{d.suplementos.map((s, j) => <li key={j}><div><span><b>{s.cosas.join(', ')}</b><small>{s.cuando}{s.nota ? `. ${s.nota}` : ''}</small></span></div></li>)}</ul></section>}
    <div class="acciones"><Boton tipo="borde" icono="lapiz" onClick={() => setNom(true)}>Cambiar nombre y fecha</Boton><Boton tipo="texto rojo" icono="papelera" onClick={quitar}>Quitar esta dieta</Boton></div>
    <Hoja titulo={ed ? `${m.comidas[ed.c].nombre}${ed.o == null ? ', nueva opción' : `, opción ${ed.o + 1}`}` : ''} abierta={!!ed} alCerrar={() => setEd(null)}>{ed && <EditaOpcion v={ed.v} alGuardar={guardaOp} alQuitar={ed.o == null ? null : () => guardaOp(null)} />}</Hoja>
    <Hoja titulo="Nombre y fecha" abierta={nom} alCerrar={() => setNom(false)}>{nom && <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); pon({ nombre: String(f.get('n')).trim().slice(0, 80), desde: f.get('d') || null, ...(m ? { menus: d.menus.map((x, j) => ({ ...x, nombre: String(f.get('m' + j) || x.nombre).trim().slice(0, 40) || x.nombre })) } : {}) }); setNom(false) }}><Campo t="Nombre"><input name="n" defaultValue={d.nombre} maxLength={80} /></Campo><Campo t="Desde"><input type="date" name="d" defaultValue={d.desde ?? ''} /></Campo>{d.menus?.length > 1 && d.menus.map((x, j) => <Campo key={j} t={`Menú ${j + 1}`}><input name={'m' + j} defaultValue={x.nombre} maxLength={40} /></Campo>)}<Boton type="submit">Guardar</Boton></form>}</Hoja>
  </main>)
}
function EditaOpcion({ v, alGuardar, alQuitar }) {
  const [k, setK] = useState(v.kcal ? String(v.kcal) : ''), [l, setL] = useState([...v.alimentos.map((x) => ({ ...x, gr: num(x.gr) })), { n: '', gr: '' }]), s = nutre({ alimentos: l.filter((x) => x.n.trim()).map((x) => ({ n: x.n, gr: leerNum(x.gr) || 0 })) })
  const p = (i, c) => { const n = l.map((x, j) => j === i ? { ...x, ...c } : x); if (n.at(-1).n) n.push({ n: '', gr: '' }); setL(n) }
  return (<form onSubmit={(e) => { e.preventDefault(); const al = l.filter((x) => x.n.trim() && leerNum(x.gr)).map((x) => ({ n: x.n.trim().slice(0, 80), gr: leerNum(x.gr) })); if (!al.length) return avisar('Pon al menos un alimento'); alGuardar({ ...v, kcal: leerNum(k) ? Math.round(leerNum(k)) : null, alimentos: al }) }}>
    <ul class="edita">{l.map((x, i) => <li key={i}><input inputMode="numeric" aria-label={`Gramos del alimento ${i + 1}`} placeholder="g" value={x.gr} onInput={(e) => p(i, { gr: e.currentTarget.value })} /><input aria-label={`Alimento ${i + 1}`} placeholder={i === l.length - 1 ? 'Añadir alimento' : ''} value={x.n} autocomplete="off" onInput={(e) => p(i, { n: e.currentTarget.value })} />{x.n && <button type="button" class="redondo" aria-label={`Quitar ${x.n}`} onClick={() => setL(l.filter((_, j) => j !== i))}><Icono n="cerrar" t={20} /></button>}</li>)}</ul>
    <Campo t="Calorías que pone tu nutricionista" ayuda={`Lo que has escrito suma unas ${num(s.kcal)} kcal.`}><input inputMode="numeric" value={k} onInput={(e) => setK(e.currentTarget.value)} /></Campo>
    <Boton type="submit">Guardar</Boton>{alQuitar && <Boton tipo="texto rojo" icono="papelera" onClick={alQuitar}>Quitar esta opción</Boton>}</form>)
}
