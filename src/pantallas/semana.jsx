import { useEffect, useState } from 'preact/hooks'
import { Aviso, BarraSemana, Boton, Cabecera, Campo, Fichas, Icono } from '../piezas/basicas.jsx'
import { semana as deBarra } from '../lib/calculo.js'
import { avisar, dias, guardarDia, hechos, ia, pedirSemana, pensando, perfil, semanas } from '../lib/datos.js'
import { di, dias as entre, hoy, lunes, mayus, num, suma } from '../lib/fechas.js'
import { cerrado, comido, primerLunes, resumenDe, semanaDe } from '../lib/semana.js'
import { FALLOS as MAL_IA } from './entreno.jsx'

// ---------- Cerrar el día ----------
const ESCALAS = [['hambre', 'Hambre', 'Nada', 'Mucha'], ['energia', 'Energía', 'Agotado', 'A tope'], ['animo', 'Ánimo', 'Mal', 'Muy bien']]
export function Cierre({ f = hoy(), alAcabar }) {
  const d = dias.value[f] ?? {}, antes = (k, si) => { const x = Object.values(dias.value).filter((y) => y.fecha < f && y[k] != null).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]; return x ? Number(x[k]) : si }
  const [v, set] = useState({ sueno: d.sueno ?? null, agua: d.agua ?? null, pasos: d.pasos ?? '', hambre: d.hambre ?? null, energia: d.energia ?? null, animo: d.animo ?? null, nota: d.nota ?? '' }), pon = (k) => (n) => set((x) => ({ ...x, [k]: n }))
  const envia = async (e) => {
    e.preventDefault(); const p = parseInt(String(v.pasos).replace(/\D/g, ''), 10), pasos = Number.isFinite(p) ? Math.min(150000, p) : null
    if ([v.sueno, v.agua, pasos, v.hambre, v.energia, v.animo].every((x) => x == null)) return avisar('Toca al menos una cosa')
    await guardarDia(f, { ...v, pasos, nota: v.nota.trim() || null }); alAcabar(); avisar(v.sueno != null && v.sueno < 6.5 ? 'Día cerrado. Hoy, a la cama antes: dormir poco da hambre.' : 'Día cerrado. Hasta mañana.')
  }
  return (
    <form onSubmit={envia}>
      {ESCALAS.map(([k, t, a, b]) => <div class="escala" key={k}><span class="etiqueta">{t}</span><Fichas clase="cinco" etiqueta={`${t}, del 1 (${a.toLowerCase()}) al 5 (${b.toLowerCase()})`} opciones={[1, 2, 3, 4, 5].map((n) => [n, String(n)])} valor={v[k]} alCambiar={pon(k)} /><p class="extremos" aria-hidden="true"><span>{a}</span><span>{b}</span></p></div>)}
      <div class="contadores"><Paso t="Sueño de anoche" u="h" v={v.sueno} base={antes('sueno', 7)} max={16} pon={pon('sueno')} /><Paso t="Agua" u="L" v={v.agua} base={antes('agua', 2)} max={10} pon={pon('agua')} /></div>
      <div class="dos"><Campo t="Pasos"><input inputMode="numeric" value={v.pasos} onInput={(e) => pon('pasos')(e.currentTarget.value)} placeholder="Los de Salud" /></Campo><Campo t="¿Algo que contar?"><input value={v.nota} maxLength={300} onInput={(e) => pon('nota')(e.currentTarget.value)} placeholder="Cena fuera…" autocomplete="off" /></Campo></div>
      <Boton type="submit">Cerrar el día</Boton>
    </form>)
}
function Paso({ t, u, v, base, max, pon }) {
  const mueve = (n) => pon(v == null ? base : Math.max(0, Math.min(max, v + n)))
  return (
    <div class="contador"><span class="etiqueta">{t}</span>
      <button type="button" class="redondo borde" aria-label={`Menos ${t.toLowerCase()}`} onClick={() => mueve(-0.5)}><Icono n="menos" /></button>
      <span class="cifra" aria-live="polite"><b>{v == null ? '–' : num(v, 1)}</b> {u}</span>
      <button type="button" class="redondo borde" aria-label={`Más ${t.toLowerCase()}`} onClick={() => mueve(0.5)}><Icono n="mas" /></button>
    </div>)
}

