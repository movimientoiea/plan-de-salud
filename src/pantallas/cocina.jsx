// Cocinar lo que toca: «Cómo se prepara», con un solo reloj para todo el plato; la tanda de la semana; lo de mañana; y qué quiere decir cada número
import { useEffect, useRef, useState } from 'preact/hooks'
import { Boton, Cabecera, Fichas, Fila, Hoja, Icono, ir, useReloj } from '../piezas/basicas.jsx'
import { EsferaDia, Marca } from '../piezas/marca.jsx'
import { FICHAS, PICA, receta } from '../lib/cocina.js'
import { GRUPOS, TEXTOS, texto } from '../lib/estudio.js'
import { avisar } from '../lib/datos.js'
import { busca, deAlimento } from '../lib/alimentos.js'
import { di, enLetra, hoy, lista, mayus, minus, num } from '../lib/fechas.js'
import { laMesa } from '../lib/mesa.js'
import { enFicha, laTanda, mananaVista, marcaTanda, olvidaManana, paraManana, tandaHecha, tieneBase, verManana } from '../lib/tanda.js'
import { conArticulo, cuentas, limpio, marcaHecha, quePlato } from './comida.jsx'

// ---------- Lo que recuerda este móvil ----------
// El sabor que te gustó para cada cosa y el aparato que prefieres. Nada de esto sube a la nube
const lee = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const GUSTOS = 'plan-cocina-gustos', MARCHA = 'plan-cocina'
const gustos = () => ({ sabor: {}, con: {}, ...lee(GUSTOS) })
const guardaGustos = (c) => localStorage.setItem(GUSTOS, JSON.stringify({ ...gustos(), ...c }))
// Lo que está al fuego: { f, c, modo, sabor, t, desde }. «t» son los minutos ya contados; «desde», cuándo se puso el reloj
const enMarcha = () => { const x = lee(MARCHA); return x?.f === hoy() ? x : null }
const guardaMarcha = (x) => x ? localStorage.setItem(MARCHA, JSON.stringify({ f: hoy(), ...x })) : localStorage.removeItem(MARCHA)

// La receta de una comida de hoy, con lo que recuerda
export function recetaDe(al, o = {}) {
  const g = gustos(), l = enFicha(al), r = receta(l, { ...o, con: g.con, sabor: o.sabor }), fam = r.sabe
  return !o.sabor && g.sabor[fam] ? receta(l, { ...o, con: g.con, sabor: g.sabor[fam] }) : r
}
const modoDe = (c) => laMesa()[0]?.l.find((x) => x.nombre === c.nombre)?.sala ? 'taper' : tieneBase(c.al) ? 'base' : 'cero'
const APARATO = (x) => x === 'En frío' ? 'en frío' : minus(x)
const EN = (x) => ({ 'Air fryer': 'la air fryer', Horno: 'el horno', 'Sartén': 'la sartén', Cazo: 'un cazo' })[x] ?? APARATO(x)
const resumen = (r) => `${r.total} minutos, ${r.tuyo >= r.total ? 'todos tuyos' : `${r.tuyo} tuyos`}${r.aparatos.length ? `. ${mayus(lista(r.aparatos.map(APARATO)))}` : ''}`

// ---------- La fila dentro de la comida ----------
export function ComoSePrepara({ c }) {
  if (c.libre || !c.al.length) return null
  const r = recetaDe(c.al, { modo: modoDe(c) }); if (!r.pasos.length) return null
  return <ul class="filas se-prepara"><Fila href={`#/comida/cocina/${encodeURIComponent(c.nombre)}`} t="Cómo se prepara" d={resumen(r)} /></ul>
}

