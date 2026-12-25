// La tanda de la semana: qué dejar hecho de lo que ya has decidido en «Tu semana en la mesa», y qué sacar del congelador para mañana.
// No cambia la dieta ni las cantidades: solo junta lo que se puede adelantar. Lo hecho se marca en este móvil y se olvida a la semana
import { signal } from '@preact/signals'
import { busca } from './alimentos.js'
import { SABORES, porAlimento, receta } from './cocina.js'
import { hoy, lista, mayus, minus, num, suma } from './fechas.js'
import { laMesa } from './mesa.js'
import { limpio } from '../pantallas/comida.jsx'

export const HORNO = 'Horno', CAZO = 'Cazo', FRIO = 'En frío'
const NEVERA = 3 // días después de la tanda: lo cocinado aguanta tres o cuatro
const corto = (n) => minus(limpio(n).replace(/\s*\((crud[oa]|cocid[oa]s?)\)/, '').replace(/ cocid[oa]s?$/, ''))
export const enFicha = (al) => al.map((x) => ({ n: busca(x.n)?.n ?? x.n, gr: x.gr }))

// ---------- Lo marcado ----------
const K = 'plan-tanda'
export const tandaHecha = () => { try { const x = JSON.parse(localStorage.getItem(K)); return x && x.f <= hoy() && x.f >= suma(hoy(), -6) ? x : null } catch { return null } }
export const marcaTanda = (k) => { const x = tandaHecha() ?? { f: hoy(), l: [] }, l = x.l.includes(k) ? x.l.filter((y) => y !== k) : [...x.l, k]; if (l.length) localStorage.setItem(K, JSON.stringify({ f: x.f, l })); else localStorage.removeItem(K) }

// Qué va en cada bloque, cuánto aguanta y cómo se hace. «min» es lo que tarda; «tuyo», lo que te ocupa a ti
const ASA = ['tierna', 'pimiento', 'raiz', 'boniato'], GRANO = ['blancocrudo', 'integralcrudo', 'quinoa', 'arroz']
const COCER = { blancocrudo: 23, integralcrudo: 50, quinoa: 20, arroz: 23 }
const BLOQUES = [
  { k: 'horno', de: ASA, hasta: NEVERA, ap: HORNO, tuyo: 8, min: 35, t: (n) => `Al horno: ${n}`, d: () => 'A 200 °C, en trozos parecidos y una capa. Saca antes lo que se dore antes.' },
  { k: 'patata', de: ['patata'], hasta: NEVERA, ap: CAZO, tuyo: 2, min: 30, t: () => 'Patata, cocida con piel', d: () => 'De 25 a 30 minutos. Luego solo hay que dorarla.' },
  { k: 'legumbre', de: ['legumbre'], hasta: 6, ap: CAZO, tuyo: 6, min: 25, t: (n) => `Guiso: ${n}`, d: () => 'Con su verdura, ajo, pimentón y comino.', hiela: NEVERA },
  { k: 'grano', de: GRANO, hasta: 6, ap: CAZO, tuyo: 4, min: 23, t: (n) => mayus(n), d: () => 'Enfríalo en capa fina, en menos de una hora.', hiela: 1 },
  { k: 'huevo', de: ['huevo'], hasta: 6, ap: CAZO, tuyo: 2, min: 11, t: (n, g) => { const u = Math.ceil(g / 60); return `${num(u)} ${u === 1 ? 'huevo cocido' : 'huevos cocidos'}` }, d: () => 'Si los quieres duros. Con cáscara, aguantan toda la semana.' },
  { k: 'hoja', de: ['cruda'], hasta: 2, ap: FRIO, tuyo: 5, min: 5, solo: /Lechuga|Cogollos|Verdura variada/, t: () => 'Lavar y secar la ensalada', d: () => 'Con un papel de cocina dentro. Aguanta tres días.' },
]
// Con la tanda ya empezada se cuenta también lo comido: así la lista no cambia de un día para otro
const cuenta = (c, f0) => !c.fiesta && !c.fuera && (!c.hecha || f0 < hoy()) && c.al.length > 0
export function laTanda() {
  const ya = tandaHecha(), f0 = ya?.f ?? hoy(), m = laMesa(f0), platos = m.flatMap((d, i) => d.l.filter((c) => cuenta(c, f0)).map((c) => ({ i, f: d.f, c, al: enFicha(c.al) })))
  const l = BLOQUES.map((b) => {
    const va = (x) => b.de.includes(porAlimento[x.n]?.id) && (!b.solo || b.solo.test(x.n)), son = platos.filter((p) => p.i <= b.hasta && p.al.some(va)); if (!son.length) return null
    const al = {}, dias = [...new Set(son.map((p) => p.i))]; for (const p of son) for (const x of p.al.filter(va)) al[x.n] = (al[x.n] ?? 0) + (x.gr || 0)
    const nombres = [...new Set(Object.keys(al).map(corto))], gr = Object.values(al).reduce((s, g) => s + g, 0), min = b.k === 'grano' ? Math.max(...Object.keys(al).map((n) => COCER[porAlimento[n].id])) : b.min
    const luego = b.hiela != null && son.filter((p) => p.i > b.hiela).length
    return { k: b.k, ap: b.ap, min, tuyo: b.tuyo, t: b.t(lista(nombres), gr), d: b.d(), gr, al, dias, platos: son.length, hasta: m[Math.max(...dias)].f, congela: luego || 0, hecho: !!ya?.l.includes(b.k) }
  }).filter(Boolean)
  // El horno va a la vez que los fuegos, y en la cocina hay dos cazos
  const fuegos = [0, 0]; for (const x of l.filter((y) => y.ap === CAZO).sort((a, b) => b.min - a.min)) fuegos[fuegos[0] <= fuegos[1] ? 0 : 1] += x.min
  const horno = l.some((x) => x.ap === HORNO) ? 45 : 0, tuyo = l.reduce((s, x) => s + x.tuyo, 0), total = l.length ? Math.max(horno, 5 + Math.max(...fuegos), tuyo) : 0
  const resuelve = platos.filter((p) => l.some((b) => b.dias.includes(p.i) && p.al.some((x) => b.al[x.n] != null))).length
  // La segunda vuelta: lo que la primera ya no cubre
  const otra = platos.filter((p) => p.i > NEVERA).flatMap((p) => p.al.filter((x) => [...ASA, 'patata'].includes(porAlimento[x.n]?.id)).map((x) => corto(x.n)))
  return { f: f0, l, total, tuyo, resuelve, sabor: saborDeLaSemana(platos), otra: otra.length ? { f: m[NEVERA].f, que: [...new Set(otra)] } : null, hechos: l.filter((x) => x.hecho).length }
}
// El bote de especias que más platos arregla esa semana
function saborDeLaSemana(platos) {
  const n = {}; for (const p of platos) { const s = receta(p.al).sabor; if (s && !s.va.includes('dulce') && !s.va.includes('ensalada') && !s.va.includes('pan')) n[s.id] = (n[s.id] ?? 0) + 1 }
  const [id, veces] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] ?? []; return veces > 1 ? { ...SABORES.find((s) => s.id === id), veces } : null
}
// Si algo de esa comida ya está hecho de la tanda, se abre como «Base hecha»
export function tieneBase(al, f = hoy()) {
  const x = tandaHecha(); if (!x) return false
  const i = Math.round((new Date(f + 'T12:00') - new Date(x.f + 'T12:00')) / 864e5), l = enFicha(al)
  return BLOQUES.some((b) => x.l.includes(b.k) && b.k !== 'hoja' && b.k !== 'huevo' && i <= b.hasta && l.some((y) => b.de.includes(porAlimento[y.n]?.id)))
}

