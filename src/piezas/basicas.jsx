import { useEffect, useRef, useState } from 'preact/hooks'
import { signal } from '@preact/signals'

// ---------- Rutas ----------
export const ruta = signal(location.hash.slice(1) || '/hoy')
addEventListener('hashchange', () => { ruta.value = location.hash.slice(1) || '/hoy'; scrollTo(0, 0) })
export const ir = (r, cambiar) => { if (cambiar) location.replace('#' + r); else location.hash = r }
export const volver = (r = '/hoy') => { if (history.length > 1) history.back(); else ir(r) }

// ---------- Iconos ----------
const I = {
  idea: 'M4 5h16v11.500H11L6.500 20.500V16.500H4zM12 8v5.500M9.250 10.750h5.500',
  hoy: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 3v5',
  barra: 'M3 12h18M7 7v10M17 7v10', plato: 'M4 11h16a8 8 0 0 1-16 0zM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4', progreso: 'M4 19l5-6 4 3 7-9M20 7v5M20 7h-5', yo: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4.500 20.500c1-4.500 4-6 7.500-6s6.500 1.500 7.500 6',
  camara: 'M3 8h4l2-3h6l2 3h4v11H3zM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
  atras: 'M15 5l-7 7 7 7', sigue: 'M9 5l7 7-7 7', mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', cerrar: 'M6 6l12 12M18 6L6 18', bien: 'M5 12.500l4.500 4.500L19 7.500',
  andar: 'M12 4.500a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0-3 0M12.500 9l-1.500 6 3 2.500 1 4M11 15l-1.500 3.500L7 21M12.500 9 9 10.500 8 14M12.500 9l2 3 3 1',
  letra: 'M2.500 19L8 5l5.500 14M4.500 14.500h7M15 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0M21 12.500V19', pulso: 'M4 12h4l2-5 4 10 2-5h4', ojo: 'M12 9v4M12 16.500h.01M12 3.500L2.500 20h19z', lapiz: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', papelera: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  repetir: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', fototeca: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9.500h.01', nube: 'M7 18h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.200 9.300 4.500 4.500 0 0 0 7 18z',
  carta: 'M6 3h12v18H6zM9.500 8h5M9.500 12h5M9.500 16h3', nevera: 'M7 3h10v18H7zM7 10h10M10 6v1.500M10 13v3', mover: 'M9 7l-5 5 5 5M15 7l5 5-5 5', cambio: 'M4 8h14l-3-3M20 16H6l3 3', carro: 'M3 4h2l2.500 11h10L20 7H6M9 20h.01M17 20h.01', reloj: 'M4 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 9v4l3 2M9 2h6',
  mudo: 'M4 9.500v5h4l5 4v-13l-5 4zM17 9.500l4 5M21 9.500l-4 5',
  voz: 'M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', compartir: 'M12 15V4M8 7.500 12 3.500l4 4M6 11H5v9h14v-9h-1', bajar: 'M12 4v11M7 11l5 5 5-5M5 20h14', bascula: 'M4 4h16v16H4zM8 9a6 6 0 0 1 8 0l-2.500 3h-3z', luna: 'M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z', campana: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21.500h4', candado: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', enviar: 'M12 19V5M6 11l6-6 6 6', dictar: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  dulce: 'M7.5 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M7.500 12L2.500 8.500v7zM16.500 12l5-3.500v7zM10 13.500l4-3', salado: 'M4 9c4-5 12-5 16 0-1 7-4 11-8 11S5 16 4 9zM8 11h.01M12 14h.01M15 10h.01', aburrido: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 15.500h8M8.500 9.500h1M14.500 9.500h1', fiesta: 'M5 20L9 8l7 7zM14 4v3M19 9h-3M18.500 4.500L16 7', salir: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
}
export const Icono = ({ n, t = 24, w = 2 }) => <svg class="ico" width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={w} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={I[n]} />{n === 'hoy' && <path d="M12 8c2 0 3.200 1.200 3.200 2.800 0 1.500-1.800 4-3.200 6.200-1.400-2.200-3.200-4.700-3.200-6.200 0-1.600 1.200-2.800 3.200-2.800z" fill="currentColor" stroke="none" />}</svg>