// ---------- La receta ----------
const donde = (p) => `${p.ap}${p.g ? ` a ${p.g} °C` : ''}`, rango = (p) => p.rango[0] === p.rango[1] ? `${p.min} min` : `${p.rango[0]} a ${p.rango[1]} min`
const otros = (p) => FICHAS.find((f) => f.id === p.id)?.modos.filter((m) => m.ap !== p.ap && !['En frío', 'Microondas'].includes(m.ap)).map((m) => m.ap).slice(0, 2) ?? []
export function Cocina({ comida }) {
  const c = cuentas(hoy()).comidas.find((x) => x.nombre === comida), [marcha, setMarcha] = useState(() => { const x = enMarcha(); return x?.c === comida ? x : null }), [modo, setModo] = useState(() => marcha?.modo ?? (c ? modoDe(c) : 'cero')), [sabor, setSabor] = useState(marcha?.sabor ?? null), [, otraVez] = useState(0)
  if (!c || !c.al.length) return <main class="pantalla"><Cabecera titulo="Cómo se prepara" atras="/comida" /><p>Esa comida no está en tu día de hoy.</p></main>
  const r = recetaDe(c.al, { modo, sabor }), pon = (x) => { guardaMarcha(x && { c: comida, modo, sabor, ...x }); setMarcha(x && { c: comida, modo, sabor, ...x }) }
  if (marcha) return <Fuegos c={c} r={r} x={marcha} pon={pon} />
  const s = r.sabor, fs = r.partes.map((p) => FICHAS.find((f) => f.id === p.id)), ppal = fs.find((f) => f.dentro) ?? fs[0], barras = r.pasos.filter((p) => p.ap || p.mano)
  const cambia = (id, ap) => { guardaGustos({ con: { ...gustos().con, [id]: ap } }); otraVez((n) => n + 1); avisar(`La próxima vez, también en ${EN(ap)}`) }
  return (<main class="pantalla cocina">
    <Cabecera titulo="Cómo se prepara" atras="/comida" /><p>{quePlato({ alimentos: c.al })}</p>
    {(r.aparatos.length > 0 || modo !== 'cero') && <Fichas clase="partes" etiqueta="Cómo lo haces hoy" opciones={[['cero', 'Desde cero'], ['base', 'Base hecha'], ['taper', 'Táper']]} valor={modo} alCambiar={setModo} />}
    <dl class="tres-datos"><div><dt>Listo en</dt><dd><b>{r.total}</b>minutos</dd></div><div><dt>Tuyos</dt><dd><b>{r.tuyo}</b>minutos</dd></div><div><dt>Aparatos</dt><dd><b>{r.aparatos.length}</b>{r.aparatos.length ? r.aparatos.map(APARATO).join(', ') : 'en frío'}</dd></div></dl>
    <Boton icono="reloj" onClick={() => pon({ t: 0, desde: null })}>{r.aparatos.length ? 'Empezar a cocinar' : 'Prepararlo'}</Boton>
    {r.taper && <section class="banda"><h2>Para llevar</h2><ul class="llano">{r.taper.map((x) => <li key={x}>{x}</li>)}</ul></section>}
    {barras.length > 1 && <section><h2>Cuándo va cada cosa</h2><ul class="cuando-va">{barras.map((p, i) => { const a = Math.min(97, p.en / r.total * 100), w = Math.min(100 - a, Math.max(3, p.min / r.total * 100)); return <li key={i}><span>{p.t}</span><small>{p.ap ?? 'En frío'}, {p.min} min</small><i aria-hidden="true"><b class={p.mano ? 'frio' : ''} style={{ left: `${a}%`, width: `${w}%` }} /></i></li> })}</ul><p class="de-a" aria-hidden="true"><span>0</span><span>{r.total} min</span></p></section>}
    {s && <section><h2>Dale sabor</h2><Fichas etiqueta="Sabor" opciones={r.sabores.slice(0, 4).map((x) => [x.id, x.t])} valor={s.id} alCambiar={(id) => { setSabor(id); guardaGustos({ sabor: { ...gustos().sabor, [r.sabe]: id } }) }} /><p>{mayus(s.lleva.join('; '))}.</p><p class="nota">{PICA[s.pica]}. Suma unas {num(s.k)} kcal.</p></section>}
    <section><h2>Paso a paso</h2><ol class="receta">{r.pasos.map((p, i) => <li key={i}><time>{p.en}′</time><div><b>{p.t}</b>{p.ap && <small>{donde(p)}, {rango(p)}</small>}<p>{p.tx}</p>{p.ap && !p.hecho && otros(p).map((ap) => <button type="button" class="enlace" key={ap} onClick={() => cambia(p.id, ap)}>Hacerlo en {EN(ap)}</button>)}</div></li>)}</ol></section>
    {r.aceite && <section class="banda"><h2>El aceite, donde se nota</h2><p>Los {num(r.aceite.gr)} g de tu dieta van {r.aceite.donde}. Pésalos: a ojo se dobla sin querer.</p></section>}
    {ppal && <><section><h2>Sabrás que está</h2><p>{ppal.punto}{ppal.dentro ? ` Si tienes termómetro, ${ppal.dentro} °C dentro.` : ''}</p></section>
      <section><h2>El fallo de siempre</h2><p>{r.fallo ?? ppal.fallo}</p></section>
      <section><h2>Para la próxima</h2><p>{ppal.antes}</p><p class="nota">En la nevera: {minus(ppal.nevera)}.</p></section></>}
    {r.sin.length > 0 && <p><b>De {lista(r.sin.map((x) => minus(limpio(x))))} no tengo ficha.</b> Mira el envase.</p>}
    {r.notas.map((x) => <p class="nota" key={x}>{x}</p>)}
    <p class="nota">Los tiempos son para una ración y orientativos: manda el punto.</p></main>)
}

