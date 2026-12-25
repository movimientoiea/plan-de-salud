// «Tu semana»: la semana de lunes a domingo, la tira de Hoy y lo que se decide cada día (hoy sí, hoy no, cuánto tiempo). Las reglas, en lib/plan.js
import { useState } from 'preact/hooks'
import { Boton, Cabecera, Fichas, Fila, Hoja, Icono, Paginas, ir } from '../piezas/basicas.jsx'
import { avisar, dieta, nuevoEntreno, perfil } from '../lib/datos.js'
import { ponAjuste } from '../lib/dia.js'
import { di, enLetra, hoy, lunes, mayus, minus, num, suma } from '../lib/fechas.js'
import { cambiaTurno } from '../lib/mesa.js'
import { conMenus, conPapeles, fueraDe, papelDel } from '../lib/fuera.js'
import { menuDe } from './comida.jsx'
import { MINUTOS, SALIDAS, acepta, aceptada, adelanta, cambia, corta, deja, diaDePlan, dura, estoyMalo, huecos, laSemana, maloDesde, metaDe, nombreDeSalidas, pasa, ponMinutos, ponSalidas, porEncajar, porVenir, principalDe, quitados, sinContar, suma1, toca, yaBien } from '../lib/plan.js'
import { TURNOS, puestos } from '../lib/turno.js'

const LETRAS = 'LMXJVSD', diaS = (f) => di(f, 'dia').split(' ')[0], talla = (m) => 20 + Math.round((Math.max(20, Math.min(90, m || 30)) - 20) / 70 * 24)
const nomT = (t) => TURNOS.find(([k]) => k === t)?.[1] ?? '', conDeshacer = (t, vuelve) => avisar(t, 'Deshacer', vuelve)
const turnoTxt = (d) => [
  d.malo ? 'Malo: descanso' : d.saliente ? `Sales de noche${{ oficina: ' y oficina', noche: ' y vuelves a entrar', dia: ' y sigues de día', libre: ', libre' }[d.t] ?? ''}` : nomT(d.t),
  d.fiesta ? `${d.fiesta.nombre}, con tus dos caprichos` : nombreDeSalidas(d.s),
].filter(Boolean).map((x, i) => i ? minusSalida(x, d) : x).join(' · ')
const minusSalida = (x, d) => d.fiesta ? x : minus(x)
const minutosDe = (m) => [...new Set([...MINUTOS, ...(m > 0 ? [m] : [])])].sort((a, b) => a - b)
const estado = (d) => d.hecho ? `${d.min || d.m} min` : toca(d) && !d.pasado ? `${d.m} min` : d.m > 0 || d.e === 'no' ? 'No' : 'Descanso'

export function Tira() {
  const s = laSemana()
  return (<a class="semanita" href="#/hoy/semana" aria-label={`Tu semana: ${s.hechos} de ${s.meta}. Verla entera`}>{s.d.map((d) => { const si = toca(d) && !(d.pasado && !d.hecho); return (
    <span key={d.f} class={`${d.hecho ? 'hecho' : ''} ${d.hoy ? 'hoy' : ''} ${si ? '' : 'nada'}`}><i><b style={{ '--t': `${talla(d.hecho ? d.min : d.m)}px` }}>{d.hecho && <Icono n="bien" t={16} w={3} />}</b></i><em>{LETRAS[d.i]}</em></span>) })}</a>)
}

