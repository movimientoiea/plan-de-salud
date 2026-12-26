import { useMemo, useState } from 'preact/hooks'
import { Aviso, Avisos, Boton, BotonFoto, Cabecera, Campo, Fichas, Fila, Hoja, Icono, Paginas, ir, useReloj } from '../piezas/basicas.jsx'
import { Esfera, Espera, Marca, Plomada } from '../piezas/marca.jsx'
import { EXTRAS, busca, deAlimento, encuentra, equivalentes, nutre, suma } from '../lib/alimentos.js'
import { activarDieta, avisar, cola, dias, dieta, dietas, guardar, guardarDia, leerDieta, medidas, nuevaDieta, pensando } from '../lib/datos.js'
import { di, dias as entre, enLetra, hoy, leerNum, lista, mayus, minus, num, suma as suma_ } from '../lib/fechas.js'
import { prepararFoto } from '../lib/foto.js'
import { comidasDe, enFiestas, fiestaDe } from '../lib/fiestas.js'
import { horaDe } from '../lib/turno.js'
import { laQueToca } from '../lib/agenda.js'
import { opDeMesa, pesos, ponPeso } from '../lib/mesa.js'
import { PAPELES, comidasDelDia, papelMenu } from '../lib/eventos.js'
import { conMenus, fueraDe, papelDel } from '../lib/fuera.js'
import { medida } from '../lib/medidas-caseras.js'
import { ponSalidas, principalDe, salidasDe } from '../lib/plan.js'
import { filaDePrevision } from './ritmo.jsx'
import { ComoSePrepara, Explica, filaDeTanda } from './cocina.jsx'
import { ComoLaVeo } from '../piezas/consejos.jsx'
import { DiaDeFiesta, Tira } from './fiestas.jsx'
import { BotonQueComo } from './quecomo.jsx'
import { tieneMios } from '../lib/suplementos.js'
import { SuplementosDelDia } from './suplementos.jsx'
import { Cierre } from './semana.jsx'
import { ParaAfinar, invitaCamara } from './camara.jsx'
import { AnadeAlgo, CuantoDe } from './anade.jsx'
import { conLoTuyo } from '../lib/anade.js'
import { BotonPlato, OtraCosa, Repetir, hayRepetidos, nombrePlatos, palabra, platosAMedias } from './plato.jsx'