// ---------- Al fuego: un solo reloj ----------
const mmss = (x) => { const s = Math.max(0, Math.ceil(x * 60 - 1e-6)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
export function momento(r, t) {
  const cortes = [...new Set(r.pasos.flatMap((p) => [p.en, p.en + p.min]).concat(r.total))].filter((x) => x <= r.total).sort((a, b) => a - b)
  const des = cortes.filter((x) => x <= t + 1e-9).at(-1) ?? 0, prox = cortes.find((x) => x > t + 1e-9) ?? r.total, ya = r.pasos.filter((p) => p.en <= t + 1e-9), ult = Math.max(...ya.map((p) => p.en))
  return { des, prox, fin: t >= r.total - 1e-9, entra: ya.filter((p) => p.en === ult), sale: r.pasos.filter((p) => p.ap && des > 0 && Math.abs(p.en + p.min - des) < 1e-9), sigue: r.pasos.find((p) => p.en > t + 1e-9), van: ya.filter((p) => p.ap && p.en < ult && p.en + p.min > t + 1e-9) }
}
// El iPhone solo deja abrir el sonido con un toque, y lo cierra si sales de la app: se abre y se despierta en cada toque.
// En «playback» suena también con el móvil en silencio (iOS 17 o más). Solo mientras pita, para no parar tu música todo el rato
let audio
const suena = () => audio?.state === 'running', sesion = (t) => { try { if (navigator.audioSession) navigator.audioSession.type = t } catch { /* no lo tiene */ } }
const abre = async () => { try { audio ??= new (window.AudioContext ?? window.webkitAudioContext)(); if (!suena()) await audio.resume() } catch { /* sin sonido */ } return suena() }
const pita = async () => {
  navigator.vibrate?.([200, 100, 200]); if (!audio || !(suena() || await Promise.race([abre(), new Promise((r) => setTimeout(r, 400, false))]))) return
  sesion('playback'); setTimeout(sesion, 2000, 'auto')
  ;[.1, .5, .9].forEach((d) => { const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + d; o.type = 'triangle'; o.frequency.value = 880; g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.9, a + .01); g.gain.setValueAtTime(.9, a + .22); g.gain.exponentialRampToValueAtTime(.0001, a + .3); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .31) })
}
function Fuegos({ c, r, x, pon }) {
  useReloj(500)
  useEffect(() => { const f = () => abre(), v = () => { if (!document.hidden && audio) abre() }; document.addEventListener('click', f); document.addEventListener('visibilitychange', v); return () => { document.removeEventListener('click', f); document.removeEventListener('visibilitychange', v) } }, [])
  const t = Math.min(r.total, x.t + (x.desde ? (Date.now() - x.desde) / 6e4 : 0)), m = momento(r, t), antes = useRef(m.des)
  // Que la pantalla no se apague con algo al fuego. Safari solo lo concede tras un toque: si la app se ha recargado, se pide otra vez al primero
  useEffect(() => {
    if (!x.desde || m.fin) return
    let l, vivo = true, van = false
    const pide = () => { if (document.hidden || van || (l && !l.released) || !navigator.wakeLock) return; van = true; navigator.wakeLock.request('screen').then((y) => { if (vivo) l = y; else y.release() }).catch(() => {}).finally(() => { van = false }) }
    pide(); document.addEventListener('visibilitychange', pide); document.addEventListener('click', pide)
    return () => { vivo = false; document.removeEventListener('visibilitychange', pide); document.removeEventListener('click', pide); l?.release().catch(() => {}) }
  }, [!!x.desde, m.fin])
  useEffect(() => { if (m.des > antes.current && x.desde) pita(); antes.current = m.des }, [m.des])
  const sale = () => { pon(null); ir('/comida') }, hecha = async () => { const v = await marcaHecha(c); sale(); avisar(`${c.nombre}, hecha`, 'Deshacer', v) }
  if (m.fin) return (<main class="pantalla cocina"><Cabecera titulo="A la mesa" atras={() => pon(null)} />
    <EsferaDia n={<Icono n="bien" t={64} w={3} />} de="" reposo dice="Todo listo" talla={290} />
    <p class="titular centrado">{quePlato({ alimentos: c.al })}.</p>{r.postre && <p>{r.postre}</p>}
    {c.hecha ? <Boton tipo="tinta" onClick={sale}>Listo</Boton> : <><Boton icono="bien" onClick={hecha}>Hecha</Boton><Boton tipo="borde" onClick={sale}>Aún no me la he comido</Boton></>}</main>)
  const q = m.prox - t, corre = !!x.desde
  const reloj = () => { if (corre) return pon({ t, desde: null }); abre(); pon({ t, desde: Date.now() }) }
  return (<main class="pantalla cocina">
    <Cabecera titulo={lista(m.entra.map((p, i) => i ? minus(p.t) : p.t))} atras={() => pon(null)} dato={`${Math.floor(t)} de ${r.total} min`} />
    <EsferaDia n={mmss(q)} de={corre ? 'en marcha' : t ? 'en pausa' : 'sin empezar'} ang={q / Math.max(.01, m.prox - m.des) * 150} reposo={!corre} dice={`Quedan ${Math.ceil(q)} minutos para el siguiente paso`} talla={270} />
    <div class="ahora-va" role="status">{m.sale.length > 0 && <p class="fuerte">Saca {lista(m.sale.map((p) => minus(p.t)))}. {m.sale.map((p) => p.punto).join(' ')}</p>}
      {m.entra.map((p, i) => <p key={i}>{p.ap && <b>{donde(p)}. </b>}{p.tx}</p>)}</div>
    <p class="nota">{m.van.length > 0 && `Sigue al fuego: ${lista(m.van.map((p) => minus(p.t)))}. `}{m.sigue ? `Después: ${minus(m.sigue.t)}${m.sigue.ap ? `, en ${EN(m.sigue.ap)}` : ''}.` : 'Después, a la mesa.'}</p>
    <Boton tipo={corre ? 'borde' : 'lleno'} icono={corre ? undefined : 'reloj'} onClick={reloj}>{corre ? 'Parar el reloj' : t ? 'Seguir' : 'Poner el reloj'}</Boton>
    <Boton tipo={corre ? 'tinta' : 'borde'} onClick={() => pon({ t: m.prox, desde: corre ? Date.now() : null })}>Ya está, siguiente</Boton>
    {corre && !suena() && <Boton tipo="borde" icono="voz" onClick={abre}>Que vuelva a pitar</Boton>}
    <p class="nota">Pita en cada paso si la app está abierta. Con el móvil bloqueado no puede avisarte.</p></main>)
}

