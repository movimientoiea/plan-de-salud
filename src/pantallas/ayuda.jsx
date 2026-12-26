// La ayuda: dilo como te salga, guías de tres pasos y el botón rodeado. Y los primeros pasos de quien empieza. Sin IA; lo que se escribe no se guarda ni sale de aquí
import { useEffect, useRef, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Fichas, Fila, Hoja, Icono, ayuda, ir, propone, senala, volver } from '../piezas/basicas.jsx'
import { GRUPOS, GUIAS, PALABRAS, busca, urgente } from '../lib/ayuda.js'
import { NOVEDADES } from '../lib/novedades.js'
import { esIphone, instalada } from '../lib/avisos.js'
import { avisar, dias, dieta, hechos, perfil } from '../lib/datos.js'
import { entrena } from '../lib/calculo.js'
import { cerrado } from '../lib/semana.js'
import { elFrente } from '../lib/frente.js'
import { Escuchar } from './avance.jsx'

const VE = { frente: () => !!elFrente() }
export const ve = (k) => !GUIAS[k].solo || VE[GUIAS[k].solo]()
const AQUI = {
  hoy: ['Hoy te dice qué toca ahora. Haz lo de la tarjeta y sale lo siguiente.', ['foto', 'hoyno']],
  entreno: ['Aquí se guarda cada entreno. Toca uno para verlo entero.', ['escrito', 'corregir']],
  dentro: ['Marca cada serie con un toque: el descanso empieza solo.', ['como', 'corregir']],
  comida: ['Aquí ves lo que toca comer. Toca una comida para marcarla o cambiarla.', ['plato', 'quecomo']],
  cuerpo: ['Aquí ves cómo vas. Lee la frase de arriba: es el resumen.', ['voy', 'peso']],
  plan: ['Aquí decides tu semana. Toca un día para cambiarlo.', ['semana', 'hoyno']],
  suplementos: ['Aquí marcas lo que ya has tomado.', ['suplementos']],
  yo: ['Aquí cambias tus datos, los avisos y los ajustes.', ['datos', 'avisos']],
  otra: ['Vuelve a Hoy y haz lo de la tarjeta.', ['menu']],
}
export function HojaAyuda() {
  const d = ayuda.value
  return <Hoja titulo="¿Qué quieres hacer?" abierta={!!d} alCerrar={() => { ayuda.value = null }}>{d && <Dime d={d} />}</Hoja>
}
function Dime({ d }) {
  const [q, set] = useState(''), t = q.trim(), u = t && urgente(t), l = t && !u ? busca(t, 3, ve) : [], [frase, guias] = AQUI[d.pantalla === 'entreno' ? 'dentro' : d.seccion] ?? AQUI.otra
  const G = ({ k }) => <Fila t={GUIAS[k].t} href={`#/yo/guia/${k}`} />, falla = () => { ayuda.value = null; propone.value = d }
  return (<>
    <form class="dime" onSubmit={(e) => { e.preventDefault(); if (l.length && !u) ir(`/yo/guia/${l[0]}`) }}><label class="solo-voz" for="dime">Dilo como te salga</label><input id="dime" type="text" enterkeyhint="search" autocomplete="off" spellcheck={false} maxLength={120} placeholder="Dilo como te salga" value={q} onInput={(e) => set(e.currentTarget.value)} />{q && <button type="button" class="redondo" aria-label="Borrar lo escrito" onClick={() => { set(''); document.getElementById('dime')?.focus() }}><Icono n="cerrar" t={20} /></button>}</form>
    <div class="junto poco" aria-live="polite">
      {!t ? <div class="fichas" role="group" aria-label="Ejemplos">{['He comido una pizza', 'Me he pesado', 'Hoy no entreno'].map((x) => <button type="button" key={x} onClick={() => set(x)}>{x}</button>)}</div>
        : u ? <section class="urgente"><h3>{u.t}</h3><p>{u.d}</p>{u.tel?.map((n, i) => <a key={n} class={`boton ${i ? 'borde' : 'lleno'}`} href={`tel:${n}`}>Llamar al {n}</a>)}{u.va && <Boton tipo="borde" onClick={() => { ayuda.value = null; lleva({ t: 'Ha cambiado algo hoy', pasos: ['Toca «Ha cambiado algo hoy» y dilo ahí: ajusto el día.'], va: u.va }) }}>Cambiar lo de hoy</Boton>}</section>
          : l.length ? <><h3>¿Es algo de esto?</h3><ul class="filas">{l.map((k) => <G key={k} k={k} />)}</ul></>
            : t.length > 2 && <p>Eso no lo tengo. Prueba con otras palabras o cuéntanos qué te falta.</p>}
    </div>
    {!t && <div class="aqui"><h3>En esta pantalla</h3><p>{frase}</p><ul class="filas">{guias.map((k) => <G key={k} k={k} />)}</ul></div>}
    <ul class="filas"><Fila icono="carta" t="Todas las guías" d="Cortas, de tres pasos" href="#/yo/guias" /><Fila icono="idea" t="Algo falla o falta" d="Cuéntalo sin datos de salud" hacer={falla} /></ul></>)
}
export const Guias = () => (
  <main class="pantalla"><Cabecera titulo="Todas las guías" atras="/yo" />
    <ul class="filas"><Fila icono="carta" t="Palabras que uso" d="Serie, esfuerzo, kcal…" href="#/yo/palabras" /></ul>
    {Object.entries(GRUPOS).map(([g, t]) => <section key={g}><h2>{t}</h2><ul class="filas">{Object.keys(GUIAS).filter((k) => GUIAS[k].g === g && ve(k)).map((k) => <Fila key={k} t={GUIAS[k].t} href={`#/yo/guia/${k}`} />)}</ul></section>)}</main>)