// ---------- Piezas sueltas ----------
// «lleno» es el botón rojo, uno por pantalla; «tinta» es lleno sin ser lo que toca; «borde», el segundo; «texto», el que no pesa
export const Boton = ({ tipo = 'lleno', icono, children, ...p }) => <button type="button" class={`boton ${tipo}`} {...p}>{icono && <Icono n={icono} />}<span>{children}</span></button>
export function BotonFoto({ children, tipo = 'lleno', icono = 'camara', camara, varias, alElegir, grande }) {
  return (
    <label class={`boton ${tipo}`}>
      {icono && <Icono n={icono} t={grande ? 40 : 24} />}<span>{children}</span>
      <input type="file" accept="image/*" capture={camara ? 'environment' : undefined} multiple={varias} onChange={(e) => { const f = [...(e.currentTarget.files || [])]; e.currentTarget.value = ''; if (f.length) alElegir(varias ? f : f[0]) }} />
    </label>)
}
// La ayuda y proponer una mejora, desde cualquier pantalla. Las hojas las pinta main.jsx; antes de entrar no hay. `senala`: el botón que se rodea
export const propone = signal(null), sePropone = signal(false), ayuda = signal(null), senala = signal(null)
const SITIO = { hoy: 'Hoy', entreno: 'Entreno', comida: 'Comida', cuerpo: 'Progreso', plan: 'Tu semana', suplementos: 'Suplementos', yo: 'Yo', otra: 'Toda la app' }
export const SECCIONES = Object.entries(SITIO)
// De la ruta solo sale la sección y el nombre de la pantalla: nunca el título ni la dirección entera, que pueden llevar algo tuyo
export function dondeEstoy(r = ruta.value) {
  const [, a = 'hoy', b = ''] = r.split('/'), s = a === 'hoy' ? ['semana', 'cuadrante'].includes(b) ? 'plan' : 'hoy' : a === 'entrenos' || a === 'entreno' ? 'entreno' : a === 'comida' ? b === 'suplementos' ? b : a : a === 'progreso' ? 'cuerpo' : a === 'yo' ? 'yo' : 'otra'
  const pantalla = (/^[a-z]{1,20}$/.test(b) && !['abre', 'frente'].includes(b) ? `${a}/${b}` : a)
  return { seccion: s, pantalla: /^[a-z]{1,20}(\/[a-z]{1,20})?$/.test(pantalla) ? pantalla : 'otra' }
}
export const Proponer = () => sePropone.value && <button type="button" class="enlace propon-pie" onClick={() => { propone.value = dondeEstoy() }}><Icono n="idea" t={22} /> Proponer una mejora</button>
const BotonAyuda = () => sePropone.value && <button type="button" class="ayuda" onClick={() => { senala.value = null; ayuda.value = dondeEstoy() }}>Ayuda</button>
export const Cabecera = ({ titulo, atras, dato, children }) => (
  <header class={`cabecera ${atras ? 'con-atras' : ''}`}>
    {atras && <button type="button" class="redondo" aria-label="Volver" onClick={() => typeof atras === 'function' ? atras() : volver(atras)}><Icono n="atras" /></button>}
    <h1>{titulo}</h1>{children}<BotonAyuda />{dato && <span class="dato-cab">{dato}</span>}
  </header>)
export const Aviso = ({ tono = 'info', icono, children, accion, hacer }) => (
  <div class={`aviso ${tono}`}>{icono && <Icono n={icono} />}<div><p>{children}</p>{accion && <button type="button" class="enlace" onClick={hacer}>{accion}</button>}</div></div>)
