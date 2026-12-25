// Las medidas leídas de una foto o de una captura: aquí se repasan antes de que nadie las guarde.
// La IA solo copia lo que pone. Pasar a kilos y centímetros, ver si cuadra y comparar con lo anterior lo hace este código. Nada se guarda sin tu sí.

// Lo mínimo que se registra. Lo demás sale en la ampliada
export const MINIMO = ['kg', 'grasa', 'cintura', 'pecho', 'cadera', 'brazo_i', 'brazo_d', 'muslo_i', 'muslo_d']
export const LIMITES = { kg: [30, 300], cintura: [30, 250], pecho: [30, 250], cadera: [30, 250], cuello: [20, 80], hombros: [30, 250], brazo_i: [10, 90], brazo_d: [10, 90], muslo_i: [20, 120], muslo_d: [20, 120], grasa: [2, 70], antebrazo_i: [10, 70], antebrazo_d: [10, 70], gemelo_i: [15, 80], gemelo_d: [15, 80] }
const CON_LADO = ['brazo', 'muslo', 'antebrazo', 'gemelo'], CM = { cm: 1, mm: .1, m: 100, in: 2.54 }, KG = { kg: 1, g: .001, lb: .45359237 }
const entre = (a, b) => Math.abs(Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5)), d1 = (n) => Math.round(n * 10) / 10

// «82,3», «82.3 kg», «1.082,5» → número. Lo que no es un número limpio, null
export function numero(t) {
  let s = String(t ?? '').replace(/\s/g, '').replace(/(kg|kilos?|lbs?|cms?|mm|in|m|g|%|")$/i, '')
  if (/^\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '')
  s = s.replace(/[,'’]/, '.'); return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null
}
function pasa(campo, valor, unidad) {
  const n = numero(valor); if (n == null) return null
  if (campo === 'grasa') return ['%', ''].includes(unidad) ? d1(n) : null
  const u = campo === 'kg' ? KG : CM, x = unidad ? u[unidad] : 1; return x ? d1(n * x) : null
}
// Cuánto puede moverse de una vez a otra sin que haya que mirarlo dos veces: más días, más margen
const margen = (k, dias) => k === 'grasa' ? 3 + dias / 15 : k === 'kg' ? .03 + dias * .0015 : .04 + dias * .001
const salta = (k, v, antes, dias) => k === 'grasa' ? Math.abs(v - antes) > Math.min(12, margen(k, dias)) : Math.abs(v - antes) / antes > Math.min(.25, margen(k, dias))

// r: lo que devuelve la función · medidas: las filas que ya hay · hoy: AAAA-MM-DD
// Devuelve { filas: [{ fecha, sinFecha, id, campos: [{ k, v, duda, tenia }], sinLado: [{ que, v }], fuera: [{ que, pone, por }] }], otros, dudas }
// duda: por qué hay que mirarlo · tenia: lo que ya había ese día y es distinto; no se pisa sin preguntar
export function repasa(r, medidas = [], hoy) {
  const vivas = medidas.filter((m) => !m.borrado), dia = new Map()
  for (const f of r?.dias ?? []) {
    const buena = /^\d{4}-\d\d-\d\d$/.test(f.fecha ?? '') && !Number.isNaN(Date.parse(f.fecha)) && new Date(f.fecha).toISOString().slice(0, 10) === f.fecha && f.fecha <= hoy && f.fecha >= '2000-01-01'
    const fecha = buena ? f.fecha : hoy, ya = vivas.find((m) => m.fecha === fecha), fila = dia.get(fecha) ?? { fecha, sinFecha: false, id: ya?.id ?? null, campos: [], sinLado: [], fuera: [] }
    fila.sinFecha ||= !buena
    for (const x of f.medidas ?? []) {
      const lado = CON_LADO.includes(x.que), k = x.que === 'peso' ? 'kg' : lado ? x.lado ? `${x.que}_${x.lado === 'izquierdo' ? 'i' : 'd'}` : null : LIMITES[x.que] ? x.que : null
      if (!k && !lado) continue
      const v = pasa(k ?? x.que, x.valor, x.unidad ?? '')
      if (v == null) { fila.fuera.push({ que: x.que, lado: x.lado ?? null, pone: String(x.valor ?? '').slice(0, 20), por: 'No se lee bien el número.' }); continue }
      const [a, b] = LIMITES[k ?? `${x.que}_i`] ?? [0, 0]
      if (v < a || v > b) { fila.fuera.push({ que: x.que, lado: x.lado ?? null, pone: String(x.valor).slice(0, 20), por: 'No me cuadra.' }); continue }
      // «Brazo» a secas: no se elige lado por él
      if (!k) { fila.sinLado.push({ que: x.que, v }); continue }
      const otra = fila.campos.find((y) => y.k === k); if (otra) { if (otra.v !== v) otra.duda = 'Sale dos veces y con números distintos.'; continue }
      const antes = vivas.filter((m) => m[k] != null && m.fecha !== fecha).map((m) => [entre(m.fecha, fecha), Number(m[k])]).sort((p, q) => p[0] - q[0])[0], tenia = ya?.[k] != null && Number(ya[k]) !== v ? Number(ya[k]) : null
      fila.campos.push({ k, v, tenia, duda: x.dudoso ? 'No se lee del todo bien.' : antes && salta(k, v, antes[1], antes[0]) ? 'Cambia mucho desde la última vez.' : null })
    }
    for (const q of CON_LADO) { const i = fila.campos.find((y) => y.k === `${q}_i`), d = fila.campos.find((y) => y.k === `${q}_d`); if (i && d && Math.abs(i.v - d.v) / Math.max(i.v, d.v) > .12) for (const y of [i, d]) y.duda ??= 'Mucha diferencia entre un lado y el otro.' }
    dia.set(fecha, fila)
  }
  const orden = Object.keys(LIMITES), filas = [...dia.values()].filter((f) => f.campos.length + f.sinLado.length + f.fuera.length).sort((a, b) => b.fecha.localeCompare(a.fecha))
  for (const f of filas) f.campos.sort((a, b) => (MINIMO.indexOf(a.k) + 99) % 99 - (MINIMO.indexOf(b.k) + 99) % 99 || orden.indexOf(a.k) - orden.indexOf(b.k))
  return { filas, otros: r?.otros ?? [], dudas: r?.dudas ?? null }
}
// Lo que se guarda de un día, con lo que él haya dejado puesto: { k: número }. Si no queda nada, null. Un hueco vacío no borra lo que ya había
export function paraGuardar(fila, puesto, nuevoId) {
  const m = {}; for (const [k, [a, b]] of Object.entries(LIMITES)) { const v = typeof puesto[k] === 'string' ? numero(puesto[k]) : puesto[k]; if (v != null && v >= a && v <= b) m[k] = v }
  return Object.keys(m).length ? { ...m, id: fila.id ?? nuevoId, fecha: fila.fecha } : null
}