// ---------- La tanda de la semana ----------
const cuantos = (n) => `${n} ${n === 1 ? 'plato' : 'platos'}`
export const filaDeTanda = () => <Fila icono="nevera" href="#/comida/tanda" t="La tanda de la semana" d="Lo que puedes dejar hecho de una vez" />
export function Tanda() {
  const [, otraVez] = useState(0), t = laTanda(), toca = (k) => { marcaTanda(k); otraVez((n) => n + 1) }, quedan = t.l.filter((x) => !x.hecho), empezada = !!tandaHecha()
  if (!t.l.length) return <main class="pantalla"><Cabecera titulo="La tanda de la semana" atras="/comida" /><p>Con lo que toca estos días no hay nada que merezca la pena adelantar. Se hace todo al momento.</p><Boton tipo="borde" onClick={() => ir('/comida/mesa')}>Ver tu semana en la mesa</Boton></main>
  return (<main class="pantalla cocina"><Cabecera titulo="La tanda de la semana" atras="/comida" />
    <p>{!empezada ? 'Un rato hoy y el resto de días solo rematas. Sale de tu semana en la mesa.' : quedan.length ? `Empezada el ${di(t.f, 'dia')}. ${quedan.length === 1 ? 'Queda una cosa.' : `Quedan ${enLetra(quedan.length, true)} cosas.`}` : 'Todo hecho. Esas comidas ya se abren con la base puesta.'}</p>
    <dl class="tres-datos"><div><dt>En total</dt><dd><b>{t.total}</b>minutos</dd></div><div><dt>Tuyos</dt><dd><b>{t.tuyo}</b>minutos</dd></div><div><dt>Adelanta</dt><dd><b>{t.resuelve}</b>{t.resuelve === 1 ? 'comida' : 'comidas'}</dd></div></dl>
    <ul class="filas tanda">{t.l.map((x) => <Fila key={x.k} antes={<Marca si={x.hecho} />} signo={null} hacer={() => toca(x.k)} etiqueta={`${x.t}${x.hecho ? ', hecho' : ''}`} t={x.t} d={<>{x.ap}, {x.min} min{x.gr && x.k !== 'huevo' && x.k !== 'hoja' ? `, ${num(x.gr)} g` : ''}. Para {cuantos(x.platos)}, hasta el {di(x.hasta, 'dia')}. {x.d}{x.congela > 0 && <b> Congela {x.congela === 1 ? 'una ración' : `${enLetra(x.congela, true)} raciones`}: en la nevera no {x.congela === 1 ? 'llega' : 'llegan'}.</b>}</>} />)}</ul>
    {t.sabor && <section><h2>Un bote de especias</h2><p><b>{t.sabor.t}</b>, para {cuantos(t.sabor.veces)}: {minus(t.sabor.frase)}.</p></section>}
    <section class="banda"><h2>Una tanda no llega a siete días</h2><p>Lo cocinado aguanta tres o cuatro en la nevera; el arroz, uno. {t.otra ? `El ${di(t.otra.f, 'dia')}, mientras haces la cena, mete otra vez ${lista(t.otra.que)}.` : 'Lo demás, al congelador en raciones.'}</p>{t.otra && empezada && <p class="nota">Ese día te lo digo en Hoy.</p>}</section>
    <p class="nota">Enfría destapado y a la nevera antes de dos horas. El arroz, antes de una.</p></main>)
}

