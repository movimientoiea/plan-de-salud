// La barra, el entrenador y «Tú, contra ti»
import { useEffect, useRef, useState } from 'preact/hooks'
import { Boton, Cabecera, Fichas, Fila, Icono, ir } from '../piezas/basicas.jsx'
import { Barra, EsferaDia, Marca } from '../piezas/marca.jsx'
import { contra } from '../lib/antes.js'
import { PREMIO, laBarra } from '../lib/barra.js'
import { carta, cartaDeHoy, frase, hayCarta } from '../lib/entrenador.js'
import { di, hoy, lunes, mayus, num, suma } from '../lib/fechas.js'

// ---------- Carga la barra ----------
const VISTO = 'plan-nivel'
// La primera vez no se celebra nada: se parte del nivel en el que estás
export function subeDeNivel() { const n = laBarra().nivel, v = Number(localStorage.getItem(VISTO)); if (!v) { localStorage.setItem(VISTO, n); return null } return n > v ? n : null }
export function LaBarra() {
  const b = laBarra(), [sube, setSube] = useState(subeDeNivel), h = b.hoy, reto = b.reto
  const elReto = reto && <Fila antes={<Marca si={reto.hecho} />} t={reto.t} d={reto.hecho ? 'El reto de esta semana, conseguido' : `El reto de esta semana: llevas ${reto.van} de ${reto.meta}`} b={`+${PREMIO.reto} kg`} />
  if (sube) return (<>
    <Cabecera titulo={`Nivel ${sube}`} atras="/hoy" />
    <EsferaDia n={sube} de="nivel" nivel={sube} reposo dice={`Has llegado al nivel ${sube}`} />
    <h2 class="titular">Has levantado {num(b.total)} kilos.</h2>
    <p>Cada uno sale de algo que has hecho. Desde hoy, tu disco lleva una marca más.</p>
    {elReto && <ul class="filas">{elReto}</ul>}
    <Boton onClick={() => { localStorage.setItem(VISTO, sube); setSube(null) }}>Empezar el nivel {sube}</Boton></>)
  return (<>
    <Cabecera titulo={`${num(b.carga)} kilos`} atras="/hoy" dato={`nivel ${b.nivel}`} />
    <Barra kg={b.carga} />
    <p><b>Te faltan {num(b.faltan)}</b> para llegar a 300 y subir al nivel {b.nivel + 1}.</p>
    <section><h2>Hoy, {h.suma ? `+${num(h.suma)} kilos` : 'por cargar'}</h2>
      {h.doble && <p>Ayer fue un día en blanco y has vuelto: hoy todo vale el doble.</p>}
      <ul class="filas">{h.l.filter((x) => x.k !== 'mas' || x.si).map((x) => <Fila key={x.k} antes={<Marca si={x.si} />} t={x.t} d={x.d} b={`+${x.kg * (h.doble ? 2 : 1)} kg`} etiqueta={`${x.t}, ${x.si ? 'hecho' : 'sin hacer'}`} />)}</ul></section>
    {(elReto || b.entera) && <section><h2>Esta semana</h2><ul class="filas">
      {elReto}
      {b.entera && <Fila antes={<Marca si={false} />} t="Semana entera" d={!b.premio ? 'Esta semana no suma, y no resta nada' : `Con dos días en blanco como mucho. Te ${b.comodines === 1 ? 'queda un comodín' : b.comodines ? 'quedan dos comodines' : 'has gastado los dos comodines'}`} b={`+${PREMIO.semana} kg`} />}</ul></section>}
    <p class="gris">Los kilos no se pierden nunca. Un exceso apuntado vale lo mismo que un día de plan. Llevas {num(b.total)} en total.</p></>)
}
export const FilaDeBarra = () => { const b = laBarra(); return <Fila icono="barra" href="#/progreso/barra" t="Tu barra" d={`Nivel ${b.nivel}. Hoy, ${b.hoy.suma ? `+${num(b.hoy.suma)} kilos` : 'por cargar'}`} b={`${num(b.carga)} kg`} /> }

// ---------- Un entrenador que te habla ----------
// La voz es la del propio móvil: no sale nada de aquí
export function Escuchar({ texto, tipo = 'borde' }) {
  const [habla, set] = useState(false), v = globalThis.speechSynthesis
  useEffect(() => () => v?.cancel(), [texto])
  if (!v) return null
  const lee = () => {
    if (habla) { v.cancel(); set(false); return }
    const u = new SpeechSynthesisUtterance(texto); u.lang = 'es-ES'; u.rate = .96
    const l = v.getVoices().filter((x) => /^es[-_]ES/i.test(x.lang)); if (l.length) u.voice = l.find((x) => /premium|enhanced|mejorada/i.test(x.name + x.voiceURI)) ?? l[0]
    u.onend = u.onerror = () => set(false); v.cancel(); v.speak(u); set(true)
  }
  return <Boton tipo={tipo} icono={habla ? 'cerrar' : 'voz'} onClick={lee}>{habla ? 'Parar' : 'Escuchar'}</Boton>
}
export function Entrenador() {
  const x = frase(); if (!x) return null
  return <section class="entrenador" aria-label="Tu entrenador"><small>Tu entrenador, {x.dice}</small><p class="titular">{x.t}</p><p>{x.d}</p><Escuchar texto={`${x.t} ${x.d}`} /></section>
}
export const FilaDeCarta = () => { const l = cartaDeHoy(); return l && <Fila icono="carta" href={`#/progreso/carta/${l}`} t="Carta de tu entrenador" d="Tu semana, en un minuto" /> }
export function Carta({ l: pide }) {
  const l = /^\d{4}-\d\d-\d\d$/.test(pide ?? '') && pide <= hoy() ? lunes(pide) : suma(lunes(hoy()), -7)
  if (!hayCarta(l)) return <><Cabecera titulo="Tu carta" atras="/progreso/semana" /><p>Esa semana no hay nada apuntado.</p></>
  const c = carta(l)
  return (<>
    <Cabecera titulo="Tu carta" atras={`/progreso/semana/${l}`} dato={`del ${di(l, 'corta')}`} />
    <h2 class="titular">{c.t}</h2>
    {c.p.map((t) => <p key={t}>{t}</p>)}
    {c.una && <section class="banda"><h3>Para la que viene, una sola cosa</h3><h2 class="titular">{c.una.t}</h2><p>{c.una.d}</p></section>}
    <Escuchar texto={c.texto} />
    <ul class="filas"><Fila href={`#/progreso/semana/${l}`} t="La semana, en números" d="Tu informe de siempre" /></ul></>)
}

