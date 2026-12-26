// «Añadir algo» a una comida de un día: un yogur de coco, un trozo de pan. La dieta guardada no cambia nunca.
// Lo añadido va en los alimentos de esa comida con mas: true. Con «por», entra en vez de otro; sin él, además.
import { deAlimento } from './alimentos.js'
import { medidasDe } from './medidas-caseras.js'

// Lo que se propone de primeras: lo que pusiste la última vez; si no, una pieza; si no, una cantidad corriente
const DE_SERIE = { hidrato: 40, proteina: 100, lacteo: 100, grasa: 15, fruta: 150, verdura: 100, otro: 20 }
export function gramosDe(a, antes = [], propias) {
  const ya = antes.find((x) => x.n === a.n)?.gr, m = medidasDe(a.n, propias)[0]
  return ya ?? (m ? m.g : a.c === 'hidrato' && /cocid|patata|boniato|guiso|dulce/i.test(a.n) ? 150 : DE_SERIE[a.c] ?? 100)
}
export const pasoDe = (gr) => gr < 30 ? 5 : gr < 300 ? 10 : 25
// Lo último que añadiste, sin repetir y sin lo que se quedó en un solo día de hace mucho
export const ultimos = (dias, n = 5) => {
  const l = []
  for (const d of Object.values(dias).sort((a, b) => b.fecha.localeCompare(a.fecha))) for (const c of Object.values(d.comidas ?? {})) for (const x of c.alimentos ?? []) if (x.mas && !l.some((y) => y.n === x.n)) l.push(sinSitio(x))
  return l.slice(0, n)
}
const sinSitio = ({ por: _, mas: __, ...x }) => x
// al: lo que comes ahora; i: en vez de cuál (o null, además)
export function ponMas(al, x, i = null) {
  const nuevo = { ...sinSitio(x), mas: true }, viejo = i == null ? null : al[i]
  if (!viejo) return [...al, nuevo]
  // En vez de algo que ya habías añadido además: se va sin dejar rastro. En vez de uno del plan: se recuerda cuál era
  const por = viejo.por ?? (viejo.mas ? null : viejo.n)
  return al.map((y, j) => j === i ? { ...nuevo, ...(por ? { por } : {}) } : y)
}
// Al cambiar de plato, lo que añadiste además se viene contigo. Lo que iba en vez de algo, no: ese algo ya no está
export const conLoTuyo = (al, op) => { const l = al.filter((x) => x.mas && !x.por); return l.length ? [...op.alimentos, ...l] : null }
// Los números de un envase: por 100 g, como vienen escritos
export function deEnvase({ n, kcal, p, gr }) {
  const t = String(n ?? '').trim().slice(0, 60)
  if (t.length < 2) return { mal: 'Ponle un nombre' }
  if (!(kcal >= 0) || kcal > 900) return { mal: 'Las calorías por 100 g van de 0 a 900' }
  if (p != null && (!(p >= 0) || p > 100 || p * 4 > kcal * 1.15 + 5)) return { mal: 'Esa proteína no cuadra con las calorías' }
  if (!(gr > 0) || gr > 1500) return { mal: 'Pon los gramos que te vas a comer' }
  return { x: { n: t[0].toUpperCase() + t.slice(1), gr: Math.round(gr), kcal100: kcal, ...(p != null ? { p100: p } : {}) } }
}
export const kcalDe = (x) => Math.round(deAlimento(x).kcal)
