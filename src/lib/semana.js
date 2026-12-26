// Las cuentas de la semana: lo que se ve en «Tu semana» y lo mismo que recibe la IA para escribir el informe.
import { deSalud } from './salud.js'
import { TURNOS, sigueElDia, turnoDe } from './turno.js'
import { cuentas, limpio } from '../pantallas/comida.jsx'
import { diasEntrenados, entrena, kcalDe, minutos, pasea } from './calculo.js'
import { nutre } from './alimentos.js'
import { dias, hechos, medidas, perfil, platos } from './datos.js'
import { dias as entre, hoy, lunes, suma } from './fechas.js'
import { balance, conf, fiestaDe } from './fiestas.js'
import { metaDe, quitados } from './plan.js'

const media = (l) => { const x = l.filter((n) => n != null); return x.length ? x.reduce((s, n) => s + Number(n), 0) / x.length : null }
const r1 = (n) => n == null ? null : Math.round(n * 10) / 10
const HABITOS = ['sueno', 'agua', 'pasos', 'hambre', 'energia', 'animo']
// Lo que entra solo de Apple Salud no cierra el día: lo cierras tú. El repaso de tu frente vale por el cierre de ese día
// Los tres toques de la mañana tampoco: con ellos, el sueño y la energía ya están dichos y no cuentan como cierre
export const DE_LA_MANANA = ['sueno', 'energia']
const dicho = (f, l) => { const s = deSalud(f), d = dias.value[f]; return !!d?.frente?.repaso || l.some((k) => d?.[k] != null && s[k] == null && !(d.estres != null && DE_LA_MANANA.includes(k))) }
export const cerrado = (f) => dicho(f, HABITOS)
// Apuntar los pasos o el agua a media tarde no es dar el día por acabado: para dejar Hoy limpia hace falta algo más
export const acabado = (f) => dicho(f, HABITOS.filter((k) => k !== 'pasos' && k !== 'agua'))

