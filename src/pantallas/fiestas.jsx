// El Modo Navidad: tus días de fiesta, dos caprichos en cada uno y, al día siguiente, tu plan de siempre.
import { useState } from 'preact/hooks'
import { Aviso, Boton, Campo, Fichas, Fila, Icono } from '../piezas/basicas.jsx'
import { Esfera } from '../piezas/marca.jsx'
import { semana } from '../lib/calculo.js'
import { aqui } from '../lib/avisos.js'
import { avisar, hechos, perfil } from '../lib/datos.js'
import { di, dias as entre, hoy, lista, mayus, suma } from '../lib/fechas.js'
import { balance, conf, diceBalance, enFiestas, fiestaDe, guardarFiesta, guardarFiestas, navidad, nombreFiesta, porContar, tocaPesarse } from '../lib/fiestas.js'
import { conMenus } from '../lib/fuera.js'
import { cuentas } from './comida.jsx'

const CON = { Nochebuena: 'la Nochebuena', Navidad: 'el día de Navidad', Nochevieja: 'la Nochevieja', 'Año Nuevo': 'el Año Nuevo', 'Noche de Reyes': 'la Noche de Reyes', Reyes: 'el día de Reyes' }

// Poner, cambiar o apagar las fiestas mueve también los menús de esos días, si tu dieta los lleva. Se puede deshacer
async function cambiaFiestas(c, texto) {
  const era = conf(), todos = [...Object.keys(era?.dias ?? {}), ...Object.keys(c.dias ?? {})]
  const { dias, vuelve } = await conMenus(todos, async () => { await guardarFiestas(c); return () => guardarFiestas(era ?? { si: false }) })
  if (dias.length || c.si === false) avisar(dias.length ? `${texto} Tus menús y la compra, también.` : texto, 'Deshacer', vuelve); else avisar(texto)
}
// Los días, como discos en la barra: grandes, los de fiesta; en rojo, el de hoy
export function Tira({ c, f = hoy() }) {
  const n = entre(c.desde, c.hasta) + 1, ds = Array.from({ length: n }, (_, i) => suma(c.desde, i)), fi = ds.filter((d) => c.dias[d]), lejos = (d) => Math.abs(ds.indexOf(d) - (n - 1) / 2), medio = [...fi].sort((a, b) => lejos(a) - lejos(b))[0], lejosDeHoy = (d) => !ds.includes(f) || Math.abs(ds.indexOf(d) - ds.indexOf(f)) > n / 5, con = [...[ds[0], n > 8 ? medio : null, ds.at(-1)].filter((d) => d && lejosDeHoy(d)), f]
  return (<ol class="quince" style={{ '--n': n }}>{ds.map((d) => <li key={d}><i aria-hidden="true" class={`${c.dias[d] ? 'de-fiesta' : ''} ${d === f ? 'toca' : d > hoy() ? 'por' : ''}`} />{con.includes(d) && <small aria-hidden="true" class={d === f ? 'hoy' : ''}>{d.slice(8)}/{d.slice(5, 7)}</small>}<span class="solo-voz">{di(d)}: {c.dias[d] ? nombreFiesta(d) : 'tu plan de siempre'}</span></li>)}</ol>)
}

