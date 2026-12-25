import { mismo } from './calculo.js'
import { num } from './fechas.js'

// ---------- ¿Se hace con kilos? ----------
// Manda lo que se ha puesto a mano, después lo que dice la lectura de la tabla y, si no dice nada, el nombre y cómo se cuenta
const CON = /mancuern|barra|kettlebell|pesa rusa|\bdiscos?\b|polea|maquina|\blastr|\bsaco\b|wall ?ball|balon medicinal|trineo|\bsled|granjero|farmer|press|curl|swing|thruster/
const SIN = /burpee|jumping|\bjacks?\b|\boso\b|gateo|sit ?-?ups?\b|abdominal|crunch|plancha|plank|hollow|superman|v ?-?ups?\b|carrera|correr|corriendo|trote|sprint|cinta|caminar|\bbici|bike|eliptica|ergometro|\bcomba\b|escalador|mountain climber|skipping|salto|flexiones|dominada|\bfondos\b|\bpino\b|elevaci\S* de piernas|estiramiento|movilidad/
const FONDO = /^[\d.,\s-]+(m|km|metros?|min|minutos?|s|seg|segundos?|cal|calorias?)\b/
export function llevaPeso(x) {
  if (x.kg) return true
  if (typeof x.peso === 'boolean') return x.peso
  const n = mismo(x.nombre), r = mismo(x.reps)
  if (CON.test(n)) return true
  // Cien sentadillas o cien zancadas seguidas y sin kilos en la tabla son con el peso del cuerpo
  return !(SIN.test(n) || FONDO.test(r) || (!x.series && parseInt(r, 10) >= 40))
}

// ---------- Lo que choca con lo que cuidas ----------
// La lectura avisa aparte y no toca la tabla. Aquí el aviso se pega a su ejercicio, con el cambio que propone: «ojo» es el porqué
function conChoque(x, choques) {
  const l = (choques || []).filter((c) => mismo(c.nombre) === mismo(x.nombre)), justo = l.find((c) => mismo(c.reps) === mismo(x.reps)), c = justo ?? l[0]; if (!c) return x
  // Si el aviso era de otras repeticiones, el cambio se hace con las de esta fila
  return { ...x, ojo: c.por, cambio: c.cambio && (justo ? c.cambio : { ...c.cambio, series: x.series, reps: x.reps }) }
}
export const choca = (x) => !!x.ojo && !x.visto && !porElegir(x)
// Hacer el cambio guarda el de la tabla dentro, para poder volver a él
export const cambiado = ({ cambio, ...x }) => ({ ...cambio, por: undefined, kg: null, puesto: false, dudoso: false, ojo: null, cambio: null, visto: false, antes: { nombre: x.nombre, series: x.series ?? null, reps: x.reps, kg: x.kg ?? null, detalle: x.detalle, musculos: x.musculos, peso: x.peso, dudoso: !!x.dudoso, ojo: x.ojo, cambio } })
// Al volver, el aviso ya se ha visto: no se repite
export const comoEstaba = (x) => ({ ...x.antes, para: null, puesto: false, visto: true, antes: null })

// ---------- Cuando la tabla da a elegir ----------
// La lectura trae cada opción suelta y con el número de su grupo. Aquí se quedan en una sola fila, con todas dentro, hasta que se elige
// Los metros de carrera se pueden hacer en máquina: los mismos en remo y en ski, y el doble en bici
function enMaquina(x, i) {
  const m = /^(?:carrera|correr|corriendo|trote)/.test(mismo(x.nombre)) && /^(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?) ?(m|km|metros?)$/.exec(mismo(x.reps)); if (!m) return [x]
  const n = Number(m[1].replace(/\./g, '').replace(',', '.')), u = m[2] === 'km' ? 'km' : 'm', de = (nombre, v) => ({ ...x, nombre, reps: `${num(v, 2)} ${u}`, kg: null, peso: false, musculos: ['cardio'], dudoso: false, opcion: x.opcion ?? `metros ${i}` })
  return [de('Remo', n), de('Ski', n), de('Bici', n * 2), de('Carrera', n)]
}
export function juntaOpciones(l, choques) {
  const grupos = {}, r = []
  for (const { opcion, ...x } of (l || []).flatMap(enMaquina).map((x) => conChoque(x, choques))) {
    if (opcion == null) { r.push(x); continue }
    if (grupos[opcion]) grupos[opcion].opciones.push(x)
    else r.push(grupos[opcion] = { ...x, opciones: [x] })
  }
  return r.map((x) => { if (x.opciones?.length > 1) return x; const { opciones: _, ...y } = x; return y })
}
// El título de la elección: los metros se preguntan por la máquina
export const cualDe = (x, hecho) => x.opciones.at(-1).nombre === 'Carrera' && x.opciones[0].nombre === 'Remo' ? `¿En qué ${hecho ? 'hiciste' : 'haces'} los ${x.opciones[0].reps}?` : hecho ? '¿Cuál hiciste?' : '¿Cuál haces?'
export const porElegir = (x) => !!x.opciones && !x.elegida
