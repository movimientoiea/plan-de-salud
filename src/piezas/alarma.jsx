// El temporizador del propio Reloj del iPhone, para que suene aunque cierres Aplomo.
// Una web no puede ponerlo: se lo pide a un atajo que se crea una vez y recibe los segundos. Fuera del iPhone, nada de esto se ve.
import { signal } from '@preact/signals'
import { useState } from 'preact/hooks'
import { Boton, Hoja } from './basicas.jsx'

export const NOMBRE = 'Reloj Aplomo'
export const esIphone = () => /iPhone|iPad/.test(navigator.userAgent)
export const enlaceReloj = (seg) => `shortcuts://run-shortcut?name=${encodeURIComponent(NOMBRE)}&input=text&text=${Math.max(1, Math.round(seg))}`
/** Si ya has creado el atajo en este móvil y ha sonado */
export const listo = signal(localStorage.getItem('plan-reloj-iphone') === 'si')
const guarda = (v) => { listo.value = v; if (v) localStorage.setItem('plan-reloj-iphone', 'si'); else localStorage.removeItem('plan-reloj-iphone') }
const T = ({ children }) => <b>{children}</b>

/** quedan: función que dice los segundos que faltan en el momento del toque. para: a qué suena. corto: solo un enlace, para el pie del descanso */
export function AlReloj({ quedan, para = 'el siguiente paso', corto }) {
  const [guia, setGuia] = useState(false), [puesto, setPuesto] = useState(null)
  if (!esIphone()) return null
  // Lleva la hora a la que suena: si cambias de paso, el botón vuelve
  const suena = puesto && Math.abs(puesto - Date.now() - quedan() * 1000) < 2500
  const pon = (e) => { const s = quedan(); e.currentTarget.href = enlaceReloj(s); setPuesto(Date.now() + s * 1000) }
  return (<div class="al-reloj">
    {!listo.value ? <button type="button" class="enlace" onClick={() => setGuia(true)}>{corto ? 'Al Reloj del iPhone' : 'Que suene aunque cierre Aplomo'}</button>
      : suena ? <p class="nota" role="status">Enviado al Reloj del iPhone. Si paras aquí, páralo también allí.</p>
        : corto ? <a class="enlace" href={enlaceReloj(quedan())} onClick={pon}>Al Reloj del iPhone</a>
          : <><a class="boton borde" href={enlaceReloj(quedan())} onClick={pon}>Al Reloj del iPhone</a><p class="nota">Suena para {para}, aunque cierres Aplomo. <button type="button" class="enlace" onClick={() => setGuia(true)}>Cómo va</button></p></>}
    <GuiaReloj abierta={guia} alCerrar={() => setGuia(false)} /></div>)
}
export function GuiaReloj({ abierta, alCerrar }) {
  const [probado, setProbado] = useState(false), [mal, setMal] = useState(false), cierra = () => { setProbado(false); setMal(false); alCerrar() }
  return (<Hoja titulo="Con el Reloj del iPhone" abierta={abierta} alCerrar={cierra}>{abierta && <div class="junto">
    <p>El Reloj del iPhone suena en silencio, en No molestar y aunque cierres Aplomo. Para usarlo desde aquí hace falta un atajo. Se crea una vez, en dos minutos.</p>
    <ol class="pasos numeros">
      <li><p>Abre la app <T>Atajos</T> y toca el <T>+</T>.</p></li>
      <li><p>Busca <T>temporizador</T> y toca <T>Iniciar temporizador</T>.</p></li>
      <li><p>Toca el número del bloque y, encima del teclado, elige <T>Entrada del atajo</T>. Al lado, cambia <T>minutos</T> por <T>segundos</T>.</p></li>
      <li><p>Toca el nombre de arriba, elige <T>Renombrar</T> y escribe <b>{NOMBRE}</b>, tal cual. Después, cierra el atajo.</p></li>
      <li><p>Vuelve aquí y pruébalo. Si el iPhone pide permiso, di que sí.</p>
        <a class="boton tinta" href={enlaceReloj(10)} onClick={() => { setProbado(true); setMal(false) }}>Probar con 10 segundos</a></li>
    </ol>
    {probado && !mal && <div class="oyes"><p role="status">¿Ha sonado el Reloj a los 10 segundos?</p><div class="dos"><Boton tipo="borde" onClick={() => setMal(true)}>No</Boton><Boton tipo="tinta" onClick={() => { guarda(true); cierra() }}>Sí</Boton></div></div>}
    {mal && <div class="junto" role="status"><p><b>Mira estas tres cosas y prueba otra vez.</b></p><p>El atajo se llama <b>{NOMBRE}</b>, con esas mayúsculas y sin nada más.</p><p>En el bloque pone <b>Entrada del atajo</b> y <b>segundos</b>.</p><p>En la app Reloj, en Temporizadores, <b>Al finalizar</b> tiene un sonido y no «Detener reproducción». El volumen del timbre, alto.</p></div>}
    <p class="nota">Sirve para un aviso cada vez: el siguiente paso o el descanso. Los intervalos siguen sonando con Aplomo.</p>
    <p class="nota">Sin atajo también puedes: «Oye Siri, temporizador de ocho minutos».</p>
    {listo.value && <button type="button" class="enlace" onClick={() => { guarda(false); cierra() }}>Dejar de usarlo</button>}</div>}</Hoja>)
}