export function Guia({ id }) {
  const g = Object.hasOwn(GUIAS, id) && ve(id) ? GUIAS[id] : null, [sirve, set] = useState(null)
  if (!g) return <main class="pantalla"><Cabecera titulo="Esa guía ya no está" atras="/yo/guias" /><Boton tipo="borde" onClick={() => ir('/yo/guias')}>Ver todas las guías</Boton></main>
  return (<main class="pantalla aire"><Cabecera titulo={g.t} atras={() => volver('/yo/guias')} />
    <ol class="pasos-guia">{g.pasos.map((p) => <li key={p}><span>{p}</span></li>)}</ol>
    <div class="junto">{id === 'icono' ? <Boton onClick={() => ir('/yo/icono')}>Verlo con dibujos</Boton> : id === 'opinar' ? <Boton icono="idea" onClick={() => { propone.value = { seccion: 'otra', pantalla: 'otra' } }}>Contarlo ahora</Boton> : g.va && <Boton onClick={() => lleva(g)}>Enséñamelo</Boton>}<Escuchar texto={`${g.t}. ${g.pasos.join(' ')}`} /></div>
    {sirve === 'no' ? <div class="junto" role="status"><p>Vaya. Cuéntame qué te falta y la mejoramos.</p><Boton tipo="borde" onClick={() => { propone.value = { seccion: 'otra', pantalla: `yo/guia` } }}>Contarlo</Boton></div>
      : sirve ? <p role="status">Me alegro.</p> : <div class="linea-si"><span><b>¿Te ha servido?</b></span><Fichas etiqueta="¿Te ha servido?" opciones={[['si', 'Sí'], ['no', 'No']]} valor={null} alCambiar={set} /></div>}</main>)
}
export const Palabras = () => (<main class="pantalla"><Cabecera titulo="Palabras que uso" atras="/yo/guias" /><dl class="palabras">{Object.entries(PALABRAS).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></main>)

// ---------- Enséñamelo: abre la pantalla de verdad y rodea el botón ----------
const llano = (t) => (t ?? '').replace(/\s+/g, ' ').trim()
function halla(t) {
  const l = [...document.querySelectorAll('main :is(button,a,label.boton,summary,[role=tab])')].filter((e) => e.offsetParent && !e.closest('dialog')), n = (e) => llano(e.getAttribute('aria-label') || e.textContent)
  return l.find((e) => n(e) === t || llano(e.querySelector('b')?.textContent) === t) ?? l.find((e) => n(e).startsWith(t)) ?? null
}
export function lleva(g) { const [r, t] = g.va; senala.value = { t, g, r }; ir(r) }
export function Dedo({ r }) {
  const s = senala.value, [esta, set] = useState(null), el = useRef(null)
  const quita = () => { el.current?.classList.remove('senalado'); el.current = null }
  useEffect(() => {
    if (!s) return
    if (s.r !== r) { if (s.llego) senala.value = null; return }
    s.llego = true
    set(null); let n = 0, reloj
    const mira = () => { const e = s.t && halla(s.t); if (e) { el.current = e; e.classList.add('senalado'); e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); set(true) } else if (s.t && ++n < 8) reloj = setTimeout(mira, 150); else set(false) }
    reloj = setTimeout(mira, 80)
    const toca = (e) => { if (el.current?.contains(e.target)) senala.value = null }
    addEventListener('click', toca); return () => { clearTimeout(reloj); removeEventListener('click', toca); quita() }
  }, [s, r])
  if (!s || s.r !== r || esta === null) return null
  const i = Math.max(0, s.g.pasos.findIndex((p) => p.includes(s.t === 'Apuntar algo' ? '«+»' : `«${s.t}»`))), l = esta ? s.g.pasos.slice(i, i + 2) : s.g.pasos
  return <div class="dedo" role="status"><b>{esta ? 'Es este' : s.t ? 'Ahora mismo no sale ese botón' : s.g.t}</b>{l.map((p) => <span key={p}>{p}</span>)}<button type="button" onClick={() => { senala.value = null }}>Entendido</button></div>
}

