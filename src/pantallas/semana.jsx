import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Campo, Fichas, Fila, Icono, Paginas } from '../piezas/basicas.jsx'
import { Esfera, EsferaHoras, Espera, Marca, Margen, TresPlomadas } from '../piezas/marca.jsx'
import { marcas, semana as deBarra } from '../lib/calculo.js'
import { avisar, dias, guardar, guardarDia, hechos, ia, pedirSemana, pensando, semanas } from '../lib/datos.js'
import { di, dias as entre, enLetra, hoy, lista, lunes, mayus, num, suma } from '../lib/fechas.js'
import { DE_LA_MANANA, cerrado, comido, primerLunes, resumenDe, semanaDe } from '../lib/semana.js'
import { gastoReal, semaforo } from '../lib/gasto.js'
import { imagenDeSemana } from '../lib/imagen.js'
import { FALLOS as MAL_IA } from './entreno.jsx'
import { conArticulo } from './comida.jsx'
import { laRegla, propone, plazo } from '../lib/regla.js'
import { deSalud } from '../lib/salud.js'
import { ocupa } from '../lib/frente.js'
import { metaDe } from '../lib/plan.js'
import { hayCarta } from '../lib/entrenador.js'
import { DeLaSemana } from '../piezas/consejos.jsx'
import { apunta, contestado, lleno } from '../lib/sabe.js'
import { Regla, veredicto } from './regla.jsx'
import { bajarArchivo } from './copia.jsx'

// ---------- Cerrar el día ----------
const ESCALAS = [['hambre', 'Hambre', 'Nada', 'Mucha'], ['energia', 'Energía', 'Sin fuerzas', 'A tope'], ['animo', 'Ánimo', 'Bajo', 'Muy bien']]
export function Cierre({ f = hoy(), alAcabar }) {
  const d = dias.value[f] ?? {}, antes = (k, si) => { const x = Object.values(dias.value).filter((y) => y.fecha < f && y[k] != null).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]; return x ? Number(x[k]) : si }
  const [v, set] = useState({ sueno: d.sueno ?? null, agua: d.agua ?? null, pasos: d.pasos ?? '', hambre: d.hambre ?? null, energia: d.energia ?? null, animo: d.animo ?? null, nota: d.nota ?? '' }), solo = deSalud(f), dicho = d.estres != null, pon = (k) => (n) => set((x) => ({ ...x, [k]: n }))
  const yaDicho = (k) => dicho && d[k] != null && DE_LA_MANANA.includes(k), aqui = (k) => !yaDicho(k)
  const envia = async (e) => {
    e.preventDefault(); const p = parseInt(String(v.pasos).replace(/\D/g, ''), 10), pasos = Number.isFinite(p) ? Math.min(150000, p) : null
    if ([aqui('sueno') ? v.sueno : null, v.agua, pasos, v.hambre, aqui('energia') ? v.energia : null, v.animo].every((x) => x == null)) return avisar('Toca al menos una cosa')
    // Lo que ha entrado solo no se escribe aquí: se apunta con el total del día, cuando termina
    const { sueno, pasos: _, ...resto } = v, dormiste = sueno ?? solo.sueno
    await guardarDia(f, { ...resto, ...(solo.sueno == null ? { sueno } : {}), ...(solo.pasos == null ? { pasos } : {}), nota: v.nota.trim() || null }); alAcabar(); avisar(f < suma(hoy(), -1) ? 'Guardado en su día' : dormiste != null && dormiste < 6.5 ? 'Día cerrado. Hoy, a la cama antes: dormir poco da hambre.' : 'Día cerrado. Hasta mañana.')
  }
  return (
    <form onSubmit={envia}>
      {ESCALAS.filter(([k]) => aqui(k)).map(([k, t, a, b]) => <div class="escala" key={k}><h3>{t}</h3><Fichas clase="cinco" etiqueta={`${t}, del 1 (${a.toLowerCase()}) al 5 (${b.toLowerCase()})`} opciones={[1, 2, 3, 4, 5].map((n) => [n, String(n)])} valor={v[k]} alCambiar={pon(k)} /><p class="extremos" aria-hidden="true"><span>{a}</span><span>{b}</span></p></div>)}
      {(solo.sueno != null || solo.pasos != null) && <p class="gris">{mayus(lista([solo.sueno != null && `${num(solo.sueno, 1)} horas de sueño`, solo.pasos != null && `${num(solo.pasos)} pasos`].filter(Boolean)))}: han entrado solos.</p>}
      <div class="contadores">{solo.sueno == null && aqui('sueno') && <Paso t="Sueño de anoche" u="h" v={v.sueno} base={antes('sueno', 7)} max={16} pon={pon('sueno')} />}<Paso t="Agua" u="L" v={v.agua} base={antes('agua', 2)} max={10} pon={pon('agua')} /></div>
      <div class={solo.pasos == null ? 'dos' : ''}>{solo.pasos == null && <Campo t="Pasos"><input inputMode="numeric" value={v.pasos} onInput={(e) => pon('pasos')(e.currentTarget.value)} placeholder="8.200" /></Campo>}<Campo t="¿Algo que contar?"><input value={v.nota} maxLength={300} onInput={(e) => pon('nota')(e.currentTarget.value)} placeholder="Cena fuera…" autocomplete="off" /></Campo></div>
      <Boton type="submit">Cerrar el día</Boton>
    </form>)
}
function Paso({ t, u, v, base, max, pon }) {
  const mueve = (n) => pon(v == null ? base : Math.max(0, Math.min(max, v + n)))
  return (
    <div class="contador"><span class="etiqueta">{t}</span>
      <button type="button" class="redondo borde" aria-label={`Menos ${t.toLowerCase()}`} onClick={() => mueve(-0.5)}><Icono n="menos" w={2.5} /></button>
      <span class="cifra" aria-live="polite"><b>{v == null ? '–' : num(v, 1)}</b> {u}</span>
      <button type="button" class="redondo borde" aria-label={`Más ${t.toLowerCase()}`} onClick={() => mueve(0.5)}><Icono n="mas" w={2.5} /></button>
    </div>)
}

