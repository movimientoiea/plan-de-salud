// Tu plan contra el picoteo: una sola frase, «Si son las… y…, hago…», sacada de lo que apuntas en «Tengo antojo».
// Lo que propone siempre está en tu plan o no se come. Se mira cada domingo: se deja, se cambia o se quita.
import { dias, guardarPerfil, perfil } from './datos.js'
import { dias as entre, hoy, suma } from './fechas.js'

export const PIDE = { dulce: 'me pide dulce', patatas: 'me pide salado', aburrido: 'me aburro', cansado: 'me puede el cansancio' }
// Lo que puedes hacer. «plan» y «cena» adelantan lo que ya es tuyo; las otras dos no suman nada
export const HAGO = { plan: 'adelanto la merienda de mi plan', cena: 'pongo ya la cena de mi plan', infusion: 'me hago una infusión y espero un cuarto de hora', paseo: 'salgo de la cocina un cuarto de hora' }
const min = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }, dos = (n) => String(n).padStart(2, '0')
const todos = (desde, hasta) => Object.values(dias.value).filter((d) => d.fecha >= desde && d.fecha <= hasta).flatMap((d) => (d.antojos ?? []).map((a) => ({ ...a, f: d.fecha }))).filter((a) => /^\d\d:\d\d$/.test(a.h ?? ''))
const en = (l, h) => l.filter((a) => { const k = min(a.h) - h * 60; return k >= 0 && k < 120 })

// De cuántos días salen las cuentas: los que llevas apuntando, hasta 60
export const plazo = (dia = hoy()) => { const l = Object.values(dias.value).map((d) => d.fecha).filter((f) => f <= dia && f >= suma(dia, -59)).sort(); return l.length ? entre(l[0], dia) + 1 : 0 }
// La propuesta, con su motivo. Hacen falta dos semanas de apuntes, cinco antojos y que casi la mitad lleguen a la misma hora
export function propone(dia = hoy()) {
  const l = todos(suma(dia, -59), dia), con = Object.values(dias.value).filter((d) => d.fecha >= suma(dia, -59) && d.fecha <= dia).map((d) => d.fecha).sort()
  if (!con.length || entre(con[0], dia) < 13 || con.length < 10) return { falta: 'dias' }
  if (l.length < 5) return { falta: 'antojos' }
  let h = 0, n = 0; for (let k = 0; k < 23; k++) { const x = en(l, k).length; if (x > n) { n = x; h = k } }
  if (n < 3 || n / l.length < .4) return { falta: 'hora' }
  const suyos = en(l, h), por = {}; for (const a of suyos) por[a.que] = (por[a.que] ?? 0) + 1
  const que = Object.entries(por).sort((a, b) => b[1] - a[1])[0][0], cuanto = (f) => suyos.filter((a) => a.fin === f).length, plan = cuanto('plan'), paso = cuanto('paso'), mal = cuanto('comi')
  // Lo que ya te ha salido bien manda. Si nada destaca, lo que encaja con lo que pide el cuerpo
  const hago = que === 'cansado' ? 'cena' : paso > plan ? que === 'aburrido' ? 'paseo' : 'infusion' : plan > 0 ? h >= 20 ? 'cena' : 'plan' : que === 'aburrido' ? 'paseo' : h >= 20 ? 'cena' : 'plan'
  const bien = hago === 'plan' || hago === 'cena' ? plan : paso, con_ello = bien + mal
  const motivo = `Sale de tus últimos ${plazo(dia)} días: ${n} de ${l.length} antojos llegan entre las ${h} y las ${h + 2}${bien > 0 ? `, y ${hago === 'plan' || hago === 'cena' ? 'tirar de tu plan' : 'esperar un poco'} te funcionó ${bien} de ${con_ello} veces` : ''}.`
  return { h: `${dos(h)}:00`, que, hago, motivo }
}
export const laRegla = () => { const r = perfil.value?.regla; return r?.si ? r : null }
const corta = (h) => h.replace(/^0/, '')
export const frase = (r) => `Si ${min(r.h) >= 60 && min(r.h) < 120 ? 'es' : 'son'} ${min(r.h) >= 60 && min(r.h) < 120 ? 'la' : 'las'} ${corta(r.h)} y ${PIDE[r.que] ?? 'me entran ganas'}, ${r.texto || HAGO[r.hago]}.`
export const avisoDe = (h) => { const m = (min(h) + 1425) % 1440; return `${dos(Math.floor(m / 60))}:${dos(m % 60)}` }

// ¿Sirve? Los antojos de esas dos horas que acabaron en picoteo, por semana: desde que la tienes contra los 28 días de antes
export function sirve(r, dia = hoy()) {
  const h = Math.floor(min(r.h) / 60), van = entre(r.desde, dia) + 1, mal = (l) => en(l, h).filter((a) => a.fin === 'comi').length
  const a = mal(todos(suma(r.desde, -28), suma(r.desde, -1))) / 4, l = en(todos(r.desde, dia), h), b = mal(todos(r.desde, dia)) / Math.max(1, van / 7)
  return { van, n: l.length, bien: l.filter((x) => x.fin && x.fin !== 'comi').length, antes: a, ahora: b, ayuda: van < 14 ? null : b < a || (a === 0 && b === 0) }
}
// A las dos semanas, si no ayuda, el aviso se calla solo
export function repasaRegla() { const r = laRegla(); if (r?.aviso && sirve(r).ayuda === false) guardarPerfil({ regla: { ...r, aviso: false, callada: hoy() } }) }
