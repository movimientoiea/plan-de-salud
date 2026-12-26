// El hilo del día: cada cosa con su hora, y cuál toca ahora. Solo ordena; lo que hay que hacer lo deciden la dieta, tu semana y el motor del día
import { hechos } from './datos.js'
import { entrena } from './calculo.js'

const min = (t) => /^\d{1,2}:\d\d$/.test(t ?? '') ? +t.split(':')[0] * 60 + +t.split(':')[1] : null
export const enHora = (m) => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`
// A qué hora sueles entrenar: la de en medio de tus últimos ocho, y las 18:30 si aún no se sabe
export function horaDeEntrenar() {
  const l = hechos.value.filter(entrena).filter((e) => e.creado && new Date(e.creado).toLocaleDateString('sv') === e.fecha).slice(0, 8).map((e) => new Date(e.creado)).map((d) => d.getHours() * 60 + d.getMinutes()).sort((a, b) => a - b)
  return l.length < 3 ? 1110 : Math.round(l[l.length >> 1] / 15) * 15
}
// A qué hora fue el de hoy: la de cuando lo apuntaste
export const horaDeHecho = (e) => { const d = new Date(e.creado ?? Date.now()); return d.getHours() * 60 + d.getMinutes() }
// Manda la hora: lo que lleva mucho pasado deja sitio a lo de ahora o a lo siguiente, y se queda sin marcar
const ANTES = 90, PRONTO = 45, DE_SERIE = [480, 840, 1080, 1260, 1290]
export function elHilo({ comidas = [], entreno, cierre, m }) {
  // Sin hora puesta, una comida va siempre detrás de la anterior: la merienda nunca toca antes de comer
  const horas = []
  comidas.forEach((c, i) => {
    const tras = comidas.slice(i + 1).map((x) => min(x.hora)).find((h) => h != null)
    horas.push(min(c.hora) ?? Math.min(Math.max(DE_SERIE[Math.min(i, 4)], i ? horas[i - 1] + 180 : 0), tras ? Math.max(tras - 60, 0) : 1380))
  })
  const l = comidas.map((c, i) => ({ k: `c${i}`, tipo: 'comida', t: c.nombre, h: horas[i], hecha: c.hecha, c }))
  if (entreno) l.push({ k: 'entreno', tipo: 'entreno', t: 'Entreno', ...entreno })
  // Cerrar el día va tras la última comida, y nunca más tarde de las 22:30
  const ultima = Math.max(0, ...l.filter((x) => x.tipo === 'comida').map((x) => x.h))
  if (cierre) l.push({ k: 'cierre', tipo: 'cierre', t: 'Cerrar el día', h: Math.min(1350, Math.max(1200, ultima + 60)), ...cierre })
  l.sort((a, b) => a.h - b.h)
  const pend = l.filter((x) => !x.hecha), cerca = pend.find((x) => x.h >= m - ANTES && x.h <= m + PRONTO), sigue = pend.find((x) => x.h >= m)
  return { l, ya: cerca ?? null, luego: sigue ?? pend.at(-1) ?? null }
}
// La comida que toca, con la misma regla en Hoy y en Comida
export function laQueToca(comidas, m) { const x = elHilo({ comidas: comidas.filter((c) => !c.fiesta), m }); return (x.ya ?? x.luego)?.c }