// ---------- Tu semana ----------
const signo = (n, u) => n === 0 ? 'Igual' : `${n > 0 ? '+' : '−'}${num(Math.abs(n), 1)} ${u}`
function titular(s, esta) {
  if (s.fiestas.length && s.kg?.dif != null && Math.abs(s.kg.dif) <= 0.5) return 'Te mantienes, que era la meta'
  const kg = s.kg?.dif, e = s.entrenos.n, meta = perfil.value?.dias_semana ?? 3, en = `${e} ${e === 1 ? 'entreno' : 'entrenos'}`
  if (kg <= -0.1) return `${num(-kg, 1)} kg menos${e ? ` y ${en}` : ''}`
  if (e) return e >= meta ? `Semana cumplida: ${e} de ${meta}` : `${e} de ${meta} entrenos`
  if (s.comida.enteros) return s.comida.enteros === 1 ? 'Un día con todo el plan' : `${s.comida.enteros} días con todo el plan`
  return esta ? 'Tu semana' : s.hay ? 'Semana sin entrenos' : 'Sin nada apuntado'
}
export function Semana({ desde }) {
  const este = lunes(hoy()), [l, setL] = useState(/^\d{4}-\d\d-\d\d$/.test(desde ?? '') && desde <= hoy() ? lunes(desde) : este), s = semanaDe(l), a = semanaDe(suma(l, -7)), esta = l === este, meta = perfil.value?.dias_semana ?? 3, c = s.comida, h = s.hab
  const filas = [
    s.entrenos.n > 0 && ['Entreno', `${num(s.entrenos.min)} minutos y ${num(s.entrenos.kcal)} kcal`, `${s.entrenos.n} de ${meta}`, a.entrenos.n ? `la anterior, ${a.entrenos.n}` : 'días'],
    c.apuntados > 0 && ['Plan de comida', c.apuntados === 1 ? '1 día apuntado' : `${c.apuntados} días apuntados`, `${c.enteros} ${c.enteros === 1 ? 'entero' : 'enteros'}`, a.comida.apuntados ? `la anterior, ${a.comida.enteros}` : ''],
    s.fiestas.length > 0 && ['Días de fiesta', s.fiestas.map((x) => x.nombre).join(', '), s.fiestas.some((x) => x.fue) ? `${s.fiestas.filter((x) => x.fue === 'bien').length} de ${s.fiestas.length}` : num(s.fiestas.length), s.fiestas.some((x) => x.fue) ? 'con tus dos caprichos' : ''],
    c.sabidos > 0 && ['Calorías al día', c.sabidos === 1 ? 'De tu único día entero' : `Media de tus ${c.sabidos} días enteros`, num(c.kcal), `de ${num(c.meta)}`],
    c.sabidos > 0 && ['Proteína al día', 'La estimo con tablas de alimentos', `${num(c.p)} g`, `de ${num(c.metaP)} g`],
    s.antojos.n > 0 && ['Antojos', 'Los que has podido dejar pasar', `${s.antojos.bien} de ${s.antojos.n}`, a.antojos.n ? `la anterior, ${a.antojos.bien} de ${a.antojos.n}` : ''],
    s.kg && ['Peso', s.kg.desde ? `Desde el ${di(s.kg.desde, 'corta')}` : 'Tu primera medida', s.kg.dif == null ? `${num(s.kg.v, 1)} kg` : signo(s.kg.dif, 'kg'), s.kg.dif == null ? '' : `${num(s.kg.v, 1)} kg`],
    s.cintura && ['Cintura', s.cintura.desde ? `Desde el ${di(s.cintura.desde, 'corta')}` : 'Tu primera medida', s.cintura.dif == null ? `${num(s.cintura.v, 1)} cm` : signo(s.cintura.dif, 'cm'), s.cintura.dif == null ? '' : `${num(s.cintura.v, 1)} cm`],
    h.sueno != null && ['Sueño', 'De media, por noche', `${num(h.sueno, 1)} h`, a.hab.sueno != null ? `la anterior, ${num(a.hab.sueno, 1)}` : ''],
    h.pasos != null && ['Pasos', 'De media, al día', num(h.pasos), a.hab.pasos != null ? `la anterior, ${num(a.hab.pasos)}` : ''],
    h.agua != null && ['Agua', 'De media, al día', `${num(h.agua, 1)} L`, ''],
    (h.hambre != null || h.energia != null) && ['Hambre y energía', 'De media, del 1 al 5', [h.hambre, h.energia].map((n) => n == null ? '–' : num(n, 1)).join(' y '), ''],
  ].filter(Boolean)
  return (<>
    <div class="dia"><button type="button" class="redondo" aria-label="Semana anterior" disabled={l <= primerLunes()} onClick={() => setL(suma(l, -7))}><Icono n="atras" /></button><span aria-live="polite">{esta ? `Esta semana, desde el ${di(l, 'dia')}` : `Del ${l.slice(0, 7) === s.fin.slice(0, 7) ? +l.slice(8) : di(l, 'suelta')} al ${di(s.fin, 'suelta')}`}</span><button type="button" class="redondo" aria-label="Semana siguiente" disabled={esta} onClick={() => setL(suma(l, 7))}><Icono n="sigue" /></button></div>
    <Cabecera titulo={titular(s, esta)} />
    <BarraSemana dias={deBarra(hechos.value, l).map((d) => ({ ...d, hoy: d.fecha === hoy(), futuro: d.fecha > hoy() }))} />
    {s.hay ? <Informe l={l} s={s} esta={esta} key={l} /> : <p>{esta ? 'Aquí se junta todo lo que apuntas: entreno, comida, antojos, cuerpo y descanso.' : 'Esa semana no apuntaste nada.'}</p>}
    {filas.length > 0 && <section><h2>En números</h2><ul class="filas">{filas.map(([t, d, v, m]) => <li key={t}><div><span><b>{t}</b><small>{d}</small></span><span class="dato">{v}{m && <small>{m}</small>}</span></div></li>)}</ul></section>}
  </>)
}
function Informe({ l, s, esta }) {
  const w = semanas.value[l], i = w?.informe_estado === 'lista' ? w.informe : null, va = !!w && pensando(w, 'informe', 'semana'), clave = ia.value?.clave, bastan = s.entrenos.n > 0 || s.comida.apuntados >= 3 || s.cerrados >= 3
  const yaToca = !esta || (new Date().getDay() === 0 && new Date().getHours() >= 20), pide = () => { const r = resumenDe(l); return pedirSemana(l, { ...r.resumen, dias: r.dias }) }
  // El de la semana que acaba de terminar se escribe solo, la primera vez que la abres
  useEffect(() => { if (!esta && !w?.informe_estado && clave && bastan && entre(s.fin, hoy()) <= 10) pide() }, [clave])
  if (va) return <div class="leyendo" role="status"><span class="carga" aria-hidden="true">{['verde', 'ambar', 'azul', 'rojo'].map((b) => <i key={b} class={`disco d-${b}`} />)}</span><p><b>Leyendo tu semana.</b> Tardo menos de un minuto; puedes seguir a lo tuyo.</p></div>
  if (i) return (
    <section class="informe"><h2>{i.titular}</h2>
      <ul class="bien">{(i.bien ?? []).map((x, n) => <li key={n}><Icono n="bien" /><span>{x}</span></li>)}</ul>
      {i.frena && <><h3>Lo que te frena</h3><p>{i.frena}</p></>}
      {i.cambio && <div class="salida"><h3>{i.cambio.que}</h3><p>{i.cambio.como}</p></div>}
      <h3>Entreno</h3><p>{i.entreno}</p><h3>Comida</h3><p>{i.comida}</p>
      {i.aviso && <Aviso tono="ojo" icono="ojo">{i.aviso}</Aviso>}
      {clave && entre(s.fin, hoy()) <= 10 && <button type="button" class="enlace" onClick={pide}>Escribirlo otra vez con lo último</button>}
    </section>)
  if (w?.informe_estado === 'error') return <Aviso tono="ojo" icono="ojo" accion={w.informe_error === 'tope' ? null : 'Volver a intentarlo'} hacer={pide}>{MAL_IA[w.informe_error] ?? MAL_IA.fallo}</Aviso>
  if (!yaToca) return <p class="nota">El domingo por la noche te escribo aquí el informe: qué ha ido bien, qué te frena y una sola cosa que cambiar.</p>
  if (!bastan) return <p class="nota">Con 3 días de comida apuntados o un entreno, te escribo aquí el informe de la semana.</p>
  if (ia.value && !clave) return <p class="nota">Cuando la IA tenga su clave, aquí te digo qué ha ido bien, qué te frena y qué cambiar.</p>
  return <Boton tipo="borde" onClick={pide}>Escribir el informe de la semana</Boton>
}

