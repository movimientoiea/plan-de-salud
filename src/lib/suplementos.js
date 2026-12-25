// Los suplementos que quieres tomar y los que tienes en casa. La app no propone ninguno ni cambia cantidades: solo recuerda lo que has puesto tú.
import { dias, dieta, guardarDia, guardarPerfil, perfil, todos } from './datos.js'
import { hoy, lista, minus, suma } from './fechas.js'
import { entrena as esEntreno, mismo } from './calculo.js'
import { min, turnoDe, valeHora } from './turno.js'

// Cada momento del día, con su hora de serie. Las de las comidas salen de tu plan
export const MOMENTOS = [
  ['despertar', 'Al levantarte', '07:00'], ['antes', 'Antes de entrenar', '07:15'], ['entrenando', 'Mientras entrenas', '07:30'], ['despues', 'Al acabar de entrenar', '08:30'], ['desayuno', 'Con el desayuno', '09:00'],
  ['manana', 'A media mañana', '11:00'], ['comida', 'Con la comida', '14:30'], ['merienda', 'Con la merienda', '18:00'], ['cena', 'Con la cena', '21:00'], ['dormir', 'Antes de dormir', '23:00'],
]
export const SUELTO = 'suelto' // solo cuando haga falta: no sale a ninguna hora
export const nombreDe = (m) => m === SUELTO ? 'Solo si hace falta' : MOMENTOS.find(([k]) => k === m)?.[1] ?? 'Cada día'
const ES = { desayuno: /desayuno/, comida: /^(comida|almuerzo)/, merienda: /merienda|snack/, cena: /cena/ }
const mios = () => perfil.value?.suplementos ?? null
export const tieneMios = () => !!mios()?.lista
export const laLista = () => mios()?.lista ?? []
export function horaDeMomento(m) {
  const h = mios()?.horas?.[m]; if (valeHora(h)) return h
  const c = ES[m] && (dieta.value?.menus ?? []).flatMap((x) => x.comidas).find((x) => ES[m].test(mismo(x.nombre)) && valeHora(x.hora))
  return c?.hora ?? MOMENTOS.find(([k]) => k === m)?.[2] ?? null
}
const guardaTodo = (c) => guardarPerfil({ suplementos: { ...mios(), ...c } })
export const guardaLista = (lista) => guardaTodo({ lista })
export const guardaHora = (m, h) => guardaTodo({ horas: { ...mios()?.horas, [m]: valeHora(h) ? h : undefined } })
export const cambiaUno = (id, c) => guardaLista(laLista().map((x) => x.id === id ? { ...x, ...c } : x))
export const quitaUno = (id) => guardaLista(laLista().filter((x) => x.id !== id))
let n = 0
export const nuevoId = () => `s${Date.now().toString(36)}${n++}`

// ---------- En qué está cada uno ----------
export const enPausa = (x, f = hoy()) => !!x.hasta && f <= x.hasta
export const activo = (x, f = hoy()) => !!x.tengo && !x.parado && !enPausa(x, f)
// Se acaba el bote: deja de salir y, si lleva descanso, no vuelve a pedirse hasta que acabe
export const seAcaba = (x) => cambiaUno(x.id, { tengo: false, hasta: x.descansa ? suma(hoy(), x.descansa) : null })

// ---------- Lo de un día ----------
export const claveDe = (x, i) => `${x.id}.${i}`
export function tomasDe(f = hoy()) {
  const hecho = dias.value[f]?.suplementos ?? {}, entrena = todos.value.some((e) => !e.borrado && e.fecha === f && esEntreno(e)), noche = turnoDe(f) === 'noche', sem = new Date(f + 'T12:00').getDay(), l = []
  for (const x of laLista()) {
    const marcado = (si) => x.tomas.some((t, i) => t.si === si && hecho[claveDe(x, i)])
    x.tomas.forEach((t, i) => {
      const k = claveDe(x, i), si = !!hecho[k]
      if (!si && (!activo(x, f) || (t.dias?.length && !t.dias.includes(sem)) || (noche && x.sueno))) return
      // Lo que depende de entrenar: si ya hay entreno, sobra lo del día de descanso; y al marcar una, sobra la otra
      if (!si && t.si === 'descanso' && (entrena || marcado('entreno'))) return
      if (!si && t.si === 'entreno' && marcado('descanso')) return
      l.push({ k, x, t, si, duda: t.si && !entrena && !si ? t.si === 'entreno' ? 'Si entrenas' : 'Si no entrenas' : null })
    })
  }
  return l
}
export function gruposDe(f = hoy()) {
  const l = tomasDe(f), g = MOMENTOS.map(([m, t]) => ({ m, t, h: horaDeMomento(m), l: l.filter((y) => y.t.m === m) })).filter((y) => y.l.length).sort((a, b) => min(a.h) - min(b.h)), s = l.filter((y) => y.t.m === SUELTO)
  return s.length ? [...g, { m: SUELTO, t: nombreDe(SUELTO), h: null, l: s }] : g
}
const ahora = () => new Date().getHours() * 60 + new Date().getMinutes()
// Pasada su hora tope (lo que lleva cafeína, por ejemplo), ese día ya no se propone
export const tarde = (y, f = hoy()) => !y.si && f === hoy() && valeHora(y.t.tope) && ahora() >= min(y.t.tope)
// Lo que toca ahora: desde media hora antes y hasta tres horas después
export function tocaAhora() {
  const m = ahora()
  return gruposDe().filter((g) => g.h && m >= min(g.h) - 30 && m <= min(g.h) + 180).map((g) => ({ ...g, l: g.l.filter((y) => !tarde(y)) })).filter((g) => g.l.some((y) => !y.si)).at(-1) ?? null
}
export const marca = (f, l, si) => guardarDia(f, { suplementos: { ...dias.value[f]?.suplementos, ...Object.fromEntries(l.map((y) => [y.k, si])) } })

// ---------- Empezar con los de la dieta ----------
const momentoDe = (t) => { const m = mismo(t); return /antes de (entrenar|entreno)/.test(m) ? 'antes' : /(despues|acabar|terminar).*entren/.test(m) ? 'despues' : /mientras|durante/.test(m) ? 'entrenando' : /dormir|acostar/.test(m) ? 'dormir' : /media manana/.test(m) ? 'manana' : /ayunas|levantar/.test(m) ? 'despertar' : Object.keys(ES).find((k) => mismo(t).includes(k)) ?? 'comida' }
export function deLaDieta() {
  return (dieta.value?.suplementos ?? []).flatMap((s) => s.cosas.map((c) => {
    const r = /^([\d.,½]+\s*(?:g|mg|ml|capsulas?|cápsulas?|perlas?|comprimidos?|pastillas?|cazos?|sobres?)?)\s+(?:de\s+)?(.+)$/i.exec(c.trim()), nombre = r ? r[2] : c
    return { id: nuevoId(), n: nombre[0].toUpperCase() + nombre.slice(1), tengo: true, parado: false, hasta: null, descansa: 0, nota: s.nota || '', tomas: [{ m: momentoDe(s.cuando), c: r ? r[1] : '', si: /entrenar/.test(mismo(s.cuando)) ? 'entreno' : null, dias: null, tope: null }] }
  }))
}
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
export const diceToma = (t) => [nombreDe(t.m), t.c && minus(t.c), t.si === 'entreno' ? 'si entrenas' : t.si === 'descanso' ? 'si no entrenas' : t.dias?.length ? `${lista([1, 2, 3, 4, 5, 6, 0].filter((d) => t.dias.includes(d)).map((d) => DIAS[d]))}` : null].filter(Boolean).join(', ')