// ---------- Para mañana: lo que hay que sacar hoy ----------
export function avisoDeManana(h = new Date().getHours()) {
  if (h < 19 || mananaVista()) return null
  const x = paraManana(); if (!x) return null
  const n = x.saca.length, listo = () => { verManana(); avisar('Listo para mañana', 'Deshacer', olvidaManana) }
  return { k: 'manana', t: n ? 'Para mañana, a la nevera' : x.taper.length ? 'Mañana, táper' : 'Otra bandeja', d: n ? `Saca ${lista(x.saca.map((y) => minus(y.t.split(',')[0])))}` : 'Lo que conviene dejar hecho', v: <section class="medio manana"><h2>{n ? 'Para mañana, a la nevera' : x.taper.length ? 'Mañana, táper' : 'Otra bandeja al horno'}</h2>
    {n > 0 && <><p>Si lo tienes congelado, pásalo ahora y mañana no esperas.</p><ul class="filas">{x.saca.map((y) => <Fila key={y.k} t={y.t} d={y.d} />)}</ul></>}
    {x.taper.map((y) => <p key={y.c}><b>{mayus(conArticulo(y.c))}, en táper.</b> {quePlato({ alimentos: y.al })}.</p>)}
    {x.otra && <p><b>Otra bandeja al horno.</b> Lo del primer día ya no aguanta más: {lista(x.otra.que)}.</p>}
    <Boton tipo="tinta" onClick={listo}>Listo</Boton></section> }
}