// ---------- Tu semana ----------
const signo = (n, u) => n === 0 ? 'Igual' : `${n > 0 ? '+' : '−'}${num(Math.abs(n), 1)} ${u}`
function titular(s, esta) {
  if (s.fiestas.length && s.kg?.dif != null && Math.abs(s.kg.dif) <= 0.5) return 'Te mantienes, que era la meta'
  const e = s.entrenos.n, meta = metaDe(s.l)
  if (e) return e >= meta ? 'Semana hecha' : `${e === 1 ? 'Uno' : mayus(enLetra(e))} de ${enLetra(meta)} entrenos`
  if (s.comida.enteros) return s.comida.enteros === 1 ? 'Un día con todo el plan' : `${mayus(enLetra(s.comida.enteros))} días con todo el plan`
  return esta ? 'Tu semana' : s.hay ? 'Semana sin entrenos' : 'Sin nada apuntado'
}
const fechas = (l, fin, forma = 'suelta') => l.slice(0, 7) === fin.slice(0, 7) ? `${+l.slice(8)} a ${di(fin, forma)}` : `${di(l, forma)} a ${di(fin, forma)}`
// Lo que se guarda como imagen: los entrenos, la mejor marca, la comida y lo que cambia. Ni peso ni medidas
async function guardarImagen(l, s) {
  const i = semanas.value[l]?.informe_estado === 'lista' ? semanas.value[l].informe : null, meta = metaDe(l), dd = deBarra(hechos.value, l), m = marcas(hechos.value).filter((x) => x.superadas && x.fecha >= l && x.fecha <= s.fin)[0], antes = m?.puntos.filter((x) => x.fecha < m.fecha).reduce((a, x) => Math.max(a, x.kg), 0)
  const filas = [m && [m.nombre, `${num(m.mejor - antes, 1)} más que tu mejor marca`, `${num(m.mejor, 1)} kg`], s.entrenos.n > 0 && ['Entreno', s.entrenos.n === 1 ? 'un día' : `${enLetra(s.entrenos.n)} días`, `${num(s.entrenos.min)} min`], s.comida.dePlan > 0 && ['Comida', 'días dentro de tu plan', `${s.comida.enteros} de ${s.comida.dePlan}`], i?.cambio && ['Lo que cambia', i.cambio.que, '']].filter(Boolean)
  const b = await imagenDeSemana({ titulo: titular(s, l === lunes(hoy())), fechas: fechas(l, s.fin, 'corta'), letras: dd.map((d) => d.letra), hechos: dd.map((d, k) => d.n ? k : -1).filter((k) => k >= 0), n: String(s.entrenos.n), de: `de ${meta}`, filas, noche: matchMedia('(prefers-color-scheme:dark)').matches }), nombre = `Aplomo, semana del ${di(l, 'suelta')}.png`, f = new File([b], nombre, { type: 'image/png' })
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }) } catch (e) { if (e.name !== 'AbortError') bajarArchivo(b, nombre) } } else { bajarArchivo(b, nombre); avisar('Imagen guardada') }
}
export function Semana({ desde }) {
  const este = lunes(hoy()), [l, setL] = useState(/^\d{4}-\d\d-\d\d$/.test(desde ?? '') && desde <= hoy() ? lunes(desde) : este), s = semanaDe(l), a = semanaDe(suma(l, -7)), esta = l === este, meta = metaDe(l), c = s.comida, h = s.hab, sem = !esta || new Date().getDay() === 0 ? semaforo(s) : null
  const antes = (hay, t) => hay ? `antes, ${t}` : '', dd = deBarra(hechos.value, l), hh = dd.map((d, i) => d.n ? i : -1).filter((i) => i >= 0)
  const filas = [
    s.entrenos.n > 0 && ['Entreno', s.entrenos.n === 1 ? 'Un día' : `${mayus(enLetra(s.entrenos.n))} días`, `${num(s.entrenos.min)} min`, antes(a.entrenos.n, num(a.entrenos.min))],
    s.paseos.n > 0 && ['Andar', s.paseos.n === 1 ? 'Un paseo' : `${mayus(enLetra(s.paseos.n))} paseos`, `${num(s.paseos.min)} min`, antes(a.paseos.n, num(a.paseos.min))],
    c.dePlan > 0 && ['Comida', 'Días dentro de tu plan', `${c.enteros} de ${c.dePlan}`, antes(a.comida.dePlan, a.comida.enteros)],
    s.fiestas.length > 0 && ['Días de fiesta', s.fiestas.map((x) => x.nombre).join(', '), s.fiestas.some((x) => x.fue) ? `${s.fiestas.filter((x) => x.fue === 'bien').length} de ${s.fiestas.length}` : num(s.fiestas.length), s.fiestas.some((x) => x.fue) ? 'con tus dos caprichos' : ''],
    c.sabidos > 0 && ['Calorías', c.sabidos === 1 ? 'De tu único día entero' : `De media, en tus ${c.sabidos} días enteros`, num(c.kcal), `de ${num(c.meta)}`],
    c.sabidos > 0 && ['Proteína', 'De media, al día', `${num(c.p)} g`, `de ${num(c.metaP)}`],
    s.antojos.n > 0 && ['Antojos', 'Los que has podido dejar pasar', `${s.antojos.bien} de ${s.antojos.n}`, antes(a.antojos.n, `${a.antojos.bien} de ${a.antojos.n}`)],
    s.kg && ['Peso', s.kg.media ? 'Tu media, frente a la semana anterior' : s.kg.desde ? `Desde el ${di(s.kg.desde, 'corta')}` : 'Tu primera medida', s.kg.dif == null ? `${num(s.kg.v, 1)} kg` : signo(s.kg.dif, 'kg'), s.kg.dif == null ? '' : `${num(s.kg.v, 1)} kg`],
    s.cintura && ['Cintura', s.cintura.desde ? `Desde el ${di(s.cintura.desde, 'corta')}` : 'Tu primera medida', s.cintura.dif == null ? `${num(s.cintura.v, 1)} cm` : signo(s.cintura.dif, 'cm'), s.cintura.dif == null ? '' : `${num(s.cintura.v, 1)} cm`],
    h.sueno != null && ['Sueño', 'De media, por noche', `${num(h.sueno, 1)} h`, antes(a.hab.sueno != null, num(a.hab.sueno ?? 0, 1))],
    h.pasos != null && ['Pasos', 'De media, al día', num(h.pasos), antes(a.hab.pasos != null, num(a.hab.pasos ?? 0))],
    h.agua != null && ['Agua', 'De media, al día', `${num(h.agua, 1)} L`, ''],
    (h.hambre != null || h.energia != null) && ['Hambre y energía', 'De media, del 1 al 5', [h.hambre, h.energia].map((n) => n == null ? '–' : num(n, 1)).join(' y '), ''],
  ].filter(Boolean), numeros = filas.length > 0 && <section><h2>En números</h2><ul class="filas">{filas.map(([t, d, v, m]) => <Fila key={t} t={t} d={d} b={v} s={m} />)}</ul></section>
  return (<>
    <Paginas t={fechas(l, s.fin)} dAtras="Semana anterior" dSigue="Semana siguiente" atras={l > primerLunes() && (() => setL(suma(l, -7)))} sigue={!esta && (() => setL(suma(l, 7)))} />
    <Cabecera titulo={sem ? sem.t : titular(s, esta)} />
    {sem && <><TresPlomadas l={sem.l.map(([t, n, u, mal]) => [t, n == null ? '–' : signo(n, u), n == null ? 'sin datos' : mal || 'a plomo', mal ? mal === 'sube' ? 1 : -1 : 0])} />
      {sem.porque.length ? sem.porque.map((t) => <p key={t}>{t}</p>) : <p class="gris">Cuando algo se va de su sitio, su plomada se inclina y te digo por qué.</p>}</>}
    <Gasto fin={esta ? hoy() : s.fin} calla={!esta && entre(s.fin, hoy()) > 7} />
    {sem && laRegla() && <ul class="filas"><Fila href="#/progreso/comida" t="Tu plan contra el picoteo" d={veredicto(laRegla())} /></ul>}
    {sem && <h2 class="titular">{titular({ ...s, fiestas: [] }, esta)}</h2>}
    <Esfera puntos={dd.map((d) => d.letra)} hechos={hh} reposo n={s.entrenos.n} de={`de ${meta}`} talla={330} dice={`Días entrenados: ${s.entrenos.n} de ${meta}${hh.length ? `. ${mayus(lista(hh.map((i) => di(dd[i].fecha, 'dia'))))}` : ''}`} />
    {s.hay ? <Informe l={l} s={s} esta={esta} key={l}>{numeros}</Informe> : <p>{esta ? 'Aquí se junta todo lo que apuntas: entreno, comida, antojos, cuerpo y descanso.' : 'Esa semana no apuntaste nada.'}</p>}
    <ul class="filas">{sem && hayCarta(l) && <Fila icono="carta" href={`#/progreso/carta/${l}`} t="Carta de tu entrenador" d="Tu semana, en un minuto" />}<Fila icono="barra" href="#/progreso/barra" t="Tu barra" d="Los kilos de lo que vas haciendo" /><Fila icono="progreso" href="#/progreso/antes" t="Tú, contra ti" d="Tus últimos 14 días, frente a los de hace un mes" /><Fila icono="luna" href="#/progreso/sueno" t="Banco de sueño" d="Lo que llevas dormido esta semana" /><Fila icono="pulso" href="#/progreso/aprendido" t="Lo que sé de ti" d="Lo que me dejas recordar y lo que veo" /><Fila icono="carta" href="#/progreso/mes" t="Repaso del mes" d="Para llevárselo a tu nutricionista" /></ul>
    {s.hay && <Boton tipo="borde" icono="bajar" onClick={() => guardarImagen(l, s).catch((e) => { console.error('imagen', e.message); avisar('No he podido hacer la imagen') })}>Guardar como imagen</Boton>}
  </>)
}
// Lo que gastas de verdad, con su margen. Hasta que sea de fiar, qué falta
function Gasto({ fin, calla }) {
  const g = gastoReal(fin), T = <h2 class="fino">Lo que gastas de verdad</h2>
  if (g.kcal) return <section class="banda gasto">{T}<p class="cifra-llana"><b>{num(g.kcal)}</b><span>kcal al día</span></p><Margen min={g.min} max={g.max} v={g.kcal} /><p class="gris">Entre {num(g.min)} y {num(g.max)}. Sale de tu peso y de lo que comes, sin fórmulas. No cambia tu plan: es para que lo sepas.</p></section>
  if (calla || g.pesos < 2) return null
  return <section class="banda gasto">{T}<p><b>Todavía no lo sé.</b> {g.raro ? 'Las cuentas no me cuadran: puede faltar algo por apuntar, o ser agua. Con más días se aclara.' : g.baila ? 'Tu peso baila mucho estos días. Sigue igual y te lo digo en cuanto se aclare.' : `Necesito tres semanas pesándote tres mañanas en cada una, y casi todos los días de comida enteros. Llevas ${g.pesos} pesadas y ${g.comida === 1 ? 'un día entero' : `${num(g.comida)} días enteros`}.`}</p></section>
}
// Lo que se propuso cambiar: sale en Hoy durante la semana siguiente
export function loQueCambia(f = hoy()) {
  if (ocupa(f)) return null // un solo frente cada vez
  const w = [lunes(f), suma(lunes(f), -7)].map((l) => semanas.value[l]).find((x) => x?.resumen?.puesto && x.informe?.cambio && entre(x.resumen.puesto, f) < 7)
  return w ? { que: w.informe.cambio.que, l: w.lunes } : null
}
// Lo hecho, con su aviso de salud si lo hay; una sola cosa que cambiar; los números y, al final, el texto entero
function Informe({ children, ...p }) {
  const i = semanas.value[p.l]?.informe_estado === 'lista' && !pensando(semanas.value[p.l], 'informe', 'semana')
  return i ? <DeLaIA {...p}>{children}</DeLaIA> : <><DeLaIA {...p} />{(!p.esta || new Date().getDay() === 0) && !(semanas.value[p.l] && pensando(semanas.value[p.l], 'informe', 'semana')) && entre(p.s.fin, hoy()) <= 10 && <DeLaSemana l={p.l} />}{children}</>
}
function DeLaIA({ l, s, esta, children }) {
  const w = semanas.value[l], i = w?.informe_estado === 'lista' ? w.informe : null, va = !!w && pensando(w, 'informe', 'semana'), clave = ia.value?.clave, bastan = s.entrenos.n > 0 || s.comida.apuntados >= 3 || s.cerrados >= 3
  const yaToca = !esta || (new Date().getDay() === 0 && new Date().getHours() >= 20), pide = () => { const r = resumenDe(l); return pedirSemana(l, { ...r.resumen, dias: r.dias }) }
  // El de la semana que acaba de terminar se escribe solo, la primera vez que la abres
  useEffect(() => { if (!esta && !w?.informe_estado && clave && bastan && entre(s.fin, hoy()) <= 10) pide() }, [clave, bastan])
  if (va) return <Espera><b>Leyendo tu semana.</b>Tardo menos de un minuto; puedes seguir a lo tuyo.</Espera>
  if (i) return (<div class="informe">
    <ul class="hechas">{(i.bien ?? []).map((x, n) => <li key={n}><Marca /><span>{x}</span></li>)}</ul>
    {i.aviso && <Aviso tono="ojo" icono="ojo">{i.aviso}</Aviso>}
    {i.cambio && !(entre(s.fin, hoy()) <= 7 && ocupa()) && <section class="banda"><h3>Una sola cosa que cambiar</h3><h2 class="titular">{i.cambio.que}</h2><p>{i.cambio.como}</p>
      {w.resumen?.puesto ? <p class="nota hecho"><Icono n="bien" t={20} />Puesto: lo tienes en Hoy</p> : entre(s.fin, hoy()) <= 7 && <Boton onClick={() => { guardar('semanas', { id: w.id, lunes: l, resumen: { ...w.resumen, puesto: hoy() } }); avisar('Puesto. Te lo recuerdo en Hoy toda la semana.') }}>Ponerlo en mi semana</Boton>}</section>}
    {children}
    <section><h2>{i.titular}</h2>
      {i.frena && <><h3>Lo que te frena</h3><p>{i.frena}</p></>}
      <h3>Entreno</h3><p>{i.entreno}</p><h3>Comida</h3><p>{i.comida}</p></section>
    {i.recuerda && <Recuerda l={l} dice={i.recuerda} />}
    {clave && entre(s.fin, hoy()) <= 10 && <Boton tipo="texto" onClick={pide}>Escribirlo otra vez con lo último</Boton>}
  </div>)
  if (w?.informe_estado === 'error') return <Aviso tono="ojo" icono="ojo" accion={['tope', 'reserva'].includes(w.informe_error) ? null : 'Volver a intentarlo'} hacer={pide}>{MAL_IA[w.informe_error] ?? MAL_IA.fallo}</Aviso>
  if (!yaToca) return <p class="gris">El domingo por la noche te escribo aquí el informe: qué ha ido bien, qué te frena y una sola cosa que cambiar.</p>
  if (!bastan) return <p class="gris">Con 3 días de comida apuntados o un entreno, te escribo aquí el informe de la semana.</p>
  if (ia.value && !clave) return <p class="gris">Cuando la IA tenga su clave, aquí te digo qué ha ido bien, qué te frena y qué cambiar.</p>
  return <Boton tipo="borde" onClick={pide}>Escribir el informe de la semana</Boton>
}