// Lo que hay que decirte: lo primero, desplegado; lo demás, en filas que se abren al tocarlas
export function Avisos({ l }) {
  const [cual, set] = useState(null), a = l.find((x) => x.k === cual) ?? l[0]; if (!a) return null
  return <>{a.v}{l.length > 1 && <ul class="filas">{l.filter((x) => x !== a).map((x) => <Fila key={x.k} t={x.t} d={x.d} hacer={() => set(x.k)} />)}</ul>}</>
}
// Una línea de una lista: qué es, de qué va y su dato. Con «href» o «hacer», se toca
export function Fila({ t, d, b, s, icono, antes, href, hacer, signo = 'sigue', etiqueta, ...p }) {
  const dentro = <>{icono ? <Icono n={icono} /> : antes}<span class="que"><b>{t}</b>{d && <small>{d}</small>}</span>{(b || s) && <span class="dato">{b}{s && <small>{s}</small>}</span>}{(href || hacer) && signo && <span class="signo"><Icono n={signo} t={20} /></span>}</>
  return <li>{href ? <a href={href} aria-label={etiqueta} onClick={hacer} {...p}>{dentro}</a> : hacer ? <button type="button" aria-label={etiqueta} onClick={hacer} {...p}>{dentro}</button> : <div {...p}>{dentro}</div>}</li>
}
export const Interruptor = ({ si, etiqueta, hacer, ...p }) => <button type="button" role="switch" aria-checked={!!si} aria-label={etiqueta} class="interruptor" onClick={hacer} {...p}><i><b>{si && <Icono n="bien" t={16} w={3} />}</b></i></button>
export const Paginas = ({ t, atras, sigue, dAtras = 'Anterior', dSigue = 'Siguiente' }) => <div class="paginas"><button type="button" class="redondo" aria-label={dAtras} disabled={!atras} onClick={atras || undefined}><Icono n="atras" /></button><span>{t}</span><button type="button" class="redondo" aria-label={dSigue} disabled={!sigue} onClick={sigue || undefined}><Icono n="sigue" /></button></div>
export function Contador({ etiqueta, valor, alCambiar, paso = 5, min = 0, max = 240, unidad = 'min' }) {
  const pon = (n) => alCambiar(Math.max(min, Math.min(max, n)))
  return (
    <div class="contador">
      <span class="etiqueta">{etiqueta}</span>
      <button type="button" class="redondo borde" aria-label={`Quitar ${paso} ${unidad === 'min' ? 'minutos' : unidad} de ${etiqueta.toLowerCase()}`} onClick={() => pon(valor % paso ? Math.floor(valor / paso) * paso : valor - paso)}><Icono n="menos" w={2.5} /></button>
      <label class="cifra"><input inputMode="numeric" aria-label={`${unidad === 'min' ? 'Minutos' : unidad[0].toUpperCase() + unidad.slice(1)} de ${etiqueta.toLowerCase()}`} value={valor} style={{ width: `${Math.max(2, String(valor).length) * .62 + .08}em` }} onFocus={(e) => e.currentTarget.select()} onInput={(e) => { const n = parseInt(e.currentTarget.value, 10); if (Number.isFinite(n)) pon(n) }} onBlur={(e) => { e.currentTarget.value = valor }} /> {unidad}</label>
      <button type="button" class="redondo borde" aria-label={`Añadir ${paso} ${unidad === 'min' ? 'minutos' : unidad} de ${etiqueta.toLowerCase()}`} onClick={() => pon(valor % paso ? Math.ceil(valor / paso) * paso : valor + paso)}><Icono n="mas" w={2.5} /></button>
    </div>)
}
export const Fichas = ({ opciones, valor, alCambiar, varias, etiqueta, clase = '' }) => (
  <div class={`fichas ${clase}`} role="group" aria-label={etiqueta}>
    {opciones.map(([v, t]) => { const si = varias ? valor.includes(v) : valor === v; return <button type="button" key={v} class={si ? 'si' : ''} aria-pressed={si} onClick={() => alCambiar(varias ? (si ? valor.filter((x) => x !== v) : [...valor, v]) : v)}>{t}</button> })}
  </div>)
export function Hoja({ titulo, abierta, alCerrar, children }) {
  const ref = useRef()
  useEffect(() => { const d = ref.current; if (abierta && !d.open) d.showModal(); if (!abierta && d.open) d.close() }, [abierta])
  return (
    <dialog ref={ref} class="hoja" aria-label={titulo} onClose={alCerrar} onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      {abierta && <div class="dentro"><header><h2>{titulo}</h2><button type="button" class="redondo" aria-label="Cerrar" onClick={() => ref.current.close()}><Icono n="cerrar" /></button></header>{children}</div>}
    </dialog>)
}
export const Campo = ({ t, ayuda, clase = '', children }) => <label class={`campo ${clase}`}><span class="etiqueta">{t}</span>{children}{ayuda && <small>{ayuda}</small>}</label>
export function useReloj(ms = 1000) { const [, set] = useState(0); useEffect(() => { const i = setInterval(() => set((x) => x + 1), ms); return () => clearInterval(i) }, [ms]) }
// Lo vacío enseña cómo quedará, con un ejemplo que se nota que lo es
export const Ejemplo = ({ children }) => <div class="ejemplo"><b class="cinta">Ejemplo</b><ul class="filas">{children}</ul></div>
