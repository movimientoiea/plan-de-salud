// Tu día: los tres toques de la mañana, la cuenta única en un disco, lo poco que aún está en tu mano y la salida que viene
import { useEffect, useState } from 'preact/hooks'
import { Boton, Fichas, Fila, Hoja, Icono } from '../piezas/basicas.jsx'
import { EsferaDia, Margen } from '../piezas/marca.jsx'
import { avisar, dias, guardarDia, guardarPaseo } from '../lib/datos.js'
import { enLetra, hoy, lista, lunes, mayus, minus, num } from '../lib/fechas.js'
import { ajuste, hoyMismo, ligeraDe, molestia, ponAjuste, ponLigera, notaParaElAviso, suenoDe, tocado } from '../lib/dia.js'
import { laBarra } from '../lib/barra.js'
import { REGLAS, decidir, gastaAndar, topeDeAndar } from '../lib/motor.js'
import { limpio } from './comida.jsx'
import { conMenus, conPapeles } from '../lib/fuera.js'
import { apuntada, margenDe, nombreDeSalidas, planDe, ponSalidas, salidasDe } from '../lib/plan.js'
import { deSalud } from '../lib/salud.js'
import { cerrado } from '../lib/semana.js'

const pct = (n) => n < .05 ? '0' : num(n, 1)
const hora = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}` }

// ---------- Tres toques ----------
const DORMIDO = [[4, 'Hasta 4'], [5, '5'], [6, '6'], [7, '7'], [8, '8 o más']]
const CINCO = [1, 2, 3, 4, 5].map((n) => [n, String(n)])
const hoyNo = () => localStorage.getItem('plan-toques-no') === hoy()
export const faltanToques = () => { const h = new Date().getHours(); return h >= 4 && h < 13 && !tocado() && !cerrado(hoy()) && !hoyNo() }
export function TresToques({ alDejar }) {
  const sabido = deSalud(hoy()).sueno ?? null, [v, set] = useState({ sueno: sabido, energia: null, estres: null })
  // Con el último toque se guarda solo
  const pon = (k) => async (n) => {
    const x = { ...v, [k]: n }; set(x); if (x.sueno == null || x.energia == null || x.estres == null) return
    const d = dias.value[hoy()], antes = { sueno: d?.sueno ?? null, energia: d?.energia ?? null, estres: null }
    await guardarDia(hoy(), { energia: x.energia, estres: x.estres, ...(sabido == null ? { sueno: x.sueno } : {}) })
    avisar('Apuntado. Esta noche no te lo vuelvo a preguntar', 'Deshacer', () => guardarDia(hoy(), antes))
  }
  const E = ({ k, t, a, b }) => <div class="escala"><h3>{t}</h3><Fichas clase="cinco" etiqueta={`${t} Del 1 (${a.toLowerCase()}) al 5 (${b.toLowerCase()})`} opciones={CINCO} valor={v[k]} alCambiar={pon(k)} /><p class="extremos" aria-hidden="true"><span>{a}</span><span>{b}</span></p></div>
  return (
    <section class="medio toques"><h2>Buenos días</h2>
      {sabido == null ? <div class="escala"><h3>¿Cuántas horas has dormido?</h3><Fichas clase="horas-sueno" etiqueta="Horas dormidas" opciones={DORMIDO} valor={v.sueno} alCambiar={pon('sueno')} /></div> : <p class="gris">Has dormido {num(sabido, 1)} horas: ha entrado solo.</p>}
      {E({ k: 'energia', t: '¿Cómo estás de energía?', a: 'Por los suelos', b: 'A tope' })}
      {E({ k: 'estres', t: '¿Y de estrés?', a: 'Nada', b: 'Muchísimo' })}
      <Boton tipo="texto" onClick={() => { localStorage.setItem('plan-toques-no', hoy()); alDejar() }}>Hoy no</Boton></section>)
}

// ---------- El disco del día ----------
export function useDia(si) {
  const d = si ? hoyMismo() : null, x = d && decidir(d)
  useEffect(() => { if (si) notaParaElAviso() }, [d?.exceso, d?.ligera?.kcal, d?.ligera?.comida, d?.plan])
  return x && { ...x, d }
}
export function tituloDeDia({ d, pasos }) {
  if (pasos.length) return pasos.length === 1 ? 'Un paso y listo' : `${mayus(enLetra(pasos.length))} pasos y listo`
  return d.entreno && d.paseo ? 'Dos entrenos hoy' : d.hora >= REGLAS.cierre ? 'Hoy ya está' : 'Vas a plomo'
}
export const queda = ({ pasos }) => mayus(lista(pasos.map((p) => minus(nombre(p)))))
export function DiscoDia({ x, alVer, tipo, entreno }) {
  const { d, pasos, exceso, semana } = x, queda = [entreno && 'el entreno', ...pasos.map((p) => minus(nombre(p)))].filter(Boolean), dice = queda.length ? `Te ${queda.length === 1 ? 'queda una cosa' : `quedan ${enLetra(queda.length, true)} cosas`} en tu mano: ${lista(queda)}` : 'Vas a plomo: no te queda nada por hacer'
  const de = exceso >= REGLAS.desde
  return (<>
    <EsferaDia n={queda.length} ang={x.ang || (entreno ? 24 : 0)} dice={dice} nivel={laBarra().nivel} />
    <div class="tercios">
      <a href="#/comida"><small>Comida</small><b>{de ? `+${num(exceso)}` : 'A plomo'}</b><small>{de ? semana != null ? `${d.salida > d.exceso ? 'previsto, ' : ''}un ${pct(exceso / (d.plan * 7) * 100)} % de la semana` : 'kcal de más' : 'según plan'}</small></a>
      <a href="#/yo/salud"><small>Pasos</small><b>{d.pasos == null ? '–' : num(d.pasos)}</b><small>{d.pasos == null ? 'sin apuntar' : d.paseo ? 'paseo incluido' : d.pasos >= REGLAS.suelo ? 'bien' : d.hora < REGLAS.avisa ? 'es pronto' : 'se puede más'}</small></a>
      <a href="#/progreso/sueno"><small>Sueño</small><b>{d.sueno == null ? '–' : `${num(d.sueno, 1)} h`}</b><small>{d.sueno == null ? 'sin apuntar' : d.sueno >= 7 ? 'bien' : d.sueno >= 6 ? 'justo' : 'poco'}</small></a>
    </div>
    {pasos.length > 0 && !(ajuste().paseo && !ajuste().paseo.hecho && pasos.every((p) => p.que === 'andar')) && <Boton tipo={tipo} onClick={alVer}>Ver qué puedo hacer</Boton>}
    {!pasos.length && de && d.hora >= REGLAS.cierre && <p>Lo que sobra es poco en una semana. Mañana, tu plan normal.</p>}
  </>)
}
const nombre = (p) => p.que === 'andar' ? `Andar ${p.min} minutos, en llano` : p.que === 'ligera' ? `${p.comida}, la opción ligera` : 'A la cama media hora antes'

// ---------- El siguiente paso ----------
// Todo se puede rechazar, y «Hoy no» no resta nada
export function SiguientePaso({ x, abierta, alCerrar }) {
  const { d, pasos, notas, exceso, queda, semana } = x, andar = pasos.find((p) => p.que === 'andar'), l = pasos.some((p) => p.que === 'ligera') && d.ligera, a = ajuste()
  const elige = (cuando) => { ponAjuste({ paseo: { min: andar.min, cuando } }); if (cuando === 'dos') avisar(`${Math.ceil(andar.min / 2)} minutos ahora y el resto después de cenar`); alCerrar() }
  const cierra = (t, c, deshace) => { ponAjuste(c); avisar(t, 'Deshacer', () => ponAjuste(deshace)); alCerrar() }
  return (
    <Hoja titulo={pasos.length === 1 ? nombre(pasos[0]) : 'Lo que aún está en tu mano'} abierta={abierta} alCerrar={alCerrar}>{abierta && <>
      {exceso >= REGLAS.desde ? <p>{d.salida && !d.exceso ? 'Contando con lo que tienes previsto, ' : ''}{num(exceso)} kcal de más. {queda < REGLAS.desde ? 'Con esto se queda casi en su sitio.' : `Con esto quedan ${num(queda)}: un ${pct(semana)} % de tu semana.`}</p> : andar && d.pasos != null && <p>Llevas {num(d.pasos)} pasos y hoy no has entrenado.</p>}
      {l && <section class="junto poco"><h3>{l.comida}, la opción ligera</h3><p>{mayus(lista(l.o.alimentos.slice(0, 4).map((y) => limpio(y.n).toLowerCase())))}. Es de tu misma dieta, con {num(l.kcal)} kcal menos y casi la misma proteína.</p>
        <Boton tipo="borde" onClick={async () => { await ponLigera(l); avisar(`${l.comida}: cambiada en tu plan de hoy`) }}>Ponerla en mi plan</Boton></section>}
      {andar && <section class="junto poco"><h3>Andar {andar.min} minutos, en llano</h3><p>Unos {num(andar.pasos)} pasos{andar.kcal ? ` y unas ${num(-andar.kcal)} kcal` : ''}.{exceso >= REGLAS.desde && ' Ayuda, pero solo no lo borra.'} {notas.join(' ')}</p>
        <Boton icono="andar" onClick={() => elige('ahora')}>Lo hago ahora</Boton>
        <ul class="filas">{andar.min >= 20 && <Fila hacer={() => elige('dos')} t="Mejor en dos ratos" d={`${Math.ceil(andar.min / 2)} minutos ahora y ${Math.floor(andar.min / 2)} después de cenar`} />}
          <Fila hacer={() => cierra('Hoy no salgas. Mañana te lo pregunto otra vez', { molesta: true }, { molesta: null })} t="Tengo molestias al andar" d="No te lo propongo hasta que me digas que estás bien" /></ul></section>}
      {!andar && notas.map((n) => <p key={n} class="gris">{n}</p>)}
      {pasos.some((p) => p.que === 'dormir') && <section class="junto poco"><h3>A la cama media hora antes</h3><p>Has dormido {num(d.sueno, 1)} horas. Mañana lo notarás más que nada.</p></section>}
      <Boton tipo="texto medio-c" onClick={() => cierra('Hecho. Hoy no te lo repito', { no: true }, { no: a.no ?? null })}>Hoy no</Boton></>}
    </Hoja>)
}
// El paseo que has dicho que harías, hasta que vuelves
export function PaseoEnMarcha() {
  const p = ajuste().paseo; if (!p || p.hecho) return null
  const vuelve = async () => { await guardarPaseo({ fecha: hoy(), minutos: p.min, esfuerzo: 4 }); await ponAjuste({ paseo: { ...p, hecho: true } }); avisar(`${p.min} minutos, apuntados`) }
  return <section class="medio"><h2>{p.cuando === 'dos' ? `${p.min} minutos, en dos ratos` : `Andar ${p.min} minutos`}</h2><p>En llano y a buen paso. Hasta que vuelvas no se apunta nada.</p><Boton tipo="tinta" icono="andar" onClick={vuelve}>Ya he vuelto</Boton><Boton tipo="texto" onClick={() => ponAjuste({ paseo: null, no: true })}>Al final no he salido</Boton></section>
}
// Lo que dolía al entrenar se pregunta desde el día siguiente
export const conMolestias = () => {
  const m = molestia(), duele = m?.que === 'duele'; if (!m || (duele && m.f === hoy())) return null
  const t = duele ? '¿Cómo va lo que te dolía?' : '¿Sigues con molestias al andar?'
  return { k: 'molestias', t, d: 'Mientras, no te propongo salir', v: <section class="medio"><h2>{t}</h2><p>Mientras, no te propongo salir. Si {duele ? 'dura o va' : 'duran o van'} a más, que lo vea un médico.</p><Boton tipo="borde" onClick={() => { ponAjuste({ molesta: false }); avisar('Me alegro') }}>Ya estoy bien</Boton></section> }
}

// ---------- Me voy a salir ----------
const PLANES = [['comida', 'Comida fuera', '^(comida|almuerzo)'], ['cena', 'Cena fuera', 'cena'], ['copas', 'Copas', null], ['dulce', 'Un dulce', null]]
export const nombreSalida = () => { const s = apuntada(); return s ? [nombreDeSalidas(s.que), s.que.includes('dulce') && 'un dulce'].filter(Boolean).join(' y ') : null }
function Salida({ alAcabar }) {
  const s = apuntada(), [v, set] = useState(() => { const l = s?.que ?? salidasDe(hoy()); return { que: l.length ? l : ['cena'], cuanto: s?.cuanto ?? {}, ligera: true, andar: true } }), d = hoyMismo()
  const van = PLANES.filter(([k]) => v.que.includes(k)), [min, max] = margenDe(v.que, v.cuanto), medio = (min + max) / 2, fuera = van.map((x) => x[2]).filter(Boolean).join('|')
  // La comida que haces fuera no se toca: se busca en las otras de hoy
  // Con menús de comer fuera, ya manda el de ese día y no se busca otra opción
  const conMenu = conPapeles() && !!fuera, cual = d.calla || conMenu ? null : ligeraDe(hoy(), true, fuera ? new RegExp(fuera, 'i') : null), l = cual
  const t = topeDeAndar(d), puede = !d.calla && !d.no && t.min > 0 && d.hora < REGLAS.cierre, kcal = Math.round(gastaAndar(d.kg, t.min) / 10) * 10
  const ya = s?.ya ?? d.exceso, queda = Math.max(0, ya + medio - (l && v.ligera ? l.kcal : 0) - (puede && v.andar ? kcal : 0)), sem = d.plan ? queda / (d.plan * 7) * 100 : null
  // «ya»: lo que se llevaba de más al apuntarla, con la opción ligera ya descontada
  const guarda = async () => {
    const era = { salida: ajuste().salida ?? null, paseo: ajuste().paseo ?? null }
    if (l && v.ligera) await ponLigera(l)
    await ponAjuste({ salida: { que: van.map(([k]) => k), cuanto: Object.fromEntries(van.map(([k]) => [k, v.cuanto[k] ?? 1])), kcal: medio, ya: ya - (l && v.ligera ? l.kcal : 0) }, ...(puede && v.andar ? { paseo: { min: t.min, cuando: 'ahora' } } : {}) }); const r = planDe(lunes(hoy())) || conMenu ? await conMenus([hoy()], () => ponSalidas(hoy(), v.que.filter((k) => k !== 'dulce'))) : null; alAcabar(); if (r?.dias.length) avisar('Apuntado. Tus menús y la compra se ajustan solos.', 'Deshacer', async () => { await r.vuelve(); await ponAjuste(era) }); else avisar('Apuntado. Allí, una foto y a disfrutar')
  }
  return (<>
    <section class="junto poco"><Fichas etiqueta="Qué plan tienes" varias opciones={PLANES.map(([k, n]) => [k, n])} valor={v.que} alCambiar={(que) => set({ ...v, que })} /><p class="gris">Puedes marcar varios.</p></section>
    {van.map(([k, n]) => <section class="junto poco" key={k}>{van.length > 1 && <h3>{n}</h3>}<Fichas etiqueta={van.length > 1 ? `Cuánto, ${n.toLowerCase()}` : 'Cuánto'} opciones={[[0, 'Poco'], [1, 'Normal'], [2, 'Mucho']]} valor={v.cuanto[k] ?? 1} alCambiar={(c) => set({ ...v, cuanto: { ...v.cuanto, [k]: c } })} /></section>)}
    {van.length > 0 && <><div class="junto poco"><Margen min={min} max={max} v={medio} /><p>Entre {num(min)} y {num(max)} kcal de más. Es una estimación.</p></div>
    <ul class="filas checks">
      {l && <li><button type="button" role="checkbox" aria-checked={v.ligera} onClick={() => set({ ...v, ligera: !v.ligera })}><i class={`check ${v.ligera ? 'si' : ''}`}>{v.ligera && <Icono n="bien" t={20} />}</i><span><b>{l.comida}, la opción ligera</b><small>De tu dieta, {num(l.kcal)} kcal menos</small></span></button></li>}
      {puede && <li><button type="button" role="checkbox" aria-checked={v.andar} onClick={() => set({ ...v, andar: !v.andar })}><i class={`check ${v.andar ? 'si' : ''}`}>{v.andar && <Icono n="bien" t={20} />}</i><span><b>Andar {t.min} minutos antes, en llano</b><small>{[kcal ? `Unas ${num(kcal)} kcal` : null, t.nota].filter(Boolean).join('. ')}</small></span></button></li>}
    </ul>
    <div class="junto poco">{sem != null && <p><b>{Math.round(sem * 10) ? `Quedaría un ${pct(sem)} % por encima en tu semana.` : 'Así, tu semana sigue a plomo.'}</b></p>}<p class="gris">Allí, sin cuentas: una foto y a disfrutar. Mañana, tu plan normal: no se recorta nada para compensar.</p></div></>}
    <Boton onClick={guarda} disabled={!van.length}>{van.length > 1 ? 'Me apunto los planes' : 'Me apunto el plan'}</Boton>
    {(s || salidasDe(hoy()).length > 0) && <Boton tipo="texto medio-c" onClick={async () => { await ponAjuste({ salida: null }); const r = salidasDe(hoy()).length ? await conMenus([hoy()], () => ponSalidas(hoy(), [])) : null; alAcabar(); avisar(r?.dias.length ? 'Quitado. Vuelve tu menú de siempre.' : 'Quitado') }}>Al final no salgo</Boton>}
  </>)
}
export const MeVoyASalir = ({ abierta, alCerrar }) => <Hoja titulo="Me voy a salir" abierta={abierta} alCerrar={alCerrar}>{abierta && <Salida alAcabar={alCerrar} />}</Hoja>