// ---------- Qué ha cambiado ----------
const VISTA = 'plan-version-vista', mismas = (a, b) => a.split('.').slice(0, 2).join() === b.split('.').slice(0, 2).join(), guiaDe = (x) => ({ t: x.t, pasos: [x.d], va: x.va })
export const Novedades = () => (<main class="pantalla"><Cabecera titulo="Qué ha cambiado" atras="/yo" />
  <ul class="nuevo">{NOVEDADES.map((x) => <li key={x.v}><small>Versión {x.v.replace(/\.0$/, '')}</small><h2>{x.t}</h2><p>{x.d}</p>{x.va && <button type="button" class="enlace" aria-label={`Enséñamelo: ${x.t}`} onClick={() => lleva(guiaDe(x))}>Enséñamelo</button>}</li>)}</ul></main>)
// En Hoy, una vez por versión y solo a quien ya la usaba
export function novedad(conoce, otraVez) {
  const x = NOVEDADES[0]; if (!mismas(x.v, __VERSION__) || localStorage.getItem(VISTA) === x.v) return null
  const vista = () => localStorage.setItem(VISTA, x.v); if (!conoce) { if (localStorage.getItem('plan-primeros') === '1') vista(); return null }
  return { k: 'novedad', t: 'Qué ha cambiado', d: x.t, v: <section class="medio"><small>Nuevo en Aplomo</small><h2>{x.t}</h2><p>{x.d}</p><Boton tipo="tinta" onClick={() => { vista(); lleva(guiaDe(x)); otraVez() }}>Enséñamelo</Boton><Boton tipo="texto medio-c" onClick={() => { vista(); otraVez() }}>Entendido</Boton></section> }
}