// Una costumbre que ha visto. No se guarda nada hasta que dices que sí
function Recuerda({ l, dice }) {
  const x = contestado(l)
  if (x) return x.si ? <ul class="filas"><Fila icono="bien" href="#/progreso/aprendido" t="Guardado" d="Lo tienes en «Lo que sé de ti»" /></ul> : null
  if (lleno()) return null
  return (<section class="banda"><h3>¿Me lo guardo?</h3><h2 class="titular">{dice}</h2><p>Si es verdad, lo tendré en cuenta en mis consejos. Lo borras cuando quieras.</p>
    <div class="dos"><Boton onClick={() => { apunta(dice, true, l); avisar('Guardado') }}>Sí, guárdalo</Boton><Boton tipo="borde" onClick={() => { apunta(dice, false, l); avisar('No lo guardo ni te lo vuelvo a proponer') }}>No</Boton></div></section>)
}

// ---------- La comida, en Progreso ----------
const VECES = (n) => n === 1 ? 'Una vez' : `${n} veces`
export function DeComida() {
  const h = hoy(), q = Array.from({ length: 14 }, (_, i) => { const f = suma(h, i - 13); return { f, c: comido(f) } }), con = q.filter((x) => x.c), hoyC = q.at(-1).c, cuentan = con.filter((x) => !x.c.suelto && (x.f !== h || x.c.entero)), ent = cuentan.filter((x) => x.c.plan)
  const dd = Object.values(dias.value).filter((d) => entre(d.fecha, h) < 60 && d.fecha <= h), horas = {}, ex = {}, an = dd.flatMap((d) => d.antojos ?? []), pasan = an.filter((a) => a.fin && a.fin !== 'comi').length
  // Los tramos son de dos horas y casan con los de tu frase, si la hay: los mismos números arriba y abajo
  const pr = propone(), suya = laRegla()?.h ?? pr.h, mia = suya ? parseInt(suya, 10) : null, par = (mia ?? 0) % 2
  for (const a of an) { const k = Math.floor((parseInt(a.h, 10) - par) / 2) * 2 + par; horas[k] = (horas[k] ?? 0) + 1 }
  for (const d of dd) for (const x of d.extras ?? []) { const e = (ex[x.n] ??= { n: x.n, v: 0, kcal: 0 }); e.v++; e.kcal += x.kcal }
  const tarde = Object.fromEntries(Object.entries(horas).filter(([k]) => +k >= 12 - par && !(+k === 11 && horas[23]))), top = Object.entries(horas).sort((a, b) => b[1] - a[1])[0], hora = mia ?? (top && top[1] > 1 ? +top[0] : null), le = Object.values(ex).sort((a, b) => b.kcal - a.kcal).slice(0, 5)
  if (!con.length && !an.length && !le.length) return <div class="junto poco"><Cabecera titulo="Tu comida" /><p>Marca tus comidas en Comida y aquí verás los días que cumples, a qué hora llegan los antojos y qué se cuela más.</p></div>
  return (<>
    <Regla hay={an.length > 0} />
    <div class="junto poco"><Cabecera titulo={cuentan.length ? `${ent.length} de ${cuentan.length} ${cuentan.length === 1 ? 'día' : 'días'} con todo el plan` : 'Aún sin un día entero'} />
      <p class="gris">{hoyC && !hoyC.entero && hoyC.faltan.length ? `Hoy aún no cuenta: te ${hoyC.faltan.length === 1 ? 'falta' : 'faltan'} ${lista(hoyC.faltan.map(conArticulo))}.` : 'De los que has apuntado en los 14 últimos días.'}</p></div>
    {con.length > 0 && <Catorce q={q} h={h} />}
    {an.length > 0 && <section><div class="junto poco"><h2 class="titular">A qué hora llegan los antojos</h2>{hora != null && !laRegla() && pr.falta && <p>De {hora} a {hora + 2} es tu hora. Come algo de tu plan un rato antes.</p>}</div>
      {Object.keys(tarde).length > 0 && <EsferaHoras tramos={tarde} toca={hora} dice={`Antojos por hora: ${Object.entries(tarde).map(([k, n]) => `de ${k} a ${+k + 2}, ${n}`).join('; ')}`} />}
      <p class="gris centrado">{an.length === 1 ? 'Uno' : mayus(enLetra(an.length))} en los últimos {plazo(h)} días. {pasan ? `Has dejado pasar ${pasan === 1 ? 'uno' : enLetra(pasan)}.` : ''}</p></section>}
    {le.length > 0 && <section><h2>Lo que más se cuela</h2><ul class="filas">{le.map((x) => <Fila key={x.n} t={mayus(x.n)} d={VECES(x.v)} b={`${num(x.kcal)} kcal`} />)}</ul></section>}
  </>)
}
// Los 14 últimos días: lo del plan, lleno; lo de fuera, rayado; hoy, solo el borde
function Catorce({ q, h }) {
  const H = 190, k = H / (Math.max(1, ...q.map(({ c }) => c ? Math.max(c.kcal + c.deFiesta, c.meta) : 0)) * 1.12), ult = q.findLast((x) => x.c)?.c.meta ?? 0
  let meta = q.find((x) => x.c)?.c.meta ?? ult; const metas = q.map(({ c }) => (meta = c?.meta || meta))
  const linea = metas.map((m, i) => { const y = (H - m * k).toFixed(1); return i && metas[i - 1] === m ? '' : `${i ? `H${i * 25}V${y}` : `M0 ${y}`}` }).join('') + 'H352'
  // Lo que no se cuenta: la comida de la fiesta o lo que falta hasta el plan si fue libre
  const sinContar = (c) => !c ? 0 : c.fiesta ? c.deFiesta || Math.max(0, c.meta - c.kcal) : c.libre ? Math.max(0, c.meta - c.kcal + c.fuera) : 0
  return (<figure class="junto"><figcaption class="solo-voz">Tus 14 últimos días, frente a tu plan</figcaption>
    <svg class="catorce" viewBox={`0 0 352 ${H + 32}`} aria-hidden="true"><defs><pattern id="raya" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="f-fondo" /><rect width="2.5" height="6" class="f-tinta" /></pattern></defs>
      {q.map(({ f, c }, i) => { const x = i * 25 + 2, dentro = c ? (c.kcal - c.fuera) * k : 0, y = H - dentro, fuera = c ? c.fuera * k : 0, sin = sinContar(c) * k; return <g key={f}>
        {dentro > 0 && (f === h ? <rect x={x + 1} y={y + 1} width="18" height={Math.max(2, dentro - 2)} rx="4" class="f-nada s-tinta" stroke-width="2" /> : <rect x={x} y={y} width="20" height={dentro} rx="4" class="f-tinta" />)}
        {fuera > 0 && <rect x={x + 1} y={y - fuera - 2} width="18" height={Math.max(4, fuera)} rx="4" fill="url(#raya)" stroke="var(--tinta)" stroke-width="2" />}
        {sin > 0 && <rect x={x + 1} y={y - fuera - sin - 2} width="18" height={Math.max(4, sin)} rx="4" class="s-gris" stroke-width="2" stroke-dasharray="4 4" />}
        <text x={x + 10} y={H + 24} text-anchor="middle" font-size="16" style={{ fontWeight: f === h ? 700 : 500 }} class={f === h ? 'f-tinta' : 'f-gris'}>{'DLMXJVS'[new Date(f + 'T12:00').getDay()]}</text></g> })}
      <path d={linea} class="s-del-fondo" stroke-width="7" /><path d={linea} class="s-tinta" stroke-width="3" stroke-dasharray="8 5" /></svg>
    <ol class="solo-voz">{q.map(({ f, c }) => <li key={f}>{di(f)}: {c ? `${num(c.kcal)} de ${num(c.meta)} kcal${c.fuera ? `, ${num(c.fuera)} fuera del plan` : ''}${c.fiesta ? `, ${c.fiesta.nombre}` : c.suelto ? ', con el resto del día libre' : c.libre ? ', con una comida libre' : ''}` : 'sin apuntar'}</li>)}</ol>
    <p class="leyenda" aria-hidden="true"><span><i class="m-plan" />En tu plan</span><span><i class="m-fuera" />Fuera</span><span><i class="m-meta" />Lo que pide tu plan</span>{q.some((x) => sinContar(x.c) > 0) && <span><i class="m-fiesta" />Sin contar</span>}</p></figure>)
}
export { cerrado }
