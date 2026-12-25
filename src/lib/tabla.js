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

// ---------- Cuando la tabla da a elegir ----------
// La lectura trae cada opción suelta y con el número de su grupo. Aquí se quedan en una sola fila, con todas dentro, hasta que se elige
// Los metros de carrera se pueden hacer en máquina: los mismos en remo y en ski, y el doble en bici
function enMaquina(x, i) {
  const m = /^(?:carrera|correr|corriendo|trote)/.test(mismo(x.nombre)) && /^(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?) ?(m|km|metros?)$/.exec(mismo(x.reps)); if (!m) return [x]
  const n = Number(m[1].replace(/\./g, '').replace(',', '.')), u = m[2] === 'km' ? 'km' : 'm', de = (nombre, v) => ({ ...x, nombre, reps: `${num(v, 2)} ${u}`, kg: null, peso: false, musculos: ['cardio'], dudoso: false, opcion: x.opcion ?? `metros ${i}` })
  return [de('Remo', n), de('Ski', n), de('Bici', n * 2), de('Carrera', n)]
}
export function juntaOpciones(l) {
  const grupos = {}, r = []
  for (const { opcion, ...x } of (l || []).flatMap(enMaquina)) {
    if (opcion == null) { r.push(x); continue }
    if (grupos[opcion]) grupos[opcion].opciones.push(x)
    else r.push(grupos[opcion] = { ...x, opciones: [x] })
  }
  return r.map((x) => { if (x.opciones?.length > 1) return x; const { opciones: _, ...y } = x; return y })
}
// El título de la elección: los metros se preguntan por la máquina
export const cualDe = (x, hecho) => x.opciones.at(-1).nombre === 'Carrera' && x.opciones[0].nombre === 'Remo' ? `¿En qué ${hecho ? 'hiciste' : 'haces'} los ${x.opciones[0].reps}?` : hecho ? '¿Cuál hiciste?' : '¿Cuál haces?'
export const porElegir = (x) => !!x.opciones && !x.elegida
