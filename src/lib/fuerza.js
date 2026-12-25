import { ejercicios, mismo } from './calculo.js'
import { hoy, dias, suma } from './fechas.js'
import { llevaPeso, porElegir } from './tabla.js'
import { salioEntero } from './series.js'

// ---------- Con qué kilos probar hoy ----------
// Sube un poco solo si la última vez lo acabaste, con todas las repeticiones, y te guardaste dos o más. En todo lo demás, los mismos kilos.
// Lo que el usuario apunta en «¿Algo que deba tener en cuenta?» frena siempre: ante la duda, no se sube.
const ZONAS = [
  { z: 'la rodilla', si: /rodilla|menisco|rotul|cruzado/, musculos: ['cuadriceps', 'femoral', 'gluteo', 'gemelo'], en: /sentadilla|prensa|zancad|bulgara|hack|pierna|cuadriceps|femoral|peso muerto|gemelo|gluteo|hip thrust|puente|aductor|abductor|subida|cajon|salto|burpee|trineo/ },
  { z: 'el hombro', si: /hombro|manguito|supraespinoso|clavicula/, musculos: ['hombros', 'pecho'], en: /press|fondo|flexion|elevacion|apertura|cruce|remo al menton|dominada|jalon|face pull|pull ?over|contractora|militar|arnold|landmine|thruster|burpee|frances/ },
  { z: 'la espalda', si: /espalda|lumbar|lumbago|hernia|ciatica|discal/, musculos: ['lumbar', 'espalda'], en: /peso muerto|sentadilla|remo|buenos dias|hiperextension|hip thrust|militar|swing|good morning|prensa/ },
  { z: 'el codo', si: /codo|epicond|epitroc/, musculos: ['biceps', 'triceps'], en: /curl|press|fondo|remo|dominada|jalon|flexion|triceps|biceps/ },
  { z: 'la muñeca', si: /muneca|tunel carpiano|\bmanos?\b/, musculos: ['biceps', 'triceps'], en: /curl|press|fondo|flexion|remo|peso muerto|dominada|jalon/ },
  { z: 'el cuello', si: /cuello|cervical/, musculos: ['hombros'], en: /press|encogimiento|militar|remo|sentadilla|jalon/ },
  { z: 'la cadera', si: /cadera|ingle|pubalgia|psoas/, musculos: ['cuadriceps', 'femoral', 'gluteo'], en: /sentadilla|prensa|zancad|bulgara|peso muerto|hip thrust|aductor|abductor|pierna|puente/ },
  { z: 'el tobillo', si: /tobillo|aquiles|\bpies?\b|plantar/, musculos: ['gemelo'], en: /gemelo|sentadilla|zancad|bulgara|salto|cajon|burpee|prensa/ },
]
export const zonas = (cuidado) => { const t = mismo(cuidado); return ZONAS.filter((x) => x.si.test(t)) }
export const carga = (z, x) => z.en.test(mismo(x.nombre)) || (x.musculos || []).some((g) => z.musculos.includes(mismo(g)))
// La zona que manda en este ejercicio. Si hay algo apuntado y no se sabe de qué parte es, frena en todos
export function frena(x, cuidado) {
  if (!mismo(cuidado)) return null
  const zz = zonas(cuidado)
  if (!zz.length) return 'todo'
  return zz.find((z) => carga(z, x))?.z ?? null
}
const altas = (r) => Math.max(0, ...(String(r || '').match(/\d+/g) || []).map(Number))
export const escalon = (kg) => kg < 25 ? 1 : 2.5

