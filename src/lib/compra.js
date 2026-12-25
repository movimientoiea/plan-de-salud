// Lo que añades tú a la compra y lo que siempre tienes en casa. La dieta no se toca: esto solo es tu lista.
// Va en perfil.compra: { env: { avena: 1000 } (el tamaño de sus envases), l: [{ t: 'Café', c: 1 (cada semana), y: '2027-02-10' (el día que lo cogiste) }], casa: ['aceite de oliva'] }
import { mismo } from './calculo.js'
import { busca } from './alimentos.js'
import { hoy, mayus, suma } from './fechas.js'

export const TOPE = 60, LARGO = 50, SEMANA = 6
// «leche, pan de molde y dos limones» entra de una vez: se separa por comas o por líneas, nunca por «y» (sal y pimienta)
export const trocea = (t) => String(t ?? '').split(/[,;\n]+/).map((x) => mayus(x.trim().replace(/\s+/g, ' ').slice(0, LARGO).trim())).filter(Boolean)
export const limpia = (c) => ({ l: Array.isArray(c?.l) ? c.l.filter((x) => typeof x?.t === 'string') : [], casa: Array.isArray(c?.casa) ? c.casa.filter((k) => typeof k === 'string') : [], ...(c?.env && typeof c.env === 'object' && !Array.isArray(c.env) ? { env: c.env } : {}) })

// Lo que se ve hoy: lo que falta, lo cogido hoy y, de lo de cada semana, lo que ya toca otra vez
const vuelve = (x, dia) => !!x.c && x.y <= suma(dia, -SEMANA), sale = (x, dia) => !x.y || x.y === dia || vuelve(x, dia)
export const tuyo = (c, dia = hoy()) => limpia(c).l.filter((x) => sale(x, dia)).map((x) => ({ k: `tuyo:${mismo(x.t)}`, n: x.t, cada: !!x.c, si: x.y === dia, p: null }))
// Al guardar se va lo que cogiste otro día y no es de cada semana
const guarda = (c, l, dia) => ({ ...limpia(c), l: l.filter((x) => x.c || !x.y || x.y === dia).slice(-TOPE) })
export function anade(c, texto, dia = hoy()) {
  const { l } = limpia(c), nuevos = [], habia = []
  for (const t of trocea(texto)) { const k = mismo(t), x = l.find((y) => mismo(y.t) === k); if (nuevos.some((y) => mismo(y.t) === k)) continue; if (x && sale(x, dia) && x.y !== dia) habia.push(t); else nuevos.push(x?.c ? { t, c: 1 } : { t }) }
  const ks = new Set(nuevos.map((x) => mismo(x.t))), queda = l.filter((x) => !ks.has(mismo(x.t)))
  return { c: guarda(c, [...queda, ...nuevos], dia), nuevos: nuevos.map((x) => x.t), habia, llena: queda.length + nuevos.length > TOPE }
}
const cambia = (c, k, f, dia) => guarda(c, limpia(c).l.flatMap((x) => `tuyo:${mismo(x.t)}` === k ? f(x) : [x]), dia)
export const coge = (c, k, si, dia = hoy()) => cambia(c, k, ({ y: _, ...x }) => [si ? { ...x, y: dia } : x], dia)
export const cadaSemana = (c, k, si, dia = hoy()) => cambia(c, k, ({ c: _, ...x }) => [si ? { ...x, c: 1 } : x], dia)
export const quita = (c, k, dia = hoy()) => cambia(c, k, () => [], dia)

// ---------- Lo que siempre tienes en casa ----------
export const enCasa = (c, k) => limpia(c).casa.includes(k)
export const ponCasa = (c, k, si) => { const x = limpia(c), casa = x.casa.filter((y) => y !== k); return { ...x, casa: si ? [...casa, k].slice(-TOPE) : casa } }

// ---------- El tamaño de tus envases ----------
export const enva = (c) => limpia(c).env ?? {}
export const ponEnva = (c, nuevos) => { const { env: _, ...x } = limpia(c), env = Object.fromEntries(Object.entries(nuevos).filter(([, n]) => n != null)); return Object.keys(env).length ? { ...x, env } : x }

// ---------- La lista entera, por pasillos ----------
// l: lo de la dieta, de laCompra(). Lo tuyo va en su pasillo si sé cuál es; si no, al final
export const OTRAS = 'Lo demás'
export function reparte(l, c, pasillo, pasillos, dia = hoy()) {
  const mio = tuyo(c, dia).map((x) => ({ ...x, tuyo: true, p: busca(x.n) ? pasillo(x.n) : pasillos.length })), falta = l.filter((x) => !enCasa(c, x.k)), todo = [...falta, ...mio]
  return { todo, casa: l.filter((x) => enCasa(c, x.k)), partes: [...pasillos, OTRAS].map((t, p) => [t, todo.filter((x) => x.p === p)]).filter((x) => x[1].length) }
}
