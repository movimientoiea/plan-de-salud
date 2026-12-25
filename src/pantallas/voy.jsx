// Progreso empieza contestando: ¿voy bien? Cuatro preguntas; en cada una, la respuesta, el porqué y qué hacer
import { useState } from 'preact/hooks'
import { signal } from '@preact/signals'
import { Boton, Cabecera, Campo, Fichas, Fila, Hoja, Icono, Proponer } from '../piezas/basicas.jsx'
import { Horas } from '../piezas/marca.jsx'
import { avisar, medidas, perfil } from '../lib/datos.js'
import { dias as entre, di, hoy, leerNum, lista, num } from '../lib/fechas.js'
import { QUE, revisa, sinPeso } from '../lib/rumbo.js'
import { PREGUNTAS, elRumbo, guardarRumbo, respuestas } from '../lib/voy.js'
import { Medirse } from './cuerpo.jsx'
import { FilaDeBarra } from './avance.jsx'

const cual = signal('cuerpo')
const MAS = { cuerpo: ['bascula', 'cuerpo', 'Todas tus medidas', 'Peso, cintura y lo demás'], fuerza: ['barra', 'entreno', 'Tus marcas y tus músculos', 'Todo lo que has levantado'], constancia: ['hoy', 'semana', 'Tu semana, en números', 'Con la de antes al lado'], descanso: ['luna', 'sueno', 'Banco de sueño', 'Noche a noche'] }
export function Voy() {
  const r = respuestas(), k = cual.value, x = r[k], [ob, setOb] = useState(false), [mide, setMide] = useState(false), m = MAS[k]
  return (<>
    <Cabecera titulo={x.t} />
    <div class="preguntas" role="group" aria-label="¿Voy bien? Elige qué mirar">{PREGUNTAS.map(([q, t]) => <button key={q} type="button" aria-pressed={q === k} onClick={() => { cual.value = q }}><b>{t}</b><small>{r[q].t}</small></button>)}</div>
    <div class="junto respuesta" aria-live="polite" key={k}>
      <p class="frase">{x.d}</p>
      {k === 'cuerpo' ? x.puntos?.length > 1 && <Camino x={x} /> : k === 'fuerza' ? x.l.length > 0 && <Fuerzas l={x.l} /> : k === 'constancia' ? x.l.length > 0 && <Semanas l={x.l} /> : x.l.some((s) => s.h != null) && <Noches x={x} />}
      <section class={`haz ${['deprisa', 'ojo'].includes(x.k) ? 'ojo' : ''}`}><h2>Qué hacer ahora</h2><p>{x.haz}</p>
        {k === 'cuerpo' && x.poner && <Boton onClick={() => setOb(true)}>{x.k === 'llegado' ? 'Cambiar mi objetivo' : 'Poner mi objetivo'}</Boton>}
        {k === 'cuerpo' && !x.poner && x.k === 'falta' && <Boton icono="bascula" onClick={() => setMide(true)}>Apuntar mi peso</Boton>}</section>
    </div>
    <ul class="filas">
      <Fila icono={m[0]} href={`#/progreso/${m[1]}`} t={m[2]} d={m[3]} />
      {k === 'cuerpo' && !x.poner && <Fila icono="yo" hacer={() => setOb(true)} t="Tu objetivo" d={diceObjetivo()} />}</ul>
    <section><h2>Todo lo demás</h2><ul class="filas">
      {k !== 'constancia' && <Fila icono="hoy" href="#/progreso/semana" t="Tu semana, en números" d="Con la de antes al lado" />}
      <Fila icono="plato" href="#/progreso/comida" t="Tu comida" d="Tu plan, tus antojos y lo de fuera" />
      <Fila icono="camara" href="#/progreso/fotos" t="Tus fotos" d="Solo las ves tú" />
      <Fila icono="progreso" href="#/progreso/antes" t="Tú, contra ti" d="Tus últimos 14 días, frente a los de hace un mes" />
      <FilaDeBarra />
      <Fila icono="pulso" href="#/progreso/aprendido" t="Lo que sé de ti" d="Lo que me dejas recordar y lo que veo" />
      <Fila icono="carta" href="#/progreso/mes" t="Repaso del mes" d="Para llevárselo a tu nutricionista" /></ul></section>
    <p class="nota">Son cuentas con lo que apuntas, no un consejo médico. La dieta la decide tu nutricionista.</p>
    <Proponer />
    <Hoja titulo="Tu objetivo" abierta={ob} alCerrar={() => setOb(false)}>{ob && <Objetivo alAcabar={() => setOb(false)} />}</Hoja>
    <Hoja titulo="Tus medidas" abierta={mide} alCerrar={() => setMide(false)}>{mide && <Medirse corta alAcabar={() => setMide(false)} />}</Hoja>
  </>)
}