// Lo último que hiciste de verdad: si aquel día marcaste ejercicios y este no, no cuenta
function ultimaVez(hechos, nombre, id, dia) {
  const n = mismo(nombre); let r = null
  for (const e of hechos) {
    if (e.id === id || e.fecha > dia || (r && e.fecha <= r.e.fecha)) continue
    const l = ejercicios(e), marcado = l.some((x) => x.hecho), x = l.filter((y) => y.kg && mismo(y.nombre) === n && (y.hecho || !marcado)).at(-1)
    if (x) r = { e, x }
  }
  return r
}
export function propuesta(hechos, x, { cuidado = '', id, dia = hoy() } = {}) {
  if (porElegir(x) || !llevaPeso(x)) return null
  const u = ultimaVez(hechos, x.nombre, id, dia); if (!u) return null
  const antes = u.x.kg, igual = (por) => ({ antes, kg: antes, por }), zona = frena(x, cuidado), e = u.e.esfuerzo || 0
  // La tabla de hoy trae sus propios kilos: mandan, salvo que pidan más donde hay que tener cuidado
  if (x.kg && x.kg !== antes) return zona && x.kg > antes ? igual(zona === 'todo' ? 'Tu tabla pide más: hoy, no' : `No subas: cuida ${zona}`) : { antes, kg: x.kg, por: 'Lo pone tu tabla' }
  if (zona) return igual(zona === 'todo' ? 'Igual: tienes algo apuntado' : `Igual: cuida ${zona}`)
  if (dias(u.e.fecha, dia) > 21) return igual('Igual: hace más de tres semanas')
  if (/asistid|goma|banda/.test(mismo(x.nombre)) || !['fuerza', 'mixto'].includes(u.e.tipo) || !e) return igual('Igual que la última vez')
  if (e >= 9) return igual(e === 9 ? 'Repite: te guardaste una' : 'Repite: fue al límite')
  // Lo que salió de verdad, serie a serie: solo puede frenar, nunca hace subir
  if (salioEntero(u.x) === false) return igual(u.x.corta ? 'Igual: te quedaron series' : 'Igual: aún no salen todas')
  if (altas(x.reps) > altas(u.x.reps)) return igual('Igual: hoy son más repeticiones')
  // Si aquel día se quitó una serie por ir justo, cuenta la que ponía la tabla
  if ((x.series || 0) > (u.x.de_tabla || u.x.series || 0)) return igual('Igual: hoy son más series')
  return { antes, kg: Math.min(500, antes + escalon(antes)), por: e === 8 ? 'Sube: te guardaste dos' : e === 7 ? 'Sube: te guardaste tres' : 'Sube: ibas con margen' }
}

// ---------- Series por músculo, en siete días y con las de hoy ----------
export const RAYA = 10
const GRANDES = ['pecho', 'espalda', 'hombros', 'cuádriceps', 'femoral', 'glúteo']
export function seriesDe(hechos, hoyE, { cuidado = '', dia = hoy() } = {}) {
  const m = {}, desde = suma(dia, -6), antes = suma(dia, -13)
  for (const e of [...hechos.filter((h) => h.id !== hoyE.id && h.fecha >= antes && h.fecha <= dia), { ...hoyE, fecha: dia }]) {
    const l = ejercicios(e), marcado = e.id !== hoyE.id && l.some((x) => x.hecho)
    for (const x of l) { const g = x.musculos?.[0]; if (!g || g === 'cardio' || (marcado && !x.hecho)) continue; m[g] ??= 0; if (e.fecha >= desde) m[g] += x.series || 1 }
  }
  const l = Object.entries(m).map(([grupo, n]) => ({ grupo, n })).sort((a, b) => b.n - a.n), libre = (g) => !zonas(cuidado).some((z) => z.musculos.includes(mismo(g)))
  // Con menos de una semana apuntada aún no se sabe si algo se queda corto
  const sabe = hechos.some((h) => h.fecha < desde), corto = sabe && (!mismo(cuidado) || zonas(cuidado).length) ? l.filter((x) => GRANDES.includes(x.grupo) && x.n < RAYA && libre(x.grupo)).at(-1) : null
  return { lista: l, corto: corto ? { ...corto, mas: Math.min(3, RAYA - corto.n) } : null }
}
