// Las reglas que miran la dieta, el entreno y la semana (criterio.js). No cambian nada: avisan, dicen por qué y qué hacer.
// Pesan, así que se traen la primera vez que hacen falta y quedan en el móvil para usarlas sin cobertura. La IA recibe los mismos avisos en el servidor.
import { signal } from '@preact/signals'
import { busca, nutre } from './alimentos.js'
import { dias, dietas, hechos, medidas, perfil } from './datos.js'
import { hinchadas, llegaDe, personaDe, semanasDe, sesionDe } from './de-app.js'
import { hoy, suma } from './fechas.js'
import { gastoReal } from './gasto.js'
import { resumenDe } from './semana.js'

export const C = signal(null)
let viene = null
export const trae = () => { viene ??= import('./criterio.js').then((m) => { C.value = m }).catch((e) => { viene = null; if (navigator.onLine) console.error('reglas', e?.message) }); return viene }

// P1 a P3 son del presupuesto de personas nuevas: apagadas hasta que las valide un nutricionista
const APAGADAS = ['P1', 'P2', 'P3']
const elige = (l, sin = []) => { const q = [...APAGADAS, ...sin]; return C.value.elige(l.filter((x) => !q.includes(x.id))) }
const pesoEn = (f) => medidas.value.filter((m) => m.kg != null && m.fecha <= f).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]?.kg ?? null
const persona = (f) => personaDe(perfil.value, { fecha: f, kg: pesoEn(f), gasto: gastoReal(f) })

export function deDieta(d) {
  if (!C.value || !d?.menus?.length) return null
  // La de antes: la última que empezó antes que esta. Sin fecha no se compara
  const antes = d.desde ? dietas.value.filter((x) => x.id !== d.id && x.desde && x.desde < d.desde && x.menus?.length).sort((a, b) => b.desde.localeCompare(a.desde))[0] : null
  return elige(C.value.revisaDieta(d, persona(hoy()), { busca, nutre }, antes ?? undefined))
}
// Tras entrenar. Lo de antes de empezar (vuelves de un parón, has dormido poco, sales de noche) ya lo mira «Entreno a tu medida»
export function deEntreno(e) {
  if (!C.value) return null
  const f = e.fecha, l = hechos.value.filter((x) => x.fecha <= f && x.fecha >= suma(f, -70))
  return elige([...hinchadas(l, f).flatMap((zona) => C.value.revisaDolor({ zona, hinchado: true })), ...C.value.revisaEntreno(l.map(sesionDe), { ...persona(f), ...llegaDe(Object.values(dias.value), f, perfil.value) }, f)], ['E11', 'E16', 'E17'])
}
// El domingo. El ritmo de bajada y la cintura ya los dice el semáforo de arriba: no se repiten
export function deSemana(l) {
  if (!C.value) return null
  const filas = Array.from({ length: 5 }, (_, i) => suma(l, -7 * i)).map((x) => { const r = resumenDe(x); return { lunes: x, resumen: { ...r.resumen, dias: r.dias } } })
  return elige(C.value.revisaSemana(semanasDe(filas, l), persona(suma(l, 6) < hoy() ? suma(l, 6) : hoy())), ['S1', 'S4'])
}
// Lo que se le pregunta al nutricionista, listo para pegar
export const preguntas = (r) => [...r.ver, ...r.resto].filter((x) => /\?$/.test(x.haz ?? ''))
export const enTexto = (l) => l.map((x) => `- ${x.dice} ${x.haz}`).join('\n')