// ---------- El objetivo ----------
export function diceObjetivo(r = elRumbo()) {
  if (!r?.que) return 'Sin poner'
  return `${QUE.find(([k]) => k === r.que)[1]}${r.kg != null ? r.que === 'mantener' ? `, en ${num(r.kg, 1)}\u00a0kg` : `, hasta ${num(r.kg, 1)}\u00a0kg` : ''}`
}
const HORAS = [[7, '7'], [7.5, '7 y media'], [8, '8'], [8.5, '8 y media']]
export function Objetivo({ alAcabar }) {
  const r = elRumbo() ?? {}, ahora = medidas.value.find((m) => m.kg != null)?.kg ?? perfil.value?.peso_kg, [v, set] = useState({ que: r.que ?? null, kg: r.kg != null ? num(r.kg, 1) : '', sueno: r.sueno ?? 7 }), [mal, setMal] = useState('')
  const pon = (c) => { setMal(''); set((x) => ({ ...x, ...c })) }
  const envia = async (e) => {
    e.preventDefault()
    const kg = leerNum(v.kg), no = revisa({ que: v.que, kg }, { ahora: Number(ahora), altura: Number(perfil.value?.altura_cm) }); if (no) return setMal(no)
    const antes = elRumbo(), palabras = perfil.value?.objetivo ?? null, igual = antes?.que === v.que && (antes.kg ?? null) === kg
    await guardarRumbo({ que: v.que, kg, sueno: v.sueno, desde: igual && antes.desde ? antes.desde : { f: hoy(), kg: Number(ahora) } }); alAcabar(); avisar('Objetivo guardado', antes ? 'Deshacer' : undefined, antes ? () => guardarRumbo(antes, palabras) : undefined)
  }
  return (
    <form onSubmit={envia}>
      <p>Ponlo con lo que hayas hablado con tu nutricionista. No cambia tu dieta: es para decirte si vas bien.</p>
      <span class="etiqueta">Qué buscas</span><Fichas clase="dos-f" etiqueta="Qué buscas" opciones={QUE} valor={v.que} alCambiar={(que) => pon({ que })} />
      {v.que && <Campo t={v.que === 'mantener' ? 'En qué peso (kg)' : 'A qué peso quieres llegar (kg)'} ayuda={sinPeso(v.que) ? 'Puedes dejarlo en blanco.' : `Tu última pesada: ${num(ahora, 1)}\u00a0kg.`}><input inputMode="decimal" value={v.kg} onInput={(e) => pon({ kg: e.currentTarget.value })} /></Campo>}
      <span class="etiqueta">Cuántas horas quieres dormir</span><Fichas clase="dos-f" etiqueta="Cuántas horas quieres dormir" opciones={HORAS} valor={v.sueno} alCambiar={(sueno) => pon({ sueno })} /><p class="nota">Para un adulto se recomiendan 7 o más.</p>
      {mal && <p class="mal" role="alert">{mal}</p>}
      <Boton type="submit">Guardar</Boton>
    </form>)
}

