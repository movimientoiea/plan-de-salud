// Serie a serie: lo que haces de verdad en cada una, el descanso entre ellas y la pantalla encendida mientras entrenas.
// Cada ejercicio guarda «hechas»: [{ kg, r }]. Sin series en la tabla, o con el reloj de un bloque, se marca entero, como siempre
import { signal } from '@preact/signals'
import { useEffect, useRef, useState } from 'preact/hooks'
import { mismo } from './calculo.js'
import { lista, num } from './fechas.js'
import { abreSonido, apaga, enciende, mudo, pita } from './reloj.js'
import { duerme, estrenaSolo, programa } from './sonido.js'
import { llevaPeso } from './tabla.js'

// ---------- Cuántas repeticiones tocan ----------
// «10», «8-10» (la de arriba, que es la que manda para subir) o «12-10-8» si hay una por serie. Los segundos, los metros y «al fallo» no se cuentan
const NO = /\d\s*(?:m|km|metros?|min|minutos?|s|seg|segundos?|cal|calorias?)\b|['"’”]/
export function tocan(x, i = 0) {
  const t = mismo(x.reps); if (!t || NO.test(t)) return null
  const l = (t.match(/\d+/g) || []).map(Number).filter((n) => n > 0 && n <= 200); if (!l.length) return null
  const una = l.length > 2 || (l.length === 2 && l.length === x.series && l[0] > l[1])
  return una ? l[Math.min(i, l.length - 1)] : Math.max(...l.slice(0, 2))
}
export const cuentaReps = (x) => tocan(x) != null || /max|fallo|amrap/.test(mismo(x.reps))
export const porSeries = (x) => !!x && (x.series || 0) >= 1 && x.series <= 20
export const hechasDe = (x) => x.hechas || []
const mayor = (l) => Math.max(0, ...l.map((s) => s.kg || 0)) || null

// ---------- Marcar ----------
// Lo que cambia en el ejercicio. Al llegar a la última queda hecho, con los kilos de la serie en la que más pusiste
export function apunta(x, s) { const l = [...hechasDe(x), s]; return con(x, l) }
export function con(x, l) { const hecho = l.length >= x.series; return { hechas: l, hecho, puesto: false, ...(hecho && mayor(l) ? { kg: mayor(l) } : {}) } }
// Si acabas el entreno con series a medias, cuentan las que hiciste, y se apunta que quedó corto
export const cierra = (x) => !x.hecho && hechasDe(x).length ? { ...x, hecho: true, corta: true, de_tabla: x.de_tabla ?? x.series, series: x.hechas.length, kg: mayor(x.hechas), puesto: false } : x
export const aMedio = (x) => !x.hecho && hechasDe(x).length > 0
// ¿Salió entero? Todas las series, con todas las repeticiones y sin bajar de peso. Sin series apuntadas no se sabe, y manda el esfuerzo
export function salioEntero(x) {
  if (x.corta) return false
  const l = hechasDe(x); if (!l.length) return null
  if (l.length < (x.series || 0)) return false
  if (l.some((s, i) => { const t = tocan(x, i); return t != null && s.r != null && s.r < t })) return false
  return !l.some((s, i) => i && (s.kg || 0) < (l[i - 1].kg || 0))
}
// «10, 10, 9 y 8», o con sus kilos si cambian
export function comoFueron(x) {
  const l = hechasDe(x); if (!l.length) return ''
  const iguales = l.every((s) => s.kg === l[0].kg), una = (s) => [!iguales && s.kg ? `${num(s.kg, 2)}\u00a0kg` : '', s.r ?? ''].filter((t) => t !== '').join('\u00a0×\u00a0')
  const t = l.map(una); return t.every(Boolean) ? lista(t) : ''
}
export const kilosDe = (x, u) => llevaPeso(x) ? x.kg ?? u?.kg ?? null : null

// ---------- El que toca, si eliges otro ----------
// En el gimnasio, a veces la máquina está ocupada: se puede hacer otro antes y luego sigue por donde iba
const lee = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const deja = (k, v) => v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v))
export const primero = signal(lee('plan-primero'))
export const antesEste = (id, k) => { primero.value = k ? { id, k } : null; deja('plan-primero', primero.value) }

// ---------- El descanso ----------
// Va por marcas de hora, como el reloj: si cambias de app, al volver marca lo que queda
export const DE_SERIE = 90, CUANTO = [[0, 'Sin descanso'], [60, '1:00'], [90, '1:30'], [120, '2:00'], [180, '3:00']]
export const cuanto = signal(lee('plan-descanso') ?? DE_SERIE)
export const ponCuanto = (s) => { cuanto.value = s; deja('plan-descanso', s) }
export const pausa = signal(lee('plan-pausa'))
const ponPausa = (p) => { pausa.value = p; deja('plan-pausa', p) }
export const descansa = (id, ahora = Date.now()) => { if (cuanto.value > 0) ponPausa({ id, ini: ahora, hasta: ahora + cuanto.value * 1000 }) }
export const sigue = () => ponPausa(null)
export const mas = (s = 30) => { const p = pausa.value; if (p) ponPausa({ ...p, hasta: Math.min(p.ini + 600000, p.hasta + s * 1000) }) }
export function quedan(id, ahora = Date.now()) { const p = pausa.value; return p?.id === id && ahora >= p.ini && ahora < p.hasta ? { s: (p.hasta - ahora) / 1000, parte: (p.hasta - ahora) / (p.hasta - p.ini) } : null }
// Pinta cinco veces por segundo mientras descansas, avisa a falta de tres segundos y suena largo al acabar
export function useDescanso(id) {
  const [, pinta] = useState(0), antes = useRef(null), p = pausa.value?.id === id ? pausa.value : null
  useEffect(() => {
    if (!p) return
    antes.current = null; abreSonido()
    const f = p.hasta, ya = Date.now(); programa('entreno', mudo.value ? [] : [[f - 3000, 'corto'], [f - 2000, 'corto'], [f - 1000, 'corto'], [f, 'largo']].filter(([en]) => en > ya + 50), 'Descanso'); if (!mudo.value) estrenaSolo('entreno')
    const tic = () => {
      const q = quedan(id), s = q ? Math.ceil(q.s) : 0, a = antes.current; antes.current = s
      if (a != null && !document.hidden && s !== a) { if (!s) pita(true); else if (s <= 3) pita(false) }
      pinta((n) => n + 1); if (!q) sigue()
    }
    tic(); const i = setInterval(tic, 200); return () => { clearInterval(i); duerme() }
  }, [p, mudo.value])
  return p ? quedan(id) : null
}
// La pantalla no se apaga mientras entrenas. En el iPhone el permiso lo da el toque entero (click), no el dedo al posarse. Si en un cuarto de hora no la tocas, se suelta: te la habrás dejado abierta
export function useLuz(si) {
  useEffect(() => {
    if (!si) return
    let toque = Date.now(); const ve = () => { if (Date.now() - toque < 900000) enciende(); else apaga() }, toca = () => { toque = Date.now(); abreSonido(); ve() }, vuelve = () => { if (!document.hidden) abreSonido(); ve() }
    ve(); const i = setInterval(ve, 5000); addEventListener('pointerdown', toca); addEventListener('click', toca); document.addEventListener('visibilitychange', vuelve)
    return () => { clearInterval(i); removeEventListener('pointerdown', toca); removeEventListener('click', toca); document.removeEventListener('visibilitychange', vuelve); apaga() }
  }, [si])
}
