// Tercera tanda: respirar con la plomada, el día en que sales de noche y tu banco de sueño, la previsión del antojo y la semana en la mesa con su compra
import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Fichas, Fila, Hoja, ir, useReloj } from '../piezas/basicas.jsx'
import { Horas, Marca, Plomada } from '../piezas/marca.jsx'
import { aqui } from '../lib/avisos.js'
import { avisar, dias, dieta, hechos, perfil } from '../lib/datos.js'
import { ajuste, banco, ponAjuste, siestaHecha, suenoDe } from '../lib/dia.js'
import { di, enLetra, hoy, lista, lunes, mayus, minus, num, suma } from '../lib/fechas.js'
import { ocupa } from '../lib/frente.js'
import { PASILLOS, cambiaMesa, cambiaTurno, cogido, laCompra, laMesa, lleva, meVale, ponCogido, quitaMesa } from '../lib/mesa.js'
import { ANTOJOS, DIAS, aprendido, olvida, olvidado, prevision } from '../lib/prevision.js'
import { diaDePlan, maloDe, metaDe, tocaHoy } from '../lib/plan.js'
import { diasEntrenados, entrena } from '../lib/calculo.js'
import { fiestaDe } from '../lib/fiestas.js'
import { TURNOS, puestos, siestaDe, sigueElDia, turnoDe } from '../lib/turno.js'
import { conArticulo, cuentas, limpio } from './comida.jsx'

// ---------- Respira con la plomada ----------
// Dos veces aire y soltarlo largo. Sube al cogerlo y baja al soltarlo; con el movimiento reducido, solo las palabras
const FASES = [['Coge aire', 3], ['Un poco más', 1.5], ['Suéltalo despacio', 6.5]], CICLO = 11
export const hayQueRespirar = () => dias.value[hoy()]?.estres >= 4 && !ocupa() && !fiestaDe(hoy()) && localStorage.getItem('plan-respira') !== hoy()
export function Respira() {
  const [min, setMin] = useState(5), [desde, setDesde] = useState(null); useReloj(250)
  const van = desde ? (Date.now() - desde) / 1000 : 0, quedan = Math.max(0, Math.ceil(min * 60 - van)), s = van % CICLO, fase = s < 3 ? 0 : s < 4.5 ? 1 : 2, hecho = desde && !quedan
  // Que la pantalla no se apague a mitad
  useEffect(() => { if (!desde) return; let l, vivo = true; navigator.wakeLock?.request('screen').then((x) => { if (vivo) l = x; else x.release() }).catch(() => {}); return () => { vivo = false; l?.release().catch(() => {}) } }, [desde])
  const empieza = () => { localStorage.setItem('plan-respira', hoy()); setDesde(Date.now()) }
  return (<main class="pantalla respira">
    <Cabecera titulo={hecho ? 'Hecho' : 'Respira'} atras="/hoy" dato={desde && !hecho ? `quedan ${Math.floor(quedan / 60)}:${String(quedan % 60).padStart(2, '0')}` : undefined} />
    {hecho ? <><p class="titular">{min === 1 ? 'Un minuto para ti.' : `${mayus(enLetra(min))} minutos para ti.`}</p><p>Nota cómo están los hombros y la mandíbula. Lo que viene, de una en una.</p><Boton onClick={() => ir('/hoy')}>Seguir con el día</Boton></>
      : <><div class={`cuerda ${desde ? 'va' : ''}`} aria-hidden="true"><span><Plomada alto={330} ancho={46} roja={false} /></span></div>
        <p class="titular dice">{desde ? FASES[fase][0] : 'Dos veces aire por la nariz y suéltalo largo por la boca.'}</p>
        {!desde && <Fichas etiqueta="Cuánto tiempo" opciones={[[1, '1 minuto'], [3, '3'], [5, '5']]} valor={min} alCambiar={setMin} />}
        {desde ? <Boton tipo="borde" onClick={() => ir('/hoy')}>Terminar</Boton> : <Boton onClick={empieza}>Empezar</Boton>}
        <p class="nota centrado">Si te mareas, respira normal.</p></>}</main>)
}
export const invitaARespirar = () => hayQueRespirar() ? { k: 'respira', t: 'Cinco minutos para bajar', d: 'Respira con la plomada', v: <section class="medio"><h2>Hoy traes estrés</h2><p>Respira con la plomada: sube al coger aire y baja al soltarlo. De uno a cinco minutos.</p><Boton tipo="tinta" onClick={() => ir('/respira')}>Respirar</Boton></section> } : null

