// «Ha cambiado algo hoy»: un solo sitio para cualquier imprevisto, tocando o con tus palabras, y la foto del cuadrante de turnos
import { useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Cabecera, Fichas, Fila, Hoja, Icono, Paginas, ir } from '../piezas/basicas.jsx'
import { Espera } from '../piezas/marca.jsx'
import { avisar, dias, dieta, guardarDia } from '../lib/datos.js'
import { FALLOS, aplica, deSerie, diasDelMes, entiende, guardaCuadrante, leeCuadrante, losCambios, puestosEn } from '../lib/cambios.js'
import { di, dias as entre, enLetra, hoy, lista, lunes, mayus, suma } from '../lib/fechas.js'
import { prepararFoto } from '../lib/foto.js'
import { cambiaTurno } from '../lib/mesa.js'
import { MINUTOS, diaDePlan, estoyMalo, maloDe, ponMinutos, porVenir, salidasDe, suma1, toca, tocaHoy, turnoPrevisto } from '../lib/plan.js'
import { TURNOS, puestos } from '../lib/turno.js'
import { conMenus } from '../lib/fuera.js'
import { HoyNo, HoySi, Planes } from './plan.jsx'
import { cuentas, libraComida, porComer, vuelveAlPlan } from './comida.jsx'

const conDeshacer = (t, v) => avisar(t, 'Deshacer', v), diaS = (f) => di(f, 'dia').split(' ')[0]
const TITULO = { entreno: 'El entreno', turno: 'El turno', comida: 'La comida', noche: 'La noche', dicta: 'Cuéntamelo', no: 'Hoy no entreno', si: 'Hoy sí entreno' }