// ---------- La semana entera ----------
export function TuSemana({ l: pedida }) {
  const este = lunes(hoy()), otra = suma(este, 7), [l, setL] = useState(pedida === 'que-viene' ? otra : este), [ve, setVe] = useState(null), s = laSemana(l), viene = l === otra, falta = s.meta - s.hechos
  const vale = async () => { const n = s.total, v = await acepta(l); avisar(`Hecho: ${n === 1 ? 'un entreno' : `${enLetra(n)} entrenos`}`, 'Deshacer', v); ir('/hoy', true) }
  return (<main class="pantalla"><Cabecera titulo={s.aceptada ? 'Tu semana' : 'Tu semana, lista'} atras="/hoy" />
    <Paginas t={viene ? 'La que viene' : 'Esta semana'} atras={viene && (() => setL(este))} sigue={!viene && (() => setL(otra))} dAtras="Esta semana" dSigue="La semana que viene" />
    {!s.aceptada ? <p>La he montado {puestos() ? 'con tus turnos y ' : ''}con los {perfil.value?.dias_semana ?? 3} días que sueles hacer. Toca un día para cambiarlo.</p>
      : <p><b>{s.hechos} de {s.meta} {s.hechos === 1 ? 'hecho' : 'hechos'}.</b> {falta <= 0 ? s.meta || s.hechos ? 'Semana hecha.' : 'Esta semana, a cuidarte.' : s.quedan ? `${s.quedan === 1 ? 'Queda' : 'Quedan'} ${dura(s.min)} de entreno.` : 'No queda ningún entreno puesto.'}{quitados(l) > 0 && ' Lo que quitaste por malestar no cuenta en contra.'}</p>}
    <ul class="filas de-semana">{s.d.map((d) => <Fila key={d.f} hacer={() => setVe(d.f)} aria-current={d.hoy ? 'date' : undefined} signo={null}
      antes={<span class="antes"><b class={d.hecho ? 'si' : toca(d) && !d.pasado ? '' : 'no'} style={{ '--t': `${talla(d.hecho ? d.min : d.m)}px` }}>{d.hecho && <Icono n="bien" t={16} w={3} />}</b></span>}
      t={`${mayus(di(d.f, 'dia'))}${d.hoy ? ', hoy' : ''}`} d={turnoTxt(d) || undefined} b={estado(d)} />)}</ul>
    {s.aceptada ? <Boton tipo="borde" onClick={() => ir('/hoy', true)}>Volver a hoy</Boton> : <Boton onClick={vale}>{s.total ? `Así está bien: ${s.total} ${s.total === 1 ? 'entreno' : 'entrenos'}` : 'Así está bien'}</Boton>}
    <ul class="filas"><Fila href="#/hoy/cuadrante" t="Tu cuadrante de turnos" d="Una foto al mes, o día a día" />{dieta.value?.menus?.length > 0 && <Fila href="#/comida/mesa" t="Tu semana en la mesa" d="Con estos mismos turnos y salidas" />}</ul>
    <HojaDeDia f={ve} alCerrar={() => setVe(null)} /></main>)
}
export function HojaDeDia({ f, alCerrar }) {
  const d = f && laSemana(lunes(f)).d.find((x) => x.f === f)
  const Malo = () => <Boton tipo="borde" onClick={async () => { const v = await estoyMalo(); alCerrar(); conDeshacer('Hoy, a descansar', v) }}>Hoy estoy malo</Boton>
  return (<Hoja titulo={d ? d.hoy ? `Tu ${diaS(f)}, hoy` : mayus(di(f, 'dia')) : ''} abierta={!!d} alCerrar={alCerrar}>{d && <>
    {puestos() && <section class="junto poco"><h3>Turno</h3><Fichas etiqueta="Turno" opciones={TURNOS} valor={d.t} alCambiar={(t) => t !== d.t && cambiaTurno(f, t)} /></section>}
    {d.hecho ? <p>Entreno hecho: {num(d.min)} minutos.</p> : d.pasado ? <section class="junto poco"><h3>Entreno</h3><p>No hay nada apuntado ese día.</p><Boton tipo="borde" onClick={() => apuntaEl(f)}>Sí entrené: apuntarlo</Boton></section>
      : <section class="junto poco"><h3>Entreno, en minutos</h3><Fichas etiqueta="Entreno, en minutos" opciones={[[0, 'No'], ...minutosDe(d.m).map((m) => [m, String(m)])]} valor={toca(d) ? d.m : 0} alCambiar={(m) => ponMinutos(f, m)} />
        {d.t === 'dia' && toca(d) && <p class="gris">Es día de sala, y {d.m} minutos más es mucho. Lo dejo puesto, y tú decides.</p>}</section>}
    {d.fiesta ? <p>{d.fiesta.nombre}: tu día de fiesta, con sus dos caprichos.</p> : !d.pasado && <section class="junto poco"><h3>Planes</h3><Planes f={f} s={d.s} />{dieta.value && comidas(d.s)}</section>}
    {d.hoy && !d.malo && !d.hecho && aceptada(lunes(f)) && <Malo />}
    <Boton tipo="tinta" onClick={alCerrar}>Listo</Boton></>}</Hoja>)
}
// Los planes de un día: puede haber varios a la vez
export function Planes({ f, s, etiqueta = 'Planes' }) {
  const [r, setR] = useState(null), pon = async (l) => setR(await conMenus([f], () => ponSalidas(f, l)))
  return (<><Fichas etiqueta={etiqueta} varias opciones={[['', 'Nada'], ...SALIDAS]} valor={s.length ? s : ['']} alCambiar={(l) => pon(s.length && l.includes('') ? [] : l.filter(Boolean))} />
    {fueraDe(f).length > 1 && conPapeles() && <><h3>¿Cuál es la fuerte?</h3><Fichas etiqueta="Cuál es la comida fuerte" opciones={[['comida', 'La comida'], ['cena', 'La cena']]} valor={principalDe(f)} alCambiar={(pr) => cambia({ [f]: { pr } })} /></>}
    <MenusQueTocan f={f} r={r} alDeshacer={async () => { await r.vuelve(); setR(null) }} /></>)
}
// Lo que cambia en la dieta por comer fuera ese día: los menús de alrededor, la compra y cómo deshacerlo
function MenusQueTocan({ f, r, alDeshacer }) {
  if (!conPapeles()) return null
  const l = [-1, 0, 1].map((n) => suma(f, n)).filter((x) => x >= hoy()).map((x) => ({ x, p: papelDel(x), m: menuDe(dieta.value, x) })).filter(({ p, m }) => p !== 'normal' && m.papel === p)
  if (!l.length && !r?.dias.length) return null
  return (<div class="cambia-menu" aria-live="polite">{l.length > 0 ? <><h3>Tu dieta se ajusta sola</h3><ul class="llano">{l.map(({ x, m }) => <li key={x}><b>{mayus(di(x, 'dia'))}{x === hoy() ? ', hoy' : ''}:</b> {m.nombre}</li>)}</ul></> : <p>Vuelve tu menú de siempre.</p>}
    {r?.compra && <p class="gris">{r.compra}</p>}
    {r?.dias.length > 0 && <Boton tipo="texto" onClick={alDeshacer}>Deshacer</Boton>}</div>)
}
const comidas = (s) => { const n = s.filter((k) => k !== 'copas'); return n.length > 0 && <p class="gris">{n.length > 1 ? 'Esa comida y esa cena no entran' : `Esa ${n[0]} no entra`} en la compra.</p> }
// Un entreno de otro día, sin tabla: los minutos salen puestos con lo previsto y se cambian al cerrarlo
async function apuntaEl(f) { const e = await nuevoEntreno({ base: { tipo: 'fuerza', titulo: '', bloques: [] }, fecha: f }); ir(`/entreno/${e.id}/cerrar`) }

