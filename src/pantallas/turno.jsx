import { useState } from 'preact/hooks'
import { Boton, Campo, Fichas } from '../piezas/basicas.jsx'
import { Reloj24 } from '../piezas/marca.jsx'
import { dias, guardarDia, guardarPerfil, perfil } from '../lib/datos.js'
import { hoy } from '../lib/fechas.js'
import { TURNOS, horasDe, pasosDe, puestos, turnoDe } from '../lib/turno.js'
import { cuentas } from './comida.jsx'

// Un toque al empezar el día. Tocar otra vez el mismo lo quita
export function MarcaTurno({ f = hoy() }) {
  if (!puestos()) return null
  const t = turnoDe(f); return <Fichas clase="de-turno" etiqueta="Cómo es tu día" opciones={TURNOS} valor={t} alCambiar={(n) => guardarDia(f, { turno: n === t ? '' : n })} />
}
export const conReloj = (a) => a && (a.t === 'dia' || a.t === 'noche')
export function DiaDeTurno({ a }) {
  const { comidas } = cuentas(a.f), { l, toca } = pasosDe(a, comidas.filter((c) => !c.fiesta)), h = horasDe(a.t)
  return (<>
    <Reloj24 de={h.de} a={h.a} toca={toca} dice={`Reloj de 24 horas: sala de ${h.de} a ${h.a}${toca ? `. Ahora toca ${toca.corto}, a las ${toca.h}` : ''}`} />
    <ul class="filas de-turno-l">{l.map((x) => <li key={x.k}><div><span><b>{x.t}</b><small>{x.d}</small></span><b class="dato">{x.h}</b></div></li>)}</ul></>)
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
      <Hora k="mala" n="Tu hora mala" ayuda="Cuándo te aviso ese día." serie={av?.antojo?.h} />
      <Hora k="cierre" n="Cierras el día" ayuda={t === 'noche' ? 'Si pones una hora de antes de las 16:00, te lo pido al día siguiente.' : undefined} serie={av?.noche?.h} />
    </div>
    <Boton onClick={() => { if (!puestos()) guardarPerfil({ turnos: { ...p, si: true } }); alAcabar() }}>Listo</Boton></>)
}