// ---------- Un botón para cualquier imprevisto ----------
// Vive en Hoy, y no junto al botón: al cambiar el turno, el botón cambia de sitio y la hoja se cerraría
export function HojaDeCambios({ alCerrar, alSalir }) {
  const [ve, setVe] = useState(null), [cambios, setCambios] = useState(null), f = hoy(), d = diaDePlan(f), P = { f, d, setVe, alCerrar }
  const malo = async () => { const v = await estoyMalo(); alCerrar(); conDeshacer('Hoy, a descansar', v) }
  const c = dieta.value ? cuentas(f) : {}, quedan = c.menu && !c.fi ? porComer(c.comidas) : [], libres = c.comidas?.filter((x) => x.suelta) ?? []
  const libro = async () => { const v = await libraComida(f); alCerrar(); if (v) conDeshacer('Hoy, libre de comida', v) }, vuelvo = async () => { const v = await vuelveAlPlan(f); alCerrar(); conDeshacer('Otra vez con tu plan', v) }
  return (<Hoja titulo={cambios ? 'Esto cambia' : TITULO[ve] ?? '¿Qué ha cambiado?'} abierta alCerrar={alCerrar}>
    {cambios ? <EstoCambia {...cambios} alAcabar={alCerrar} alVolver={() => setCambios(null)} />
      : ve === 'entreno' ? <Entreno {...P} /> : ve === 'turno' ? <Turno {...P} /> : ve === 'comida' ? <LaComida {...P} alSalir={alSalir} /> : ve === 'noche' ? <LaNoche {...P} />
        : ve === 'no' ? <HoyNo f={f} alAcabar={alCerrar} /> : ve === 'si' ? <HoySi f={f} d={d} alAcabar={alCerrar} /> : ve === 'dicta' ? <Dicta alEntender={setCambios} />
          : <><ul class="filas">
            {libres.length > 0 && <Fila icono="repetir" hacer={vuelvo} t="Vuelvo a mi plan de comida" d="Lo que soltaste vuelve a tu plan" />}
            {quedan.length > 0 && <Fila icono="bien" hacer={libro} t="Hoy libro de comida" d={quedan.length < c.comidas.length ? 'Lo que falta se va de Hoy, sin contar' : 'Las comidas se van de Hoy, sin contar'} />}
            <Fila icono="barra" hacer={() => setVe('entreno')} t="El entreno" d="Más corto, otro día o ninguno" />
            <Fila icono="reloj" hacer={() => setVe('turno')} t="El turno" d="Doblo, me lo cambian o libro" />
            <Fila icono="plato" hacer={() => setVe('comida')} t="La comida" d="Como o ceno fuera, o no llego a mi hora" />
            <Fila icono="luna" hacer={() => setVe('noche')} t="La noche" d="He dormido poco o me acuesto tarde" />
            {!maloDe(f) && <Fila icono="pulso" hacer={malo} t="Estoy malo" d="Paran entrenos y avisos hasta que vuelva" />}
          </ul><Boton tipo="borde" icono="dictar" onClick={() => setVe('dicta')}>Mejor te lo dicto</Boton></>}
  </Hoja>)
}
function Entreno({ f, d, setVe, alCerrar }) {
  if (!d) return <><p>Primero dale el visto bueno a tu semana. Después la cambias cuando quieras.</p><Boton onClick={() => ir('/hoy/semana')}>Ver mi semana</Boton></>
  if (d.malo) return <p>Estás malo: hoy, descanso. Cuando estés bien, dímelo en Hoy.</p>
  if (d.hecho) return <p>Hoy ya has entrenado {d.min} minutos. Eso cuenta, pase lo que pase con el resto del día.</p>
  if (!toca(d)) return <><p>Hoy no tienes entreno puesto. Si te apetece, vale igual.</p><Boton onClick={async () => { if (porVenir(f).length) return setVe('si'); const v = await suma1(f); alCerrar(); conDeshacer('Puesto: 45 minutos', v) }}>Hoy sí entreno</Boton></>
  return (<><section class="junto poco"><h3>¿Cuánto tiempo tienes?</h3><Fichas etiqueta="Cuánto tiempo tienes" opciones={[...new Set([...MINUTOS, d.m])].sort((a, b) => a - b).map((m) => [m, String(m)])} valor={d.m} alCambiar={async (m) => { const v = await ponMinutos(f, m); alCerrar(); conDeshacer(`Hoy, ${m} minutos`, v) }} /></section>
    <Boton tipo="tinta" onClick={() => setVe('no')}>Hoy no entreno</Boton></>)
}
function Turno({ f, d, setVe, alCerrar }) {
  if (!puestos()) return <><p>Aún no tienes puestos tus turnos. Se encienden en Yo, o con una foto de tu cuadrante.</p><Boton onClick={() => ir('/hoy/cuadrante')}>Poner mi cuadrante</Boton></>
  const t = turnoPrevisto(f), pisa = t === 'dia' && d && toca(d) && !d.hecho
  return (<><section class="junto poco"><h3>Hoy</h3><Fichas etiqueta="Turno de hoy" opciones={TURNOS} valor={t} alCambiar={(n) => n !== t && cambiaTurno(f, n)} />
    <p class="gris">{pisa ? `Tienes ${d.m} minutos de entreno, y con la sala es mucho.` : t === 'noche' ? 'Tus horas de hoy ya van con la noche. Si antes haces oficina, vale igual.' : 'Las horas de tu día ya van con este turno.'}</p></section>
    {pisa ? <Boton onClick={() => setVe('no')}>Pasar el entreno a otro día</Boton> : <Boton tipo="tinta" onClick={alCerrar}>Listo</Boton>}
    <ul class="filas"><Fila href="#/hoy/semana" t="Es otro día de la semana" d="Lo cambias en tu semana" /><Fila href="#/hoy/cuadrante" t="Me han dado otro cuadrante" d="Una foto, o día a día" /></ul></>)
}
function LaComida({ f, alSalir, alCerrar }) {
  const [tarde, setTarde] = useState(false)
  if (tarde) return <><p>No pasa nada: tu comida vale igual a otra hora. Tómala cuando llegues, entera y sin saltártela.</p><p>Si ves que va para largo, adelanta lo que tengas entre horas en tu dieta.</p><Boton tipo="tinta" onClick={alCerrar}>Vale</Boton></>
  return (<>{alSalir ? <ul class="filas"><Fila hacer={() => { alCerrar(); alSalir() }} t="Como o ceno fuera" d="Preparamos el resto del día" /><Fila hacer={() => setTarde(true)} t="No llego a mi hora" d="Qué hacer con esa comida" /></ul>
    : <><section class="junto poco"><h3>Hoy sales</h3><Planes f={f} s={salidasDe(f)} etiqueta="Hoy sales" /></section><Boton tipo="tinta" onClick={alCerrar}>Listo</Boton></>}</>)
}
function LaNoche({ f, alCerrar }) {
  const s = dias.value[f]?.sueno, m = suma(f, 1), dm = diaDePlan(m), h = diaDePlan(f), pon = async (hace, t) => { const v = await hace; alCerrar(); conDeshacer(t, v) }
  return (<><section class="junto poco"><h3>¿Cuántas horas has dormido?</h3><Fichas etiqueta="Horas dormidas" opciones={[3, 4, 5, 6, 7, 8].map((n) => [n, String(n)])} valor={s == null ? null : Math.round(s)} alCambiar={(sueno) => guardarDia(f, { sueno })} />
    {s != null && s < 6 && <p>{tocaHoy(f) ? 'Hoy, suave: sin subir kilos.' : 'Hoy, con calma.'} Si puedes, esta noche a la cama antes.</p>}</section>
    <ul class="filas">{s != null && s < 6 && tocaHoy(f) && h.m > 45 && <Fila hacer={() => pon(ponMinutos(f, 45), 'Hoy, 45 minutos')} t="Entreno más corto" d="Hoy, 45 minutos" />}
      {dm && toca(dm) && dm.m > 45 ? <Fila hacer={() => pon(ponMinutos(m, 45), 'Mañana, 45 minutos')} t="Hoy me acuesto tarde" d="Dejo el entreno de mañana en 45 minutos" /> : <li><div><span class="que"><b>Si hoy te acuestas tarde</b><small>Mañana te pregunto cómo has dormido y ajusto el día</small></span></div></li>}</ul>
    <Boton tipo="tinta" onClick={alCerrar}>Listo</Boton></>)
}