const TIPICOS = ['Turrón', 'Polvorones', 'Vino', 'Cava', 'Cerveza', 'Copas', 'Pan', 'Embutido', 'Queso', 'Postre', 'Patatas']
function Caprichos({ f, fi }) {
  const [otro, setOtro] = useState(null), l = fi.caprichos, todos = [...new Set([...(/01-0[56]$/.test(f) ? ['Roscón', 'Chocolate'] : []), ...TIPICOS, ...l])], pon = (caprichos) => guardarFiesta(f, { caprichos }), lleno = () => avisar('Ya tienes dos. Quita uno para cambiarlo.')
  const toca = (x) => l.includes(x) ? pon(l.filter((y) => y !== x)) : l.length > 1 ? lleno() : pon([...l, x])
  const envia = (e) => { e.preventDefault(); const t = mayus(otro.trim()); setOtro(null); if (t && !l.includes(t)) pon([...l, t]) }
  return (<>
    <div class="fichas" role="group" aria-label="Tus dos caprichos">{todos.filter((x) => !l.includes(x)).map((x) => <button type="button" key={x} aria-pressed={false} onClick={() => toca(x)}>{x}</button>)}
      <button type="button" aria-expanded={otro != null} onClick={() => l.length > 1 ? lleno() : setOtro(otro == null ? '' : null)}>Otro</button></div>
    {otro != null && <form class="con-enviar" onSubmit={envia}><Campo t="¿Cuál?"><input value={otro} maxLength={30} autocomplete="off" onInput={(e) => setOtro(e.currentTarget.value)} /></Campo><Boton tipo="borde" type="submit" disabled={!otro.trim()}>Añadir</Boton></form>}</>)
}
const FUE = [['bien', 'Con mis dos'], ['algo', 'Algo más'], ['mas', 'Se me fue']]
const DICE = { bien: 'Perfecto. Ahora, tu plan de siempre.', algo: 'Lo normal en una fiesta. Ahora, tu plan de siempre.', mas: 'Por un día no cambia nada. Tu plan de siempre, sin recortar.' }
const Fue = ({ f, valor }) => <Fichas clase="fue" etiqueta="Cómo fue" opciones={FUE} valor={valor ?? null} alCambiar={(fue) => { guardarFiesta(f, { fue }); avisar(DICE[fue]) }} />

// El día de la fiesta. Sale igual en Hoy y en Comida
export function DiaDeFiesta({ f = hoy(), fi, sinEsfera, alAjustar }) {
  const pasado = f < hoy(), l = fi.caprichos, [cambia, setCambia] = useState(!fi.listo && !(pasado && l.length > 1)), { comidas } = cuentas(f), k = comidas.findIndex((c) => c.fiesta), de = (x) => lista(x.filter((c) => !c.fiesta).map((c) => `tu ${c.nombre.toLowerCase()}`)), antes = k < 0 ? '' : de(comidas.slice(0, k)), luego = k < 0 ? '' : de(comidas.slice(k + 1)), sem = semana(hechos.value, f)
  return (<>
    {!sinEsfera && <Esfera puntos={sem.map((d) => d.letra)} hechos={sem.map((d, i) => d.n ? i : -1).filter((i) => i >= 0)} reposo n={l.length || 2} de={l.length === 1 ? 'capricho' : 'caprichos'} talla={310} dice={`${l.length ? `Tus caprichos de hoy: ${lista(l)}` : 'Hoy puedes elegir dos caprichos'}`} />}
    {!pasado && <p class="lema-fiesta">Hoy toca disfrutar. Mañana, tu plan de siempre.</p>}
    <section class="de-hoy" aria-label={pasado ? 'Tus dos caprichos' : 'Elige tus dos caprichos'}>
      <div class="losas">{[0, 1].map((i) => l[i] ? <div key={l[i]}><span>{l[i]}</span>{cambia && <button type="button" class="redondo" aria-label={`Quitar ${l[i].toLowerCase()}`} onClick={() => guardarFiesta(f, { caprichos: l.filter((y) => y !== l[i]) })}><Icono n="cerrar" /></button>}</div> : <div key={i} class="hueco">Elige {i || l.length ? 'otro' : 'uno'}</div>)}</div>
      <p class="gris">Esos dos, sin contar nada. Lo demás, lo dejas pasar.</p>
      {cambia ? <><Caprichos f={f} fi={fi} /><Boton disabled={l.length < 2} onClick={() => { guardarFiesta(f, { listo: true }); setCambia(false) }}>{l.length < 2 ? `${l.length ? 'Falta uno' : 'Elige dos'}` : 'Estos dos'}</Boton></> : <Boton tipo="texto" onClick={() => { guardarFiesta(f, { listo: false }); setCambia(true) }}>Cambiar los caprichos</Boton>}</section>
    {pasado && <section><h2>¿Cómo fue?</h2><Fue f={f} valor={fi.fue} /></section>}
    {!pasado && (antes || luego || alAjustar) && <ul class="filas">
      {antes && <Fila icono="plato" t={`Antes de ${{ cena: 'cenar', comida: 'comer' }[fi.que] ?? 'la fiesta'}`} d={`${mayus(antes)}, como siempre`} />}
      {luego && <Fila icono="reloj" t="Después" d={`${mayus(luego)}, sin recortar para compensar`} />}
      {alAjustar && <Fila icono="fiesta" hacer={alAjustar} t="Tus días de fiesta" d="Cambiarlos o quitar el Modo Navidad" />}</ul>}
  </>)
}