// ---------- Los dibujos ----------
// Tus pesadas en puntos, la línea de lo que de verdad pasa y, si se sabe, entre qué días llegas
function Camino({ x }) {
  const W = 350, H = 200, p = x.puntos, ini = p[0].f, hoyX = entre(ini, p.at(-1).f), fin = x.cono ? entre(ini, x.cono.b) : hoyX, dura = Math.max(14, fin), X = (f) => 8 + entre(ini, f) / dura * (W - 66)
  const conMeta = x.meta != null && x.k !== 'falta', v = [...p.map((q) => q.v), ...(conMeta ? [x.meta] : [])], a = Math.min(...v), b = Math.max(...v), aire = Math.max(.6, (b - a) * .1), Y = (n) => 12 + (b + aire - n) / (b - a + aire * 2) * (H - 24), f1 = (n) => n.toFixed(1), l = x.linea, u = p.at(-1)
  // Las cifras de la derecha: la de ahora y la del objetivo, sin pisarse
  const ya = Y(l ? l[1].v : u.v), ym = conMeta ? Y(x.meta) : null, junto = ym != null && Math.abs(ym - ya) < 22, sube = ym < ya
  const ahora = l ? l[1].v : u.v, dice = `${l ? `De ${num(l[0].v, 1)} a ${num(l[1].v, 1)} kilos entre el ${di(l[0].f, 'suelta')} y el ${di(l[1].f, 'suelta')}` : `${p.length} pesadas desde el ${di(ini, 'suelta')}`}${conMeta ? `. Objetivo: ${num(x.meta, 1)}` : ''}`
  return (<figure class="camino"><svg class="curva" viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={dice}>
    {conMeta && <path d={`M0 ${f1(ym)}H${W - 50}`} class="s-tinta" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round" />}
    {x.cono && <path d={`M${f1(X(l[1].f))} ${f1(ya)}L${f1(X(x.cono.a))} ${f1(ym)}H${f1(X(x.cono.b))}z`} class="f-acero" />}
    {p.map((q) => <circle key={q.f} cx={f1(X(q.f))} cy={f1(Y(q.v))} r="3.5" class="f-gris" />)}
    {l && <><path d={`M${f1(X(l[0].f))} ${f1(Y(l[0].v))}L${f1(X(l[1].f))} ${f1(ya)}`} class="s-tinta" stroke-width="5" stroke-linecap="round" /><circle cx={f1(X(l[1].f))} cy={f1(ya)} r="9" class="f-rojo s-fondo" stroke-width="3" /></>}
    <text x={W} y={f1(ya + 6 + (!junto || num(x.meta, 1) === num(ahora, 1) ? 0 : sube ? 9 : -9))} text-anchor="end" font-size="16" class="f-tinta n">{num(ahora, 1)}</text>{conMeta && num(x.meta, 1) !== num(ahora, 1) && <text x={W} y={f1(ym + 6 + (junto ? sube ? -9 : 9 : 0))} text-anchor="end" font-size="16" class="f-gris">{num(x.meta, 1)}</text>}
    <text x="8" y={H + 18} font-size="16" class="f-gris">{di(ini, 'corta')}</text>{x.cono ? <text x={W - 58} y={H + 18} text-anchor="end" font-size="16" class="f-gris">{di(x.cono.b, 'corta')}</text> : hoyX > 20 && <text x={f1(X(u.f))} y={H + 18} text-anchor="end" font-size="16" class="f-gris">{di(u.f, 'corta')}</text>}
  </svg><figcaption class="nota">{l ? `${Math.abs(x.sem) < .05 ? 'Tu peso está quieto' : `${x.sem < 0 ? 'Bajas' : 'Subes'} ${num(Math.abs(x.sem), 1)}\u00a0kg por semana`}. Los puntos son tus pesadas; la línea, lo que de verdad pasa.${x.cono ? ' La mancha, los días en que puedes llegar si sigues así.' : ''}` : 'Cada punto, una pesada.'}</figcaption></figure>)
}
// En claro, antes; en oscuro, ahora. La flecha y la palabra lo dicen también sin color
function Fuerzas({ l }) {
  const max = Math.max(...l.flatMap((r) => [r.antes.kg, r.ahora.kg]))
  return (<figure class="junto"><ul class="fuerzas">{l.map((r) => <li key={r.n}><span><b>{r.n}</b><small>{r.dice}</small></span><i class="antes" aria-hidden="true" style={{ width: `${r.antes.kg / max * 100}%` }} /><i aria-hidden="true" style={{ width: `${r.ahora.kg / max * 100}%` }} /></li>)}</ul><figcaption class="nota">La barra fina, hace uno o dos meses. La gruesa, tus tres últimas semanas.</figcaption></figure>)
}
function Semanas({ l }) {
  return (<figure class="junto"><ol class="semanas-ok">{l.map((s) => <li key={s.l} class={s.n >= s.meta ? 'si' : ''}><b>{s.n}<small> de {s.meta}</small></b><i aria-hidden="true">{s.n >= s.meta && <Icono n="bien" t={20} w={3} />}</i><span>{di(s.l, 'corta')}</span><span class="solo-voz">{s.n >= s.meta ? 'Cumplida' : 'Sin llegar'}</span></li>)}</ol><figcaption class="nota">Días que entrenaste cada semana y los que te habías puesto. Debajo, el lunes en que empezó.</figcaption></figure>)
}
function Noches({ x }) {
  const l = x.l, dato = l.filter((s) => s.h != null)
  return (<figure class="junto"><Horas l={l.map((s) => ({ t: String(+s.l.slice(8)), v: s.h == null ? null : Math.round(s.h * 10) / 10 }))} max={Math.max(9, x.quiere)} raya={x.quiere} dice={`Horas de sueño, de media, cada semana: ${lista(dato.map((s) => `la del ${di(s.l, 'suelta')}, ${num(s.h, 1)}`))}`} /><figcaption class="nota">La media de cada semana, en horas, y el día en que empezó. La raya es lo que quieres dormir.</figcaption></figure>)
}
