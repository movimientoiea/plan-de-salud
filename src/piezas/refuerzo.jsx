import { Aviso, Fichas } from './basicas.jsx'
import { RESPUESTAS, responde } from '../lib/refuerzo.js'

// Cómo ha sentado lo último a lo que cuidas. De aquí sale si el refuerzo sube, se queda o baja
export function ComoVa({ l, alResponder }) {
  const p = l.filter((x) => x.pregunta), hinchadas = l.filter((x) => x.hoy === 'hinchada'), fisio = l.filter((x) => !x.pregunta && x.fisio)
  return (<>
    {p.length > 0 && <section class="banda como-va">{p.map((x) => <div key={x.z}><h2>{x.otra ? `¿Cómo tienes hoy ${x.z}?` : `¿Cómo ha ido ${x.z} desde el último entreno?`}</h2>
      <Fichas etiqueta={`Cómo va ${x.z}`} opciones={RESPUESTAS(x.z)} valor={null} alCambiar={(v) => alResponder(x.e, { ...x.e.respuesta, [x.z]: responde(x.e.respuesta?.[x.z], v) })} /></div>)}</section>}
    {hinchadas.map((x) => <Aviso key={x.z} tono="ojo" icono="ojo">Con {x.z} así, hoy no le metas carga. Si está caliente o roja, si tienes fiebre o si no puedes apoyarte, ve hoy al médico.</Aviso>)}
    {fisio.map((x) => <Aviso key={x.z} tono="ojo" icono="ojo">Van tres entrenos seguidos en los que {x.z} acaba peor. Toca que lo vea un fisio o tu médico.</Aviso>)}
  </>)
}
