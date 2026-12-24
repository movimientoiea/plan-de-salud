// Fechas locales en texto AAAA-MM-DD: así un entreno de las 23:50 no cambia de día.
const dos = (n) => String(n).padStart(2, '0')
export const iso = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
export const hoy = () => iso(new Date())
const aFecha = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12) }
export const suma = (s, n) => { const d = aFecha(s); d.setDate(d.getDate() + n); return iso(d) }
export const dias = (a, b) => Math.round((aFecha(b) - aFecha(a)) / 864e5)
export const lunes = (s) => { const d = aFecha(s); return suma(s, -((d.getDay() + 6) % 7)) }
const f = (o) => new Intl.DateTimeFormat('es-ES', o)
const F = { larga: f({ weekday: 'long', day: 'numeric', month: 'long' }), corta: f({ day: 'numeric', month: 'short' }), mes: f({ month: 'long', year: 'numeric' }), dia: f({ weekday: 'long', day: 'numeric' }), suelta: f({ day: 'numeric', month: 'long' }) }
export const di = (s, forma = 'larga') => F[forma].format(aFecha(s)).replace(/ de (\d{4})$/, ' $1').replace(',', '')
export const cuando = (s) => { const n = dias(s, hoy()); return n === 0 ? 'hoy' : n === 1 ? 'ayer' : n > 1 && n < 7 ? `el ${di(s, 'dia')}` : `el ${di(s, 'corta')}` }
export const hace = (n) => n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`
export const mayus = (t) => t ? t[0].toUpperCase() + t.slice(1) : t
// Para meter un nombre en mitad de una frase, sin tocar las siglas
export const minus = (t) => t && !/^\S\p{Lu}/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t
export const lista = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`
const LETRA = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce']
export const enLetra = (n, una) => n === 1 ? una ? 'una' : 'un' : LETRA[n] ?? num(n)
const nf = (d) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: d, useGrouping: 'always' })
const N = [nf(0), nf(1), nf(2)]
export const num = (n, d = 0) => N[d].format(n)
export const leerNum = (t) => { const n = parseFloat(String(t ?? '').replace(',', '.').replace(/[^\d.]/g, '')); return Number.isFinite(n) ? n : null }
