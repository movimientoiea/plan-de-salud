// «¿Lo has oído?»: ningún navegador sabe si el pitido ha salido por el altavoz, así que se pregunta una vez y, si no, se prueba de otra manera
import { Boton, dondeEstoy, propone } from './basicas.jsx'
import { MANERAS, callado, conMusica, loOigo, modos, noLoOigo, parteTecnico, pregunta, prueba } from '../lib/sonido.js'

const DICE = ['¿Has oído los pitidos?', 'He probado de otra manera. Sube el volumen con los botones del lado. ¿Y ahora?', 'Una más. ¿Los oyes?']
const LUEGO = { vista: 'Acaba de tocar un aviso. ¿Lo has oído?', bloq: 'Ha tocado un aviso con Aplomo escondida. ¿Lo has oído?' }
export function Sonido({ donde }) {
  const n = pregunta.value, m = modos.value[donde] ?? {}
  if (n >= MANERAS) return (<div class="oyes" role="status"><p><b>Tu móvil no lo deja sonar.</b> Cierra Aplomo del todo, ábrela otra vez y prueba de nuevo.</p>
    <div class="dos"><Boton tipo="borde" onClick={() => prueba(donde)}>Probar otra vez</Boton><Boton tipo="borde" onClick={() => { propone.value = { ...dondeEstoy(), tipo: 'falla', texto: `El reloj no suena.\n${parteTecnico()}` } }}>Avisar del fallo</Boton></div></div>)
  if (n != null) return (<div class="oyes"><p role="status">{DICE[n] ?? LUEGO[n]}</p>
    <div class="dos"><Boton tipo="borde" onClick={noLoOigo}>No</Boton><Boton tipo="tinta" onClick={loOigo}>Sí</Boton></div></div>)
  return (<div class="oyes">{callado.value && <Boton tipo="borde" icono="voz" onClick={() => prueba(donde)}>Que vuelva a sonar</Boton>}
    <p class="nota">{m.musica ? 'Va con tu música. En silencio o bloqueado, no suena.' : m.via === 'motor' ? 'Suena también en silencio, con la app a la vista.' : m.bloq === false ? 'Suena también en silencio. Tu móvil lo calla al bloquearse: déjalo a la vista.' : `Suena también en silencio y ${m.bloq ? 'con el móvil bloqueado' : 'debería hacerlo bloqueado'}. Mientras corre, para tu música.`}</p>
    <div class="enlaces"><button type="button" class="enlace" onClick={() => conMusica(donde, !m.musica)}>{m.musica ? 'Que suene siempre' : 'Dejar mi música'}</button><button type="button" class="enlace" onClick={() => prueba(donde)}>Probar el sonido</button></div></div>)
}