// ---------- Con tus palabras ----------
function Dicta({ alEntender }) {
  const [t, setT] = useState(''), [va, setVa] = useState(false), [dice, setDice] = useState(null)
  const manda = async (e) => {
    e.preventDefault(); const texto = t.trim(); if (!texto || va) return; setVa(true); setDice(null)
    const x = await entiende(texto); setVa(false)
    if (x.error) return setDice(FALLOS[x.error] ?? FALLOS.fallo)
    const c = losCambios(x.r); if (!c.l.length) return setDice(x.r.duda || 'No veo nada que cambiar: ya está puesto así, o no te he entendido. Dímelo de otra manera.')
    alEntender({ ...c, texto, duda: x.r.duda })
  }
  if (va) return <Espera><b>Mirando qué cambia…</b><p>No toco nada sin tu sí.</p></Espera>
  return (<form class="pregunta-caja" onSubmit={manda}><label for="imprevisto">¿Qué ha pasado?</label>
    <div><textarea id="imprevisto" rows={3} maxLength={600} value={t} onInput={(e) => setT(e.currentTarget.value)} placeholder="Hoy doblo turno y no me da tiempo a entrenar" /><button type="submit" class="redondo lleno" aria-label="Enviar" disabled={!t.trim()}><Icono n="enviar" /></button></div>
    {dice && <Aviso tono="ojo" icono="ojo">{dice}</Aviso>}
    <p class="gris">Para dictarlo, toca el micrófono de tu teclado. Lo lee la IA y no se guarda.</p></form>)
}
function EstoCambia({ l, trae, texto, duda, alAcabar, alVolver }) {
  const [no, setNo] = useState([]), [va, setVa] = useState(false), si = l.filter((x) => !no.includes(x.k)), deNoche = si.some((x) => x.que === 'turno' && x.v === 'noche')
  const guarda = async () => { setVa(true); const { vuelve, dias: d } = await conMenus(si.filter((x) => x.que === 'salida').map((x) => x.f), () => aplica(si)); alAcabar(); conDeshacer(d.length ? 'Cambiado, con tus menús y la compra' : 'Cambiado', vuelve) }
  return (<><p class="cita">«{texto}»</p>
    <ul class="filas checks">{l.map((x) => { const pone = !no.includes(x.k); return <li key={x.k}><button type="button" role="checkbox" aria-checked={pone} onClick={() => setNo(pone ? [...no, x.k] : no.filter((k) => k !== x.k))}><i class={`check ${pone ? 'si' : ''}`}>{pone && <Icono n="bien" t={20} />}</i><span><b>{x.t}</b><small>{x.d}</small></span></button></li> })}</ul>
    {deNoche && trae.length > 0 && <div class="junto poco">{trae.map((x) => <p key={x.t}><b>{x.t}:</b> {x.d.charAt(0).toLowerCase() + x.d.slice(1)}.</p>)}</div>}
    {duda && <Aviso tono="ojo" icono="ojo">{duda}</Aviso>}
    <p class="gris">Si algo no va, quítale la marca.</p>
    <Boton onClick={guarda} disabled={!si.length || va}>Sí, cámbialo</Boton><Boton tipo="borde" onClick={alVolver}>Decirlo de otra manera</Boton></>)
}

