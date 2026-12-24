// El Modo Navidad: tus días de fiesta, dos caprichos en cada uno y, al día siguiente, tu plan de siempre.
import { useState } from 'preact/hooks'
import { Aviso, Boton, Campo, Fichas, Icono } from '../piezas/basicas.jsx'
import { aqui } from '../lib/avisos.js'
import { avisar, perfil } from '../lib/datos.js'
import { di, dias as entre, hoy, mayus, suma } from '../lib/fechas.js'
import { balance, conf, diceBalance, enFiestas, fiestaDe, guardarFiesta, guardarFiestas, navidad, nombreFiesta, porContar, tocaPesarse } from '../lib/fiestas.js'
import { cuentas } from './comida.jsx'

const lista = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`
const CON = { Nochebuena: 'la Nochebuena', Navidad: 'el día de Navidad', Nochevieja: 'la Nochevieja', 'Año Nuevo': 'el Año Nuevo', 'Noche de Reyes': 'la Noche de Reyes', Reyes: 'el día de Reyes' }

// Los días, como discos en la barra: altos y rojos los de fiesta; llenos los que ya han pasado
export function Tira({ c, f = hoy() }) {
  const n = entre(c.desde, c.hasta) + 1, ds = Array.from({ length: n }, (_, i) => suma(c.desde, i)), fi = ds.filter((d) => c.dias[d]), lejos = (d) => Math.abs(ds.indexOf(d) - (n - 1) / 2), medio = [...fi].sort((a, b) => lejos(a) - lejos(b))[0], lejosDeHoy = (d) => !ds.includes(f) || Math.abs(ds.indexOf(d) - ds.indexOf(f)) > n / 5, con = [...[ds[0], n > 8 ? medio : null, ds.at(-1)].filter((d) => d && lejosDeHoy(d)), f]
  return (<ol class="quince" style={{ '--n': n }}>{ds.map((d) => <li key={d}><i aria-hidden="true" class={`disco ${c.dias[d] ? 'de-fiesta' : ''}`} />{con.includes(d) && <small aria-hidden="true" class={d === f ? 'hoy' : ''}>{d.slice(8)}/{d.slice(5, 7)}</small>}<span class="solo-voz">{di(d)}: {c.dias[d] ? nombreFiesta(d) : 'tu plan de siempre'}</span></li>)}</ol>)
}

const TIPICOS = ['Turrón', 'Polvorones', 'Vino', 'Cava', 'Cerveza', 'Copas', 'Pan', 'Embutido', 'Queso', 'Postre', 'Patatas']
function Caprichos({ f, fi }) {
  const [otro, setOtro] = useState(null), l = fi.caprichos, todos = [...new Set([...(/01-0[56]$/.test(f) ? ['Roscón', 'Chocolate'] : []), ...TIPICOS, ...l])], pon = (caprichos) => guardarFiesta(f, { caprichos }), lleno = () => avisar('Ya tienes dos. Quita uno para cambiarlo.')
  const toca = (x) => l.includes(x) ? pon(l.filter((y) => y !== x)) : l.length > 1 ? lleno() : pon([...l, x])
  const envia = (e) => { e.preventDefault(); const t = mayus(otro.trim()); setOtro(null); if (t && !l.includes(t)) pon([...l, t]) }
  return (<>
    <div class="fichas" role="group" aria-label="Tus dos caprichos">{todos.map((x) => <button type="button" key={x} class={l.includes(x) ? 'si' : ''} aria-pressed={l.includes(x)} onClick={() => toca(x)}>{x}</button>)}
      <button type="button" aria-expanded={otro != null} onClick={() => l.length > 1 ? lleno() : setOtro(otro == null ? '' : null)}>Otro</button></div>
    {otro != null && <form class="con-enviar" onSubmit={envia}><Campo t="¿Cuál?"><input value={otro} maxLength={30} autocomplete="off" onInput={(e) => setOtro(e.currentTarget.value)} /></Campo><Boton tipo="borde" type="submit" disabled={!otro.trim()}>Añadir</Boton></form>}
    <p class="nota">Esos, sin contar nada. Lo demás, lo dejas pasar.</p></>)
}
const FUE = [['bien', 'Con mis dos'], ['algo', 'Algo más'], ['mas', 'Se me fue']]
const DICE = { bien: 'Perfecto. Ahora, tu plan de siempre.', algo: 'Lo normal en una fiesta. Ahora, tu plan de siempre.', mas: 'Por un día no cambia nada. Tu plan de siempre, sin recortar.' }
const Fue = ({ f, valor }) => <Fichas clase="fue" etiqueta="Cómo fue" opciones={FUE} valor={valor ?? null} alCambiar={(fue) => { guardarFiesta(f, { fue }); avisar(DICE[fue]) }} />

// El día de la fiesta. Sale igual en Hoy y en Comida
export function DiaDeFiesta({ f = hoy(), fi, titulo }) {
  const [cambia, setCambia] = useState(fi.caprichos.length < 2), { comidas } = cuentas(f), k = comidas.findIndex((c) => c.fiesta), de = (l) => lista(l.filter((c) => !c.fiesta).map((c) => `tu ${c.nombre.toLowerCase()}`)), antes = k < 0 ? '' : de(comidas.slice(0, k)), luego = k < 0 ? '' : de(comidas.slice(k + 1)), pasado = f < hoy()
  return (<section class="medio fiesta">
    {titulo && <h2>{titulo}</h2>}
    {!pasado && <p>Hoy no toca adelgazar. Toca disfrutar y llegar a mañana como estás.</p>}
    {cambia ? <><h3>{pasado ? 'Tus dos caprichos' : 'Elige tus dos caprichos'}</h3><Caprichos f={f} fi={fi} />{fi.caprichos.length === 2 && <Boton onClick={() => setCambia(false)}>Estos dos</Boton>}</>
      : <p><b>{mayus(lista(fi.caprichos).toLowerCase()) || 'Sin elegir'}: tus dos caprichos.</b> Lo demás, lo dejas pasar.</p>}
    {!pasado && (antes || luego) && <p>{antes && `Antes, ${antes} de siempre: así no llegas con hambre. `}{luego && `Después, ${luego} de siempre, sin recortar para compensar.`}</p>}
    {pasado && <><h3>¿Cómo fue?</h3><Fue f={f} valor={fi.fue} /></>}
    {!cambia && <button type="button" class="enlace" onClick={() => setCambia(true)}>Cambiar los caprichos</button>}</section>)
}

// Lo que sale en Hoy, según el día
export function DeFiestas({ alAjustar, alPesarse }) {
  const f = hoy(), n = navidad(), c = conf(), fi = fiestaDe(f), cual = porContar(f), falta = n ? entre(f, n.desde) : 0, b = balance(), reciente = b?.ult && entre(b.ult.fecha, f) <= 3
  if (n && c?.desde !== n.desde) return (<section class="medio"><h2>{falta > 1 ? `Nochebuena es en ${falta} días` : falta === 1 ? 'Mañana es Nochebuena' : 'Estamos en Navidad'}</h2>
    <p>Hasta el 6 de enero, la meta es no coger peso. En tus días de fiesta eliges dos caprichos; los demás, tu plan de siempre.</p>
    <Boton onClick={() => { guardarFiestas({ ...n, si: true, visto: false }); avisar('Modo Navidad puesto') }}>Poner el Modo Navidad</Boton>
    <div class="dos"><Boton tipo="texto" onClick={alAjustar}>Elegir mis días</Boton><Boton tipo="texto" onClick={() => guardarFiestas({ ...n, si: false })}>Este año no</Boton></div></section>)
  if (!c?.si) return null
  if (f > c.hasta) return entre(c.hasta, f) > 10 || c.visto ? null : (<section class="medio"><h2>Se acabó la Navidad</h2><p>{(reciente && diceBalance(b)) || 'Pésate en ayunas y vemos cómo ha ido.'} Desde hoy, tu meta de siempre.</p>
    {!reciente && <Boton onClick={alPesarse}>Apuntar mi peso</Boton>}<Boton tipo={reciente ? 'lleno' : 'texto'} onClick={() => guardarFiestas({ visto: true })}>Entendido</Boton></section>)
  if (f < c.desde) return <section class="medio"><h2>{entre(f, c.desde) === 1 ? 'Mañana empieza' : `Empieza en ${entre(f, c.desde)} días`}</h2><p>Pésate el primer día por la mañana, en ayunas: es tu punto de partida. Al abrir la app eliges tus dos caprichos.</p><button type="button" class="enlace" onClick={alAjustar}>Cambiar mis días</button></section>
  return (<>
    {tocaPesarse(f) && new Date().getHours() < 15 && <Aviso icono="bascula" accion="Apuntar mi peso" hacer={alPesarse}><b>Hoy toca pesarse, en ayunas.</b> La meta de estos días es seguir igual.</Aviso>}
    {cual && <section class="medio"><h2>¿Qué tal {CON[cual.nombre] ?? 'la fiesta'}?</h2><Fue f={cual.f} />{!fi && <p>Hoy, tu plan de siempre. Ni ayunos ni recortes: es lo que mejor funciona.</p>}</section>}
    {fi && <DiaDeFiesta fi={fi} titulo={fi.nombre} key={f} />}
  </>)
}
// La línea fija de estos días, con lo próximo
export function LineaDeFiestas({ alAjustar }) {
  const f = hoy(), c = enFiestas(f); if (!c) return null
  const s = Object.keys(c.dias).filter((d) => d > f).sort()[0]
  return <li><button type="button" onClick={alAjustar}><span><b>Modo Navidad</b><small>{s ? `La próxima, ${nombreFiesta(s) === 'Día de fiesta' ? 'el' : `${nombreFiesta(s)}, el`} ${di(s, 'dia')}` : 'Ya no quedan días de fiesta'}</small></span><span class="dato"><small class="enlace">Mis días</small></span></button></li>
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
    <Boton disabled={!Object.keys(d).length} onClick={async () => { await guardarFiestas({ nombre: b.nombre, desde: b.desde, hasta: b.hasta, dias: d, pesarse, recuerda, si: true, visto: false }); alAcabar(); avisar(puesto ? 'Guardado' : 'Modo Navidad puesto') }}>{puesto ? 'Guardar mis días' : 'Poner el Modo Navidad'}</Boton>
    {puesto && <Boton tipo="texto rojo" onClick={async () => { await guardarFiestas({ si: false }); alAcabar(); avisar('Apagado. Vuelve tu plan de siempre.', 'Deshacer', () => guardarFiestas({ si: true })) }}>Apagar el Modo Navidad</Boton>}
    <p class="nota">Si tu nutricionista te ha dado una pauta para estos días, manda la suya.</p></>)
}