// Un día de comida. Entero: todas las comidas marcadas. Si una fue libre, sus calorías no se saben.
// La comida de una fiesta no se marca ni se cuenta: el día es entero si lo es el resto
// Un día en que soltaste alguna comida (suelto) no cuenta como día de plan ni como día sin él: sale de esa cuenta
export function comido(f) {
  const d = dias.value[f]; if (!d || f > hoy()) return null
  const { comidas: todas, lleva, meta } = cuentas(f), comidas = todas.filter((c) => !c.fiesta), h = comidas.filter((c) => c.hecha), suelto = todas.some((c) => c.suelta), extras = d.extras ?? [], fi = fiestaDe(f)
  if (!extras.length && !fi?.fue && !todas.some((c) => c.hecha)) return null
  return { f, kcal: Math.round(lleva.kcal), p: Math.round(lleva.p), meta: Math.round(meta.kcal), metaP: Math.round(meta.p), fuera: Math.round(extras.reduce((s, x) => s + x.kcal, 0)), entero: comidas.length > 0 && h.length === comidas.length, suelto, plan: !suelto && comidas.length > 0 && h.length === comidas.length && !h.some((c) => c.platos), cambiadas: h.filter((c) => c.platos).map((c) => ({ comida: c.nombre, comio: c.platos.map((id) => platos.value.find((y) => y.id === id)?.titulo).filter(Boolean).join(' y '), kcal: Math.round(c.n.kcal), kcal_en_el_plan: Math.round(nutre(c.o).kcal) })), libre: !!fi || suelto || h.some((c) => c.libre), fiesta: fi, deFiesta: Math.round(todas.filter((c) => c.fiesta).reduce((s, c) => s + c.n.kcal, 0)), faltan: comidas.filter((c) => !c.hecha).map((c) => c.nombre) }
}
function cambio(k, l, fin) {
  const con = medidas.value.filter((m) => m[k] != null), a = con.find((m) => m.fecha >= l && m.fecha <= fin), b = con.find((m) => m.fecha < l && entre(m.fecha, l) <= 21)
  return a ? { v: Number(a[k]), dif: b ? r1(a[k] - b[k]) : null, desde: b?.fecha ?? null } : null
}
// Si te pesas varias mañanas, manda la media de la semana frente a la de la anterior: un día suelto baila mucho
function cambioPeso(l, fin) {
  const de = (a, b) => medidas.value.filter((m) => m.kg != null && m.fecha >= a && m.fecha <= b).map((m) => m.kg), x = de(l, fin), y = de(suma(l, -7), suma(l, -1))
  return x.length > 1 && y.length > 1 ? { v: r1(media(x)), dif: r1(media(x) - media(y)), desde: suma(l, -7), media: true } : cambio('kg', l, fin)
}
export function semanaDe(l) {
  const ds = [0, 1, 2, 3, 4, 5, 6].map((i) => suma(l, i)), fin = ds[6], todo = hechos.value.filter((e) => e.fecha >= l && e.fecha <= fin), ent = todo.filter(entrena), and = todo.filter(pasea), co = ds.map(comido).filter(Boolean), sabidos = co.filter((d) => d.entero && !d.libre)
  const an = ds.flatMap((f) => dias.value[f]?.antojos ?? []), cer = an.filter((x) => x.fin), hab = Object.fromEntries(HABITOS.map((k) => [k, r1(media(ds.map((f) => dias.value[f]?.[k])))]))
  return {
    l, fin, dias: ds, entrenos: { n: diasEntrenados(ent, l, fin), min: ent.reduce((s, e) => s + minutos(e), 0), kcal: ent.reduce((s, e) => s + kcalDe(e), 0), esfuerzo: r1(media(ent.map((e) => e.esfuerzo))), l: todo },
    paseos: { n: and.length, min: and.reduce((s, e) => s + minutos(e), 0) },
    comida: { apuntados: co.length, dePlan: co.filter((d) => !d.suelto).length, enteros: co.filter((d) => d.plan).length, sabidos: sabidos.length, kcal: media(sabidos.map((d) => d.kcal)), meta: media(sabidos.map((d) => d.meta)), p: media(sabidos.map((d) => d.p)), metaP: media(sabidos.map((d) => d.metaP)), fuera: co.reduce((s, d) => s + d.fuera, 0) },
    antojos: { n: cer.length, bien: cer.filter((x) => x.fin !== 'comi').length }, kg: cambioPeso(l, fin), cintura: cambio('cintura', l, fin), hab, cerrados: ds.filter(cerrado).length, fiestas: ds.filter((f) => f <= hoy()).map((f) => ({ f, ...fiestaDe(f) })).filter((x) => x.que),
    hay: todo.length > 0 || co.length > 0 || cer.length > 0 || ds.some(cerrado) || medidas.value.some((m) => m.fecha >= l && m.fecha <= fin),
  }
}
export const primerLunes = () => { const l = [...hechos.value.map((e) => e.fecha), ...Object.keys(dias.value), ...medidas.value.map((m) => m.fecha)].sort()[0]; return lunes(l ?? hoy()) }