// ---------- El cuadrante ----------
const LETRA = { noche: 'N', dia: 'D', libre: 'L' }, mesMas = (mes, n) => { const [a, m] = mes.split('-').map(Number), d = new Date(a, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
const nombreMes = (mes) => { const t = di(`${mes}-15`, 'larga').replace(/^.*?\d+ de /, ''); return mayus(t.replace(/ (\d{4})$/, ' de $1')) }
export function Cuadrante() {
  const este = hoy().slice(0, 7), [x, set] = useState(null), [va, setVa] = useState(false), [mal, setMal] = useState(null), [fotos, setFotos] = useState([]), [filas, setFilas] = useState(null), [dia, setDia] = useState(null)
  const aMano = () => set({ mes: este, t: puestosEn(este) })
  const lee = async (l, quien) => {
    setVa(true); setMal(null); setFilas(null); const r = await leeCuadrante(l, quien); setVa(false)
    if (r.error) return setMal(FALLOS[r.error] ?? FALLOS.fallo)
    if (r.r.filas.length) return setFilas(r.r.filas)
    if (!r.r.noches.length && !r.r.dias.length && !r.r.libres.length) return setMal(`No he encontrado ningún turno en esa foto.${r.r.dudas ? ` ${r.r.dudas}` : ''}`)
    // Sin mes, o con uno raro, el de ahora: se cambia con las flechas
    const mes = r.r.mes && r.r.mes >= mesMas(este, -1) && r.r.mes <= mesMas(este, 3) ? r.r.mes : este, n = diasDelMes(mes).length, de = (l, t) => l.filter((d) => d <= n).map((d) => [d, t])
    set({ mes, leido: Object.fromEntries([...de(r.r.libres, 'libre'), ...de(r.r.dias, 'dia'), ...de(r.r.noches, 'noche')]), dudas: r.r.dudas, sinMes: mes !== r.r.mes }); scrollTo(0, 0)
  }
  const elige = async (l) => { setMal(null); let f; try { f = []; for (const a of l.slice(0, 3)) f.push(await prepararFoto(a, 2400)) } catch { return setMal('Esa imagen no se puede abrir. Prueba con otra foto.') } setFotos(f); await lee(f) }
  if (va) return <main class="pantalla"><Cabecera titulo="Tu cuadrante" atras="/hoy/semana" /><Espera><b>Leyendo tu cuadrante…</b><p>Suele tardar menos de un minuto. No cierres la app.</p></Espera></main>
  if (!x) return (<main class="pantalla"><Cabecera titulo="Tu cuadrante" atras="/hoy/semana" />
    {filas ? <section class="junto"><h2>¿Cuál es tu fila?</h2><p>Hay varias personas y no sé cuál eres.</p><ul class="filas">{filas.map((n) => <Fila key={n} hacer={() => lee(fotos, n)} t={n} />)}</ul></section>
      : <section class="junto"><p>Una foto al mes y tus turnos quedan puestos en cada semana. Lo ves antes de que cuente.</p>
        {mal && <Aviso tono="ojo" icono="ojo">{mal}</Aviso>}
        <BotonFoto camara alElegir={(a) => elige([a])}>Foto del cuadrante</BotonFoto><BotonFoto tipo="borde" icono="fototeca" varias alElegir={elige}>Fototeca</BotonFoto>
        <Boton tipo="texto medio-c" onClick={aMano}>Ponerlo yo, día a día</Boton>
        <p class="gris">Acércate a tu fila, con los números de los días a la vista, y deja fuera a tus compañeros si puedes. La lee la IA y no se guarda.</p></section>}
  </main>)
  // Lo leído va por número de día, para poder cambiar de mes sin perderlo
  const l = diasDelMes(x.mes), t = x.leido ? Object.fromEntries(Object.entries(x.leido).filter(([n]) => n <= l.length).map(([n, v]) => [`${x.mes}-${String(n).padStart(2, '0')}`, v])) : x.t
  const de = (k) => l.filter((f) => (t[f] ?? deSerie(f)) === k && t[f]), n = de('noche'), d = de('dia'), li = de('libre'), num = (a) => lista(a.map((f) => String(+f.slice(8)))), hueco = entre(lunes(l[0]), l[0])
  const cambiaDia = (f, v) => { const c = { ...t }; if (v === deSerie(f)) delete c[f]; else c[f] = v; set(x.leido ? { ...x, leido: Object.fromEntries(Object.entries(c).map(([k, y]) => [+k.slice(8), y])) } : { ...x, t: c }) }
  const otroMes = (k) => { const mes = mesMas(x.mes, k); set(x.leido ? { ...x, mes, sinMes: false } : { ...x, mes, t: puestosEn(mes) }) }
  const guarda = async () => {
    const { v, pisa } = await guardaCuadrante(x.mes, t); ir('/hoy/semana', true)
    conDeshacer(pisa.length ? `Puestos. Ojo: el ${diaS(pisa[0].f)} ${+pisa[0].f.slice(8)} tienes sala y entreno` : 'Turnos puestos', v)
  }
  const cuantos = [n.length && `${enLetra(n.length, true)} ${n.length === 1 ? 'noche' : 'noches'}`, d.length && `${enLetra(d.length)} ${d.length === 1 ? 'día' : 'días'} de sala`].filter(Boolean)
  return (<main class="pantalla"><Cabecera titulo="Tu cuadrante" atras={() => { set(null); setMal(null) }} />
    <Paginas t={nombreMes(x.mes)} atras={x.mes > este && (() => otroMes(-1))} sigue={x.mes < mesMas(este, 3) && (() => otroMes(1))} dAtras="El mes anterior" dSigue="El mes siguiente" />
    <p>{x.leido ? <>He leído {cuantos.length ? lista(cuantos) : 'el mes sin sala'}. <b>¿Está bien?</b></> : 'Toca un día y dime qué turno tienes.'}</p>
    {x.sinMes && <Aviso tono="ojo" icono="ojo">No he visto de qué mes es. Mira que sea este y, si no, cámbialo arriba.</Aviso>}
    {x.dudas && <Aviso tono="ojo" icono="ojo">{x.dudas}</Aviso>}
    <div class="cuadrante" role="group" aria-label={nombreMes(x.mes)}>{['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((c) => <b key={c} aria-hidden="true">{c}</b>)}{Array.from({ length: hueco }, (_, i) => <i key={`h${i}`} />)}
      {l.map((f) => { const k = t[f], nom = TURNOS.find(([y]) => y === (k ?? deSerie(f)))[1]; return <button type="button" key={f} class={`${k ?? ''} ${f === hoy() ? 'hoy' : ''}`} disabled={f < hoy()} aria-label={`${mayus(di(f, 'dia'))}: ${nom.toLowerCase()}`} onClick={() => setDia(f)}><span>{+f.slice(8)}</span><small>{LETRA[k] ?? ''}</small></button> })}</div>
    <ul class="filas">{n.length > 0 && <Fila t="Sala de noche" d={num(n)} b={String(n.length)} />}{d.length > 0 && <Fila t="Sala de día" d={num(d)} b={String(d.length)} />}{li.length > 0 && <Fila t="Libre" d={num(li)} b={String(li.length)} />}<Fila t="El resto" d="Oficina entre semana y libre el fin de semana" /></ul>
    <Boton onClick={guarda}>{x.leido ? 'Está bien' : 'Guardar mis turnos'}</Boton>
    <p class="gris">{x.mes === este ? 'Lo que ya ha pasado no se toca. ' : ''}Para corregir un día, tócalo.</p>
    <Hoja titulo={dia ? mayus(di(dia, 'dia')) : ''} abierta={!!dia} alCerrar={() => setDia(null)}>{dia && <Fichas etiqueta="Turno de ese día" opciones={TURNOS} valor={t[dia] ?? deSerie(dia)} alCambiar={(v) => { cambiaDia(dia, v); setDia(null) }} />}</Hoja></main>)
}
