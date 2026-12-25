// La cuenta del día: qué queda en tu mano hoy. Reglas fijas, sin IA: con los mismos datos da siempre la misma respuesta.
// Va sin importar nada, porque el servidor de los avisos usa este mismo archivo para no decir algo distinto que la app.
export const REGLAS = {
  met: 3.8, // andar en llano a buen paso (Compendio de actividades físicas 2024, 17190)
  ahorra: .28, // la parte del gasto que el cuerpo se ahorra luego (Careau y otros, 2021)
  porMinuto: 100, meta: 10000, suelo: 7000, // pasos
  tope: 30, minimo: 10, // minutos de más al día
  desde: 80, // kcal: por debajo, ni se menciona
  avisa: 16, cena: 21.5, cierre: 22,
}
const a5 = (n) => Math.ceil(n / 5) * 5, a10 = (n) => Math.round(n / 10) * 10
export const gastaAndar = (kg, min) => kg ? (REGLAS.met - 1) * kg / 60 * (1 - REGLAS.ahorra) * min : 0

// Cuánto se puede proponer andar hoy, y por qué menos. Cero es que no se propone
export function topeDeAndar(d) {
  if (d.molesta) return { min: 0, nota: 'Con molestias al andar no te propongo salir.' }
  if (d.paseo > 0) return { min: 0, nota: 'Ya has salido a andar: por hoy no te pido más.' }
  if (d.pasos >= REGLAS.meta) return { min: 0, nota: `Ya has pasado de ${REGLAS.meta / 1000}.000 pasos: no hace falta más.` }
  const l = [[REGLAS.tope, '']]
  if (d.pasos != null) l.push([Math.max(REGLAS.minimo, a5((REGLAS.meta - d.pasos) / REGLAS.porMinuto)), '']) // hasta los 10.000, no más
  if (d.entreno) l.push([20, 'Ya has entrenado: el paseo es más corto.'])
  if (d.sueno != null && d.sueno < 5) l.push([15, 'Has dormido poco: hoy, suave.'])
  if (d.turno === 'dia' && d.trabaja) l.push([15, 'Estás de turno: en un descanso.'])
  if (d.turno === 'noche' && d.trabaja) l.push([10, 'Estás de turno: una vuelta corta.'])
  const [min, nota] = l.sort((a, b) => a[0] - b[0])[0]
  return { min, nota }
}
// d: hora (con decimales), exceso, plan (kcal del día), kg, pasos, sueno, entreno, paseo (minutos ya andados), turno, trabaja, noche (sale o entra de noche),
// ligera ({ comida, kcal }: lo que baja otra opción de su misma dieta), salida (kcal previstas), molesta, no (hoy no), calla (fiesta, un frente abierto o malo), toca (hoy hay entreno puesto y sin hacer: por ir corto de pasos no se pide andar)
export function decidir(d) {
  const R = REGLAS, pasos = [], notas = [], kcal = (m) => a10(gastaAndar(d.kg, m)), prevista = Math.max(0, d.salida ?? 0)
  const bruto = Math.max(d.exceso ?? 0, prevista), resta = Math.min(bruto, kcal(Math.min(R.tope, d.paseo ?? 0))), E = bruto - resta
  let cambio = 0, min = 0
  if (!d.no && !d.calla) {
    if (E >= R.desde && d.ligera && d.hora < R.cena) { cambio = Math.min(E, d.ligera.kcal); pasos.push({ que: 'ligera', comida: d.ligera.comida, kcal: -cambio }) }
    const resto = E - cambio, porKcal = resto >= R.desde && d.kg ? resto / gastaAndar(d.kg, 1) : 0, porPasos = !d.entreno && !d.toca && d.pasos != null && d.pasos < R.suelo ? (R.suelo - d.pasos) / R.porMinuto : 0, quiere = Math.max(porKcal, porPasos)
    if (quiere > 0 && d.hora >= (prevista ? 10 : R.avisa) && d.hora < R.cierre) {
      const t = topeDeAndar(d); if (t.nota) notas.push(t.nota)
      if (t.min) { min = Math.min(t.min, Math.max(R.minimo, a5(quiere))); pasos.push({ que: 'andar', min, pasos: min * R.porMinuto, kcal: -kcal(min) }) }
    }
    if (d.sueno != null && d.sueno < 6 && d.hora >= 20 && !d.noche) pasos.push({ que: 'dormir', kcal: 0 })
  }
  const queda = Math.max(0, E + pasos.reduce((s, p) => s + p.kcal, 0)), ang = pasos.length ? Math.max(7, Math.min(28, (E ? cambio / E * 12 : 0) + min / R.tope * 12 + (pasos.some((p) => p.que === 'dormir') ? 4 : 0))) : 0
  return { pasos, notas, exceso: Math.round(E), queda: Math.round(queda), semana: d.plan ? queda / (d.plan * 7) * 100 : null, ang, min }
}
