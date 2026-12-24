// Un solo frente cada vez: un hábito que se trabaja unas semanas y, mientras dura, la app no propone cambiar nada más.
// De momento hay uno, dejar de fumar. Está apagado hasta que alguien lo enciende. Textos fijos: nada de esto pasa por la IA.
// Es un apoyo, no un tratamiento: nunca propone medicinas ni dosis, y no aprieta la dieta.
import { dias, guardar, guardarDia, guardarPerfil, perfil, todosDias } from './datos.js'
import { dias as entre, di, hoy, suma } from './fechas.js'

export const MES = 28, TRES = 91, ANO = 365
export const elFrente = () => { const f = perfil.value?.frente; return f?.si ? f : null }
export const cambia = (c) => guardarPerfil({ frente: { ...perfil.value?.frente, ...c } })
export const enciende = () => cambia({ si: true, cual: 'humo', desde: perfil.value?.frente?.desde ?? hoy() })
export const apaga = () => cambia({ si: false })
// Se borra de verdad: lo del perfil y lo de cada día
export async function borraTodo() { await guardarPerfil({ frente: null }); for (const d of todosDias.value) if (d.frente) await guardar('dias', { id: d.id, frente: null }) }

// prep: aún sin día o con el día por llegar · mes: las 4 primeras semanas · semanas: hasta los 3 meses · meses: hasta el año
export function fase(h = hoy()) {
  const f = elFrente(); if (!f) return null
  if (!f.dia || h < f.dia) return 'prep'
  const n = entre(f.dia, h); return n < MES ? 'mes' : n < TRES ? 'semanas' : n < ANO ? 'meses' : 'fin'
}
// Ocupa el frente la preparación y las 4 primeras semanas. Una preparación olvidada dos semanas deja sitio a otra cosa
export const ocupa = (h = hoy()) => { const k = fase(h), f = elFrente(); return k === 'mes' || (k === 'prep' && (!!f.dia || entre(f.prepara ?? f.desde, h) < 14)) }

// ---------- Los momentos difíciles ----------
export const MOMENTOS = {
  cafe: ['El café', 'Cambia de taza y de sitio, y ponle la mitad de café.'],
  comer: ['Después de comer', 'Levántate en cuanto acabes: los dientes y un paseo corto.'],
  pausa: ['La pausa del trabajo', 'Sal con agua o una infusión, y a otro sitio que no sea el de siempre.'],
  coche: ['El coche', 'Fuera el mechero y el cenicero. Agua a mano y música.'],
  copa: ['Una copa', 'Estas semanas, mejor sin alcohol: con una copa cuesta más decir que no.'],
  gente: ['Gente que fuma', 'Diles que lo estás dejando y quédate dentro cuando salgan.'],
  nervios: ['Los nervios', 'Tres minutos de respirar antes de decidir nada.'],
  noche: ['Antes de dormir', 'Luz baja, el móvil lejos y a la cama un rato antes.'],
}
export const PASO = { ...Object.fromEntries(Object.entries(MOMENTOS).map(([k, v]) => [k, v[0]])), otra: 'Otra cosa' }
const min = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }
export const vale = (h) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h ?? '')
export const losMomentos = () => (elFrente()?.momentos ?? []).filter((m) => vale(m.h) && MOMENTOS[m.que]).sort((a, b) => min(a.h) - min(b.h))
// El que está pasando o el siguiente de hoy. Con «cerca», solo si es ahora: desde media hora antes hasta una hora después
export function momento(cerca, ahora = new Date()) { const m = ahora.getHours() * 60 + ahora.getMinutes(); return losMomentos().find((x) => min(x.h) + 60 >= m && (!cerca || min(x.h) - 30 <= m)) ?? null }

// ---------- La preparación ----------
export const PASOS = [
  ['motivos', 'Tus motivos', (f) => !!f.motivos?.trim()],
  ['momentos', 'Tus dos momentos más difíciles', (f) => f.momentos?.length > 0],
  ['cita', 'Una cita que ayuda', (f) => !!f.cita],
  ['cafe', 'El café y la casa', (f) => !!f.cafe],
  ['dia', 'Tu día', (f) => !!f.dia],
]
export const faltan = () => { const f = elFrente(); return f ? PASOS.filter(([, , ok]) => !ok(f)) : [] }
// Quien marca algo en la comprobación habla antes con su médico. Aquí no se guarda qué marcó
export const puedeFijar = () => ['nada', 'hablado'].includes(elFrente()?.medico)

// ---------- Las cuentas ----------
const con = () => Object.values(dias.value).filter((d) => d.frente)
export const deDia = (f) => dias.value[f]?.frente ?? {}
export const apuntaDia = (f, c) => guardarDia(f, { frente: { ...deDia(f), ...c } })
// Los días sin fumar se suman siempre: una recaída no resta ni pone nada a cero
export const total = () => con().reduce((s, { frente: x }) => s + (x.sin === true ? 1 : 0) + (x.repaso ? Math.max(0, x.repaso.dias - x.repaso.fumados) : 0), 0)
export const fumadosEn = (a, b) => con().filter((d) => d.fecha >= a && d.fecha <= b && d.frente.sin === false).length
export const ahorro = () => { const g = elFrente()?.gasto; return g > 0 ? Math.round(g / 7 * total()) : 0 }
// El toque del día: ayer, si se quedó sin decir; hoy, a partir de las ocho de la tarde
export function queda(h = hoy()) {
  const f = elFrente(), ayer = suma(h, -1); if (!f?.dia) return null
  if (fase(ayer) === 'mes' && ayer >= f.dia && deDia(ayer).sin == null) return ayer
  return fase(h) === 'mes' && new Date().getHours() >= 20 && deDia(h).sin == null ? h : null
}

// Los repasos: cada semana hasta los 3 meses y cada mes hasta el año. Cubren hasta ayer
export function repaso(h = hoy()) {
  const f = elFrente(), k = fase(h); if (k !== 'semanas' && k !== 'meses' && k !== 'fin') return null
  const ult = con().filter((d) => d.frente.repaso && d.fecha > f.dia).map((d) => d.frente.repaso.hasta).sort().at(-1)
  const de = ult ? suma(ult, 1) : suma(f.dia, MES), hasta = suma(h, -1), van = entre(de, h), cada = k === 'semanas' ? 7 : 30
  if (k === 'fin' && de >= suma(f.dia, ANO)) return null
  const toca = van >= cada || (k === 'fin' && van > 0)
  return { de, hasta, dias: van, toca, cuando: suma(de, cada), nombre: k === 'semanas' ? 'de la semana' : 'del mes' }
}

// ---------- Lo de hoy, unido al resto del plan ----------
// Una sola frase: el momento que viene y, si no hay, lo que diga el día
export function consejo({ sueno, comida, entreno } = {}) {
  const m = momento()
  if (m) return `${MOMENTOS[m.que][0]}, a las ${m.h.replace(/^0/, '')}. ${MOMENTOS[m.que][1]}`
  if (sueno != null && sueno < 6.5) return 'Has dormido poco y hoy puede costar más. Esta noche, a la cama antes.'
  if (comida) return `Si lo que tienes es hambre, ahí está ${comida}, de tu plan.`
  if (entreno) return 'Hoy toca entreno: hazlo a tu ritmo.'
  return 'Las ganas suben y bajan solas. Si llegan, dame tres minutos.'
}
export const diceDia = (f) => f === hoy() ? 'hoy' : `el ${di(f, 'larga')}`