const FUE = { bien: 'con sus dos caprichos y nada más', algo: 'comió algo más que sus dos caprichos', mas: 'se le fue de las manos' }
const deFiesta = (x) => ({ que: x.nombre, en: { comida: 'la comida', cena: 'la cena', dos: 'la comida y la cena' }[x.que], sus_dos_caprichos: x.caprichos, como_fue: FUE[x.fue] ?? 'no lo ha dicho' })
export const sueltas = (f) => Object.values(dias.value[f]?.comidas ?? {}).some((c) => c.suelta)
const ds0 = (s) => s.dias.filter(sueltas)
// Lo mismo, en palabras, para la IA
export function resumenDe(l) {
  const s = semanaDe(l), n0 = (n) => n == null ? null : Math.round(n), c = conf(), en = c?.si && l <= c.hasta && s.fin >= c.desde, b = en ? balance() : null
  return {
    resumen: { dias_entrenados: s.entrenos.n, objetivo_de_dias: metaDe(l), ...(quitados(l) ? { dias_quitados_por_malestar_que_no_cuentan_en_contra: quitados(l) } : {}), minutos: s.entrenos.min, ...(s.paseos.n ? { paseos_andando: s.paseos.n, minutos_andando: s.paseos.min } : {}), esfuerzo_medio_de_10: s.entrenos.esfuerzo, dias_de_comida_apuntados: s.comida.apuntados, ...(ds0(s).length ? { dias_libres_de_comida_que_no_cuentan_a_favor_ni_en_contra: ds0(s).length } : {}), dias_con_todo_el_plan_hecho: s.comida.enteros, kcal_media_de_los_dias_enteros: n0(s.comida.kcal), kcal_de_su_plan: n0(s.comida.meta), proteina_media_g: n0(s.comida.p), proteina_de_su_plan_g: n0(s.comida.metaP), kcal_fuera_del_plan_en_la_semana: s.comida.fuera, antojos: s.antojos.n, antojos_que_ha_podido: s.antojos.bien, peso_kg: s.kg?.v ?? null, cambio_de_peso_kg: s.kg?.dif ?? null, cintura_cm: s.cintura?.v ?? null, cambio_de_cintura_cm: s.cintura?.dif ?? null, sueno_medio_h: s.hab.sueno, agua_media_l: s.hab.agua, pasos_medios: n0(s.hab.pasos), hambre_media_de_5: s.hab.hambre, energia_media_de_5: s.hab.energia, animo_medio_de_5: s.hab.animo, estres_medio_de_5: r1(media(s.dias.map((f) => dias.value[f]?.estres))) ?? undefined, ...(en ? { semana_de_fiestas: true, meta_de_estas_semanas: 'no coger peso, no perderlo', cambio_de_peso_desde_que_empezaron_las_fiestas_kg: b?.dif ?? null } : {}) },
    dias: s.dias.filter((f) => f <= hoy()).map((f) => { const d = dias.value[f] ?? {}, c = comido(f); return { fecha: f, fiesta: fiestaDe(f) ? deFiesta(fiestaDe(f)) : undefined, turno: turnoDe(f) ? TURNOS.find(([k]) => k === turnoDe(f))[1] + (turnoDe(f) === 'noche' && sigueElDia() ? ', duerme allí lo que puede y al salir sigue el día, con una siesta' : '') : undefined, entreno: s.entrenos.l.filter((e) => e.fecha === f).map((e) => `${e.titulo || e.tipo}, ${minutos(e)} min, esfuerzo ${e.esfuerzo}`).join('; ') || null, comida: c ? { kcal: c.libre ? null : c.kcal, kcal_del_plan: c.meta, proteina_g: c.p, sin_marcar: c.faltan, comida_libre: c.libre || undefined, cambiadas: c.cambiadas.length ? c.cambiadas : undefined, fuera_del_plan: (d.extras ?? []).map((x) => `${limpio(x.n)} (${Math.round(x.kcal)} kcal)`) } : sueltas(f) ? 'día libre: no cuenta como hecho ni como fallo' : 'sin apuntar', antojos: (d.antojos ?? []).map((x) => ({ hora: x.h, que: x.que, como_acabo: { plan: 'comió algo de su plan', paso: 'se le pasó', comi: 'comió otra cosa' }[x.fin] ?? 'no lo dijo' })), sueno_h: d.sueno ?? null, agua_l: d.agua ?? null, pasos: d.pasos ?? null, hambre: d.hambre ?? null, energia: d.energia ?? null, animo: d.animo ?? null, estres_al_levantarse: d.estres ?? undefined, nota: d.nota || undefined } }),
  }
}