// Lo que sale en Hoy, según el día
export function avisosDeFiestas({ alAjustar, alPesarse }) {
  const f = hoy(), n = navidad(), c = conf(), fi = fiestaDe(f), cual = porContar(f), falta = n ? entre(f, n.desde) : 0, b = balance(), reciente = b?.ult && entre(b.ult.fecha, f) <= 3, uno = (t, d, v) => [{ k: 'fiestas', t, d, v }]
  if (n && c?.desde !== n.desde) {
    const t = falta > 1 ? `Nochebuena es en ${falta} días` : falta === 1 ? 'Mañana es Nochebuena' : 'Estamos en Navidad'
    return uno(t, 'Pon el Modo Navidad: dos caprichos cada fiesta', <section class="medio"><h2>{t}</h2>
      <p>Hasta el 6 de enero, la meta es no coger peso. En tus días de fiesta eliges dos caprichos; los demás, tu plan de siempre.</p>
      <Boton tipo="tinta" onClick={() => cambiaFiestas({ ...n, si: true, visto: false }, 'Modo Navidad puesto.')}>Poner el Modo Navidad</Boton>
      <div class="dos"><Boton tipo="texto" onClick={alAjustar}>Elegir mis días</Boton><Boton tipo="texto" onClick={() => guardarFiestas({ ...n, si: false })}>Este año no</Boton></div></section>)
  }
  if (!c?.si) return []
  if (f > c.hasta) return entre(c.hasta, f) > 10 || c.visto ? [] : uno('Se acabó la Navidad', 'Mira cómo ha ido', <section class="medio"><h2>Se acabó la Navidad</h2><p>{(reciente && diceBalance(b)) || 'Pésate en ayunas y vemos cómo ha ido.'} Desde hoy, tu meta de siempre.</p>
    {!reciente && <Boton tipo="tinta" onClick={alPesarse}>Apuntar mi peso</Boton>}<Boton tipo={reciente ? 'tinta' : 'texto'} onClick={() => guardarFiestas({ visto: true })}>Entendido</Boton></section>)
  if (f < c.desde) { const t = entre(f, c.desde) === 1 ? 'Mañana empieza' : `Empieza en ${entre(f, c.desde)} días`; return uno(`Modo Navidad: ${t.toLowerCase()}`, 'Pésate el primer día, en ayunas', <section class="medio"><h2>{t}</h2><p>Pésate el primer día por la mañana, en ayunas: es tu punto de partida. Al abrir la app eliges tus dos caprichos.</p><button type="button" class="enlace" onClick={alAjustar}>Cambiar mis días</button></section>) }
  const que = cual && `¿Qué tal ${CON[cual.nombre] ?? 'la fiesta'}?`
  return [
    tocaPesarse(f) && new Date().getHours() < 15 && { k: 'pesarse', t: 'Hoy toca pesarse', d: 'En ayunas', v: <Aviso icono="bascula" accion="Apuntar mi peso" hacer={alPesarse}><b>Hoy toca pesarse, en ayunas.</b> La meta de estos días es seguir igual.</Aviso> },
    cual && { k: 'fue', t: que, d: 'Dímelo de un toque', v: <section class="medio"><h2>{que}</h2><Fue f={cual.f} />{!fi && <p>Hoy, tu plan de siempre. Ni ayunos ni recortes: es lo que mejor funciona.</p>}</section> },
  ].filter(Boolean)
}
// La línea fija de estos días, con lo próximo
export function LineaDeFiestas({ alAjustar }) {
  const f = hoy(), c = enFiestas(f); if (!c || fiestaDe(f)) return null
  const s = Object.keys(c.dias).filter((d) => d > f).sort()[0]
  return <Fila hacer={alAjustar} t="Modo Navidad" d={s ? `La próxima, ${nombreFiesta(s) === 'Día de fiesta' ? 'el' : `${nombreFiesta(s)}, el`} ${di(s, 'dia')}` : 'Ya no quedan días de fiesta'} />
}