const SEMANA = [[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']]
const diaSem = (f) => new Date(f + 'T12:00').getDay()
// Junta el antojo, el exceso y la pregunta de después, para poder abrirlos también desde Hoy
export function HojasDeComida({ que, alCerrar, ganas }) {
  const [v, set] = useState(que), f = hoy(), pon = (n, c) => { const { dia, menu } = cuentas(f); return guardarDia(f, { menu: menu?.nombre ?? null, comidas: { ...dia.comidas, [n]: { ...(dia.comidas?.[n] ?? {}), ...c } } }) }
  return <Hoja titulo={v === 'extra' ? 'Me he salido del plan' : '¿Qué te pide el cuerpo?'} abierta alCerrar={alCerrar}>{v === 'extra' ? <Extra f={f} pon={pon} alAcabar={alCerrar} /> : <Antojo de={ganas} alAcabar={alCerrar} alComer={() => set('extra')} />}</Hoja>
}
// El menú normal de ese día de la semana. Los que llevan papel (víspera, comer fuera, después) no son de ningún día fijo
const normalDe = (m, f) => m.find((x) => papelMenu(x) === 'normal' && x.dias?.includes(diaSem(f))) ?? m.find((x) => papelMenu(x) === 'normal') ?? m[0]
const conPapel = (m, f) => { const p = m.length > 1 ? papelDel(f) : 'normal'; return p === 'normal' ? null : m.find((x) => papelMenu(x) === p) ?? null }
// Manda el que ya se usó ese día; después, el que toca por comer fuera cerca, y si no, el normal
export const menuDe = (d, f) => { const m = d?.menus ?? [], r = dias.value[f]?.menu; return m.find((x) => x.nombre === r) ?? conPapel(m, f) ?? normalDe(m, f) }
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
  const d = dietaDe(f), dia = dias.value[f] ?? { comidas: {}, extras: [] }, menu = menuDe(d, f), fi = fiestaDe(f), sale = fueraDe(f)
  const base = menu && (papelMenu(menu) === 'normal' ? menu : normalDe(d.menus, f)), puestas = !menu ? [] : sale.length || papelMenu(menu) === 'evento' ? comidasDelDia(menu, base, sale, { principal: principalDe(f), hechas: (n) => !!dia.comidas?.[n]?.hecha }) : menu.comidas
  const suyas = fi ? comidasDe(fi.que, puestas.map((c) => c.nombre)) : []
  const todas = puestas.map((c, i, l) => { const r = dia.comidas?.[c.nombre] ?? {}, op = Math.min(r.op ?? opDeMesa(f, i, d.menus.indexOf(menu)) ?? costumbre(menu.nombre, c.nombre), c.opciones.length - 1), o = c.opciones[op] ?? { alimentos: [] }, al = r.alimentos ?? o.alimentos, n = r.hecha && r.n ? r.n : r.alimentos ? propias(r.alimentos, o) : nutre(o); return { ...c, hora: horaDe(c.hora, i === l.length - 1, f), r, op, o, al, n, hecha: !!r.hecha && !r.suelta, libre: !!r.libre, suelta: !!r.suelta, fiesta: suyas.includes(c.nombre) || !!r.suelta, deFuera: !!c.fuera, fuera: r.hecha || suyas.includes(c.nombre) ? null : c.fuera ?? null, platos: r.hecha && r.platos?.length ? r.platos : null } })
  // Lo opcional (la merienda del día que comes fuera) deja de contar si ya has comido lo de después
  const comidas = todas.filter((c, i) => !c.opcional || c.hecha || !todas.slice(i + 1).some((x) => x.hecha))
  const lleva = suma(...comidas.filter((c) => c.hecha && !c.libre && !c.fiesta).map((c) => c.n), ...(dia.extras ?? [])), meta = suma(...comidas.filter((c) => !c.fiesta).map((c) => nutre(c.opciones[c.r.base] ?? c.o)))
  // El objetivo del día no se mueve al cuadrar lo que queda (base es la opción que tenías). Lo que falta es lo que queda de tu plan: si te has salido, no se te resta de la cena.
  // La comida de una fiesta no cuenta en ninguno de los dos. La de un día libre tampoco: lleva «suelta» y se trata igual que ella
  const falta = suma(...comidas.filter((c) => !c.hecha && !c.fiesta).map((c) => c.n))
  return { d, dia, menu, comidas, lleva, meta, falta, fi }
}
// Si cambias o quitas alimentos, se cuenta la diferencia sobre las calorías que puso el nutricionista, y en su misma medida:
// si él pone menos que mi tabla, cada alimento pesa también menos. Si en la captura falta algo, lo que falta no es de ninguno
// Lo añadido (mas) no es del nutricionista: cuenta con sus propios números, sin esa medida
export const propias = (al, o) => { const a = suma(...al.filter((x) => !x.mas).map(deAlimento)), tuyo = suma(...al.filter((x) => x.mas).map(deAlimento)), b = suma(...o.alimentos.map(deAlimento)), n = nutre(o), m = n.falta || !b.kcal ? 1 : n.kcal / b.kcal, v = (k) => Math.max(0, n[k] + (a[k] - b[k]) * m) + tuyo[k]; return { kcal: v('kcal'), p: v('p'), h: v('h'), g: v('g'), falta: n.falta } }
// Lo de la opción del plan, en su orden, con lo que has quitado (i: su sitio en lo que comes, o -1). Lo cambiado cuenta como lo que había
const conQuitados = (al, o) => {
  const libres = al.map((x, i) => ({ x, i })), l = o.alimentos.map((x) => { const j = libres.findIndex((y) => (y.x.por ?? (y.x.mas ? null : y.x.n)) === x.n); return j < 0 ? { x, i: -1 } : libres.splice(j, 1)[0] })
  return [...l, ...libres]
}
// Las cuentas de una comida se guardan al marcarla: así el histórico no cambia si cambia la dieta
const foto = (n) => ({ kcal: Math.round(n.kcal), p: Math.round(n.p), h: Math.round(n.h), g: Math.round(n.g), falta: Math.round(n.falta ?? 0) })

export const conArticulo = (c) => /^(snack|desayuno|almuerzo|postre|t[eé]ntempi)/i.test(c) ? `el ${minus(c)}` : `la ${minus(c)}`
const corta = (n) => n.length < 5 ? n : n.slice(0, 3)
// Marcarla desde Hoy, con la opción que tocaba. Devuelve cómo volver atrás
export async function marcaHecha(c) {
  const f = hoy(), { dia, menu } = cuentas(f), antes = { menu: dias.value[f]?.menu ?? null, comidas: dia.comidas ?? {} }
  await guardarDia(f, { menu: menu.nombre, comidas: { ...dia.comidas, [c.nombre]: { ...(dia.comidas?.[c.nombre] ?? {}), hecha: true, suelta: false, libre: false, op: c.op, n: foto(c.n) } } }); return () => guardarDia(f, antes)
}
// «Hoy libro de comida»: lo que queda sin marcar se suelta. Ni hecho ni fallo, y mañana no se recorta nada. Va también como hecha para que ningún aviso la pida
export async function libraComida(f = hoy()) {
  const { dia, menu, comidas } = cuentas(f), antes = { menu: dias.value[f]?.menu ?? null, comidas: dia.comidas ?? {} }, l = porComer(comidas); if (!l.length) return null
  await guardarDia(f, { menu: menu.nombre, comidas: { ...antes.comidas, ...Object.fromEntries(l.map((c) => [c.nombre, { ...(antes.comidas[c.nombre] ?? {}), hecha: true, suelta: true, libre: false, n: null }])) } }); return () => guardarDia(f, antes)
}
// Recuperar una, o todas las que soltaste
export async function vuelveAlPlan(f = hoy(), una = null) {
  const { dia, menu, comidas } = cuentas(f), antes = { menu: dias.value[f]?.menu ?? null, comidas: dia.comidas ?? {} }, l = comidas.filter((c) => c.suelta && (!una || c.nombre === una))
  await guardarDia(f, { menu: menu.nombre, comidas: { ...antes.comidas, ...Object.fromEntries(l.map((c) => [c.nombre, { ...antes.comidas[c.nombre], hecha: false, suelta: false }])) } }); return () => guardarDia(f, antes)
}
export const porComer = (l) => l.filter((c) => !c.hecha && !c.fiesta)
export function Comida({ abre }) {
  const [cambia, setCambia] = useState(null), [extra, setExtra] = useState(false), [ganas, setGanas] = useState(false), [otra, setOtra] = useState(null), [repite, setRepite] = useState(false), [mas, setMas] = useState(null), [ult, setUlt] = useState(null), [ve, setVe] = useState(abre ?? null), [atras, setAtras] = useState(0), [fue, setFue] = useState(false), f = suma_(hoy(), -atras), { d, dia, menu, comidas, lleva, meta, falta, fi } = cuentas(f), antojo = useAntojo()
  if (!d || !menu) return <SinDieta />
  const quedan = comidas.filter((c) => !c.hecha && !c.fiesta), hechas = comidas.filter((c) => c.hecha), libres = comidas.filter((c) => c.suelta), m = new Date().getHours() * 60 + new Date().getMinutes(), sig = atras ? quedan[0] : laQueToca(comidas, m), resto = quedan.filter((c) => c !== sig), antesDe = atras || !sig ? [] : resto.filter((c) => quedan.indexOf(c) < quedan.indexOf(sig)), luego = resto.filter((c) => !antesDe.includes(c)), pon = (n, c) => guardarDia(f, { menu: menu.nombre, comidas: { ...dia.comidas, [n]: { ...(dia.comidas?.[n] ?? {}), ...c } } }), abierta = ve && comidas.find((c) => c.nombre === ve)
  const titulo = fi ? fi.nombre : atras && quedan.length ? `${num(lleva.kcal)} de ${num(meta.kcal)} kcal` : !quedan.length && libres.length ? atras ? 'Día libre' : 'Hoy, día libre' : !quedan.length ? 'Todo comido' : `Toca ${conArticulo(sig.nombre)}`
  // Los menús de víspera, de comer fuera y de después solo se ofrecen el día que tocan
  const elegibles = d.menus.filter((m) => m === menu || papelMenu(m) === 'normal' || papelMenu(m) === papelDel(f))
  const elige = (c, op) => { if (op !== c.op || (c.r.op == null && c.opciones.length > 1)) pon(c.nombre, { op, alimentos: op === c.op ? c.r.alimentos ?? null : conLoTuyo(c.al, c.opciones[op]), base: null }) }, quitaExtra = (i) => { const antes = dia.extras; guardarDia(f, { extras: antes.filter((_, j) => j !== i) }); avisar('Quitado', 'Deshacer', () => guardarDia(f, { extras: antes })) }
  const marca = (c) => { const antes = { menu: dias.value[f]?.menu ?? null, comidas: dia.comidas ?? {} }; pon(c.nombre, { hecha: true, suelta: false, libre: false, op: c.op, n: foto(c.n) }); avisar(`${c.nombre}, hecha`, 'Deshacer', () => guardarDia(f, antes)) }
  // Cambiar o quitar un alimento, también en una comida ya hecha: ahí se vuelven a guardar sus cuentas
  // «en»: el día en que abriste la hoja, por si dan las doce con ella abierta
  const ponEn = (en, n, c) => { const { dia, menu } = cuentas(en); return guardarDia(en, { menu: menu.nombre, comidas: { ...dia.comidas, [n]: { ...(dia.comidas?.[n] ?? {}), ...c } } }) }
  const ponAl = (c, al, en = f) => (setUlt(null), ponEn(en, c.nombre, { op: c.op, alimentos: al, ...(c.hecha ? { n: foto(al ? propias(al, c.o) : nutre(c.o)) } : {}) }))
  const igual = (l, o) => l.length === o.alimentos.length && l.every((x, j) => !x.mas && (x === o.alimentos[j] || (!x.por && x.n === o.alimentos[j].n && x.gr === o.alimentos[j].gr)))
  const quita = (c, i, en = f) => { const l = c.al.filter((_, j) => j !== i); ponAl(c, igual(l, c.o) ? null : l, en) }
  const devuelve = (c, k) => { const l = conQuitados(c.al, c.o).map((y, j) => j === k ? { ...y, i: 0 } : y).filter((y) => y.i >= 0).map((y) => y.x); ponAl(c, igual(l, c.o) ? null : l) }
  const soloLibre = libres.length > 0 && !quedan.length
  const recupera = async (una) => { const v = await vuelveAlPlan(f, una); avisar(una ? `${una}, otra vez en tu plan` : 'Otra vez con tu plan', 'Deshacer', v) }
  const deLibres = libres.length > 0 && <section><h2>{soloLibre ? atras ? 'Ese día soltaste tu plan' : 'No te queda plan que seguir hoy' : libres.length === 1 ? 'Libre' : 'Libres'}</h2><p>Lo libre no cuenta como hecho ni como fallo.{!atras && ' Mañana vuelve tu plan, sin recortar nada.'}</p>
    <ul class="filas">{libres.map((c) => <Fila key={c.nombre} icono="repetir" signo={null} t={c.nombre} d="Libre. Toca para recuperarla" hacer={() => recupera(c.nombre)} />)}</ul>
    {(libres.length > 1 || soloLibre) && <Boton tipo="borde" onClick={() => recupera()}>Volver a mi plan</Boton>}</section>
  const toca = sig && <LaQueToca c={sig} f={f} pon={pon} atras={atras} alMarcar={() => marca(sig)} alElegir={(op) => elige(sig, op)} alAbrir={() => setVe(sig.nombre)} />
  return (
    <main class="pantalla">
      <Paginas t={`${atras === 0 ? 'Hoy, ' : atras === 1 ? 'Ayer, ' : ''}${atras > 1 ? mayus(di(f)) : di(f, 'dia')}`} dAtras="Día anterior" dSigue="Día siguiente" atras={atras < 13 && (() => setAtras(atras + 1))} sigue={atras > 0 && (() => setAtras(atras - 1))} />
      <Cabecera titulo={titulo} dato={sig && !atras && !fi && sig.hora ? sig.hora : undefined} />
      <NotaDeMenu f={f} menu={menu} comidas={comidas} fi={fi} atras={atras} />
      {sig && !atras && !fi ? <>{toca}<Macros lleva={lleva} meta={meta} al={comidas.flatMap((c) => c.fiesta || c.libre ? [] : c.al)} /><p class="nota">{lleva.kcal ? `Llevas ${num(lleva.kcal)} de ${num(meta.kcal)} kcal. Te quedan ${num(falta.kcal)}.` : `Tu plan de hoy: ${num(meta.kcal)} kcal.`}</p></> : <>{fi ? <><Tira c={enFiestas(f)} f={f} /><DiaDeFiesta f={f} fi={fi} key={f} sinEsfera /></> : soloLibre ? deLibres : <>
        <Esfera puntos={comidas.slice(0, 7).map((c) => corta(c.nombre))} hechos={comidas.map((c, i) => c.hecha ? i : -1).filter((i) => i >= 0)} toca={atras || !sig ? -1 : comidas.indexOf(sig)} n={num(quedan.length && !atras ? falta.kcal : lleva.kcal)} de="kcal" letra={(quedan.length && !atras ? falta.kcal : lleva.kcal) >= 1000 ? 44 : 56}
          dice={quedan.length && !atras ? `Te quedan ${num(falta.kcal)} kcal y llevas ${num(lleva.kcal)} de ${num(meta.kcal)}. Falta: ${lista(quedan.map((c) => c.nombre.toLowerCase()))}` : `Has comido ${num(lleva.kcal)} kcal de ${num(meta.kcal)}`} />
        <Macros lleva={lleva} meta={meta} al={comidas.flatMap((c) => c.fiesta || c.libre ? [] : c.al)} /></>}
      <div class="dos ancha-2"><BotonPlato f={f} tipo={(fi && !atras && (!fi.listo || !sig)) || soloLibre ? 'borde' : 'lleno'}>Foto</BotonPlato>{atras ? <Boton tipo="borde igual" onClick={() => setExtra(true)}>Me salí del plan</Boton> : <BotonQueComo tipo="borde igual" icono="carta" />}</div></>}
      <Avisos l={[!atras && antojo, ...platosAMedias(f), !atras && !fi && !soloLibre && invitaCamara()].filter(Boolean)} />
      {elegibles.length > 1 && <Fichas etiqueta={atras ? 'Qué menú tocaba' : 'Qué menú toca hoy'} opciones={elegibles.map((m) => [m.nombre, m.nombre])} valor={menu.nombre} alCambiar={(m) => guardarDia(f, { menu: m })} />}
      {comidas.filter((c) => !c.hecha && c.fiesta && !c.suelta).map((c) => <LaDeFiesta key={c.nombre} c={c} fi={fi} />)}
      {(atras || fi) && toca}
      {!soloLibre && deLibres}
      {[[antesDe, 'Sin marcar'], [luego, atras ? 'Lo que faltó por marcar' : 'Lo que viene después']].map(([l, t]) => l.length > 0 && <section key={t}><h2>{t}</h2><ul class="filas">{l.map((c) => <li key={c.nombre}><div>
        <button type="button" class="redondo" aria-label={`Marcar ${conArticulo(c.nombre)} como hecha`} onClick={() => marca(c)}><Marca si={false} /></button>
        <button type="button" class="marca" onClick={() => setVe(c.nombre)}><span><b>{c.hora ? `${c.nombre}, ${c.hora}` : c.nombre}</b><small>{c.fuera ? 'La haces fuera' : `${c.opcional ? 'Solo si tienes hambre. ' : ''}${quePlato({ alimentos: c.al })}`}</small></span><span class="dato">{c.fuera ? 'Fuera' : num(c.n.kcal)}</span></button></div></li>)}</ul></section>)}
      {(hechas.length > 0 || dia.extras?.length > 0) && <section><h2>Lo que {atras ? 'comiste' : 'ya has comido'}</h2><ul class="filas">
        {hechas.map((c) => <Fila key={c.nombre} antes={<Marca />} t={c.nombre} d={c.platos ? nombrePlatos(c.platos) : c.libre ? 'Comida libre' : quePlato({ alimentos: c.al })} b={c.libre ? 'Libre' : num(c.n.kcal)} {...(c.platos ? { href: `#/comida/plato/${c.platos.at(-1)}` } : { hacer: () => setVe(c.nombre) })} />)}
        {dia.extras?.map((x, i) => <Fila key={i} antes={<Marca />} t={x.n} d={`Fuera del plan, ${minus(x.cuanto)}`} b={num(x.kcal)} {...(x.plato ? { href: `#/comida/plato/${x.plato}` } : { hacer: () => quitaExtra(i), signo: 'cerrar', etiqueta: `Quitar ${x.n}, ${num(x.kcal)} kcal` })} />)}</ul></section>}
      {!atras && <div class="dos"><Boton tipo="borde" onClick={() => setGanas(true)}>Tengo antojo</Boton><Boton tipo="borde" onClick={() => setExtra(true)}>Me he salido</Boton></div>}
      {tieneMios() ? <SuplementosDelDia f={f} /> : d.suplementos?.length > 0 && <Suplementos l={d.suplementos} dia={dia} f={f} />}
      <ul class="filas">{atras > 0 && <Fila icono="luna" hacer={() => setFue(true)} t="Cómo fue ese día" d="Hambre, energía, sueño y lo demás" />}
        {!atras && filaDePrevision()}
        <Fila icono="carro" href="#/comida/compra" t="La compra" d="Siete días, y lo que añadas tú" />
        <Fila icono="nevera" href="#/comida/mesa" t="Tu semana en la mesa" d="Qué comes cada día, ya decidido" />
        {!atras && !fi && filaDeTanda()}
        {hayRepetidos() && <Fila icono="repetir" hacer={() => setRepite(true)} t="Repetir un plato" d="Sin foto, de un toque" />}
        {!tieneMios() && <Fila icono="reloj" href="#/comida/suplementos" t="Mis suplementos" d="Los que tomas, a su hora" />}
        <Fila icono="carta" href="#/comida/dietas" t="Tu dieta" d={d.desde ? `Desde el ${di(d.desde, 'suelta')}` : d.nombre || 'La de ahora'} /></ul>
      <p class="nota">Las calorías de cada opción son las de tu nutricionista. La proteína, los hidratos y la grasa los estimo yo con tablas de alimentos.</p>
      <Hoja titulo={abierta ? `${mayus(conArticulo(abierta.nombre))}${abierta.fuera ? ', fuera' : ''}` : ''} abierta={!!abierta} alCerrar={() => { setVe(null); setUlt(null) }}>{abierta?.fuera ? <LaDeFuera c={abierta} f={f} pon={pon} alCerrar={() => setVe(null)} /> : abierta && <Plato c={abierta} pon={(...a) => { setUlt(null); return pon(...a) }} alCerrar={() => setVe(null)} alCambiar={(i) => setCambia({ c: abierta, i, f })} alVolver={(k) => devuelve(abierta, k)} alAnadir={() => setMas({ c: abierta, f })} deshace={ult?.f === f && ult.c === abierta.nombre ? ult : null} alOtra={() => { setOtra(abierta.nombre); setVe(null) }} afina={!atras} />}</Hoja>
      <Hoja titulo="¿Cómo fue ese día?" abierta={fue} alCerrar={() => setFue(false)}>{fue && <Cierre f={f} alAcabar={() => setFue(false)} />}</Hoja>
      <Hoja titulo="Cambiar o quitar" abierta={!!cambia} alCerrar={() => setCambia(null)}>{cambia && <Cambio {...cambia} alAcabar={(al) => { ponAl(cambia.c, al, cambia.f); setCambia(null) }} alQuitar={() => { quita(cambia.c, cambia.i, cambia.f); setCambia(null) }} />}</Hoja>
      <Hoja titulo={mas ? `Añadir ${/^(snack|desayuno|almuerzo|postre|t[eé]ntempi)/i.test(mas.c.nombre) ? 'al' : 'a la'} ${minus(mas.c.nombre)}` : ''} abierta={!!mas} alCerrar={() => setMas(null)}>{mas && <AnadeAlgo c={mas.c} alFuera={() => { setMas(null); setVe(null); setExtra(true) }}
        alPoner={(al, dice) => { const antes = mas.c.r.alimentos ?? null; ponAl(mas.c, al, mas.f); setUlt({ f: mas.f, c: mas.c.nombre, dice, vuelve: () => { ponAl(mas.c, antes, mas.f); setUlt(null) } }); setMas(null) }} />}</Hoja>
      <Hoja titulo="He comido otra cosa" abierta={!!otra} alCerrar={() => setOtra(null)}>{otra && <OtraCosa f={f} comida={otra} alAcabar={() => setOtra(null)} />}</Hoja>
      <Hoja titulo="Repetir un plato" abierta={repite} alCerrar={() => setRepite(false)}>{repite && <Repetir f={f} sinTitulo comida={sig?.nombre ?? null} alAcabar={() => setRepite(false)} />}</Hoja>
      <Hoja titulo="Me he salido del plan" abierta={extra} alCerrar={() => setExtra(false)}>{extra && <Extra f={f} pon={pon} alAcabar={() => setExtra(false)} />}</Hoja>
      <Hoja titulo="¿Qué te pide el cuerpo?" abierta={ganas} alCerrar={() => setGanas(false)}>{ganas && <Antojo alAcabar={() => setGanas(false)} alComer={() => { setGanas(false); setExtra(true) }} />}</Hoja>
    </main>)
}
// La comida que toca, entera y arriba: qué es, cuánto y un botón
function LaQueToca({ c, f, pon, atras, alMarcar, alElegir, alAbrir }) {
  if (c.fuera) return <section class="banda la-que-toca"><h2>{mayus(conArticulo(c.nombre))}, fuera</h2><LaDeFuera c={c} f={f} pon={pon} /></section>
  const varias = c.opciones.length > 1
  return (<section class="banda la-que-toca">{atras > 0 ? <h2>{mayus(conArticulo(c.nombre))}</h2> : <h2 class="solo-voz">{mayus(conArticulo(c.nombre))}</h2>}
    {varias && <Fichas clase="platos" etiqueta={`Qué plato: ${c.nombre}`} opciones={c.opciones.map((o, i) => [i, i === c.op && c.r.alimentos ? quePlato({ alimentos: c.al }) : quePlato(o)])} valor={c.op} alCambiar={alElegir} />}
    <ul class="lo-que-lleva">{c.al.map((x, i) => <li key={i}><b>{num(x.gr)} g</b> {minus(limpio(x.n))}</li>)}</ul>
    <p class="gris">{num(c.n.kcal)} kcal, con {num(c.n.p)} g de proteína{c.opcional ? '. Solo si tienes hambre' : ''}</p>
    <Boton icono="bien" onClick={alMarcar}>Hecha</Boton>
    {!atras && <div class="dos"><BotonPlato f={f} tipo="borde" icono="">Foto</BotonPlato><BotonQueComo tipo="borde" /></div>}
    <Boton tipo="texto medio-c" onClick={alAbrir}>{atras ? 'Cambiar o quitar algo' : 'Cambiar, quitar o cocinar'}</Boton></section>)
}
// Por qué hoy toca un menú que no es el de siempre
const POR_FUERA = { vispera: 'Mañana comes fuera: hoy toca', evento: 'Hoy comes fuera: el resto del día,', despues: 'Ayer comiste fuera: hoy toca' }
function NotaDeMenu({ f, menu, comidas, fi, atras }) {
  const p = papelMenu(menu), t = !atras && p !== 'normal' && p === papelDel(f) && `${POR_FUERA[p]} tu menú «${menu.nombre}».${p === 'despues' ? ' Sin recortar nada.' : ''}`, copas = !atras && !fi && salidasDe(f).includes('copas') && comidas.some((c) => !c.hecha && !c.fuera && /cena/i.test(c.nombre)) && 'Hoy tienes copas: cena antes de salir.'
  return (t || copas) ? <p>{[t, copas].filter(Boolean).join(' ')}</p> : null
}
// Una comida que se hace fuera
function LaDeFuera({ c, f, pon, alCerrar = () => {} }) {
  const enCasa = async () => { const { vuelve } = await conMenus([f], () => ponSalidas(f, salidasDe(f).filter((k) => k !== c.fuera))); alCerrar(); avisar(`${c.nombre}, en casa`, 'Deshacer', vuelve) }
  return (<><p>{c.ligera ? 'Hoy comes fuera dos veces y esta no es la fuerte: aquí, proteína y verdura.' : 'No entra en la compra. Allí, una foto y a disfrutar.'}</p>
    <div class="dos"><Boton tipo="borde" icono="bien" onClick={() => { pon(c.nombre, { hecha: true, suelta: false, libre: false, op: c.op, n: foto(c.n) }); alCerrar() }}>Ya he comido</Boton><BotonQueComo>¿Qué me pido?</BotonQueComo></div>
    <Boton tipo="texto" onClick={enCasa}>Al final, en casa</Boton></>)
}
export const limpio = (n) => n.replace(/\s+-\s+.*$/, '').replace(/ %/g, '\u00a0%')
const LADOS = [['p', 'Proteína'], ['h', 'Hidratos'], ['g', 'Grasa']]
// Cada número se toca y se explica
export function Macros({ lleva, meta, al }) { const [k, setK] = useState(null); return <><ul class="macros3">{LADOS.map(([k, t]) => <li key={k}><button type="button" class="macro" aria-label={`${t}: ${num(lleva[k])} de ${num(meta[k])} g. Qué quiere decir`} onClick={() => setK(k)}><span>{t}</span><b>{num(lleva[k])}</b><span>de {num(meta[k])} g</span><span class="barrita" aria-hidden="true"><i style={{ width: `${Math.min(100, meta[k] ? lleva[k] / meta[k] * 100 : 0)}%` }} /></span></button></li>)}</ul><Explica k={k} al={al} donde="En tu día" alCerrar={() => setK(null)} /></> }
const LaDeFiesta = ({ c, fi }) => <section class="plato"><header><h2>{c.nombre}{c.hora && <small> {c.hora}</small>}</h2><span class="dato">Fiesta</span></header><p>Lo que haya, con tus dos caprichos{fi.caprichos.length === 2 ? `: ${fi.caprichos.join(' y ').toLowerCase()}` : ''}. No se cuenta nada.</p></section>
// Cada plato, con su nombre: sus tres primeros alimentos
export const quePlato = (o) => { const l = o.alimentos.filter((x) => !/^(aceite|agua|sal\b|especias)/i.test(x.n)).slice(0, 3).map((x) => limpio(x.n).toLowerCase()); return mayus(lista(l)) || 'Sin leer' }
// Una comida abierta: sus opciones, sus gramos y lo que se puede hacer con ella
function Plato({ c, pon, alCerrar, alCambiar, alVolver, alAnadir, deshace, alOtra, afina }) {
  const hecha = c.hecha, [num3, setNum3] = useState(null), [pesa, setPesa] = useState(null)
  return (<div class="junto plato-hoja">
    <p class="cifra-grande"><b style={{ fontSize: '64px' }}>{c.libre ? 'Libre' : num(c.n.kcal)}</b>{!c.libre && <span>kcal, con {num(c.n.p)} g<br />de proteína</span>}</p>
    {c.opcional && !hecha && <p class="nota">Hoy comes fuera: tómatela solo si tienes hambre.</p>}{c.nota && <p class="nota">{c.nota}</p>}
    {!hecha && c.opciones.length > 1 && <Fichas clase="platos" etiqueta={`Opciones de ${c.nombre}`} opciones={c.opciones.map((o, i) => [i, `${quePlato(o)}, ${num(nutre(o).kcal)} kcal`])} valor={c.op} alCambiar={(op) => pon(c.nombre, { op, alimentos: conLoTuyo(c.al, c.opciones[op]), base: null })} />}
    {!c.libre && <ul class="alimentos">{conQuitados(c.al, c.o).map(({ x, i }, k) => i < 0
      ? <li key={k} class="quitado"><span class="g">{num(x.gr)} g</span><span><s>{limpio(x.n)}</s><small> Quitado, no cuenta</small></span><button type="button" class="redondo" aria-label={`Volver a poner ${limpio(x.n)}`} onClick={() => alVolver(k)}><Icono n="mas" t={22} /></button></li>
      : <li key={k}><span class="g">{num(x.gr)} g</span><span>{limpio(x.n)}{x.por && <small> en vez de {limpio(x.por).toLowerCase()}</small>}{x.mas && !x.por && <small> añadido</small>}<EnCasero x={x} alCorregir={setPesa} /></span>{!c.deFuera && (c.al.length > 1 || equivalentes(x).length > 0) && <button type="button" class="redondo" aria-label={`Cambiar o quitar ${limpio(x.n)}`} onClick={() => alCambiar(i)}><Icono n="cambio" t={22} /></button>}</li>)}</ul>}
    {!c.libre && !c.deFuera && <Boton tipo="borde" icono="mas" onClick={alAnadir}>Añadir algo</Boton>}
    {deshace && <p class="nota con-deshacer" role="status">{deshace.dice} <button type="button" class="enlace" onClick={deshace.vuelve}>Deshacer</button></p>}
    {!c.libre && c.n.falta > 0 && <p class="nota">Aquí faltan unas {num(Math.round(c.n.falta / 10) * 10)} kcal: en la captura había algún alimento más.</p>}
    {!c.libre && <div class="tercios">{LADOS.map(([k, t]) => <button type="button" key={k} aria-label={`${t}: ${num(c.n[k])} g. Qué quiere decir`} onClick={() => setNum3(k)}><b>{num(c.n[k])} g</b><small>{t}</small></button>)}</div>}
    <Hoja titulo={pesa ? `¿Cuánto pesa ${pesa.genero === 'f' ? 'una' : 'un'} ${pesa.uno}?` : ''} abierta={!!pesa} alCerrar={() => setPesa(null)}>{pesa && <Pesa m={pesa} alAcabar={() => setPesa(null)} />}</Hoja>
    <Explica k={num3} al={c.al} alCerrar={() => setNum3(null)} />
    {!hecha && afina && <ComoSePrepara c={c} />}
    {hecha ? <Boton tipo="borde" icono="repetir" onClick={() => { pon(c.nombre, { hecha: false, libre: false, n: null }); alCerrar() }}>Al final no me la he comido</Boton> : <>
      <Boton icono="bien" onClick={() => { pon(c.nombre, { hecha: true, suelta: false, libre: false, op: c.op, n: foto(c.n) }); alCerrar() }}>Hecha</Boton>
      <div class="dos"><Boton tipo="borde" onClick={() => { pon(c.nombre, { hecha: true, suelta: false, libre: true, op: c.op }); alCerrar() }}>Comida libre</Boton><Boton tipo="borde" onClick={alOtra}>Otra cosa</Boton></div>
      {afina && <ParaAfinar c={c} />}
      {c.r.alimentos && <Boton tipo="texto" onClick={() => pon(c.nombre, { alimentos: null })}>Volver a la opción del plan</Boton>}</>}
  </div>)
}
// Los gramos, además, en piezas o cucharadas. Lo que cambia con la marca se corrige una vez y se recuerda
function EnCasero({ x, alCorregir }) {
  const m = medida(x.n, x.gr, pesos()); if (!m) return null
  return m.m.cambia ? <button type="button" class="enlace casero" aria-label={`${m.texto}. Corregir cuánto pesa`} onClick={() => alCorregir(m.m)}>{m.texto}</button> : <small class="casero">{m.texto}</small>
}
function Pesa({ m, alAcabar }) {
  const [g, setG] = useState(String(m.g)), suyo = pesos()[m.id]
  return (<form onSubmit={async (e) => { e.preventDefault(); const n = leerNum(g); if (!n || n < 1 || n > 1000) return avisar('Pon los gramos'); await ponPeso(m.id, Math.round(n)); alAcabar(); avisar('Guardado. Lo recuerdo.') }}>
    <p>{suyo ? 'Lo corregiste tú.' : 'He puesto lo habitual, y cambia con la marca.'} Míralo en el envase o pésalo una vez.</p>
    <Campo t="Gramos"><input inputMode="numeric" value={g} onInput={(e) => setG(e.currentTarget.value)} /></Campo><Boton type="submit">Guardar</Boton>
    {suyo && <Boton tipo="texto" onClick={async () => { await ponPeso(m.id, null); alAcabar() }}>Volver a lo habitual</Boton>}</form>)
}
function Cambio({ c, i, alAcabar, alQuitar }) {
  const x = c.al[i], [t, set] = useState(''), eq = useMemo(() => equivalentes(x), [x]), q = t.trim() ? new Set(encuentra(t, 40).map((a) => a.n)) : null, l = q ? eq.filter((e) => q.has(e.n)) : eq.slice(0, 8)
  const pon = (e) => alAcabar(c.al.map((y, j) => j === i ? { n: e.n, gr: e.gr, ...(x.mas && !x.por ? { mas: true } : { por: x.por ?? x.n }) } : y))
  const k = Math.round(propias(c.al, c.o).kcal - propias(c.al.filter((_, j) => j !== i), c.o).kcal), conoce = x.kcal100 != null || !!busca(x.n)
  return (<>{x.mas && <CuantoDe x={x} alGuardar={(gr) => alAcabar(c.al.map((y, j) => j === i ? { ...y, gr } : y))} />}{c.al.length > 1 && <><Boton tipo="borde" icono="cerrar" onClick={alQuitar}>Quitarlo de esta comida</Boton>
    <p class="nota">{num(x.gr)} g de {limpio(x.n).toLowerCase()}{conoce ? `: unas ${num(k)} kcal, que dejan de contar.` : ': no lo tengo en mi tabla. Lo quito, pero la cuenta no baja.'} Solo {c.hecha ? 'en esta comida' : 'por esta vez'}: tu dieta no cambia.</p></>}
    {eq.length > 0 && <><p>En vez de {num(x.gr)} g de {limpio(x.n).toLowerCase()}, lo mismo es:</p>
    <Campo t="Buscar otro"><input value={t} onInput={(e) => set(e.currentTarget.value)} autocomplete="off" /></Campo>
    <ul class="filas">{l.map((e) => <li key={e.n}><button type="button" onClick={() => pon(e)}><span><b>{e.n}</b><small>{Math.abs(e.dk) < 8 ? 'Las mismas calorías' : `${e.dk > 0 ? '+' : '−'}${Math.abs(e.dk)} kcal`}</small></span><span class="dato">{num(e.gr)} g</span></button></li>)}</ul>
    {!l.length && <p class="nota">No tengo ese alimento entre los que hacen lo mismo.</p>}</>}</>)
}

// ---------- Fuera del plan ----------
// Como mucho se reparte un 15 % del día, solo de hidratos y grasas de lo que queda hoy. Nunca proteína ni saltarse una comida.
export function reparto(kcal, comidas, meta) {
  const tope = Math.min(kcal, meta.kcal * 0.15), pend = comidas.filter((c) => !c.hecha && !c.fuera && !c.fiesta), quita = []
  const partes = pend.flatMap((c) => c.al.map((x, i) => ({ c, i, x, a: busca(x.n), k: deAlimento(x).kcal })).filter((y) => y.a && !y.x.mas && (y.a.c === 'hidrato' || y.a.c === 'grasa') && y.k > 40)), total = partes.reduce((s, y) => s + y.k, 0)
  if (!total) return { quita, ahorra: 0 }
  const f = Math.min(0.5, tope / total)
  for (const y of partes) { const paso = y.x.gr < 20 ? 1 : 5, gr = Math.max(paso, Math.round(y.x.gr * (1 - f) / paso) * paso); if (gr < y.x.gr) quita.push({ comida: y.c.nombre, i: y.i, n: y.x.n, de: y.x.gr, a: gr, k: y.k * (1 - gr / y.x.gr) }) }
  return { quita, ahorra: Math.round(quita.reduce((s, q) => s + q.k, 0)) }
}
const GRUPOS = [['Dulce', 0, 7], ['Salado', 7, 16], ['Bebida', 16, 20]]
// «3 onzas (30 g)»: se cuenta de una en una, desde la ración de siempre
const racion = (x) => { const [, n, de, g] = x.r.match(/^(\d+) ([^(]+?)(?: \((\d+) g\))?$/); return { n: +n, de, g: g ? +g : null } }
const enCantidad = (x, q) => { const r = racion(x), k = q / r.n, m = (n) => Math.round(n * k * 10) / 10; return { n: x.n, q, x, cuanto: `${num(q)} ${palabra(q, r.de)}${r.g ? ` (${num(r.g * k)} g)` : ''}`, kcal: Math.round(x.kcal * k), p: m(x.p), h: m(x.h), g: m(x.g) } }
function Extra({ f, pon, alAcabar }) {
  const [l, setL] = useState([]), [cual, setCual] = useState(0), [t, set] = useState(''), [gr, setGr] = useState(''), [sel, setSel] = useState(null), [paso, setPaso] = useState(1), { dia, comidas, meta, fi } = cuentas(f)
  const mas = (x) => setL([...l, x]), total = suma(...l), r = f === hoy() && !fi ? reparto(total.kcal, comidas, meta) : { quita: [] }, hall = encuentra(t, 6), ult = l.at(-1), luego = comidas.find((c) => !c.hecha && !c.fiesta)
  const toca = (x) => setL(l.some((y) => y.x === x) ? l.filter((y) => y.x !== x) : [...l, enCantidad(x, racion(x).n)]), mueve = (d) => { const q = ult.q + d; setL(q < 1 ? l.slice(0, -1) : [...l.slice(0, -1), enCantidad(ult.x, Math.min(30, q))]) }
  const guarda = async () => { await guardarDia(f, { extras: [...(dia.extras ?? []), ...l.map(({ n, cuanto, kcal, p, h, g }) => ({ n, cuanto, kcal, p, h, g }))] }); if (r.quita.length) setPaso(2); else { alAcabar(); avisar(f === hoy() ? 'Apuntado. Sigue con tu plan: un día no cambia nada.' : 'Apuntado') } }
  const ajusta = async () => {
    const c = { ...(dias.value[f]?.comidas ?? {}) }
    for (const q of r.quita) { const m = comidas.find((x) => x.nombre === q.comida), base = c[q.comida]?.alimentos ?? m.al; c[q.comida] = { ...(c[q.comida] ?? {}), op: m.op, alimentos: base.map((x, i) => i === q.i ? { ...x, gr: q.a } : x) } }
    await guardarDia(f, { comidas: c }); alAcabar(); avisar('Ajustado')
  }
  if (paso === 2) return (<><p><b>Apuntado: {num(total.kcal)} kcal.</b> No hace falta compensarlo todo. Si quieres, bajo un poco lo que te queda hoy:</p>
    <ul class="filas">{r.quita.map((q, i) => <li key={i}><div><span><b>{limpio(q.n)}</b><small>{q.comida}</small></span><span class="dato">{num(q.a)} g<small>eran {num(q.de)} g</small></span></div></li>)}</ul>
    <p class="nota">Son unas {num(r.ahorra)} kcal menos. La proteína y la verdura no se tocan, y ninguna comida se salta.</p>
    <Boton onClick={ajusta}>Ajustar lo que queda</Boton><Boton tipo="borde" onClick={() => { alAcabar(); avisar('Tu plan sigue igual') }}>Dejar mi plan como está</Boton></>)
  return (<div class="alta">
    <p>Apúntalo y ya está. Me sirve para que tus cuentas cuadren.</p>
    <div class="selector" role="tablist" aria-label="Qué ha sido">{GRUPOS.map(([g], i) => <button type="button" role="tab" key={g} aria-selected={cual === i} onClick={() => setCual(i)}>{g}</button>)}</div>
    <div class="fichas extras">{EXTRAS.slice(GRUPOS[cual][1], GRUPOS[cual][2]).map((x) => { const si = l.some((y) => y.x === x); return <button type="button" key={x.n} class={si ? 'si' : ''} aria-pressed={si} onClick={() => toca(x)}>{x.n}</button> })}</div>
    <Campo t="¿Otra cosa?"><input value={sel ? sel.n : t} onInput={(e) => { setSel(null); set(e.currentTarget.value) }} autocomplete="off" placeholder="Escríbelo o díctalo" /></Campo>
    {!sel && hall.length > 0 && <div class="fichas">{hall.map((a) => <button type="button" key={a.n} onClick={() => setSel(a)}>{a.n}</button>)}</div>}
    {sel && <div class="con-enviar"><Campo t="Gramos"><input inputMode="numeric" value={gr} onInput={(e) => setGr(e.currentTarget.value)} /></Campo><Boton tipo="borde" onClick={() => { const g = leerNum(gr); if (!g || g > 3000) return avisar('Pon los gramos'); mas({ n: sel.n, cuanto: `${num(g)} g`, ...deAlimento({ n: sel.n, gr: g }) }); setSel(null); set(''); setGr('') }}>Añadir</Boton></div>}
    {!sel && t.trim().length > 2 && !hall.length && <div class="con-enviar"><Campo t="Calorías, si las sabes"><input inputMode="numeric" value={gr} onInput={(e) => setGr(e.currentTarget.value)} /></Campo><Boton tipo="borde" onClick={() => { const k = leerNum(gr); if (!k || k > 5000) return avisar('Pon unas calorías aproximadas'); mas({ n: mayus(t.trim()), cuanto: 'A ojo', kcal: Math.round(k), p: 0, h: 0, g: 0 }); set(''); setGr('') }}>Añadir</Boton></div>}
    {ult?.x && <div class="cantidad"><button type="button" class="redondo borde" aria-label="Quitar uno" onClick={() => mueve(-1)}><Icono n="menos" w={2.5} /></button><span aria-live="polite"><b>{ult.cuanto.replace(/ \(.*/, '')}</b><small>{[minus(ult.n), ult.cuanto.match(/\((.*)\)/)?.[1]].filter(Boolean).join(', ')}</small></span><button type="button" class="redondo borde" aria-label="Añadir uno" onClick={() => mueve(1)}><Icono n="mas" w={2.5} /></button></div>}
    {(l.length > 1 || (l.length > 0 && !ult.x)) && <ul class="filas">{l.map((x, i) => <Fila key={i} hacer={() => setL(l.filter((_, j) => j !== i))} signo="cerrar" etiqueta={`Quitar ${x.n}`} t={x.n} d={x.cuanto} b={`${num(x.kcal)} kcal`} />)}</ul>}
    <div class="fin"><Boton disabled={!l.length} onClick={guarda}>{l.length ? `Apuntar ${num(total.kcal)} kcal` : 'Elige qué ha sido'}</Boton>
      {l.length > 0 && f === hoy() && luego && <p class="gris centrado">{mayus(conArticulo(luego.nombre))} sigue igual.</p>}</div>
    {!l.length && <><BotonPlato f={f} comida={null} tipo="borde">Hacerle una foto</BotonPlato><Repetir f={f} alAcabar={alAcabar} /></>}</div>)
}

// ---------- El antojo ----------
const GANAS = [['dulce', 'Dulce', 'dulce'], ['patatas', 'Salado', 'salado'], ['aburrido', 'Me aburro', 'aburrido'], ['cansado', 'Cansancio', 'luna']], ESPERA = 15
const ahora = () => new Date().toTimeString().slice(0, 5)
const enMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }
const nombres = (al) => lista(al.filter((x) => !/^(caf|eritritol|edulcor)/i.test(x.n)).map((x) => limpio(x.n).toLowerCase()))
// Una sola salida, y mejor si ya está en tu plan de hoy: así no suma nada
function salida(que) {
  const { comidas } = cuentas(), pend = comidas.filter((c) => !c.hecha && !c.fiesta && !c.fuera), clase = (o, k) => o.alimentos.filter((x) => k.includes(busca(x.n)?.c)).length
  const mejor = (l, f) => l.flatMap((c) => c.opciones.map((o, i) => ({ c, o, i, v: f(o) }))).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)[0]
  if (que === 'dulce') {
    const m = mejor(pend.filter((c) => /snack|merienda|media/i.test(c.nombre)), (o) => clase(o, ['fruta']) * 2 + clase(o, ['lacteo']))
    if (m) return { t: `Adelanta ${conArticulo(m.c.nombre)}`, d: `${mayus(nombres(m.o.alimentos))}: ${num(m.i === m.c.op ? m.c.n.kcal : nutre(m.o).kcal)} kcal. Ya está en tu plan, así que no suma nada.`, plan: m }
    return { t: 'Yogur +proteínas con canela', d: '120 g. Dulce, frío y se come despacio.', extra: { n: 'Yogur +proteínas de sabor', gr: 120 } }
  }
  if (que === 'patatas') {
    const m = mejor(pend, (o) => o.alimentos.some((x) => /patata|boniato/i.test(x.n)) ? 1 : 0)
    if (m) return { t: `Hoy ya tienes patata en la ${m.c.nombre.toLowerCase()}`, d: 'Hazla en la freidora de aire, con pimentón, y adelántala un rato. Está en tu plan: no suma nada.', plan: m }
    return { t: '200 g de patata en freidora de aire', d: 'Con pimentón y sin aceite: unas 160 kcal. Una bolsa grande de patatas ronda las 800.', extra: { n: 'Patata', gr: 200 } }
  }
  const cena = pend.at(-1)
  if (que === 'cansado') return cena ? { t: 'El cansancio da hambre', d: `Adelanta ${conArticulo(cena.nombre)} y acuéstate antes. Mañana el cuerpo te pedirá menos.` } : { t: 'El cansancio da hambre', d: 'Ya lo has comido todo. Una infusión y a la cama: mañana el cuerpo te pedirá menos.' }
  return { t: 'Esto no es hambre', d: 'Un cuarto de hora fuera de la cocina: un paseo tranquilo o esa llamada que tienes pendiente. Luego decides.' }
}
const cierra = (i, fin) => { const a = dias.value[hoy()]?.antojos ?? []; return guardarDia(hoy(), { antojos: a.map((x, j) => j === i ? { ...x, fin } : x) }) }
// Las cuatro ganas, también en «+»: elegirlas ahí ya abre la salida
export const QueGanas = ({ que, alElegir }) => <div class="con-icono" role="group" aria-label="Qué te pide el cuerpo">{GANAS.map(([k, t, i]) => <button type="button" key={k} class={que === k ? 'si' : ''} aria-pressed={que === undefined ? undefined : que === k} onClick={() => alElegir(k)}><span>{t}</span><i><Icono n={i} t={32} /></i></button>)}</div>
function Antojo({ de = null, alAcabar, alComer }) {
  const [que, setQue] = useState(de), s = que && salida(que), r = resumenAntojos()
  const apunta = (fin) => guardarDia(hoy(), { antojos: [...(dias.value[hoy()]?.antojos ?? []), { h: ahora(), que, fin }] })
  const come = async () => {
    if (s.plan) { const { dia, menu } = cuentas(); await guardarDia(hoy(), { menu: menu.nombre, comidas: { ...dia.comidas, [s.plan.c.nombre]: { op: s.plan.i, hecha: true, n: foto(nutre(s.plan.o)) } } }); await apunta('plan'); avisar('Bien resuelto. Que aproveche.') }
    else { const g = s.extra; await guardarDia(hoy(), { extras: [...(dias.value[hoy()]?.extras ?? []), { n: g.n, cuanto: `${g.gr} g`, ...deAlimento(g) }] }); await apunta('plan'); avisar(`Apuntado: ${num(deAlimento(g).kcal)} kcal`) }
    alAcabar()
  }
  return (<div class="alta">
    <div><QueGanas que={que} alElegir={setQue} />
      {s && <div class="cuelga"><span class="hilo" style={{ '--n': GANAS.findIndex((g) => g[0] === que) }}><Plomada alto={84} ancho={20} /></span><div class="salida" aria-live="polite"><h3>{s.t}</h3><p>{s.d}</p></div></div>}</div>
    {s ? <div class="fin">
      {(s.plan || s.extra) && <Boton onClick={come}>{s.plan ? `Me ${conArticulo(s.plan.c.nombre).startsWith('la') ? 'la' : 'lo'} tomo ahora` : `Me lo tomo: ${num(deAlimento(s.extra).kcal)} kcal`}</Boton>}
      <Boton tipo={s.plan || s.extra ? 'borde' : 'lleno'} icono="reloj" onClick={async () => { await apunta(null); alAcabar(); avisar(`Van ${ESPERA} minutos. Fuera de la cocina.`) }}>Dame {ESPERA} minutos</Boton>
      <Boton tipo="texto" onClick={async () => { await apunta(null); alAcabar(); ir('/respira') }}>Respirar con la plomada</Boton>
      <Boton tipo="texto" onClick={async () => { await apunta('comi'); alComer() }}>Ya he comido algo</Boton></div>
    : <p class="gris">{r.n >= 3 ? <>En los últimos 30 días has podido con {r.bien} de {r.n} antojos.{r.hora != null && ` Tu hora mala: entre las ${r.hora} y las ${r.hora + 2}.`}</> : 'Dilo antes de abrir el armario. Te doy una sola salida y apunto la hora, para ir por delante la próxima vez.'}</p>}</div>)
}
export function resumenAntojos() {
  const l = Object.values(dias.value).filter((d) => entre(d.fecha, hoy()) < 30).flatMap((d) => d.antojos ?? []), n = l.filter((x) => x.fin).length, bien = l.filter((x) => x.fin && x.fin !== 'comi').length, c = {}
  for (const x of l) { const h = Math.floor(enMin(x.h) / 60); c[h] = (c[h] ?? 0) + 1; c[h - 1] = (c[h - 1] ?? 0) + 0.99 }
  const m = Object.entries(c).sort((a, b) => b[1] - a[1])[0]
  return { n, bien, hora: l.length >= 4 && m[1] >= 2.9 ? +m[0] : null }
}
// Mientras corre el cuarto de hora y, después, la pregunta
export function useAntojo() {
  useReloj(10_000)
  const l = dias.value[hoy()]?.antojos ?? [], i = l.findLastIndex((x) => x.fin == null); if (i < 0) return null
  const van = enMin(ahora()) - enMin(l[i].h); if (van < 0 || van > 240) return null
  if (van < ESPERA) return { k: 'antojo', t: 'El antojo se está pasando', d: `Quedan ${ESPERA - van} min`, v: <Espera><b>{ESPERA - van === 1 ? 'Queda 1 minuto' : `Quedan ${ESPERA - van} minutos`}.</b>Las ganas suben y bajan solas. Fuera de la cocina.</Espera> }
  return { k: 'antojo', t: '¿Se te han pasado las ganas?', d: 'Dime cómo acabó el antojo', v: <div class="aviso info"><Icono n="reloj" /><div><p><b>¿Se te han pasado las ganas?</b></p><div class="dos"><Boton tipo="borde" onClick={async () => { await cierra(i, 'paso'); avisar('Uno menos. Bien hecho.') }}>Sí</Boton><Boton tipo="borde" onClick={async () => { await cierra(i, 'comi'); avisar('Apuntado, sin drama') }}>He comido algo</Boton></div></div></div> }
}

// ---------- Suplementos y compra ----------
function Suplementos({ l, dia, f }) {
  const s = dia.suplementos ?? {}
  return (<section><h2>Suplementos</h2><ul class="filas checks">{l.map((x) => { const si = !!s[x.cuando]; return <li key={x.cuando}><button type="button" role="checkbox" aria-checked={si} onClick={() => guardarDia(f, { suplementos: { ...s, [x.cuando]: !si } })}><i class={`check ${si ? 'si' : ''}`}>{si && <Icono n="bien" t={20} />}</i><span><b>{x.cosas.join(', ')}</b><small>{x.cuando}{x.nota ? `. ${x.nota}` : ''}</small></span></button></li> })}</ul></section>)
}

// ---------- Dietas ----------
const SinDieta = () => <main class="pantalla"><Cabecera titulo="Tu dieta" /><p>Haz capturas de la dieta que te pone tu nutricionista y elígelas todas de una vez. Yo las leo y te la monto aquí, con sus opciones.</p><AnadirDieta grande />{dietas.value.length > 0 && <a class="boton borde" href="#/comida/dietas">Ver mis dietas</a>}</main>
function AnadirDieta({ grande }) {
  const [fs, setFs] = useState(null), [desde, setDesde] = useState(hoy()), [nombre, setNombre] = useState(''), [va, setVa] = useState(false)
  const guarda = async (e) => { e.preventDefault(); setVa(true); try { const c = []; for (const f of fs.slice(0, 20)) c.push(await prepararFoto(f, 1700)); const id = await nuevaDieta({ nombre: nombre.trim() || `Dieta del ${di(desde, 'corta')}`, desde, capturas: c }); setFs(null); ir(`/comida/dieta/${id}`) } catch { avisar('Alguna captura no se puede abrir') } setVa(false) }
  return (<><BotonFoto varias icono="fototeca" tipo={grande ? 'lleno' : 'tinta'} alElegir={setFs}>Añadir una dieta con capturas</BotonFoto>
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
    {leyendo ? (navigator.onLine || !cola.value.has(`dieta:${id}`) ? <Espera><b>Leyendo tu dieta…</b>Son {d.capturas} capturas: tarda alrededor de un minuto.</Espera> : <Aviso icono="nube">Sin cobertura. La leo en cuanto vuelva.</Aviso>)
      : (dejada || d.lectura_estado === 'error') && !d.menus?.length ? <Aviso tono="ojo" icono="ojo" accion="Leer otra vez" hacer={() => leerDieta(id)}>{dejada ? 'Se quedó a medias.' : FALLOS[d.lectura_error] ?? 'Algo ha fallado al leerla.'}{d.lectura_error === 'no_se_lee' && d.lectura?.dudas ? ` ${d.lectura.dudas}` : ''}</Aviso> : null}
    {!leyendo && m && d.lectura?.dudas && d.nota !== 'visto' && <Aviso icono="ojo" accion="Ya lo he mirado" hacer={() => pon({ nota: 'visto' })}>{d.lectura.dudas}</Aviso>}
    {m && <>
      {!d.activa ? <Boton icono="bien" onClick={async () => { await activarDieta(id); avisar('Esta es ahora tu dieta') }}>Usar esta dieta</Boton> : <p class="nota">Es la que estás siguiendo.</p>}
      {d.menus.length > 1 && <Fichas etiqueta="Menús" opciones={d.menus.map((x, j) => [j, x.nombre])} valor={i} alCambiar={setMi} />}
      <p class="macros">Un día así son unas {num(redondo(dia.kcal))} kcal: {num(dia.p)} g de proteína, {num(dia.h)} de hidratos y {num(dia.g)} de grasa.</p>
      <ComoLaVeo d={d} />
      {d.menus.length > 1 && <section><h2>¿Cuándo toca este menú?</h2><Fichas etiqueta="Cuándo toca este menú" opciones={[['normal', 'Los días que diga'], ...PAPELES]} valor={papelMenu(m)} alCambiar={(p) => p === 'normal' || d.menus.some((x) => x !== m && papelMenu(x) === 'normal') ? menu({ papel: p === 'normal' ? null : p, ...(p === 'normal' ? {} : { dias: [] }) }) : avisar('Deja al menos un menú para los días normales')} />
        {papelMenu(m) !== 'normal' && <p class="nota">Cuando marques en tu semana que comes o cenas fuera, saldrá solo.</p>}</section>}
      {papelMenu(m) === 'normal' && <section><h2>{d.menus.length > 1 ? '¿Qué días?' : '¿Qué días la sigues?'}</h2><div class="fichas siete" role="group" aria-label="Días de este menú">{SEMANA.map(([n, l]) => { const si = m.dias?.includes(n); return <button type="button" key={n} class={si ? 'si' : ''} aria-pressed={si} onClick={() => pon({ menus: d.menus.map((x, j) => ({ ...x, dias: j === i ? (si ? x.dias.filter((y) => y !== n) : [...(x.dias ?? []), n]) : (x.dias ?? []).filter((y) => y !== n) })) })}>{l}</button> })}</div></section>}
      {m.comidas.map((c, ci) => <section key={ci}><h2>{c.nombre}</h2>{c.nota && <p class="nota">{c.nota}</p>}<ul class="filas">{c.opciones.map((o, oi) => { const n = nutre(o); return <li key={oi}><button type="button" onClick={() => setEd({ c: ci, o: oi, v: o })}><span><b>{quePlato(o)}</b><small>{o.alimentos.map((x) => `${num(x.gr)} g ${limpio(x.n).toLowerCase()}`).join(', ')}</small>{n.falta > 0 && <small class="falta">Faltan unas {num(n.falta)} kcal: míralo</small>}</span><span class="dato">{num(n.kcal)}<small>kcal</small></span></button></li> })}</ul><Boton tipo="texto" icono="mas" onClick={() => setEd({ c: ci, o: null, v: { kcal: null, alimentos: [] } })}>Añadir opción</Boton></section>)}</>}
    {d.suplementos?.length > 0 && <section><h2>Suplementos</h2><ul class="filas">{d.suplementos.map((s, j) => <li key={j}><div><span><b>{s.cosas.join(', ')}</b><small>{s.cuando}{s.nota ? `. ${s.nota}` : ''}</small></span></div></li>)}</ul></section>}
    <div class="acciones"><Boton tipo="borde" icono="lapiz" onClick={() => setNom(true)}>Cambiar nombre y fecha</Boton><Boton tipo="texto" icono="papelera" onClick={quitar}>Quitar esta dieta</Boton></div>
    <Hoja titulo={ed ? `${m.comidas[ed.c].nombre}${ed.o == null ? ', nueva opción' : `, ${minus(quePlato(m.comidas[ed.c].opciones[ed.o]))}`}` : ''} abierta={!!ed} alCerrar={() => setEd(null)}>{ed && <EditaOpcion v={ed.v} alGuardar={guardaOp} alQuitar={ed.o == null ? null : () => guardaOp(null)} />}</Hoja>
    <Hoja titulo="Nombre y fecha" abierta={nom} alCerrar={() => setNom(false)}>{nom && <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); pon({ nombre: String(f.get('n')).trim().slice(0, 80), desde: f.get('d') || null, ...(m ? { menus: d.menus.map((x, j) => ({ ...x, nombre: String(f.get('m' + j) || x.nombre).trim().slice(0, 40) || x.nombre })) } : {}) }); setNom(false) }}><Campo t="Nombre"><input name="n" defaultValue={d.nombre} maxLength={80} /></Campo><Campo t="Desde"><input type="date" name="d" defaultValue={d.desde ?? ''} /></Campo>{d.menus?.length > 1 && d.menus.map((x, j) => <Campo key={j} t={`Menú ${j + 1}`}><input name={'m' + j} defaultValue={x.nombre} maxLength={40} /></Campo>)}<Boton type="submit">Guardar</Boton></form>}</Hoja>
  </main>)
}
function EditaOpcion({ v, alGuardar, alQuitar }) {
  const [k, setK] = useState(v.kcal ? String(v.kcal) : ''), [l, setL] = useState([...v.alimentos.map((x) => ({ ...x, gr: num(x.gr) })), { n: '', gr: '' }]), s = nutre({ alimentos: l.filter((x) => x.n.trim()).map((x) => ({ n: x.n, gr: leerNum(x.gr) || 0 })) })
  const p = (i, c) => { const n = l.map((x, j) => j === i ? { ...x, ...c } : x); if (n.at(-1).n) n.push({ n: '', gr: '' }); setL(n) }
  return (<form onSubmit={(e) => { e.preventDefault(); const al = l.filter((x) => x.n.trim() && leerNum(x.gr)).map((x) => ({ n: x.n.trim().slice(0, 80), gr: leerNum(x.gr) })); if (!al.length) return avisar('Pon al menos un alimento'); alGuardar({ ...v, kcal: leerNum(k) ? Math.round(leerNum(k)) : null, alimentos: al }) }}>
    <ul class="edita">{l.map((x, i) => <li key={i}><input inputMode="numeric" aria-label={`Gramos del alimento ${i + 1}`} placeholder="g" value={x.gr} onInput={(e) => p(i, { gr: e.currentTarget.value })} /><input aria-label={`Alimento ${i + 1}`} placeholder={i === l.length - 1 ? 'Añadir alimento' : ''} value={x.n} autocomplete="off" onInput={(e) => p(i, { n: e.currentTarget.value })} />{x.n && <button type="button" class="redondo" aria-label={`Quitar ${x.n}`} onClick={() => setL(l.filter((_, j) => j !== i))}><Icono n="cerrar" t={20} /></button>}</li>)}</ul>
    <Campo t="Calorías que pone tu nutricionista" ayuda={`Lo que has escrito suma unas ${num(s.kcal)} kcal.`}><input inputMode="numeric" value={k} onInput={(e) => setK(e.currentTarget.value)} /></Campo>
    <Boton type="submit">Guardar</Boton>{alQuitar && <Boton tipo="texto" icono="papelera" onClick={alQuitar}>Quitar esta opción</Boton>}</form>)
}