// ---------- Qué quiere decir este número ----------
// De dónde sale, con tu plato o tu día de ejemplo
function deDonde(k, al) {
  const l = al.map((x) => [x, deAlimento(x)[k]]).filter((y) => y[1] > 0).sort((a, b) => b[1] - a[1]), total = l.reduce((s, y) => s + y[1], 0); if (!total) return null
  const n = [...new Set(l.slice(0, 2).map((y) => minus(limpio(busca(y[0].n)?.n ?? y[0].n).replace(/ \(.*?\)/, ''))))], pt = l[0][1] / total
  return pt >= .6 ? `Casi todo sale de ${n[0]}.` : `Lo que más pone: ${lista(n)}.`
}
export function Explica({ k, al, donde: d = 'En este plato', alCerrar }) {
  const x = k && texto(k), de = x && ['p', 'h', 'g', 'kcal'].includes(k) && al?.length ? deDonde(k, al) : null
  return (<Hoja titulo={x?.t ?? ''} abierta={!!x} alCerrar={alCerrar}>{x && <>
    {x.dice.map((p) => <p key={p}>{p}</p>)}{de && <section><h3>{d}</h3><p>{de}</p></section>}{x.f && <Fuente f={x.f} />}
    <Boton tipo="tinta" onClick={alCerrar}>Vale</Boton><Boton tipo="texto" onClick={() => { alCerrar(); ir('/comida/aprende') }}>Ver todas las explicaciones</Boton></>}</Hoja>)
}
const Fuente = ({ f }) => <p class="nota fuente">De dónde sale: <a class="enlace" href={f[1]} target="_blank" rel="noopener noreferrer">{f[0]}</a></p>
export function Aprende() {
  const [k, setK] = useState(null)
  return (<main class="pantalla"><Cabecera titulo="Qué quiere decir" atras="/comida" /><p>Lo justo para entender tu dieta. No la cambia: eso es cosa de tu nutricionista.</p>
    {GRUPOS.map(([g, t]) => <section key={g}><h2>{t}</h2><ul class="filas">{TEXTOS.filter((x) => x.g === g).map((x) => <Fila key={x.k} t={x.t} hacer={() => setK(x.k)} />)}</ul></section>)}
    <Hoja titulo={k ? texto(k).t : ''} abierta={!!k} alCerrar={() => setK(null)}>{k && <>{texto(k).dice.map((p) => <p key={p}>{p}</p>)}{texto(k).f && <Fuente f={texto(k).f} />}<Boton tipo="tinta" onClick={() => setK(null)}>Vale</Boton></>}</Hoja></main>)
}
