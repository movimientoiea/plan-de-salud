// Salir a andar: minutos y ritmo, y listo. Se puede apuntar aunque haya una tabla a medias o ya hayas entrenado ese día
import { useState } from 'preact/hooks'
import { Boton, Cabecera, Contador, Fichas, Hoja, ir, volver } from '../piezas/basicas.jsx'
import { Margen, Peso } from '../piezas/marca.jsx'
import { Dia, alDia } from '../piezas/dia.jsx'
import { RITMOS, calorias, kcalDe, ritmoDe } from '../lib/calculo.js'
import { avisar, guardar, guardarPaseo, hechos, perfil } from '../lib/datos.js'
import { di, hoy, num } from '../lib/fechas.js'

const CUANTO = [15, 30, 45, 60, 90]
function Paseo({ e, alAcabar }) {
  // La próxima vez sale como el último: si repites, solo hay que guardarlo
  const [v, set] = useState(() => { const u = e ?? hechos.value.find((x) => x.tipo === 'andar'); return { fecha: e?.fecha ?? hoy(), min: u?.tabla_min ?? 30, ritmo: u ? ritmoDe(u).k : null } })
  const r = RITMOS.find((x) => x.k === v.ritmo), k = r && calorias({ tipo: 'andar', esfuerzo: r.e, tabla_min: v.min, peso_kg: e?.peso_kg ?? perfil.value?.peso_kg })
  const guarda = async () => {
    const x = await guardarPaseo({ id: e?.id, fecha: v.fecha, minutos: v.min, esfuerzo: r.e, peso_kg: e?.peso_kg }); alAcabar()
    if (e) avisar('Cambiado'); else avisar(v.fecha === hoy() ? 'Paseo apuntado' : `Paseo apuntado ${alDia(v.fecha)}`, 'Deshacer', () => guardar('entrenos', { id: x.id, borrado: true }))
  }
  return (<>
    <div class="junto poco"><h3>Cuánto rato</h3><Fichas etiqueta="Minutos" opciones={CUANTO.map((n) => [n, `${n} min`])} valor={v.min} alCambiar={(min) => set({ ...v, min })} /></div>
    <div class="contadores"><Contador etiqueta="Paseo" valor={v.min} min={1} max={400} alCambiar={(min) => set({ ...v, min })} /></div>
    <div class="junto poco"><h3>A qué ritmo</h3><Fichas etiqueta="Ritmo" opciones={RITMOS.map((x) => [x.k, x.t])} valor={v.ritmo} alCambiar={(ritmo) => set({ ...v, ritmo })} />{r && <p class="gris">{r.d}</p>}</div>
    <Dia f={v.fecha} alCambiar={(fecha) => set({ ...v, fecha })} d="El día del paseo" />
    {k && <p class="crono"><span>Has gastado unas</span><b>{num(k.kcal)} kcal</b></p>}
    <Boton disabled={!r} onClick={guarda}>{!r ? 'Elige el ritmo' : e ? 'Guardar el cambio' : 'Guardar el paseo'}</Boton>
  </>)
}
export const HojaPaseo = ({ abierta, e, alCerrar }) => <Hoja titulo={e ? 'Cambiar el paseo' : 'Salir a andar'} abierta={abierta} alCerrar={alCerrar}>{abierta && <Paseo e={e} alAcabar={alCerrar} />}</Hoja>

// El paseo ya guardado. Sin tabla ni análisis: no gasta IA
export function FichaPaseo({ e }) {
  const [cambia, setCambia] = useState(false), k = calorias(e), r = ritmoDe(e), pon = (c) => guardar('entrenos', { id: e.id, ...c })
  const borrar = async () => { await pon({ borrado: true }); ir('/entrenos', true); avisar('Paseo quitado', 'Deshacer', () => pon({ borrado: false })) }
  return (
    <main class="pantalla aire">
      <Cabecera titulo={e.titulo || 'Paseo'} atras={() => volver('/entrenos')} dato={di(e.fecha, e.fecha.slice(0, 7) === hoy().slice(0, 7) ? 'dia' : 'corta')} />
      <div class="resumen"><Peso n={e.esfuerzo || 1} t={128} /><div><b class="grande">{num(kcalDe(e))}</b><span>kcal de más por andar</span></div></div>
      {k ? <div class="junto poco"><Margen min={k.min} max={k.max} v={k.kcal} /><p class="gris">Entre {num(k.min)} y {num(k.max)}.</p></div> : <p class="gris">Falta tu peso para calcularlas.</p>}
      <div class="junto poco"><p><b>{e.tabla_min} minutos, {r.t.toLowerCase()}.</b> {r.d}</p>
        <p class="gris">Los pasos de ese rato también salen en tus pasos del día, pero no suman calorías: se cuentan solo aquí.</p></div>
      <div class="junto"><Boton tipo="borde" icono="lapiz" onClick={() => setCambia(true)}>Cambiarlo</Boton><Boton tipo="texto medio-c" onClick={borrar}>Quitar este paseo</Boton></div>
      <HojaPaseo e={e} abierta={cambia} alCerrar={() => setCambia(false)} />
    </main>)
}
