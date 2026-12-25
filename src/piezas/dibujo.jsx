// El dibujo de cada ejercicio: se mueve, se para, y con tres claves. Si el nombre vale para varios, los enseña y eliges el tuyo
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Boton, Hoja, Icono } from './basicas.jsx'
import { D, MOTIVOS, cualEs, elige, estaMal, noEsta, trae } from '../lib/ejercicio.js'
import { ejercicios } from '../lib/calculo.js'
import { porElegir } from '../lib/tabla.js'
import { avisar } from '../lib/datos.js'
import { enLetra, minus } from '../lib/fechas.js'

const calma = () => matchMedia('(prefers-reduced-motion:reduce)').matches
const E = (k) => D.value.EJERCICIOS[k]
// Uno quieto, por el momento que mejor se reconoce
const Quieto = ({ k, t }) => <svg class="dj" viewBox={D.value.marco(k)} aria-hidden="true" dangerouslySetInnerHTML={{ __html: D.value.dentro(k, t ?? E(k).poses[1]) }} />
// Se mueve solo mientras se ve, y nunca si el móvil pide menos movimiento
function Mueve({ k, va, alPaso }) {
  const ref = useRef(), t = useRef(E(k).poses[va ? 0 : 1])
  useLayoutEffect(() => { ref.current.innerHTML = D.value.dentro(k, t.current); alPaso?.(D.value.claveEn(k, t.current)) }, [k])
  useEffect(() => {
    if (!va) return
    let id = 0, antes = 0, ve = true, paso = null
    const ojo = new IntersectionObserver(([e]) => { ve = e.isIntersecting }); ojo.observe(ref.current)
    const anda = (n) => { const d = antes ? Math.min(60, n - antes) / 1000 : 0; antes = n; if (ve && ref.current) { t.current = (t.current + d / E(k).dura) % 1; ref.current.innerHTML = D.value.dentro(k, t.current); const c = D.value.claveEn(k, t.current); if (c !== paso) { paso = c; alPaso?.(c) } } id = requestAnimationFrame(anda) }
    id = requestAnimationFrame(anda); return () => { cancelAnimationFrame(id); ojo.disconnect() }
  }, [k, va])
  return <svg ref={ref} class="dj" viewBox={D.value.marco(k)} role="img" aria-label={E(k).voz} />
}
const Para = ({ va, alCambiar }) => <button type="button" class="redondo para" aria-label={va ? 'Parar el dibujo' : 'Mover el dibujo'} onClick={() => alCambiar(!va)}><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={va ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'} /></svg></button>
// Junto al ejercicio de ahora: el dibujo pequeño y el camino a sus claves
export function DibujoDeAhora({ x, alAbrir }) {
  const [va, setVa] = useState(() => !calma()); useEffect(() => { trae() }, [])
  const r = cualEs(x); if (!r) return <div class="de-ahora espera-dj" aria-hidden="true" />
  if (r.falta) return null
  if (!r.clave) return <button type="button" class="cual" onClick={() => alAbrir(x)}><i aria-hidden="true">?</i><span><b>{r.opciones.length > 1 ? '¿Cuál es el tuyo?' : r.opciones.length ? '¿Es este?' : 'Aún sin dibujo'}</b><small>{r.opciones.length > 1 ? `Puede ser ${enLetra(r.opciones.length)}. Elige una vez y lo recuerdo.` : r.opciones.length ? 'Míralo y lo recuerdo.' : 'Búscalo en dos toques.'}</small></span><Icono n="sigue" t={20} /></button>
  return <div class="de-ahora"><div class="tela"><Mueve k={r.clave} va={va} /></div><div class="lado"><button type="button" class="enlace" aria-label={`Cómo se hace: ${x.nombre}`} onClick={() => alAbrir(x)}>Cómo se hace</button><Para va={va} alCambiar={setVa} /></div></div>
}
// En grande, con las tres claves: la que toca en cada momento se enciende
function Ficha({ k }) {
  const quieta = calma(), [va, setVa] = useState(!quieta), [c, setC] = useState(null), v = E(k), doble = quieta && !va
  return <><div class={`tela grande ${doble ? 'doble' : ''}`}>{doble ? <span role="img" aria-label={v.voz}>{v.poses.map((t) => <Quieto key={t} k={k} t={t} />)}</span> : <Mueve k={k} va={va} alPaso={setC} />}<Para va={va} alCambiar={setVa} /></div>
    <ol class="claves">{v.claves.map((t, i) => <li key={i} class={doble || c === i ? 'ya' : ''}>{t[0]}</li>)}</ol>{v.aviso && <p class="con-ojo fijo"><Icono n="ojo" t={20} />{v.aviso}</p>}</>
}
const Opciones = ({ l, ahora, alElegir }) => <ul class="dibujos">{l.map((o) => <li key={o.clave}><button type="button" aria-pressed={ahora ? o.clave === ahora : undefined} onClick={() => alElegir(o.clave)}><Quieto k={o.clave} /><b>{E(o.clave).nombre}</b>{o.nota && <span>{o.nota}</span>}</button></li>)}</ul>
const Toques = ({ l, alElegir }) => <div class="toques">{l.map(([k, t]) => <Boton key={k} tipo="borde" onClick={() => alElegir(k)}>{t}</Boton>)}</div>
// Todo lo del dibujo de un ejercicio, en una sola hoja
export function HojaDibujo({ x, alCerrar }) {
  const [paso, setPaso] = useState(null), [zona, setZona] = useState(null), [cosa, setCosa] = useState(null)
  useEffect(() => { setPaso(null); if (x) trae() }, [x?.k, x?.nombre])
  const r = x && cualEs(x), va = paso ?? (r?.clave ? 'ver' : r?.opciones.length ? 'elige' : 'zona'), m = D.value
  const pon = async (c) => { await elige(x, c); setPaso('ver') }
  const T = !r ? 'Un momento…' : { ver: () => x.nombre, elige: () => r.pregunta, cambia: () => m.familia(r.clave).pregunta, zona: () => '¿Qué trabajas?', cosa: () => '¿Qué usas?', halla: () => '¿Es alguno de estos?', mal: () => '¿Qué le pasa?' }[va]?.() || '¿Cuál es el tuyo?'
  const V = {
    ver: () => <><Ficha k={r.clave} key={r.clave} />{E(r.clave).nombre.toLowerCase() !== x.nombre.toLowerCase() && <p class="gris">Dibujo: {minus(E(r.clave).nombre)}.</p>}<div class="junto poco"><Boton tipo="borde" onClick={() => setPaso('cambia')}>No es este: cambiarlo</Boton><Boton tipo="texto medio-c" onClick={() => setPaso('mal')}>Es este, pero está mal dibujado</Boton></div></>,
    elige: () => <><p>En tu tabla pone «{x.nombre}». Toca el que haces tú.</p><Opciones l={r.opciones} alElegir={pon} /><Boton tipo="texto medio-c" onClick={() => setPaso('zona')}>No está el mío</Boton></>,
    cambia: () => <><p>Ahora sale {minus(E(r.clave).nombre)}. Toca el que haces tú.</p><Opciones l={m.familia(r.clave).opciones} ahora={r.clave} alElegir={pon} /><Boton tipo="texto medio-c" onClick={() => setPaso('zona')}>No está el mío</Boton></>,
    zona: () => <><p>«{x.nombre}». En dos toques lo buscamos, aunque no sepas cómo se llama.</p><Toques l={Object.entries(m.ZONAS)} alElegir={(z) => { setZona(z); setPaso('cosa') }} /></>,
    cosa: () => <><p>{m.ZONAS[zona]}.</p><Toques l={[...m.cosasDe(zona).map((c) => [c, m.COSAS[c]]), ['', 'No lo sé']]} alElegir={(c) => { setCosa(c); setPaso('halla') }} /></>,
    halla: () => <><p>{m.ZONAS[zona]}{cosa === 'nada' ? ', sin material' : cosa && cosa !== 'otra' && `, con ${m.COSAS[cosa].toLowerCase()}`}. Toca el tuyo.</p><Opciones l={m.encuentra({ zona, cosa: cosa || undefined }).map((clave) => ({ clave }))} alElegir={pon} /><div class="junto poco"><Boton tipo="borde" onClick={async () => { await noEsta(x, zona, cosa); alCerrar(); avisar('Apuntado. Puedes entrenarlo igual') }}>Sigue sin estar</Boton><Boton tipo="texto medio-c" onClick={() => setPaso('zona')}>Volver a buscar</Boton></div></>,
    mal: () => <><p>{E(r.clave).nombre}. Con un toque basta.</p><Toques l={MOTIVOS} alElegir={async (k) => { await estaMal(x, r.clave, k); alCerrar(); avisar('Gracias. Lo revisamos') }} /></>,
  }
  return <Hoja titulo={T} abierta={!!x} alCerrar={alCerrar}>{x && (r ? <div class="junto" key={va}>{V[va]()}</div> : <p>Traigo los dibujos. La primera vez hace falta cobertura.</p>)}</Hoja>
}
// Todos los de la tabla, cada uno una vez: antes de entrenar, para mirarlos o elegir los que valen para varios
const unicos = (e) => ejercicios(e).filter((x) => !porElegir(x)).filter((x, i, l) => l.findIndex((y) => y.nombre.toLowerCase() === x.nombre.toLowerCase()) === i)
export function DibujosDeLaTabla({ e }) {
  const [abierta, setAbierta] = useState(false), [x, setX] = useState(null), l = unicos(e); useEffect(() => { if (l.length) trae() }, [l.length > 0])
  if (!l.length || !D.value) return null
  const dudas = l.filter((y) => { const r = cualEs(y); return !r.clave && r.opciones.length > 0 }).length
  return <><ul class="filas"><li><button type="button" onClick={() => setAbierta(true)}><Icono n="barra" /><span class="que"><b>Cómo se hace cada uno</b><small>{dudas ? `${dudas === 1 ? 'Uno puede' : `${enLetra(dudas).replace(/^./, (c) => c.toUpperCase())} pueden`} ser varios: elige el tuyo. Puedes entrenar igual.` : 'Su dibujo y tres claves.'}</small></span><span class="signo"><Icono n="sigue" t={20} /></span></button></li></ul>
    <Hoja titulo="Cómo se hace cada uno" abierta={abierta} alCerrar={() => setAbierta(false)}>{abierta && <ul class="filas lista-dj">{l.map((y) => { const r = cualEs(y); return <li key={y.k}><button type="button" onClick={() => setX(y)}><span class="mini" aria-hidden="true">{r.clave ? <Quieto k={r.clave} /> : r.falta ? '–' : '?'}</span><span class="que"><b>{y.nombre}</b><small>{r.clave ? E(r.clave).nombre : r.falta ? 'Sin dibujo por ahora' : r.opciones.length ? '¿Cuál es el tuyo?' : 'Búscalo en dos toques'}</small></span><span class="signo"><Icono n="sigue" t={20} /></span></button></li> })}</ul>}</Hoja>
    <HojaDibujo x={x} alCerrar={() => setX(null)} /></>
}