// ---------- Elegir los días ----------
export function AjustesFiestas({ alAcabar }) {
  const c = conf(), b = navidad() && c?.desde !== navidad().desde ? { ...navidad() } : { ...navidad(), ...c }, [d, setD] = useState(b.dias ?? {}), [pesarse, setPesarse] = useState(b.pesarse ?? true), [recuerda, setRecuerda] = useState(b.recuerda ?? true)
  const ds = Array.from({ length: entre(b.desde, b.hasta) + 1 }, (_, i) => suma(b.desde, i)), quita = (x) => setD(Object.fromEntries(Object.entries(d).filter(([k]) => k !== x))), puesto = c?.si && c.desde === b.desde
  const Marca = ({ si, pon, t, s }) => <li><div><button type="button" class="marca" role="checkbox" aria-checked={si} onClick={() => pon(!si)}><i class={`check ${si ? 'si' : ''}`}>{si && <Icono n="bien" t={20} />}</i><span><b>{t}</b><small>{s}</small></span></button></div></li>
  return (<>
    <p>Del {di(b.desde, 'suelta')} al {di(b.hasta, 'suelta')}, la meta es no coger peso. ¿Qué días celebras, y en qué comida?</p>
    <ul class="filas de-fiestas">{ds.filter((x) => d[x]).map((x) => <li key={x}><div><span><b>{nombreFiesta(x)}</b><small>{mayus(di(x, 'dia'))}</small></span><button type="button" class="redondo" aria-label={`Quitar ${nombreFiesta(x)}, ${di(x, 'dia')}`} onClick={() => quita(x)}><Icono n="cerrar" t={20} /></button></div>
      <Fichas clase="partes" etiqueta={`Qué comida, ${di(x, 'dia')}`} opciones={[['comida', 'Comida'], ['cena', 'Cena'], ['dos', 'Las dos']]} valor={d[x]} alCambiar={(v) => setD({ ...d, [x]: v })} /></li>)}</ul>
    {ds.some((x) => !d[x]) && <div class="escala"><span class="etiqueta">¿Algún día más?</span><div class="fichas">{ds.filter((x) => !d[x]).map((x) => <button type="button" key={x} aria-label={`Añadir el ${di(x, 'dia')}`} onClick={() => setD({ ...d, [x]: 'cena' })}>{x.slice(8)}/{x.slice(5, 7)}</button>)}</div></div>}
    <ul class="filas checks"><Marca si={pesarse} pon={setPesarse} t="Pesarme los lunes y los jueves" s="En ayunas. Verlo ayuda a no coger peso estos días" />
      {perfil.value?.avisos?.si && aqui.value && <Marca si={recuerda} pon={setRecuerda} t="Avisarme esos días" s="A las 11:00, para elegir los caprichos. Y sin aviso de cierre en mitad de la cena" />}</ul>
    <Boton disabled={!Object.keys(d).length} onClick={async () => { await cambiaFiestas({ nombre: b.nombre, desde: b.desde, hasta: b.hasta, dias: d, pesarse, recuerda, si: true, visto: false }, puesto ? 'Guardado.' : 'Modo Navidad puesto.'); alAcabar() }}>{puesto ? 'Guardar mis días' : 'Poner el Modo Navidad'}</Boton>
    {puesto && <Boton tipo="texto" onClick={async () => { await cambiaFiestas({ si: false }, 'Apagado. Vuelve tu plan de siempre.'); alAcabar() }}>Apagar el Modo Navidad</Boton>}
    <p class="nota">Si tu nutricionista te ha dado una pauta para estos días, manda la suya.</p></>)
}
