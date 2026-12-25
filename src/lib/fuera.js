// Une los días que comes fuera (tus planes y tus fiestas) con los menús de tu dieta: al marcar uno, cambian solos los menús de alrededor y la compra. Todo se puede deshacer
import { cuentas } from '../pantallas/comida.jsx'
import { dieta } from './datos.js'
import { diceCompra, diferencia, hayPapeles, papelDe } from './eventos.js'
import { hoy, suma } from './fechas.js'
import { conf } from './fiestas.js'
import { cogido, laCompra, mesaCon } from './mesa.js'
import { salidasDe } from './plan.js'

// Qué se come fuera ese día, venga de los planes o de una fiesta
const deFiesta = (f) => { const c = conf(), q = c?.si && f >= c.desde && f <= c.hasta ? c.dias?.[f] : null; return q === 'dos' ? ['comida', 'cena'] : q ? [q] : [] }
export const fueraDe = (f) => { const l = [...salidasDe(f), ...deFiesta(f)]; return ['comida', 'cena'].filter((k) => l.includes(k)) }
export const papelDel = (f) => papelDe(f, fueraDe)
export const conPapeles = () => hayPapeles(dieta.value?.menus)

const comoEsta = (f) => { const { menu, comidas } = cuentas(f); return `${menu?.nombre}|${comidas.map((c) => `${c.nombre}${c.fuera ? '-' : ''}${c.fiesta ? '*' : ''}`)}` }
// Hace el cambio y cuadra lo que cuelga de él: el reparto de la mesa de esos días y la compra. Los días con algo ya marcado se quedan con su menú
// Devuelve los días que cambian, la frase de la compra y cómo volver atrás
export async function conMenus(fechas, hacer) {
  if (!conPapeles()) return { dias: [], compra: '', vuelve: await hacer() }
  const l = [...new Set(fechas.flatMap((f) => [suma(f, -1), f, suma(f, 1)]))].filter((f) => f >= hoy()).sort(), antes = l.map(comoEsta), compra = laCompra()
  const v = await hacer(), cambian = l.filter((f, i) => comoEsta(f) !== antes[i]), w = await mesaCon(cambian)
  return { dias: cambian, compra: cambian.length ? diceCompra(diferencia(compra, laCompra(), cogido())) : '', vuelve: async () => { await v?.(); await w?.() } }
}
