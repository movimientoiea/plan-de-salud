// El entrenador: una frase al día según cómo llegas, y los domingos una carta. Reglas fijas y datos tuyos, sin IA.
// Aprieta en el gimnasio, nunca con la comida, y con lo que cuidas no pide más
import { diaDePlan, maloDe, metaDe, toca } from './plan.js'
import { entrena, marcas, mismo } from './calculo.js'
import { dias, hechos, perfil, semanas } from './datos.js'
import { excesoDe, suenoTotal, tocado } from './dia.js'
import { di, dias as entre, enLetra, hoy, lista, lunes, mayus, minus, num, suma } from './fechas.js'
import { fiestaDe } from './fiestas.js'
import { ocupa } from './frente.js'
import { propuesta } from './fuerza.js'
import { comido, semanaDe } from './semana.js'
import { turnoDe } from './turno.js'

// Cómo llegas hoy. «flojo»: menos series y sin subir. «fresco»: se puede ir a por marca. Sin los tres toques no se supone nada bueno
export function comoLlega(f = hoy()) {
  const s = suenoTotal(f), d = dias.value[f], en = d?.energia ?? null, es = d?.estres ?? null, noche = turnoDe(suma(f, -1)) === 'noche'
  const horas = s == null ? null : `${num(s, 1)} ${s === 1 ? 'hora' : 'horas'}`
  if (s != null && s < 6) return { como: 'flojo', por: 'sueno', dice: `Has dormido ${horas}` }
  if (noche) return { como: 'flojo', por: 'noche', dice: 'Sales de noche' }
  if (tocado(f) && en != null && en <= 2) return { como: 'flojo', por: 'energia', dice: `Energía ${en} de 5` }
  if (tocado(f) && s >= 7 && en >= 4 && es <= 3) return { como: 'fresco', dice: `Energía ${en} de 5` }
  if (es >= 4) return { como: 'normal', por: 'estres', dice: `Estrés ${es} de 5` }
  return { como: 'normal', dice: s == null ? null : `Has dormido ${horas}` }
}
// En qué ejercicio se puede ir a por marca: el primero de lo último que hiciste que ya toque subir
export function aPorMarca(l, id) {
  const mejor = Object.fromEntries(marcas(hechos.value).map((m) => [mismo(m.nombre), m.mejor]))
  for (const x of l) { const p = propuesta(hechos.value, x, { cuidado: perfil.value?.cuidado, id }); if (p && p.kg > p.antes && p.kg > (mejor[mismo(x.nombre)] ?? 0)) return { x, p } }
  return null
}
const ABRE = { sueno: 'Has dormido poco y aquí estás.', noche: 'Has pasado la noche en la sala y aquí estás.', energia: 'Hoy vas con la reserva, y aquí estás.', estres: 'Traes mucho encima. Aquí se deja en la puerta.' }
const SUAVE = [['Hoy no hay que brillar, hay que venir.', 'Haz los tres primeros ejercicios. Si al acabar te queda gasolina, seguimos.'], ['Hoy vale con lo básico, bien hecho.', 'Una serie menos en cada ejercicio y a casa con ganas de volver.'], ['Los días así son los que cuentan.', 'Mismos kilos, sin prisa. Lo importante es no faltar.']]
const NORMAL = [['Los días normales son los que hacen el trabajo.', 'Llegas, haces tu tabla y te vas.'], ['Hoy no hace falta tener ganas. Hace falta empezar.', 'A los diez minutos ya estás dentro.'], ['Un entreno más y la semana pesa a tu favor.', 'Tu tabla, tu ritmo y a otra cosa.']]
const FUERTE = [['Has dormido y tienes energía. Hoy se aprieta.', 'Si la primera serie sale limpia, no hay excusa para las demás.'], ['Días como hoy no sobran. Úsalo.', 'La última serie de cada ejercicio, con intención.'], ['Hoy estás para más, y lo sabes.', 'Descansa lo justo entre series y no regales ninguna.']]
const HECHO = [['Hecho. Lo difícil era ir, y has ido.', 'Ahora, tu comida y a dormir a tu hora.'], ['Otro más en la barra.', 'Lo que queda de día es para recuperar.'], ['Has cumplido contigo.', 'Mañana ya se verá. Hoy, a descansar.']]
const LIBRE = [['Semana hecha. Descansar también cuenta.', 'Lo que hagas hoy, de regalo.'], ['Ya has hecho lo de esta semana.', 'Hoy, comer a tus horas y dormir.']]
const DESCANSO = [['Hoy no toca entrenar. También se avanza parando.', 'Come a tus horas y acuéstate a la tuya.'], ['El músculo se hace en días como hoy.', 'Tu plan de comida, y a dormir.'], ['Hoy, descanso puesto a propósito.', 'Lo siguiente ya tiene su día.']]
export function frase(f = hoy()) {
  if (fiestaDe(f) || ocupa(f)) return null
  const h = hechos.value.filter(entrena); if (!h.length) return null
  const c = comoLlega(f), i = Math.abs(entre('2026-01-05', f)), de = (l) => l[i % l.length], l = lunes(f), van = new Set(h.filter((e) => e.fecha >= l && e.fecha <= f).map((e) => e.fecha)).size, faltan = metaDe(l) - van, dp = diaDePlan(f), cuida = mismo(perfil.value?.cuidado)
  const pon = (tono, [t, d]) => ({ tono, dice: [tono, !['hecho', 'de descanso'].includes(tono) && c.dice && minus(c.dice)].filter(Boolean).join(', '), t, d })
  if (h.some((e) => e.fecha === f)) return pon('hecho', de(HECHO))
  if (maloDe(f)) return null
  if (faltan <= 0) return pon('de descanso', de(LIBRE))
  if (dp && !toca(dp)) return pon('de descanso', de(DESCANSO))
  if (c.como === 'flojo' || c.por === 'estres') { const [t, d] = de(SUAVE); return pon('suave', [`${ABRE[c.por]} ${t}`, d]) }
  if (c.como !== 'fresco') return pon('normal', de(NORMAL))
  const ult = h[0], m = aPorMarca((ult?.bloques ?? []).flatMap((b) => b.ejercicios ?? []).map((x) => ({ ...x, kg: null })))
  return pon('exigente', m ? [`La última vez, ${num(m.p.antes, 2)} kilos en ${minus(m.x.nombre)}, y te sobraba. Si hoy te toca, ${num(m.p.kg, 2)}.`, 'Si la primera serie sale limpia, no hay excusa para las demás.'] : [de(FUERTE)[0], cuida ? 'Aprieta donde puedas. Con lo que cuidas, igual que siempre.' : de(FUERTE)[1]])
}