// ---------- La comida, en Progreso ----------
export function DeComida() {
  const h = hoy(), mes = Array.from({ length: 28 }, (_, i) => suma(h, i - 27)), co = mes.map(comido), con = co.filter(Boolean), ent = con.filter((d) => d.plan), q = mes.slice(-14).map((f, i) => ({ f, c: co[i + 14] })), max = Math.max(1, ...q.map((x) => x.c ? Math.max(x.c.kcal + x.c.deFiesta, x.c.meta) : 0)) * 1.04
  const dd = Object.values(dias.value).filter((d) => entre(d.fecha, h) < 60 && d.fecha <= h), horas = {}, ex = {}
  for (const d of dd) { for (const a of d.antojos ?? []) { const k = Math.floor(parseInt(a.h, 10) / 2) * 2; horas[k] = (horas[k] ?? 0) + 1 } for (const x of d.extras ?? []) { const e = (ex[x.n] ??= { n: x.n, v: 0, kcal: 0 }); e.v++; e.kcal += x.kcal } }
  const hs = Object.entries(horas).map(([k, n]) => [+k, n]).sort((a, b) => a[0] - b[0]), top = Math.max(1, ...hs.map((x) => x[1])), le = Object.values(ex).sort((a, b) => b.kcal - a.kcal).slice(0, 5), pct = (n) => `${Math.max(0, n / max * 100)}%`
  if (!con.length) return <><Cabecera titulo="Tu comida" /><p>Marca tus comidas en Comida y aquí verás los días que cumples, a qué hora llegan los antojos y qué se cuela más.</p></>
  return (<>
    <Cabecera titulo={ent.length ? `${ent.length} ${ent.length === 1 ? 'día' : 'días'} con todo el plan` : 'Aún sin un día entero'} />
    <p>{con.length === 1 ? 'Del único día que has apuntado' : `De los ${con.length} que has apuntado`} en las 4 últimas semanas.</p>
    <figure class="comido"><figcaption><h2>Tus 14 últimos días</h2></figcaption>
      <ol>{q.map(({ f, c }) => <li key={f} class={f === h ? 'hoy' : ''}><span class="col" aria-hidden="true">{c && <>{c.fiesta ? <><i class="plan" style={{ height: pct(c.kcal - c.fuera) }} /><i class="libre" style={{ height: pct(c.deFiesta) }} /></> : c.libre && !c.fuera && c.kcal < c.meta * 0.5 ? <i class="libre" style={{ height: pct(c.meta) }} /> : <><i class="plan" style={{ height: pct(c.kcal - c.fuera) }} />{c.fuera > 0 && <i class="fuera" style={{ height: pct(c.fuera) }} />}</>}{!c.fiesta && <em style={{ bottom: pct(c.meta) }} />}</>}</span><span class="letra" aria-hidden="true">{'DLMXJVS'[new Date(f + 'T12:00').getDay()]}</span><span class="solo-voz">{di(f)}: {c ? `${num(c.kcal)} de ${num(c.meta)} kcal${c.fuera ? `, ${num(c.fuera)} fuera del plan` : ''}${c.fiesta ? `, ${c.fiesta.nombre}` : c.libre ? ', con una comida libre' : ''}` : 'sin apuntar'}</span></li>)}</ol>
      <p class="leyenda" aria-hidden="true"><span><i class="m-plan" />En tu plan</span><span><i class="m-fuera" />Fuera del plan</span><span><i class="m-meta" />Lo que pedía tu plan</span>{q.some((x) => x.c?.fiesta) && <span><i class="m-fiesta" />Comida de fiesta</span>}</p></figure>
    {hs.length > 0 && <section><h2>A qué hora llegan los antojos</h2><p class="nota">Los de los últimos 60 días.</p><ul class="tiras">{hs.map(([k, n]) => <li key={k}><span>De {k} a {k + 2}</span><span class="tira" aria-hidden="true"><i style={{ width: `${n / top * 100}%` }} /></span><span class="dato">{n}</span></li>)}</ul></section>}
    {le.length > 0 && <section><h2>Lo que más se cuela</h2><ul class="filas">{le.map((x) => <li key={x.n}><div><span><b>{mayus(x.n)}</b><small>{x.v === 1 ? 'Una vez' : `${x.v} veces`}</small></span><span class="dato">{num(x.kcal)} kcal</span></div></li>)}</ul></section>}
  </>)
}
export { cerrado }
