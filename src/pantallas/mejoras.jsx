// Proponer una mejora: se escribe en diez segundos desde cualquier pantalla y se ve qué pasa con ella. Sin IA
import { useEffect, useState } from 'preact/hooks'
import { Boton, Cabecera, Fichas, Fila, Hoja, Icono, SECCIONES, ir, propone, volver } from '../piezas/basicas.jsx'
import { avisar, borrarMejora, mejoras, primeraBajada, proponerMejora, vistaMejora } from '../lib/datos.js'
import { di } from '../lib/fechas.js'

const TIPOS = [['falla', 'Falla'], ['falta', 'Falta algo'], ['encanta', 'Me encanta']]
const ESTADOS = { recibida: ['Recibida', 'enviar'], mirando: ['La estamos mirando', 'reloj'], se_hara: ['Se va a hacer', 'cambio'], hecha: ['Hecha', 'bien'], no: ['Esta vez no', 'menos'] }
const CAMINO = ['recibida', 'mirando', 'se_hara', 'hecha'], DONDE = { hoy: '/hoy', entreno: '/entrenos', comida: '/comida', cuerpo: '/progreso', plan: '/hoy/semana', suplementos: '/comida/suplementos', yo: '/yo', otra: '/hoy' }
const sitio = (k) => SECCIONES.find(([s]) => s === k)?.[1] ?? 'Toda la app', titulo = (x) => x.texto || `Me encanta ${sitio(x.seccion)}`
// Si parece un dato de salud, lo dice antes de enviar. Lo mira el móvil, y no impide mandarlo
export function ojo(texto) {
  const t = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (/\b(duele|dolor|doliendo|lesion|lesionad|molestia|mareo|mareado|pinchazo)/.test(t)) return 'duele'
  return (/\b\d+([.,]\d+)?\s?(kg|kilos?|%|kcal)(?!\w)/.test(t) && /\b(peso|pesaba|adelgaz|grasa|como|engord|perdi)/.test(t)) || /\b(analitica|colesterol|diabet|tension|medicacion|pastillas|embaraz|hipertens|ansiedad|depresion)/.test(t) ? 'salud' : ''
}
export function HojaMejora() {
  const p = propone.value
  return <Hoja titulo={p?.enviada ? 'Recibida' : '¿Qué mejorarías?'} abierta={!!p} alCerrar={() => { propone.value = null }}>{p && <Escribe p={p} />}</Hoja>
}
function Escribe({ p }) {
  const [v, set] = useState({ seccion: p.seccion, tipo: p.tipo ?? null, texto: p.texto ?? '' }), [cual, setCual] = useState(false), o = ojo(v.texto), listo = v.tipo && (v.tipo === 'encanta' || v.texto.trim().length > 2)
  if (p.enviada) return (<><p class="fuerte">Gracias. Te diremos qué pasa con ella, sea que sí o que no.</p>{!navigator.onLine && <p class="gris">Ahora no tienes cobertura: está guardada en tu móvil y sale sola en cuanto vuelva.</p>}
    <Boton tipo="borde" onClick={() => ir('/yo/propuestas')}>Ver mis propuestas</Boton><Boton tipo="texto" onClick={() => { propone.value = null }}>Seguir donde estaba</Boton></>)
  const envia = async (e) => { e.preventDefault(); if (!listo) return; await proponerMejora({ ...v, pantalla: v.seccion === p.seccion ? p.pantalla : v.seccion }); propone.value = { ...p, enviada: true } }
  return (<form onSubmit={envia}>
    <div class="linea-si sobre"><span>Sobre <b>{sitio(v.seccion)}</b></span><button type="button" class="enlace" aria-expanded={cual} onClick={() => setCual(!cual)}>{cual ? 'Cerrar' : 'Cambiar'}</button></div>
    {cual && <Fichas etiqueta="Sección" opciones={SECCIONES} valor={v.seccion} alCambiar={(seccion) => { set({ ...v, seccion }); setCual(false) }} />}
    <Fichas clase="tres-f" etiqueta="Qué es" opciones={TIPOS} valor={v.tipo} alCambiar={(tipo) => set({ ...v, tipo })} />
    <div class="pregunta-caja"><label for="mejora">{v.tipo === 'falla' ? '¿Qué ha pasado?' : v.tipo === 'encanta' ? '¿Qué es lo que más? (si quieres)' : 'Cuéntalo como te salga'}</label><div><textarea id="mejora" rows={4} maxLength={1000} value={v.texto} placeholder={v.tipo === 'falla' ? 'Le doy a guardar y no pasa nada…' : 'Me gustaría que…'} onInput={(e) => set({ ...v, texto: e.currentTarget.value })} /></div></div>
    <p class={o ? 'cuidado-salud' : 'nota'} role="status">{o === 'duele' ? <><b>Si te duele algo, para y habla con tu médico.</b> Aquí solo se lee para mejorar la app.</> : o ? <><b>Parece un dato de salud tuyo.</b> Para proponer una mejora no hace falta: mejor quítalo.</> : 'No pongas datos de salud. Solo se añaden la sección y la versión de la app.'}</p>
    <Boton type="submit" icono="enviar" disabled={!listo}>Enviar</Boton></form>)
}

