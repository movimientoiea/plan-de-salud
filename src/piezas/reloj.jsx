// El reloj, a la vista: cuenta, suena a falta de tres segundos y deja la pantalla encendida mientras corre
import { useEffect, useRef, useState } from 'preact/hooks'
import { Boton, Contador, Fichas, Hoja, Icono } from './basicas.jsx'
import { DE_SERIE, FORMAS, abreSonido, acabar, alTocar, apaga, callado, comoSalio, deEste, empezar, enciende, explica, lectura, mudo, parar, pita, ponMudo, quitar, ronda, saltar, seguir, texto, vuelta } from '../lib/reloj.js'
import { cuando } from '../lib/fechas.js'

const CADA = [[30, '0:30'], [60, '1:00'], [90, '1:30'], [120, '2:00'], [180, '3:00']], DESCANSO = [[30, '0:30'], [60, '1:00'], [90, '1:30'], [120, '2:00']]
// Pinta cinco veces por segundo mientras corre, y suena en el cambio
function useMarcha(x) {
  const [, pinta] = useState(0), antes = useRef(null), corre = !!x && !x.para && !x.fin
  useEffect(() => {
    if (!corre) { apaga(); return }
    abreSonido(); enciende(); const suelta = alTocar()
    const vuelve = () => { if (!document.hidden) { antes.current = null; abreSonido(); enciende(); pinta((n) => n + 1) } }
    const tic = () => {
      const l = lectura(x), s = l.quedan == null ? null : Math.ceil(l.quedan), a = antes.current; antes.current = { tramo: l.tramo, s }
      if (a && !document.hidden) { if (a.tramo !== l.tramo) { if (l.fase !== 'descansa') pita(true) } else if (s !== a.s && s >= 1 && s <= 3) pita(false) }
      pinta((n) => n + 1); if (l.fase === 'fin') acabar(x.ini + (x.c.min ?? 0) * 60000)
    }
    tic(); const i = setInterval(tic, 200); document.addEventListener('visibilitychange', vuelve)
    return () => { clearInterval(i); suelta(); document.removeEventListener('visibilitychange', vuelve); apaga() }
  }, [corre, x])
}
// Tras recargarse la app, el iPhone la deja muda hasta que la tocas
export const Callado = () => callado.value && !mudo.value ? <Boton tipo="borde" icono="voz" onClick={abreSonido}>Que vuelva a sonar</Boton> : null
export function Reloj({ id, c, ultima, titulo, alCambiar }) {
  const x = deEste(id), l = x && lectura(x), parado = !!x?.para && !x.fin; useMarcha(x)
  const va = l?.fase === 'trabaja' || l?.fase === 'descansa', empieza = () => { abreSonido(); empezar(id, c) }
  return (
    <section class={`banda reloj ${l?.fase ?? ''}`} aria-label={`Reloj: ${FORMAS[c.tipo]}`}>
      <header><h2>{titulo ?? texto(c)}</h2>{!x && alCambiar && <button type="button" class="redondo" aria-label="Cambiar el reloj" onClick={alCambiar}><Icono n="lapiz" /></button>}
        {x && <button type="button" class="redondo" aria-label={mudo.value ? 'Poner el sonido' : 'Quitar el sonido'} aria-pressed={!mudo.value} onClick={() => { ponMudo(!mudo.value); abreSonido() }}><Icono n={mudo.value ? 'mudo' : 'voz'} /></button>}</header>
      {!x ? <><p>{explica(c)}</p>{ultima && <p class="gris">La última vez ({cuando(ultima.fecha)}), {comoSalio(ultima)}.</p>}<Boton tipo="tinta" icono="reloj" onClick={empieza}>Empezar el reloj</Boton></> : <>
        <div class="cuenta-atras"><span>{parado ? 'Parado' : l.dice}</span><b role="timer">{l.cifra}</b>{l.fase !== 'fin' && <i aria-hidden="true"><u style={{ width: `${Math.max(0, Math.min(1, l.parte)) * 100}%` }} /></i>}</div>
        <p class="solo-voz" role="status">{parado ? 'Parado' : l.dice}</p>
        {c.tipo === 'rondas' && l.fase !== 'prepara' && <div class="rondas"><button type="button" class="redondo borde" aria-label="Quitar una ronda" disabled={!x.n} onClick={() => ronda(-1)}><Icono n="menos" w={2.5} /></button><p><b>{x.n}</b> {x.n === 1 ? 'ronda' : 'rondas'}</p>{l.fase === 'fin' ? <button type="button" class="redondo borde" aria-label="Añadir una ronda" onClick={() => ronda()}><Icono n="mas" w={2.5} /></button> : <Boton tipo="tinta" onClick={() => ronda()}>Ronda hecha</Boton>}</div>}
        {c.tipo === 'super' && l.fase === 'trabaja' && !parado && <Boton tipo="tinta" icono="bien" onClick={() => { abreSonido(); vuelta() }}>Vuelta hecha</Boton>}
        {c.tipo === 'super' && l.fase === 'descansa' && !parado && <Boton tipo="tinta" onClick={saltar}>Sigo ya</Boton>}
        {c.tipo === 'tiempo' && l.fase === 'trabaja' && !parado && <Boton tipo="tinta" icono="bien" onClick={() => acabar()}>Acabado</Boton>}
        {!parado && l.fase !== 'fin' && <Callado />}
        <div class="enlaces">{l.fase !== 'fin' && (va || l.fase === 'prepara') && !(c.tipo === 'super' && l.fase === 'trabaja' && !parado) && <button type="button" class="enlace" onClick={() => parado ? (abreSonido(), seguir()) : parar()}>{parado ? 'Seguir' : 'Parar'}</button>}<button type="button" class="enlace" onClick={() => quitar(id)}>Volver a cero</button></div>
        {l.fase === 'prepara' && <p class="nota">Con el móvil bloqueado o en silencio puede no sonar. Déjalo a la vista.</p>}</>}
    </section>)
}
// Elegir la forma y sus números. Vale para un bloque de una tabla y para el reloj suelto
export function Forma({ c, alCambiar, sin }) {
  const pon = (y) => alCambiar({ ...c, ...y })
  return (<div class="junto forma">
    <Fichas clase="dos-f" etiqueta="Cómo se hace" opciones={[...(sin ? [['', sin]] : []), ...Object.entries(FORMAS)]} valor={c?.tipo ?? ''} alCambiar={(t) => alCambiar(t ? c?.tipo === t ? c : DE_SERIE[t] : null)} />
    {c && <p class="gris">{explica(c)}</p>}
    {c?.tipo === 'emom' && <><span class="etiqueta">Cada cuánto</span><Fichas etiqueta="Cada cuánto" opciones={CADA.some(([n]) => n === c.cada) ? CADA : [...CADA, [c.cada, `${c.cada} s`]]} valor={c.cada} alCambiar={(cada) => pon({ cada })} /></>}
    {(c?.tipo === 'tiempo' || c?.tipo === 'super') && <Contador etiqueta="Vueltas" valor={c.vueltas} paso={1} min={1} max={50} unidad="vueltas" alCambiar={(vueltas) => pon({ vueltas })} />}
    {(c?.tipo === 'emom' || c?.tipo === 'rondas') && <Contador etiqueta="Duración" valor={c.min} paso={1} min={1} max={90} alCambiar={(min) => pon({ min })} />}
    {c?.tipo === 'tiempo' && <Contador etiqueta="Tope" valor={c.min ?? 15} paso={1} min={1} max={90} alCambiar={(min) => pon({ min })} />}
    {c?.tipo === 'super' && <><span class="etiqueta">Descanso al acabar cada vuelta</span><Fichas etiqueta="Descanso" opciones={DESCANSO.some(([n]) => n === c.descanso) ? DESCANSO : [...DESCANSO, [c.descanso, `${c.descanso} s`]]} valor={c.descanso} alCambiar={(descanso) => pon({ descanso })} /></>}
  </div>)
}
export function HojaReloj({ abierta, c, alCerrar, alGuardar }) {
  const [v, set] = useState(c ?? null); useEffect(() => { if (abierta) set(c ?? null) }, [abierta])
  return <Hoja titulo="Cómo se hace" abierta={abierta} alCerrar={alCerrar}>{abierta && <div class="junto"><Forma c={v} alCambiar={set} sin="Sin reloj" /><Boton onClick={() => { alGuardar(v); alCerrar() }}>Guardar</Boton></div>}</Hoja>
}
