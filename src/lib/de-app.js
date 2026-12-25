// De las filas de la app a lo que piden las reglas (criterio.js). Sin importar nada: vale igual en el móvil y en el servidor.
// Si un dato no está o no se entiende, se deja vacío y la regla que lo pide se calla. Nunca se supone.
const llano = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const n = (x) => x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x)
const media = (l) => { const x = l.map(n).filter((v) => v != null); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null }
const suma = (f, d) => new Date(Date.parse(f + 'T12:00:00Z') + d * 864e5).toISOString().slice(0, 10)

// ---------- La persona ----------
// El objetivo lo escribe con sus palabras. Lo que dice que no quiere perder no es querer perder
export function objetivoDe(texto) {
  const t = llano(texto).replace(/\b(sin|no|ni|evitar)\s+(perder|bajar|subir|ganar|engordar|coger)\b[^,.;]*/g, ' ')
  const baja = /\b(perder|bajar|adelgaz\w*|defin\w+|quitar(me)?|quemar|reducir|secar(me)?)\b/.test(t) && !/\b(bajar|perder) (el )?(estres|ansiedad|tension|colesterol|miedo)\b/.test(t)
  const gana = /\b(ganar|coger|aumentar|subir|hipertrofia|volumen|ponerme fuerte|mas (musculo|fuerza|masa))\b/.test(t)
  return baja && gana ? 'las dos' : baja ? 'bajar' : gana ? 'ganar' : /\bmanten\w+\b/.test(t) ? 'mantener' : null
}
// Manda el que puso en «¿Voy bien?» (perfil.rumbo.que). Si no, el de sus datos, con sus palabras
export const DE_RUMBO = { bajar: 'bajar', ganar: 'ganar', dos: 'las dos', mantener: 'mantener' }
export const objetivoDePerfil = (p) => DE_RUMBO[p?.rumbo?.que] ?? objetivoDe(p?.objetivo)
// Para contárselo a la IA: el ya resuelto y, aparte, sus palabras, salvo que digan lo contrario
const EN_CLARO = { bajar: 'perder grasa', ganar: 'ganar músculo', 'las dos': 'perder grasa y ganar músculo', mantener: 'mantenerse' }
export function objetivoEnClaro(p) {
  const o = objetivoDePerfil(p), dice = objetivoDe(p?.objetivo), suyo = String(p?.objetivo ?? '').trim().slice(0, 300)
  return { objetivo: EN_CLARO[o] ?? null, objetivo_con_sus_palabras: suyo && (!dice || dice === o) ? suyo : null }
}
// Qué músculos se tocan con cuidado según lo que ha apuntado. Las mismas zonas que ZONAS en src/lib/fuerza.js: prueba.mjs mira que no se separen
const ZONAS = [
  [/rodilla|menisco|rotul|cruzado/, ['cuadriceps', 'femoral', 'gluteo', 'gemelo']], [/hombro|manguito|supraespinoso|clavicula/, ['hombros', 'pecho']], [/espalda|lumbar|lumbago|hernia|ciatica|discal/, ['lumbar', 'espalda']],
  [/codo|epicond|epitroc/, ['biceps', 'triceps']], [/muneca|tunel carpiano|\bmanos?\b/, ['biceps', 'triceps']], [/cuello|cervical/, ['hombros']], [/cadera|ingle|pubalgia|psoas/, ['cuadriceps', 'femoral', 'gluteo']], [/tobillo|aquiles|\bpies?\b|plantar/, ['gemelo']],
]
const TODOS = ['pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'cuadriceps', 'femoral', 'gluteo', 'gemelo', 'abdomen', 'lumbar']
export function cuidaDe(cuidado) {
  const t = llano(cuidado); if (!t) return []
  const l = [...new Set(ZONAS.filter(([re]) => re.test(t)).flatMap(([, m]) => m))]
  return l.length ? l : TODOS // hay algo apuntado y no se sabe de qué parte es: cuidado con todo
}
export function personaDe(perfil, { fecha, kg = null, gasto = null } = {}) {
  const p = perfil ?? {}, objetivo = objetivoDePerfil(p)
  const nace = p.nacimiento, edad = nace && fecha ? Number(fecha.slice(0, 4)) - Number(nace.slice(0, 4)) - (fecha.slice(5) < nace.slice(5, 10) ? 1 : 0) : null
  return { kg: n(kg ?? p.peso_kg), altura: n(p.altura_cm), edad, sexo: ['h', 'm'].includes(p.sexo) ? p.sexo : null, objetivo, deficit: objetivo === 'bajar' || objetivo === 'las dos', fuerza: n(p.dias_semana), diasEntreno: n(p.dias_semana), cuida: cuidaDe(p.cuidado), ...(gasto?.kcal ? { gasto } : {}) }
}

// ---------- Las semanas ----------
// Del resumen que ya se guarda en «semanas» (resumenDe). Un día entero es el que tiene todo marcado y ninguna comida libre
const enteros = (r) => (r.dias ?? []).filter((d) => d.comida && typeof d.comida === 'object' && d.comida.kcal != null && !(Array.isArray(d.comida.sin_marcar) ? d.comida.sin_marcar.length : d.comida.sin_marcar)).length
export function semanaDe(resumen) {
  const r = resumen ?? {}, d = r.dias ?? [], van = (k) => d.filter((x) => x[k] != null).length, fiesta = !!r.semana_de_fiestas
  return {
    kg: n(r.peso_kg), cintura: n(r.cintura_cm), dias: enteros(r),
    // En una semana de fiestas no se mide si cumple el plan: la meta era otra
    come: fiesta ? null : n(r.kcal_media_de_los_dias_enteros), plan: n(r.kcal_de_su_plan), p: fiesta ? null : n(r.proteina_media_g), planP: n(r.proteina_de_su_plan_g),
    hambre: n(r.hambre_media_de_5), energia: n(r.energia_media_de_5), sueno: n(r.sueno_medio_h), nSueno: van('sueno_h'), pasos: n(r.pasos_medios ?? r.pasos_medio), nPasos: van('pasos'),
  }
}
// filas: [{ lunes, resumen }]. Las reglas cuentan semanas seguidas: la que falta va vacía, para no juntar dos que no lo son
export function semanasDe(filas, hasta, cuantas = 5) {
  const por = Object.fromEntries((filas ?? []).filter((x) => x?.resumen).map((x) => [x.lunes, x.resumen]))
  const l = Array.from({ length: cuantas }, (_, i) => por[suma(hasta, -7 * (cuantas - 1 - i))]), a = l.findIndex(Boolean)
  return a < 0 ? [] : l.slice(a).map((r) => r ? semanaDe(r) : {})
}

// ---------- Los entrenos ----------
const segundos = (t) => { const m = /(\d+(?:[.,]\d+)?)\s*(min|m\b|'|’|s\b|seg|"|”)/.exec(llano(t)); return m ? Math.round(Number(m[1].replace(',', '.')) * (/^(m|'|’)/.test(m[2]) ? 60 : 1)) : null }
const descansoDe = (t) => { const m = /(descans\w*|desc\.?|rec\w*\.?)\D{0,12}(\d.*)$/.exec(llano(t)); return m ? segundos(m[2]) : null }
const rondas = (t) => { const m = /(\d+)\s*(rondas?|vueltas?|series)/.exec(llano(t)); return m ? Number(m[1]) : null }
export function sesionDe(e) {
  const todos = (e.bloques ?? []).flatMap((b) => (b.ejercicios ?? []).map((x) => ({ x, r: rondas(b.formato) }))), hechos = todos.filter(({ x }) => x.hecho)
  return {
    // Un deporte cuenta como cardio: lo que mira la regla son los minutos y lo fuerte que ha ido
    fecha: e.fecha, tipo: e.tipo === 'deporte' ? 'cardio' : e.tipo, min: (e.calentamiento_min ?? 0) + (e.tabla_min ?? 0), esfuerzo: n(e.esfuerzo),
    ejercicios: (hechos.length ? hechos : todos).map(({ x, r }) => ({ nombre: x.nombre, series: x.series || r || null, reps: x.reps, kg: n(x.kg), musculos: x.musculos ?? [], descanso: descansoDe(x.detalle) })),
  }
}
// Lo que hace falta de «dias» para mirar un entreno: la noche anterior y cómo viene la semana
export function llegaDe(dias, fecha, perfil) {
  const d = Object.fromEntries((dias ?? []).map((x) => [x.fecha, x])), hoy = d[fecha] ?? {}, van = Array.from({ length: 7 }, (_, i) => d[suma(fecha, -i)] ?? {}), turno = (f) => perfil?.turnos?.si ? d[f]?.turno ?? null : null
  const duerme = (x) => n(x.sueno) == null ? null : n(x.sueno) + (n(x.ajuste?.siesta?.min) ?? 0) / 60
  const varios = (k, f = (x) => x[k]) => { const l = van.map(f).filter((x) => n(x) != null); return l.length >= 4 ? media(l) : null }
  return {
    anoche: { horas: duerme(hoy), turno: turno(suma(fecha, -1)) }, sueno: varios('sueno', duerme), energia: varios('energia'), pasos: varios('pasos'),
    hoy: { sueno_h: duerme(hoy), energia_de_5: n(hoy.energia), hambre_de_5: n(hoy.hambre), estres_de_5: n(hoy.estres), pasos: n(hoy.pasos), turno_de_hoy: turno(fecha), sale_de_noche: turno(suma(fecha, -1)) === 'noche' || null },
  }
}
// La última respuesta de lo que cuida. «Hinchada» es lo único que para; «más dolor» ya lo baja la app (refuerzo.js)
export const hinchadas = (entrenos, fecha) => { const v = {}; for (const e of [...(entrenos ?? [])].filter((x) => x.fecha <= fecha && x.fecha >= suma(fecha, -7)).sort((a, b) => b.fecha.localeCompare(a.fecha))) for (const [z, r] of Object.entries(e.respuesta ?? {})) v[z] ??= r?.luego ?? r?.r; return Object.keys(v).filter((z) => v[z] === 'hinchada') }