// ---------- Mis propuestas ----------
const nueva = () => { propone.value = { seccion: 'otra', pantalla: 'otra' } }
export function Propuestas({ id }) {
  const l = mejoras.value, x = id && l.find((y) => y.id === id)
  useEffect(() => { if (x) vistaMejora(x.id) }, [x?.id, x?.contestado])
  if (id && !x) return <main class="pantalla"><Cabecera titulo={primeraBajada.value ? 'Esta propuesta ya no está' : 'Buscándola…'} atras="/yo/propuestas" /></main>
  if (x) {
    const i = CAMINO.indexOf(x.estado)
    return (<main class="pantalla aire"><Cabecera titulo={ESTADOS[x.estado][0]} atras={() => volver('/yo/propuestas')} />
      <blockquote class="mia"><small>Tú, {di(x.creado.slice(0, 10), 'corta')}, en {sitio(x.seccion)}</small><p>{titulo(x)}</p></blockquote>
      {x.respuesta ? <div class="cita"><small>Aplomo</small><p>{x.respuesta}</p></div> : <p class="gris">Aún sin respuesta. Cuando cambie de punto, lo verás aquí.</p>}
      {x.estado === 'hecha' && <p>Está desde la versión {x.hecha_en.replace(/\.0$/, '')}.</p>}
      {x.estado === 'no' ? <Boton tipo="borde" onClick={() => { propone.value = { seccion: x.seccion, pantalla: x.pantalla } }}>Contestar</Boton>
        : <ol class="camino">{CAMINO.map((k, n) => <li key={k} class={n <= i ? 'si' : ''}><i aria-hidden="true">{n <= i && <Icono n="bien" t={16} w={3} />}</i>{ESTADOS[k][0]}{n <= i && <span class="solo-voz">, ya</span>}</li>)}</ol>}
      <Boton tipo="texto medio-c" onClick={async () => { await borrarMejora(x.id); ir('/yo/propuestas', true); avisar('Borrada') }}>Borrar esta propuesta</Boton></main>)
  }
  return (<main class="pantalla"><Cabecera titulo="Mis propuestas" atras="/yo" />
    {l.length ? <ul class="filas">{l.map((y) => <Fila key={y.id} icono={ESTADOS[y.estado][1]} href={`#/yo/propuestas/${y.id}`} t={titulo(y).length > 90 ? `${titulo(y).slice(0, 88)}…` : titulo(y)} d={ESTADOS[y.estado][0]} b={y.contestado && !y.visto ? <i class="punto-nuevo"><span class="solo-voz">Respuesta nueva</span></i> : null} />)}</ul>
      : <p>Algo que falla, algo que falta o algo que te encanta. Lo escribes en diez segundos desde cualquier pantalla, con el bocadillo de arriba, y aquí ves qué pasa con ello.</p>}
    <Boton icono="idea" onClick={nueva}>{l.length ? 'Proponer otra' : 'Proponer una mejora'}</Boton></main>)
}
// En Hoy, una vez: lo que propusiste ya está en la versión que tienes
const llega = (a, b) => { const [x, y] = [a, b].map((v) => v.split('.').map(Number)); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return true }
export function propuestaHecha() {
  const x = mejoras.value.find((y) => y.estado === 'hecha' && !y.visto && y.contestado && llega(__VERSION__, y.hecha_en)); if (!x) return null
  return { k: 'propuesta', t: 'Lo que propusiste, hecho', d: 'Ya está en la app', v: <section class="medio"><small>Lo propusiste tú</small><h2>Ya está: {titulo(x)}</h2>{x.respuesta && <p>{x.respuesta}</p>}<Boton tipo="tinta" onClick={() => { vistaMejora(x.id); ir(DONDE[x.seccion]) }}>Probarlo</Boton><Boton tipo="texto medio-c" onClick={() => vistaMejora(x.id)}>Entendido</Boton></section> }
}