// ---------- Lo de hoy ----------
export function PlanDeHoy({ medio, foto, otras, alCambiar, solo }) {
  const f = hoy(), d = diaDePlan(f), ayer = sinContar(f), malo = maloDesde(f), [no, setNo] = useState(null), [si, setSi] = useState(false)
  const encaja = porEncajar(f), destino = d.e === 'no' && d.a > f ? d.a : null
  const siHoy = async () => { if (porVenir(f).length) setSi(true); else conDeshacer('Puesto: 45 minutos', await suma1(f)) }
  return (<>
    {ayer && !medio && !malo && solo !== 'hoy' && <section class="medio"><h2>¿Entrenaste ayer?</h2><p>Tenías {ayer.m} minutos y no hay nada apuntado.</p><div class="dos"><Boton tipo="tinta" onClick={() => apuntaEl(ayer.f)}>Sí</Boton><Boton tipo="borde" onClick={() => setNo(ayer.f)}>No</Boton></div></section>}
    {solo === 'ayer' ? null : medio ? foto : malo ? <section class="medio"><h2>{malo === f ? 'Cuídate' : '¿Cómo sigues?'}</h2><p>{malo === f ? 'He quitado el entreno de hoy y no te pido andar. Mañana te pregunto. Si va a más, médico.' : 'Mientras estés malo no te pongo entreno ni te pido andar. Si dura o va a más, que te vea un médico.'}</p>
      <Boton tipo="borde" onClick={async () => { await yaBien(f); avisar('Me alegro. Hoy no hay entreno puesto: si quieres, lo pones tú') }}>Ya estoy bien</Boton>{malo !== f && <Boton tipo="texto" onClick={() => estoyMalo(f)}>Sigo malo</Boton>}</section>
      : encaja ? <section class="medio"><h2>Hoy no tocaba, y lo has hecho</h2><p>¿Es uno de más o adelantas otro?</p><Boton tipo="tinta" onClick={() => setSi(true)}>Decirlo</Boton></section>
        : d.hecho ? <>{foto}{otras}</>
          : toca(d) ? <section class="medio"><h2>¿Cuánto tiempo tienes?</h2><Fichas etiqueta="Minutos de hoy" opciones={minutosDe(d.m).map((m) => [m, String(m)])} valor={d.m} alCambiar={(m) => ponMinutos(f, m)} />
            <p>{d.saliente && 'Sales de noche: sin subir kilos. '}{corta(d.m)}</p>{foto}{otras}<Boton tipo="texto medio-c" onClick={() => setNo(f)}>Hoy no entreno</Boton></section>
            : <section class="medio"><h2>{d.e === 'no' ? 'Apuntado: hoy no' : 'Hoy no tocaba entrenar'}</h2><p>{destino && `Lo tienes el ${diaS(destino)}. `}{d.e === 'no' ? 'Si al final puedes, dilo y lo pongo hoy.' : 'Si te apetece, vale igual: cambias un día por otro o lo sumas.'}</p><Boton tipo="borde" onClick={siHoy}>Hoy sí entreno</Boton></section>}
    {!solo && <Boton tipo="texto medio-c" onClick={alCambiar}>Ha cambiado algo hoy</Boton>}
    <Hoja titulo={no === f ? 'Hoy no entreno' : no ? `El ${diaS(no)} no fue` : ''} abierta={!!no} alCerrar={() => setNo(null)}>{no && <HoyNo f={no} alAcabar={() => setNo(null)} key={no} />}</Hoja>
    <Hoja titulo="Hoy sí entreno" abierta={si} alCerrar={() => setSi(false)}>{si && <HoySi f={f} d={d} alAcabar={() => setSi(false)} />}</Hoja></>)
}
const MOTIVOS = [['tiempo', 'Sin tiempo'], ['cansado', 'Cansado'], ['duele', 'Me duele algo'], ['ganas', 'Sin ganas']]
export function HoyNo({ f, alAcabar }) {
  const [p, setP] = useState(null), es = f === hoy(), d = laSemana(lunes(f)).d.find((x) => x.f === f), l = huecos(f), b = l[0], meta = metaDe(lunes(f)), s = laSemana(lunes(f)), queda = es ? s.total - 1 : s.total, mal = p === 'duele' || p === 'malo'
  const fin = async (hace, t) => { const v = await hace; alAcabar(); conDeshacer(t, v) }
  const dejar = async () => {
    const v = await deja(f, p); if (p !== 'duele') return fin(v, es ? 'Hoy, descanso' : 'Lo dejamos pasar')
    await ponAjuste({ molesta: 'duele' }, f); return fin(async () => { await v(); await ponAjuste({ molesta: null }, f) }, es ? 'Hoy, descanso' : 'Apuntado')
  }
  const seQueda = queda >= meta ? 'Aun así cumples con tu semana' : `La semana se queda en ${queda} de ${meta}`
  return (<>
    <section class="junto poco"><h3>¿Qué ha pasado?</h3><p class="gris">Si quieres decirlo.</p><Fichas etiqueta="Qué ha pasado" opciones={es ? MOTIVOS : [...MOTIVOS, ['malo', 'Estaba malo']]} valor={p} alCambiar={(k) => setP(k === p ? null : k)} /></section>
    {mal ? <><p>Entonces no lo muevo, ni te cuenta en contra: esta semana baja a {Math.max(0, meta - 1)}. {p === 'duele' && (es ? 'Hoy, descanso, y mañana te pregunto. ' : 'Hoy te pregunto cómo vas. ')}Si dura o va a más, que lo vea un médico.</p><Boton onClick={dejar}>{es ? 'Vale, hoy descanso' : 'Vale'}</Boton></>
      : <>{es && (p === 'tiempo' || p === 'ganas') && d.m > 30 && <ul class="filas"><Fila hacer={() => fin(ponMinutos(f, 30), '30 minutos, y listo')} t={p === 'tiempo' ? '¿Y 30 minutos?' : 'Ve y decide allí'} d={p === 'tiempo' ? 'Un empuje, un tirón y una pierna' : '30 minutos. Si no fluye, te vas'} /></ul>}
        {p === 'cansado' && <p>Descansar también es entrenar. {b ? `El ${b.hoy ? 'de hoy' : diaS(b.f)} lo coges mejor.` : 'El cuerpo lo agradece.'}</p>}
        {!b ? <><p>Esta semana ya no queda un buen hueco. {seQueda}, y no pasa nada.</p><Boton onClick={dejar}>Dejarlo pasar</Boton></>
          : <><p>El mejor hueco {b.hoy ? 'es hoy' : <>es el <b>{diaS(b.f)}</b></>}. {b.por}.</p><Boton onClick={() => fin(pasa(f, b.f, p), b.hoy ? 'Pasado a hoy' : `Pasado al ${diaS(b.f)}`)}>{b.hoy ? 'Lo hago hoy' : `Pasarlo al ${diaS(b.f)}`}</Boton>
            <ul class="filas">{l.slice(1, 3).map((x) => <Fila key={x.f} hacer={() => fin(pasa(f, x.f, p), x.hoy ? 'Pasado a hoy' : `Pasado al ${diaS(x.f)}`)} t={x.hoy ? 'Mejor hoy' : `Mejor el ${diaS(x.f)}`} d={x.por} />)}<Fila hacer={dejar} t="Dejarlo pasar" d={seQueda} /></ul></>}</>}</>)
}
export function HoySi({ f, d, alAcabar }) {
  const l = porVenir(f), fin = async (hace, t) => { const v = await hace; alAcabar(); conDeshacer(t, v) }
  return (<><p>{d.hecho ? `Hecho, ${d.min} minutos.` : 'Lo pongo hoy.'} ¿Es uno de más o adelantas otro?</p>
    <ul class="filas">{l.map((x) => <Fila key={x.f} hacer={() => fin(adelanta(f, x.f), `Adelantado. El ${diaS(x.f)}, libre`)} t={`Adelanto el del ${diaS(x.f)}`} d={`${x.m} minutos. El ${diaS(x.f)} queda libre`} />)}
      <Fila hacer={() => fin(suma1(f), 'Uno más')} t="Es uno más" d="Suma, y no te quita ninguno" /></ul></>)
}

// ---------- La propuesta, en Hoy ----------
const NO = 'plan-semana-no'
export function invitaASemana(otraVez) {
  const f = hoy(), este = lunes(f), dom = new Date().getDay() === 0, l = dom ? suma(este, 7) : este
  if ((dom && new Date().getHours() < 16) || aceptada(l) || localStorage.getItem(NO) === l || maloDesde(f)) return null
  const n = laSemana(l).total, t = dom ? 'La semana que viene, lista' : 'Tu semana, lista'
  return { k: 'semana', t, d: `${n === 1 ? 'Un entreno' : `${mayus(enLetra(n))} entrenos`}, para que lo retoques`, v: <section class="medio"><h2>{t}</h2><p>{n === 1 ? 'Un entreno, puesto en su día' : `${mayus(enLetra(n))} entrenos, cada uno en su día`}{puestos() ? ', según tus turnos' : ''}. La miras, cambias lo que quieras y listo.</p><Boton tipo="tinta" onClick={() => ir(dom ? '/hoy/semana/que-viene' : '/hoy/semana')}>Ver mi semana</Boton><Boton tipo="texto" onClick={() => { localStorage.setItem(NO, l); otraVez() }}>Esta vez no</Boton></section> }
}