// ---------- Los primeros pasos ----------
export function PonerIcono() {
  const [iphone, set] = useState(esIphone), ya = instalada()
  const Caja = ({ n, t, children, d }) => <li class="saf"><h2>{n}. {t}</h2>{children}{d && <small>{d}</small>}</li>
  return (<main class="pantalla"><Cabecera titulo="Aplomo, en tu pantalla" atras={() => volver('/hoy')} />
    {ya ? <Aviso icono="bien">Ya la tienes: la has abierto desde su icono.</Aviso> : <p>Se abre como cualquier otra app. Es un minuto y se hace una vez.</p>}
    <ol class="junto">{iphone ? <>
      <Caja n={1} t="En Safari, toca Compartir" d="¿No lo ves? Toca antes el botón de menú de la barra."><div class="barra-s" aria-hidden="true"><span>aplomo</span><i class="aro"><Icono n="compartir" /></i></div></Caja>
      <Caja n={2} t="Baja y toca esto"><div class="linea-s aro">Añadir a pantalla de inicio<Icono n="mas" t={22} /></div></Caja>
      <Caja n={3} t="Toca «Añadir»"><div class="linea-s">Abrir como app web<Icono n="bien" t={22} /></div></Caja></> : <>
      <Caja n={1} t="Toca el menú de Chrome"><div class="barra-s" aria-hidden="true"><span>aplomo</span><i class="aro puntos"><b>⋮</b></i></div></Caja>
      <Caja n={2} t="Toca esto" d="En algunos móviles pone «Instalar»."><div class="linea-s aro">Añadir a pantalla de inicio</div></Caja></>}</ol>
    <p>La primera vez que la abras desde el icono, entra con tu correo y tu contraseña.</p>
    <Boton onClick={() => { localStorage.setItem('plan-sin-icono', '1'); ir('/hoy') }}>Ya está</Boton><Boton tipo="texto" onClick={() => set(!iphone)}>{iphone ? 'No tengo un iPhone' : 'Tengo un iPhone'}</Boton></main>)
}
const PRIMEROS = 'plan-primeros'
export function PrimeraSemana({ alQuitar, corta }) {
  const [abre, setAbre] = useState(false), toda = !corta || abre
  const h = hechos.value.some(entrena), d = Object.values(dias.value)
  const l = [['Haz tu primer entreno', h, 'foto'], dieta.value ? ['Marca una comida', d.some((x) => Object.values(x.comidas ?? {}).some((c) => c.hecha)), 'comi'] : ['Mete tu dieta, si tienes', false, 'dieta'], ['Cuenta cómo has dormido', d.some((x) => x.sueno != null), 'dormir'], ['Elige tus avisos', !!perfil.value?.avisos?.si, 'avisos'], ['Cierra un día', d.some((x) => cerrado(x.fecha)), 'cierre']], n = l.filter((x) => x[1]).length, sig = l.find((x) => !x[1])
  if (localStorage.getItem(PRIMEROS) !== '1' && (h || localStorage.getItem(PRIMEROS))) return null
  const fuera = () => { localStorage.setItem(PRIMEROS, 'no'); alQuitar() }
  if (!sig) return <section class="primeros"><h2>Ya la conoces</h2><p>Has usado todo lo importante. Esta lista no vuelve a salir.</p><Boton tipo="borde" onClick={fuera}>Entendido</Boton></section>
  // En Hoy, solo el paso siguiente; al tocarlo sale la lista entera
  if (!toda) return <section class="primeros"><button type="button" class="una-linea" aria-expanded="false" onClick={() => setAbre(true)}><span><b>Tu primera semana, {n} de 5</b><small>{sig[0]}</small></span><Icono n="mas" t={20} /></button></section>
  return (<section class="primeros"><h2>Tu primera semana</h2><div class="barra-i" role="img" aria-label={`${n} de 5`}><i style={{ width: `${n * 20}%` }} /></div>
    <ul>{l.map((x) => <li key={x[0]} class={x[1] ? 'si' : x === sig ? 'ya' : ''}><i aria-hidden="true">{x[1] && <Icono n="bien" t={16} w={3} />}</i><span>{x[0]}{x[1] && <span class="solo-voz">, hecho</span>}</span>{!x[1] && GUIAS[x[2]] && <button type="button" class="enlace" aria-label={`Cómo: ${x[0]}`} onClick={() => ir(`/yo/guia/${x[2]}`)}>Cómo</button>}</li>)}</ul>
    <Boton tipo="texto" onClick={() => { fuera(); avisar('Quitada. Las guías siguen en «Ayuda»') }}>Ya me apaño, quítala</Boton></section>)
}