// ---------- Para mañana ----------
const Q = 'plan-manana'
const vista = signal(localStorage.getItem(Q))
export const mananaVista = () => vista.value === hoy()
export const verManana = () => { vista.value = hoy(); localStorage.setItem(Q, hoy()) }
export const olvidaManana = () => { vista.value = null; localStorage.removeItem(Q) }
const PESCADO = { calamar: 'En un colador, para que escurra', gambas: 'En un colador, para que escurra', blanco: 'En un plato hondo: suelta agua' }
export function paraManana() {
  const man = suma(hoy(), 1), d = laMesa().find((x) => x.f === man); if (!d) return null
  const saca = [], taper = []
  for (const c of d.l) { if (c.fiesta || c.fuera || !c.al.length) continue
    const al = enFicha(c.al); if (c.sala) taper.push({ c: c.nombre, al })
    for (const x of al) { const f = porAlimento[x.n]; if (!f || !['carne', 'pescado'].includes(f.g)) continue
      const s = f.g === 'carne' ? receta(al).sabor : null; saca.push({ k: `${c.nombre}|${x.n}`, t: `${mayus(corto(x.n))}, ${num(x.gr)} g`, d: `Para ${/^(snack|desayuno|almuerzo|postre)/i.test(c.nombre) ? 'el' : 'la'} ${minus(c.nombre)}. ${PESCADO[f.id] ?? (s ? `Si quieres, ya con las especias: ${minus(s.t)}` : 'En un plato, tapado')}` }) } }
  const x = tandaHecha(), t = x && suma(x.f, NEVERA) === hoy() ? laTanda().otra : null
  return saca.length || taper.length || t ? { f: man, saca, taper, otra: t } : null
}