// ---------- La carta del domingo ----------
// Un mal día y la vuelta: 300 kcal de más o más, y al día siguiente, dentro
export const MAL_DIA = 300
export function vueltas(desde, hasta) {
  const l = []
  for (let f = desde; f < hasta; f = suma(f, 1)) { if (!comido(f) || fiestaDe(f) || excesoDe(f) < MAL_DIA) continue; const m = suma(f, 1); l.push({ f, m, bien: !!comido(m) && excesoDe(m) < MAL_DIA / 2 }) }
  return l
}
export const hayCarta = (l) => { const s = semanaDe(l); return s.entrenos.n + s.paseos.n + s.comida.apuntados + s.cerrados > 0 }
export function carta(l) {
  const s = semanaDe(l), fin = s.fin < hoy() ? s.fin : hoy(), meta = metaDe(l), v = vueltas(l, fin), buena = v.find((x) => x.bien), dia = (f) => di(f, 'dia').split(' ')[0], n = s.entrenos.n
  const m = marcas(hechos.value).find((x) => x.superadas && x.fecha >= l && x.fecha <= s.fin)
  const t = n >= meta && !v.length ? 'Semana redonda. Y no ha sido suerte.' : n >= meta ? 'Has cumplido con tu semana, con días buenos y días de los otros.' : buena ? 'Esta semana no ha sido redonda, y eso es lo bueno: has vuelto.' : n || s.comida.apuntados > 2 ? 'Semana a medias. Lo que has hecho, hecho está.' : 'Semana corta. Aquí se empieza cada lunes.'
  const p = []
  if (buena) p.push(`El ${dia(buena.f)} te pasaste. El ${dia(buena.m)} ya estabas otra vez en tu plan. Eso es lo que cuenta.`)
  const hizo = [n && `has entrenado ${n === 1 ? 'un día' : `${enLetra(n)} días`}`, s.paseos.n && `has salido a andar ${s.paseos.n === 1 ? 'una vez' : `${enLetra(s.paseos.n, true)} veces`}`, s.comida.enteros && `has hecho entero tu plan de comida ${s.comida.enteros === 1 ? 'un día' : `${enLetra(s.comida.enteros)} días`}`].filter(Boolean)
  if (hizo.length) p.push(`${mayus(lista(hizo))}.${m ? ` Y has subido en ${minus(m.nombre)}: ${num(m.mejor, 2)} kilos.` : ''}`)
  if (s.antojos.n) p.push(s.antojos.bien ? `De ${s.antojos.n} ${s.antojos.n === 1 ? 'antojo' : 'antojos'}, has dejado pasar ${s.antojos.bien}.` : 'Los antojos han podido esta semana. Pasa, y ya sabes a qué hora vienen.')
  const inf = semanas.value[l]?.informe_estado === 'lista' ? semanas.value[l].informe : null
  const una = ocupa(fin) ? null : inf?.cambio ? { t: inf.cambio.que, d: inf.cambio.como } : s.hab.sueno != null && s.hab.sueno < 6.5 ? { t: 'Media hora más de cama', d: `Has dormido ${num(s.hab.sueno, 1)} horas de media. Es lo que más ayuda a todo lo demás.` }
    : n < meta ? { t: `Pon ya el día de tus ${enLetra(meta)} entrenos`, d: 'Elígelos hoy, antes de que se llene la semana.' } : s.comida.apuntados < 5 ? { t: 'Apunta la comida cinco días', d: 'También la que se sale del plan. Vale igual.' } : { t: 'Repite lo de esta semana', d: 'No hace falta añadir nada.' }
  return { t, p, una, texto: [t, ...p, una && `Para la que viene, una sola cosa. ${una.t}. ${una.d}`].filter(Boolean).join(' ') }
}
// El domingo desde el mediodía y el lunes entero
export function cartaDeHoy(d = new Date()) { const f = hoy(), n = d.getDay(), l = n === 0 && d.getHours() >= 12 ? lunes(f) : n === 1 ? suma(f, -7) : null; return l && !fiestaDe(f) && hayCarta(l) ? l : null }
