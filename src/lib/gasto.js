// Mejora 4: el semáforo de cada domingo (cintura, fuerza y peso a la vez) y lo que gastas de verdad.
import { ejercicios, mismo } from './calculo.js'
import { hechos, medidas } from './datos.js'
import { dias as entre, suma } from './fechas.js'
import { comido } from './semana.js'

const media = (l) => l.reduce((s, n) => s + n, 0) / l.length
// La recta que mejor pasa por tus pesos: kilos al día, y cuánto puede bailar
function recta(l) {
  const n = l.length, x = l.map((p) => p.x), mx = media(x), my = media(l.map((p) => p.y)), sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0)
  if (n < 3 || !sxx) return null
  const b = l.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / sxx, sse = l.reduce((s, p) => s + (p.y - my - b * (p.x - mx)) ** 2, 0)
  return { b, error: Math.max(0.4, Math.sqrt(sse / (n - 2))) / Math.sqrt(sxx) }
}
const pesos = (fin, atras) => { const ini = suma(fin, 1 - atras); return medidas.value.filter((m) => m.kg != null && m.fecha >= ini && m.fecha <= fin).map((m) => ({ f: m.fecha, x: entre(ini, m.fecha), y: Number(m.kg) })).sort((a, b) => a.x - b.x) }

// ---------- Lo que gastas de verdad ----------
// Lo que comes menos lo que sube tu peso (o más lo que baja), a 7.700 kcal el kilo. Solo con días de comida enteros; si faltan muchos, no se dice nada
export const PIDE = { pesos: 8, dias: 21, parte: 0.7 }
export function gastoReal(fin) {
  const l = pesos(fin, 35), a = l[0], b = l.at(-1), dura = a ? b.x - a.x : 0
  const todos = Array.from({ length: dura }, (_, i) => comido(suma(a.f, i))), con = todos.filter((d) => d?.entero && !d.libre), va = { pesos: l.length, dura, comida: con.length, de: dura }
  if (l.length < PIDE.pesos || dura < PIDE.dias || con.length < dura * PIDE.parte) return va
  const r = recta(l), come = media(con.map((d) => d.kcal)), var_ = con.reduce((s, d) => s + (d.kcal - come) ** 2, 0) / Math.max(1, con.length - 1)
  // El baile del peso, el de los días que faltan y un 4 % de lo que se apunta
  const g = come - r.b * 7700, m = 1.28 * Math.hypot(r.error * 7700, Math.sqrt(var_ / con.length * (1 - con.length / dura)), come * 0.04), d = (n) => Math.round(n / 10) * 10
  const kilo = g / media(l.map((p) => p.y))
  // Menos de 20 kcal por kilo o más de 50 no es un gasto creíble: falta comida por apuntar o es agua
  return kilo < 20 || kilo > 50 ? { ...va, raro: true } : m > 350 ? { ...va, baila: true } : { ...va, kcal: d(g), min: d(g - m), max: d(g + m) }
}

// ---------- El semáforo ----------
const primeras = (t) => { const n = String(t ?? '').match(/\d+/); return n ? +n[0] : null }
const tope = (e) => { const m = {}; for (const x of ejercicios(e)) if (x.kg) { const k = mismo(x.nombre); if (!m[k] || x.kg > m[k].kg) m[k] = { n: x.nombre, kg: Number(x.kg), reps: primeras(x.reps) } } return m }
// Los kilos de esta semana frente a los de la última vez, ejercicio a ejercicio. Si cambian mucho las repeticiones, no se comparan
export function fuerzaDe(l, fin) {
  const antes = {}, ahora = {}
  for (const e of [...hechos.value].sort((a, b) => a.fecha.localeCompare(b.fecha))) {
    if (e.fecha > fin || entre(e.fecha, l) > 35) continue
    for (const [k, x] of Object.entries(tope(e))) if (e.fecha < l) antes[k] = x; else if (!ahora[k] || x.kg > ahora[k].kg) ahora[k] = x
  }
  const c = Object.keys(ahora).filter((k) => antes[k] && Math.abs((ahora[k].reps ?? 0) - (antes[k].reps ?? 0)) <= 3).map((k) => ({ n: ahora[k].n, d: ahora[k].kg - antes[k].kg }))
  return c.length ? { dif: Math.round(media(c.map((x) => x.d)) * 2) / 2, bajan: c.filter((x) => x.d < 0).sort((a, b) => a.d - b.d).map((x) => x.n) } : null
}
// Más de un 1 % de tu peso por semana, tres semanas seguidas
function deprisa(fin) { const l = pesos(fin, 21), r = l.length >= 5 && l.at(-1).x - l[0].x >= 14 ? recta(l) : null; return !!r && -r.b * 7 > media(l.map((p) => p.y)) / 100 }
export function semaforo(s) {
  const kg = s.kg?.dif ?? null, cm = s.cintura?.dif ?? null, fu = fuerzaDe(s.l, s.fin), fiestas = s.fiestas.length > 0
  if (kg == null || (cm == null && !fu)) return null
  const veloz = deprisa(s.fin), sube = kg > (fiestas ? 0.5 : 0.3), ancha = cm != null && cm >= 1, floja = fu != null && fu.dif <= -2.5
  const t = veloz ? 'Vas demasiado deprisa' : floja ? 'Te ha bajado la fuerza' : sube && ancha ? 'Esta semana has subido' : ancha ? 'Te ha subido la cintura' : sube ? cm != null ? 'Más peso, con la cintura en su sitio' : 'Te ha subido el peso'
    : fiestas && Math.abs(kg) <= 0.5 ? 'Te mantienes, que era la meta' : cm != null && cm <= -0.3 ? fu ? 'Bajas grasa y mantienes músculo' : 'Bajas grasa' : kg <= -0.2 ? 'Bajas a buen ritmo' : 'Te mantienes'
  const agua = `En una semana, casi todo suele ser agua: mira si se repite.${s.comida.fuera > 0 ? ' Lo de fuera de tu plan lo tienes en los números.' : ''}`
  const porque = [veloz && 'Llevas tres semanas perdiendo más de un 1\u00a0% de tu peso por semana. Así también se va músculo: cuéntaselo a tu nutricionista.', floja && `Has movido menos kilos que la última vez${fu.bajan.length ? ` en ${fu.bajan[0].toLowerCase()}` : ''}. Puede ser cansancio o poco sueño. Si algo duele, para y que lo miren.`, (sube || ancha) && agua].filter(Boolean)
  return { t, porque, l: [['Cintura', cm, 'cm', ancha && 'sube'], ['Fuerza', fu?.dif ?? null, 'kg', floja && 'baja'], ['Peso', kg, 'kg', veloz ? 'deprisa' : sube && 'sube']] }
}
