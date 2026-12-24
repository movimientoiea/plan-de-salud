import { useEffect, useRef, useState } from 'preact/hooks'
import { signal } from '@preact/signals'
import { banda, ESFUERZO } from '../lib/calculo.js'

// ---------- Rutas ----------
export const ruta = signal(location.hash.slice(1) || '/hoy')
addEventListener('hashchange', () => { ruta.value = location.hash.slice(1) || '/hoy'; scrollTo(0, 0) })
export const ir = (r, cambiar) => { if (cambiar) location.replace('#' + r); else location.hash = r }
export const volver = (r = '/hoy') => { if (history.length > 1) history.back(); else ir(r) }

// ---------- Iconos ----------
const I = {
  barra: 'M2 12h20M6 7v10M9 5v14M15 5v14M18 7v10',
  lista: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  progreso: 'M4 20V11M10 20V6M16 20v-6M21 20H3',
  yo: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c.6-4 3.8-6 8-6s7.400 2 8 6',
  camara: 'M4 8h3l1.500-2.500h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Z',
  atras: 'M15 5l-7 7 7 7', sigue: 'M9 5l7 7-7 7', mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', cerrar: 'M6 6l12 12M18 6L6 18', bien: 'M5 12.500l4.500 4.500L19 7.500',
  ojo: 'M12 8v5M12 16.500h.01M12 3.500 2.500 20h19L12 3.500Z', lapiz: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4', papelera: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  repetir: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', fototeca: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9.500h.01', nube: 'M7 18h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.200 9.300 4.500 4.500 0 0 0 7 18ZM4 4l16 17',
  carta: 'M6 3h12v18H6zM9.500 8h5M9.500 12h5M9.500 16h3', mover: 'M9 7l-5 5 5 5M15 7l5 5-5 5', cambio: 'M4 8h14l-3-3M20 16H6l3 3', carro: 'M3 4h2l2.500 11h10L20 7H6M9 20h.01M17 20h.01', reloj: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4.500l3 1.500M9.500 2h5', plato: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Z', compartir: 'M12 15V4M8 7.500 12 3.500l4 4M6 11H5v9h14v-9h-1', bascula: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8 9a6 6 0 0 1 8 0l-2.500 3h-3L8 9Z', luna: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z', campana: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15L6 17ZM10 21.500h4', candado: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
}
export const Icono = ({ n, t = 24 }) => <svg class="ico" width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={I[n]} /></svg>

// ---------- La semana, como una barra cargada ----------
const NOMBRES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
export function BarraSemana({ dias, estrena }) {
  return (
    <ol class="barra">
      {dias.map((d, i) => {
        const alto = d.n ? Math.min(1, 0.46 + d.min / 60 * 0.42) : 0
        const dice = d.n ? `${NOMBRES[i]}: ${d.min} minutos, esfuerzo ${d.esfuerzo} de 10` : `${NOMBRES[i]}: ${d.futuro ? 'por llegar' : d.hoy ? 'hoy, sin entreno todavía' : 'sin entreno'}`
        return (
          <li key={d.fecha} class={`${d.hoy ? 'hoy' : ''}`}>
            <span class="hueco" aria-hidden="true">{d.n ? <i class={`disco d-${banda(d.esfuerzo)} ${estrena === d.fecha ? 'estrena' : ''}`} style={{ height: `${alto * 100}%` }} /> : <i class={d.hoy ? 'disco vacio' : 'tope'} />}</span>
            <span class="letra" aria-hidden="true">{d.letra}</span>
            <span class="solo-voz">{dice}</span>
          </li>)
      })}
    </ol>)
}