// ---------- Tú, contra ti ----------
export function TuContraTi() {
  const [que, set] = useState('mes'), x = contra(que)
  return (<>
    <Cabecera titulo="Tú, contra ti" atras="/progreso/semana" />
    <Fichas etiqueta="Con quién" opciones={[['mes', 'Hace un mes'], ['uno', 'Los primeros días']]} valor={que} alCambiar={set} />
    {x.falta !== undefined ? <p>{x.falta ? `Aún no hay con qué comparar. Podrás desde el ${di(x.falta, 'larga')}.` : 'Aún no hay nada apuntado.'}</p> : !x.filas.length ? <p>De esos días no hay bastante apuntado para comparar.</p> : <>
      <p class="gris">Tus últimos 14 días, frente a los del {di(x.desde, 'corta')} al {di(x.hasta, 'corta')}.</p>
      <ul class="filas contra">{x.filas.map((f) => <Fila key={f.k} t={f.t} d={f.d} b={f.ahora} s={`antes, ${f.antes}`} />)}</ul>
      <p class="cita">{x.dice}</p></>}
    <ul class="filas"><Fila icono="camara" href="#/progreso/fotos" t="La misma foto, cada mes" d="Con una silueta que te coloca. No pasa por la IA" /></ul></>)
}

// ---------- La cámara con silueta ----------
const S = 5
export function CamaraGuiada({ pose, debajo, alHacer, alFallar }) {
  const v = useRef(), pista = useRef(null), [lado, setLado] = useState('user'), [lista, setLista] = useState(false), [cuenta, setCuenta] = useState(0)
  useEffect(() => {
    let vivo = true; setLista(false)
    ;(async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: lado, width: { ideal: 1440 }, height: { ideal: 1920 } } })
        if (!vivo) { s.getTracks().forEach((t) => t.stop()); return }
        pista.current = s; v.current.srcObject = s; await v.current.play(); if (vivo) setLista(true)
      } catch (e) { if (vivo && e.name !== 'AbortError') alFallar() }
    })()
    return () => { vivo = false; pista.current?.getTracks().forEach((t) => t.stop()); pista.current = null }
  }, [lado])
  const dispara = async () => {
    const q = v.current, W = q?.videoWidth, H = q?.videoHeight; if (!W) return
    // Se guarda lo que se ve en el recuadro, de 3 por 4, y sin el efecto espejo
    const w = Math.min(W, H * 3 / 4), h = w * 4 / 3, c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h)
    c.getContext('2d').drawImage(q, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height)
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', .92)); if (b) alHacer(b)
  }
  useEffect(() => { if (!cuenta) return; const t = setTimeout(() => { if (cuenta === 1) { setCuenta(0); dispara() } else setCuenta(cuenta - 1) }, 1000); return () => clearTimeout(t) }, [cuenta])
  return (<>
    <div class={`visor ${lado === 'user' ? 'espejo' : ''}`}><video ref={v} playsInline muted aria-label="Lo que ve la cámara" />{debajo}
      <svg viewBox="0 0 300 400" aria-hidden="true"><path d="M0 372H300M150 0V400" class="guia" /><path d={pose === 'perfil' ? 'M150 40c20 0 30 15 28 33-1 13-6 22-12 28v14c12 8 18 24 18 44l-2 52c-1 20-4 34-4 52l6 60-4 48c-1 9-34 9-34 0l-4-48-8-60c-4-26-8-46-8-68 0-28 4-60 18-76v-14c-8-8-14-18-14-30 0-20 8-35 20-35z' : 'M150 40c18 0 28 14 26 32-1 14-6 23-12 28v12c9 8 32 10 44 19 10 9 12 26 15 47l10 72c1 9-12 12-13 3l-18-67-6 44c2 17 7 32 6 54l-6 90c-1 13-25 13-27 0l-16-94h-6l-16 94c-2 13-26 13-27 0l-6-90c-1-22 4-37 6-54l-6-44-18 67c-1 9-14 6-13-3l10-72c3-21 5-38 15-47 12-9 35-11 44-19v-12c-6-5-11-14-12-28-2-18 8-32 26-32z'} class="silueta" /></svg>
      {cuenta > 0 && <b class="atras" role="timer">{cuenta}</b>}</div>
    <Boton icono="camara" disabled={!lista} onClick={() => setCuenta(cuenta ? 0 : S)}>{cuenta ? 'Parar la cuenta' : `Foto en ${S} segundos`}</Boton>
    <Boton tipo="borde" icono="cambio" disabled={cuenta > 0} onClick={() => setLado(lado === 'user' ? 'environment' : 'user')}>Usar la {lado === 'user' ? 'de atrás' : 'de delante'}</Boton></>)
}