// ---------- El día en que sales de noche ----------
const alFinal = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const SIESTAS = [[0, 'Nada'], [20, '20 min'], [45, '45'], [90, '90']]
export function SalesDeNoche() {
  useReloj(60_000)
  const f = hoy(), s = siestaDe(f, suenoDe(f)), d = new Date(), m = d.getHours() * 60 + d.getMinutes(), a = ajuste(f).siesta ?? {}, noche = turnoDe(suma(f, -1)) === 'noche' && sigueElDia() && turnoDe(f) !== 'dia'
  if (!noche || !s) return null
  if (m >= s.fin) return a.min == null && m < 1320 ? <section class="medio"><h2>¿Cuánto ha sido la siesta?</h2><p>Se suma a lo que dormiste en la sala.</p><Fichas etiqueta="Cuánto ha sido la siesta" opciones={SIESTAS} valor={null} alCambiar={async (n) => { await ponAjuste({ siesta: { ...a, min: n } }); avisar('Apuntado', 'Deshacer', () => ponAjuste({ siesta: a })) }} /></section> : null
  const meta = metaDe(lunes(f)), van = diasEntrenados(hechos.value, lunes(f), f), hoyYa = hechos.value.some((e) => e.fecha === f && entrena(e)), fin = alFinal(s.fin)
  const calla = ocupa(f) || !!fiestaDe(f) || maloDe(f) || (diaDePlan(f) && !tocaHoy(f)), l = [m < 720 && ['cafe', 'Al salir, café y ducha', 'Sin acostarte, para no cambiar el ritmo', null], ['ultimo', turnoDe(f) === 'oficina' ? 'Oficina, y la comida a tu hora' : 'La comida, a tu hora', 'El último café, antes de las 16:00', null], ['siesta', 'Hoy sales de noche: siesta', s.d, s.h], !calla && van < meta && !hoyYa && ['entreno', 'Entreno, si te toca', 'Una serie menos y sin subir kilos', '18:00'], ['cama', 'A la cama, a tu hora', 'Ni antes ni después', null]].filter(Boolean)
  return (<section class="sales"><h2>Tu día, saliendo de noche</h2><ul class="filas de-turno-l">{l.map(([k, t, d, h]) => <li key={k}><div><span><b>{t}</b><small>{d}</small></span>{h && <b class="dato">{h}</b>}</div></li>)}</ul>
    {aqui.value && !(s.fin % 15) ? (a.fin === fin ? <p class="gris">Te aviso a las {fin}. Pon también la alarma del móvil: un aviso puede no sonar. <button type="button" class="enlace" onClick={() => ponAjuste({ siesta: { ...a, fin: null } })}>Quitar el aviso</button></p> : <Boton tipo="borde" icono="campana" onClick={async () => { await ponAjuste({ siesta: { ...a, fin } }); avisar(`Te aviso a las ${fin}`) }}>Avísame a las {fin}</Boton>) : <p class="gris">Pon la alarma del móvil a las {fin}.</p>}</section>)
}
const HM = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` }
export function Banco() {
  const b = banco(), f = hoy(), si = siestaHecha(f), d = b.l.find((x) => x.f === f)
  return (<>
    <Cabecera titulo="Banco de sueño" atras="/progreso/semana" />
    {!b.n ? <p>Esta semana aún no hay horas apuntadas. Se apuntan solas con los tres toques de la mañana.</p> : <>
      <Horas l={b.l.map((x) => ({ t: x.t, v: x.v, rayada: x.noche }))} max={9} raya={7} dice={`Horas dormidas: ${lista(b.l.filter((x) => x.v != null).map((x) => `${di(x.f, 'dia')}, ${num(x.v, 1)}`))}`} />
      {b.l.some((x) => x.noche && x.v != null) && <p class="gris">Con rayas, los días que sales de noche: lo de la sala más la siesta.</p>}
      <p class="cita">{num(b.van, 1)} horas de {b.meta}. {b.falta >= .5 ? `Te ${num(b.falta, 1) === '1' ? 'falta' : 'faltan'} ${num(b.falta, 1)}.` : 'Vas al día.'}</p>
      {b.falta >= .5 && <p>No hay que recuperarlas de golpe. {b.l.some((x) => x.noche) ? 'Con la siesta y tu hora de siempre' : 'Con tu hora de siempre'} se va cerrando.</p>}
      {d?.v != null && si > 0 && <ul class="filas"><Fila t={d.noche ? 'En la sala' : 'Anoche'} b={HM(suenoDe(f))} /><Fila t="Siesta de hoy" b={HM(si)} /></ul>}</>}
    <p class="nota">Cuento 7 horas por noche, lo que se recomienda como poco a un adulto. Solo entran los días que has apuntado.</p></>)
}

// ---------- La previsión del antojo ----------
export function filaDePrevision() {
  const x = prevision(), h = new Date().getHours()
  return x?.probable && x.h >= h ? <Fila icono="reloj" href="#/comida/prevision" t={`Antojo probable a las ${x.h}`} d={x.porque.length ? x.porque[0].t : 'Es tu hora de siempre'} /> : null
}
export function Prevision() {
  const x = prevision(), av = perfil.value?.avisos, a = ajuste()
  const Pie = () => <ul class="filas"><Fila icono="pulso" href="#/progreso/aprendido" t="Lo que he aprendido de ti" d="Coincidencias en tus días" /></ul>
  if (!x) return <><Cabecera titulo="Tus antojos" atras="/comida" /><p>Estos días no te hago previsión. Bastante tienes.</p></>
  if (x.falta) return <><Cabecera titulo="Tus antojos" atras="/comida" /><p>Aún no sé bastante de ti. Me hacen falta {DIAS} días con algo apuntado y {ANTOJOS} antojos: llevas {x.van} y {x.antojos}.</p><p class="gris">Cada vez que toques «Tengo antojo», aprendo la hora.</p></>
  const ini = Math.max(0, Math.min(17, x.h - 4)), snack = cuentas().comidas.find((c) => !c.hecha && !c.fiesta && !c.fuera && /snack|merienda|media/i.test(c.nombre)), m = x.h * 60 - 15, aviso = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, ahora = new Date().getHours() * 60 + new Date().getMinutes()
  return (<>
    <Cabecera titulo={x.probable ? `Antojo probable a las ${x.h}` : 'Hoy pinta tranquilo'} atras="/comida" />
    <Horas l={x.horas.slice(ini, ini + 7).map((p, i) => ({ t: String(ini + i), v: Math.round(p * 10), fuerte: ini + i === x.h }))} max={10} dice={`De cada 10 días, a las ${x.h}, ${Math.round(x.p * 10)} con antojo`} />
    <p class="gris">De cada 10 días {x.parecidos ? 'parecidos a este' : 'tuyos'}, en cuántos te entró el antojo a cada hora. Salen de {x.n} días.</p>
    {x.probable && x.porque.length > 0 && <ul class="filas">{x.porque.map((r) => <Fila key={r.k} icono={r.ic} t={r.t} d="Esos días te suele entrar más" />)}</ul>}
    {x.probable && <p>{snack ? `Déjate a mano ${conArticulo(snack.nombre)} de tu plan: ${lista(snack.al.slice(0, 3).map((y) => limpio(y.n).toLowerCase()))}. Y cena a tu hora.` : 'Come a tus horas y, si llega, toca «Tengo antojo» antes de abrir el armario.'}</p>}
    {x.probable && aqui.value && ahora < m && (a.antojo === aviso ? <p class="gris">Te aviso a las {aviso}. <button type="button" class="enlace" onClick={() => ponAjuste({ antojo: null })}>Quitar el aviso</button></p> : <Boton icono="campana" onClick={async () => { await ponAjuste({ antojo: aviso }); avisar(`Hoy te aviso a las ${aviso}`) }}>Avísame a las {aviso}</Boton>)}
    {x.probable && aqui.value && av?.antojo?.si && ahora < m && a.antojo !== aviso && <p class="nota">Hoy va en lugar de tu aviso de siempre, no además.</p>}
    <Pie /></>)
}
export function Aprendido() {
  const [, pinta] = useState(0), x = aprendido()
  const quita = (k) => { const antes = olvidado(); olvida([...antes, k]); pinta((n) => n + 1); avisar('Olvidada', 'Deshacer', () => { olvida(antes); pinta((n) => n + 1) }) }
  return (<>
    <Cabecera titulo="Lo que he aprendido de ti" atras="/progreso/semana" />
    {x.falta ? <p>Aún es pronto. Con {x.falta === 1 ? 'un día más' : `${x.falta} días más`} apuntados podré comparar.</p> : !x.l.length ? <p>De momento no veo nada claro en tus días. Prefiero no decirte nada a inventarlo.</p> : <>
      <ul class="filas">{x.l.map((y) => <Fila key={y.k} t={y.t} d={y.d} hacer={() => quita(y.k)} signo="cerrar" etiqueta={`Olvidar: ${y.t}`} />)}</ul>
      <Aviso>Son coincidencias en tus días, no una prueba de que lo uno cause lo otro.</Aviso>
      <p class="nota">¿Alguna no es verdad? Tócala y la olvido.</p></>}</>)
}

// ---------- La semana en la mesa ----------
const plato = (c) => { const l = c.al.filter((x) => !/^(aceite|agua|sal\b|especias)/i.test(x.n)).slice(0, 2).map((x) => limpio(x.n).replace(/ \(.*?\)/, '').toLowerCase()); return mayus(lista(l)) || 'Sin leer' }
const nomTurno = (t) => minus(TURNOS.find(([k]) => k === t)?.[1] ?? ''), DIAS7 = (f) => mayus(di(f, 'dia'))
export function Mesa() {
  const [ve, setVe] = useState(null), m = laMesa(), n = m.filter((d) => d.puesta).length, puesta = n === 7, dia = m.find((d) => d.f === ve)
  if (!dieta.value?.menus?.length) return <main class="pantalla"><Cabecera titulo="Tu semana en la mesa" atras="/comida" /><p>Primero, añade tu dieta.</p></main>
  return (<main class="pantalla"><Cabecera titulo="Tu semana en la mesa" atras="/comida" />
    <p>{puesta ? 'Decidida. Cada día te saldrá lo que hay aquí, y puedes cambiarlo cuando quieras.' : n ? `Decidida hasta el ${di(m.findLast((d) => d.puesta).f, 'dia')}. Lo que falta te lo propongo yo.` : 'Te propongo esto con las opciones de tu dieta, repitiendo lo menos posible. Toca un día para cambiarlo.'}</p>
    <ul class="filas">{m.map((d) => <Fila key={d.f} hacer={() => setVe(d.f)} t={[DIAS7(d.f), d.t && nomTurno(d.t), { vispera: 'víspera', evento: 'comes fuera', despues: 'el día después' }[d.papel]].filter(Boolean).join(', ')} d={d.l.map((c) => c.fiesta ? 'Fiesta' : c.fuera ? `${c.nombre}, fuera` : plato(c)).join('. ')} />)}</ul>
    {!puesta && <Boton onClick={async () => { await meVale(); avisar('Tu semana, decidida') }}>Me vale</Boton>}
    <Boton tipo={puesta ? 'lleno' : 'borde'} icono="carro" onClick={() => ir('/comida/compra')}>Ver la compra</Boton>
    {n > 0 && <Boton tipo="texto" onClick={() => quitaMesa()}>Empezar de cero</Boton>}
    <Hoja titulo={dia ? DIAS7(dia.f) : ''} abierta={!!dia} alCerrar={() => setVe(null)}>{dia && <>
      {puestos() && <><h3>Cómo es ese día</h3><Fichas etiqueta="Cómo es ese día" opciones={TURNOS} valor={dia.t} alCambiar={(t) => { if (!turnoDe(dia.f)) cambiaTurno(dia.f, t === dia.t ? null : t); else avisar('Ese día ya tiene su turno: cámbialo en Hoy') }} /></>}
      {dia.l.map((c, i) => <section key={c.nombre}><h3>{c.nombre}{c.sala ? ', en táper' : ''}</h3>{c.fiesta ? <p>Fiesta: lo que haya.</p> : c.hecha ? <p>Hecha.</p> : c.fuera ? <p>La haces fuera: no entra en la compra.</p> : <ul class="filas">{c.opciones.map((o, k) => <Fila key={k} antes={<Marca si={k === c.op} />} signo={null} t={plato({ al: o.alimentos })} d={o.alimentos.slice(2, 5).map((x) => limpio(x.n).toLowerCase()).join(', ') || undefined} etiqueta={`${plato({ al: o.alimentos })}${k === c.op ? ', elegida' : ''}`} hacer={() => cambiaMesa(dia.f, i, k)} />)}</ul>}</section>)}
      <Boton onClick={() => setVe(null)}>Listo</Boton></>}</Hoja></main>)
}
export function Compra() {
  const l = laCompra(), [ya, setYa] = useState(cogido), si = (x) => ya.includes(x.k), n = l.filter(si).length, pon = (v) => { setYa(v); ponCogido(v) }
  const comparte = async () => { const s = PASILLOS.map((t, p) => [t, l.filter((x) => x.p === p && !si(x))]).filter((x) => x[1].length).map(([t, xs]) => `${t}\n${xs.map((x) => `- ${x.n}: ${lleva(x)}`).join('\n')}`).join('\n\n'); try { if (navigator.share) await navigator.share({ text: s }); else { await navigator.clipboard.writeText(s); avisar('Lista copiada') } } catch { /* cancelado */ } }
  return (<main class="pantalla"><Cabecera titulo="La compra" atras="/comida/mesa" dato={l.length ? `${n} de ${l.length}` : undefined} />
    <p>Para siete días, con las cantidades de tu dieta sumadas. Toca lo que ya tengas en casa o en el carro.</p>
    {PASILLOS.map((t, p) => { const xs = l.filter((x) => x.p === p); return xs.length > 0 && <section key={t}><h2>{t}</h2><ul class="filas">{xs.map((x) => <Fila key={x.k} antes={<Marca si={si(x)} />} signo={null} t={x.n} b={lleva(x)} etiqueta={`${x.n}, ${lleva(x)}${si(x) ? ', cogido' : ''}`} hacer={() => pon(si(x) ? ya.filter((k) => k !== x.k) : [...ya, x.k])} />)}</ul></section> })}
    <Boton icono="compartir" disabled={n === l.length} onClick={comparte}>Compartir lo que falta</Boton>
    {n > 0 && <Boton tipo="texto" onClick={() => pon([])}>Desmarcar todo</Boton>}</main>)
}