// ---------- Cargar la barra con el esfuerzo ----------
export function BarraEsfuerzo({ valor, alCambiar }) {
  const ref = useRef(), tira = useRef(false)
  const desde = (ev) => { const r = ref.current.getBoundingClientRect(); alCambiar(Math.max(1, Math.min(10, Math.floor((ev.clientX - r.left) / r.width * 10) + 1))) }
  const tecla = (ev) => { const v = valor || 5, n = { ArrowRight: v + 1, ArrowUp: v + 1, ArrowLeft: v - 1, ArrowDown: v - 1, Home: 1, End: 10 }[ev.key]; if (n) { ev.preventDefault(); alCambiar(Math.max(1, Math.min(10, n))) } }
  return (
    <div class="esfuerzo" ref={ref} role="slider" tabIndex={0} aria-label="Esfuerzo del 1 al 10" aria-valuemin={1} aria-valuemax={10} aria-valuenow={valor || undefined} aria-valuetext={valor ? `${valor}. ${ESFUERZO[valor]}` : 'Sin elegir'}
      onKeyDown={tecla}
      onPointerDown={(e) => { tira.current = true; ref.current.setPointerCapture?.(e.pointerId); desde(e) }}
      onPointerMove={(e) => tira.current && desde(e)} onPointerUp={() => { tira.current = false }} onPointerCancel={() => { tira.current = false }}>
      {Array.from({ length: 10 }, (_, i) => <span key={i} class={i < valor ? 'puesto' : ''}><i class={`disco d-${banda(i + 1)}`} style={{ height: `${34 + i * 7.3}%` }} /><b>{i + 1}</b></span>)}
    </div>)
}

// ---------- Piezas sueltas ----------
export const Boton = ({ tipo = 'lleno', icono, children, ...p }) => <button type="button" class={`boton ${tipo}`} {...p}>{icono && <Icono n={icono} />}<span>{children}</span></button>
export function BotonFoto({ children, tipo = 'lleno rojo', icono = 'camara', camara, varias, alElegir }) {
  return (
    <label class={`boton ${tipo}`}>
      {icono && <Icono n={icono} />}<span>{children}</span>
      <input type="file" accept="image/*" capture={camara ? 'environment' : undefined} multiple={varias} onChange={(e) => { const f = [...(e.currentTarget.files || [])]; e.currentTarget.value = ''; if (f.length) alElegir(varias ? f : f[0]) }} />
    </label>)
}
export const Cabecera = ({ titulo, atras, children }) => (
  <header class="cabecera">
    {atras && <button type="button" class="redondo" aria-label="Volver" onClick={() => typeof atras === 'function' ? atras() : volver(atras)}><Icono n="atras" /></button>}
    <h1>{titulo}</h1>{children}
  </header>)
export const Aviso = ({ tono = 'info', icono, children, accion, hacer }) => (
  <div class={`aviso ${tono}`}>{icono && <Icono n={icono} />}<div><p>{children}</p>{accion && <button type="button" class="enlace" onClick={hacer}>{accion}</button>}</div></div>)
export function Contador({ etiqueta, valor, alCambiar, paso = 5, min = 0, max = 240 }) {
  const pon = (n) => alCambiar(Math.max(min, Math.min(max, n)))
  return (
    <div class="contador">
      <span class="etiqueta">{etiqueta}</span>
      <button type="button" class="redondo borde" aria-label={`Quitar ${paso} minutos de ${etiqueta.toLowerCase()}`} onClick={() => pon(valor % paso ? Math.floor(valor / paso) * paso : valor - paso)}><Icono n="menos" /></button>
      <label class="cifra"><input inputMode="numeric" aria-label={`Minutos de ${etiqueta.toLowerCase()}`} value={valor} onFocus={(e) => e.currentTarget.select()} onInput={(e) => { const n = parseInt(e.currentTarget.value, 10); if (Number.isFinite(n)) pon(n) }} onBlur={(e) => { e.currentTarget.value = valor }} /> min</label>
      <button type="button" class="redondo borde" aria-label={`Añadir ${paso} minutos de ${etiqueta.toLowerCase()}`} onClick={() => pon(valor % paso ? Math.ceil(valor / paso) * paso : valor + paso)}><Icono n="mas" /></button>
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
export const Campo = ({ t, ayuda, children }) => <label class="campo"><span class="etiqueta">{t}</span>{children}{ayuda && <small>{ayuda}</small>}</label>
export function useReloj(ms = 1000) { const [, set] = useState(0); useEffect(() => { const i = setInterval(() => set((x) => x + 1), ms); return () => clearInterval(i) }, [ms]) }
