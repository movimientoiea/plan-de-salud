import { useState } from 'preact/hooks'
import { Boton, Campo, Fichas } from '../piezas/basicas.jsx'
import { Reloj24 } from '../piezas/marca.jsx'
import { dias, guardarDia, guardarPerfil, perfil } from '../lib/datos.js'
import { hoy } from '../lib/fechas.js'
import { TURNOS, horasDe, pasosDe, puestos, sigueElDia, siestaDe, turnoDe } from '../lib/turno.js'
import { cuentas } from './comida.jsx'

// Un toque al empezar el día. Ya elegido, se queda en una línea con «Cambiar»; tocar otra vez el mismo lo quita
export function MarcaTurno({ f = hoy() }) {
  const t = turnoDe(f), [cambia, setCambia] = useState(false)
  if (!puestos()) return null
  if (t && !cambia) return <div class="de-turno turno-puesto"><b>{TURNOS.find(([k]) => k === t)[1]}</b><Boton tipo="texto" aria-label="Cambiar cómo es tu día" onClick={() => setCambia(true)}>Cambiar</Boton></div>
  return <Fichas clase="de-turno" etiqueta="Cómo es tu día" opciones={TURNOS} valor={t} alCambiar={(n) => { setCambia(false); guardarDia(f, { turno: n === t ? '' : n }) }} />
}
export const conReloj = (a) => a && (a.t === 'dia' || a.t === 'noche')
const pasos = (a) => pasosDe(a, cuentas(a.f).comidas.filter((c) => !c.fiesta))
export function DiaDeTurno({ a }) {
  const { toca } = pasos(a), h = horasDe(a.t)
  return <Reloj24 de={h.de} a={h.a} toca={toca} dice={`Reloj de 24 horas: sala de ${h.de} a ${h.a}${toca ? `. Ahora toca ${toca.corto}, a las ${toca.h}` : ''}`} />
}
export const FilasDeTurno = ({ a }) => <ul class="filas de-turno-l">{pasos(a).l.map((x) => <li key={x.k}><div><span><b>{x.t}</b><small>{x.d}</small></span><b class="dato">{x.h}</b></div></li>)}</ul>
// El día en que sales de una noche, hasta que pasa la hora de la siesta
export function SiestaDeHoy({ sueno }) {
  const s = siestaDe(hoy(), sueno), d = new Date()
  return s && d.getHours() * 60 + d.getMinutes() < s.fin ? <ul class="filas de-turno-l"><li><div><span><b>Hoy sales de noche: siesta</b><small>{s.d}</small></span><b class="dato">{s.h}</b></div></li></ul> : null
}
// En Yo: las horas de cada tipo de día
export function AjustesTurnos({ alAcabar }) {
  const p = perfil.value?.turnos ?? {}, [t, setT] = useState('noche'), h = horasDe(t), av = perfil.value?.avisos, pon = (c) => guardarPerfil({ turnos: { ...p, si: true, [t]: { ...p[t], ...c } } })
  const Hora = ({ k, n, ayuda, serie }) => <Campo t={n} ayuda={ayuda}><input type="time" value={h[k] ?? serie ?? ''} onChange={(e) => pon({ [k]: e.currentTarget.value || undefined })} /></Campo>
  return (<>
    <p>Cada mañana tocas en Hoy cómo es tu día. Lo que comes no cambia: solo las horas. Si no marcas nada, todo sigue igual.</p>
    <Fichas etiqueta="Tipo de día" opciones={TURNOS} valor={t} alCambiar={setT} />
    <div class="horas" key={t}>
      {(t === 'dia' || t === 'noche') && <><Hora k="de" n="Entras" /><Hora k="a" n="Sales" /></>}
      {t === 'noche' && <Hora k="cena" n="Cenas" ayuda="Vacío, la hora de tu plan. Siempre antes de las doce." />}
      {t === 'noche' && sigueElDia() && <Hora k="siesta" n="La siesta" ayuda="Al día siguiente. Mejor no más tarde de las 16:00." />}
      <Hora k="mala" n="Tu hora mala" ayuda="Cuándo te aviso ese día." serie={av?.antojo?.h} />
      <Hora k="cierre" n="Cierras el día" ayuda={t === 'noche' ? 'Si pones una hora de antes de las 16:00, te lo pido al día siguiente.' : undefined} serie={av?.noche?.h} />
    </div>
    {t === 'noche' && <div class="junto poco"><h3>Al salir</h3><Fichas etiqueta="Al salir" opciones={[['sigo', 'Sigo el día y hago siesta'], ['acuesta', 'Me acuesto']]} valor={sigueElDia() ? 'sigo' : 'acuesta'} alCambiar={(k) => pon({ acuesta: k === 'acuesta' || undefined })} /></div>}
    <Boton onClick={() => { if (!puestos()) guardarPerfil({ turnos: { ...p, si: true } }); alAcabar() }}>Listo</Boton></>)
}
