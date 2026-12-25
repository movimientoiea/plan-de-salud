import { useState } from 'preact/hooks'
import { Boton, Cabecera, Campo, Contador, Fichas, Fila, Hoja, Icono, Interruptor, ir, useReloj, volver } from '../piezas/basicas.jsx'
import { Marca } from '../piezas/marca.jsx'
import { avisar, dieta } from '../lib/datos.js'
import { di, hoy, lista, mayus, minus } from '../lib/fechas.js'
import { MOMENTOS, SUELTO, activo, cambiaUno, deLaDieta, diceToma, enPausa, gruposDe, guardaHora, guardaLista, horaDeMomento, laLista, marca, nombreDe, nuevoId, quitaUno, seAcaba, tarde, tieneMios, tocaAhora } from '../lib/suplementos.js'

const SEM = [[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']]
const corta = (h) => h?.replace(/^0/, '')
// ---------- Para marcar ----------
function Checks({ f, g }) {
  return <ul class="filas checks">{g.l.map((y) => { const t = tarde(y); return <li key={y.k}><button type="button" role="checkbox" aria-checked={y.si} onClick={() => marca(f, [y], !y.si)}><i class={`check ${y.si ? 'si' : ''}`}>{y.si && <Icono n="bien" t={20} />}</i>
    <span><b>{y.x.n}{y.t.c ? `, ${minus(y.t.c)}` : ''}</b>{(y.duda || t || y.x.nota) && <small>{[t ? `Hoy ya no: es para antes de las ${corta(y.t.tope)}` : null, y.duda, y.x.nota].filter(Boolean).join('. ')}</small>}</span></button></li> })}</ul>
}
const pendientes = (g, f) => g.l.filter((y) => !y.si && !y.duda && !tarde(y, f))
const Todos = ({ f, g }) => { const l = pendientes(g, f); return l.length > 1 ? <Boton tipo="borde" icono="bien" onClick={() => { marca(f, l, true); avisar(`${l.length} marcados`, 'Deshacer', () => marca(f, l, false)) }}>Los he tomado todos</Boton> : null }
// En Hoy: solo lo de esta hora
export function SuplementosDeAhora() {
  useReloj(); const g = tieneMios() && tocaAhora(); if (!g) return null
  return <section class="supl-ahora"><h2>{g.t}{g.h && <small> {corta(g.h)}</small>}</h2><Checks f={hoy()} g={g} /><Todos f={hoy()} g={g} /></section>
}
// En Comida: el día entero, una fila por momento
export function SuplementosDelDia({ f }) {
  const [ve, setVe] = useState(null), gs = gruposDe(f), g = gs.find((x) => x.m === ve), faltan = laLista().filter((x) => !x.tengo && !x.parado && !enPausa(x)).length
  return (<section><h2>Suplementos</h2>
    <ul class="filas">{gs.map((x) => { const n = x.l.filter((y) => y.si).length, todo = !pendientes(x, f).length && n > 0; return <Fila key={x.m} antes={<Marca si={todo} />} t={x.h ? `${x.t}, ${corta(x.h)}` : x.t} d={mayus(lista(x.l.map((y) => minus(y.x.n))))} b={x.m === SUELTO ? '' : `${n} de ${x.l.length}`} hacer={() => setVe(x.m)} /> })}
      <Fila icono="lapiz" href="#/comida/suplementos" t="Mis suplementos" d={faltan ? `${faltan === 1 ? 'Uno' : faltan} por comprar` : 'Los que tienes, y añadir o parar'} /></ul>
    <Hoja titulo={g?.t ?? ''} abierta={!!g} alCerrar={() => setVe(null)}>{g && <><Checks f={f} g={g} /><Todos f={f} g={g} /></>}</Hoja>
  </section>)
}

// ---------- Mis suplementos ----------
export function Suplementos() {
  const [edita, setEdita] = useState(null), [horas, setHoras] = useState(false), l = laLista(), pon = (x, si) => { cambiaUno(x.id, si ? { tengo: true, parado: false, hasta: null } : { tengo: false }); avisar(si ? `${x.n}: ya te sale a su hora` : `${x.n}: ya no te sale`, 'Deshacer', () => cambiaUno(x.id, { tengo: x.tengo, parado: x.parado, hasta: x.hasta })) }
  const UNO = (x) => <li key={x.id} class="con-interruptor"><div><button type="button" class="abre" onClick={() => setEdita(x)}><span><b>{x.n}</b><small>{x.parado ? 'Parado' : enPausa(x) ? `Descansa hasta el ${di(x.hasta, 'suelta')}` : x.tomas.map(diceToma).join('. ')}</small></span></button><Interruptor si={activo(x)} etiqueta={`Tengo ${x.n}`} hacer={() => pon(x, !activo(x))} /></div></li>
  const tengo = l.filter((x) => activo(x)), quieto = l.filter((x) => x.parado || enPausa(x)), falta = l.filter((x) => !tengo.includes(x) && !quieto.includes(x))
  const Grupo = ({ t, d, xs }) => xs.length > 0 && <section><h2>{t}</h2>{d && <p class="gris">{d}</p>}<ul class="filas">{xs.map(UNO)}</ul></section>
  return (
    <main class="pantalla aire">
      <Cabecera titulo="Mis suplementos" atras={() => volver('/comida')} />
      {!l.length ? <div class="junto"><p>Pon lo que tomas y cuándo. Te sale a su hora en Hoy y con cada comida, para ir marcándolo.</p>{dieta.value?.suplementos?.length > 0 && <Boton onClick={() => guardaLista(deLaDieta())}>Empezar con los de mi dieta</Boton>}</div>
        : <><p>Enciende los que tienes en casa: solo esos te salen a su hora.</p><Grupo t="Los que tienes" xs={tengo} /><Grupo t="Por comprar" d="Cuando compres uno, enciéndelo." xs={falta} /><Grupo t="Parados o descansando" xs={quieto} /></>}
      <div class="junto"><Boton tipo="borde" icono="mas" onClick={() => setEdita({ nuevo: true, id: nuevoId(), n: '', tengo: true, parado: false, hasta: null, descansa: 0, nota: '', tomas: [{ m: 'comida', c: '', si: null, dias: null, tope: null }] })}>Añadir un suplemento</Boton>
        {l.length > 0 && <Boton tipo="borde" icono="reloj" onClick={() => setHoras(true)}>Cambiar las horas</Boton>}</div>
      <p class="nota">Aquí sale lo que pones tú: yo no propongo suplementos ni cambio cantidades. Si te recetan algo o te van a operar, enseña esta lista a tu médico.</p>
      <Hoja titulo={edita?.nuevo ? 'Añadir un suplemento' : edita?.n ?? ''} abierta={!!edita} alCerrar={() => setEdita(null)}>{edita && <Editor key={edita.id} x={edita} alAcabar={() => setEdita(null)} />}</Hoja>
      <Hoja titulo="Tus horas" abierta={horas} alCerrar={() => setHoras(false)}>{horas && <><p>Las de las comidas salen de tu plan, pero puedes poner otras.</p><div class="horas">{MOMENTOS.filter(([m]) => l.some((x) => x.tomas.some((t) => t.m === m))).map(([m, t]) => <Campo key={m} t={t}><input type="time" value={horaDeMomento(m)} onChange={(e) => guardaHora(m, e.currentTarget.value)} /></Campo>)}</div><Boton onClick={() => setHoras(false)}>Listo</Boton></>}</Hoja>
    </main>)
}
const CUANDO = [['', 'Todos los días'], ['entreno', 'Si entreno'], ['descanso', 'Si no entreno'], ['dias', 'Días sueltos']]
function Editor({ x, alAcabar }) {
  const [v, set] = useState(() => ({ ...x, tomas: x.tomas.map((t) => ({ ...t, modo: t.dias?.length ? 'dias' : t.si ?? '' })) })), toma = (i, c) => set({ ...v, tomas: v.tomas.map((t, j) => j === i ? { ...t, ...c } : t) })
  const guarda = (e) => {
    e.preventDefault(); if (!v.n.trim()) return
    const { nuevo, ...y } = v, z = { ...y, n: mayus(v.n.trim()), nota: v.nota.trim(), tomas: v.tomas.map(({ modo, ...t }) => ({ ...t, c: t.c.trim(), si: modo === 'entreno' || modo === 'descanso' ? modo : null, dias: modo === 'dias' && t.dias?.length ? t.dias : null })) }
    if (nuevo) guardaLista([...laLista(), z]); else cambiaUno(x.id, z)
    avisar('Guardado'); alAcabar()
  }
  const antes = laLista(), hace = (f, t) => () => { f(); avisar(t, 'Deshacer', () => guardaLista(antes)); alAcabar() }
  return (
    <form class="supl-editor" onSubmit={guarda}>
      {!x.nuevo && <div class="junto poco">{activo(x) && <Boton tipo="borde" onClick={hace(() => seAcaba(x), x.descansa ? `Descansas ${x.descansa} días de este` : 'Pasa a «Por comprar»')}>Se me ha acabado</Boton>}
        {x.parado || enPausa(x) ? <Boton tipo="borde" onClick={hace(() => cambiaUno(x.id, { tengo: true, parado: false, hasta: null }), 'Te vuelve a salir')}>Volver a tomarlo</Boton> : <Boton tipo="borde" onClick={hace(() => cambiaUno(x.id, { parado: true }), 'Parado')}>Pararlo</Boton>}</div>}
      <Campo t="Nombre"><input value={v.n} maxLength={60} required autocomplete="off" onInput={(e) => set({ ...v, n: e.currentTarget.value })} /></Campo>
      {v.tomas.map((t, i) => <fieldset key={i}><legend>{v.tomas.length > 1 ? `Toma ${i + 1}` : 'Cuándo lo tomas'}</legend>
        <Fichas etiqueta="Momento" opciones={[...MOMENTOS.map(([m, n]) => [m, n]), [SUELTO, nombreDe(SUELTO)]]} valor={t.m} alCambiar={(m) => toma(i, { m })} />
        <Campo t="Cuánto"><input value={t.c} maxLength={40} placeholder="1 cápsula, 5 g…" autocomplete="off" onInput={(e) => toma(i, { c: e.currentTarget.value })} /></Campo>
        {t.m !== SUELTO && <><span class="etiqueta">Qué días</span><Fichas etiqueta="Qué días" opciones={CUANDO} valor={t.modo} alCambiar={(modo) => toma(i, { modo })} />
          {t.modo === 'dias' && <Fichas clase="siete" varias etiqueta="Días de la semana" opciones={SEM} valor={t.dias ?? []} alCambiar={(dias) => toma(i, { dias })} />}
          <Campo t="No después de las" ayuda="Para lo que lleva cafeína. Vacío, sin límite."><input type="time" value={t.tope ?? ''} onChange={(e) => toma(i, { tope: e.currentTarget.value || null })} /></Campo></>}
        {v.tomas.length > 1 && <Boton tipo="texto" onClick={() => set({ ...v, tomas: v.tomas.filter((_, j) => j !== i) })}>Quitar esta toma</Boton>}</fieldset>)}
      {v.tomas.length < 4 && <Boton tipo="borde" icono="mas" onClick={() => set({ ...v, tomas: [...v.tomas, { m: 'cena', c: '', si: null, dias: null, tope: null, modo: '' }] })}>Añadir otra toma</Boton>}
      <Contador etiqueta="Descanso al acabar" valor={v.descansa || 0} paso={7} max={90} unidad="días" alCambiar={(descansa) => set({ ...v, descansa })} />
      <div class="linea-si"><span><b>Da sueño</b><small>No sale en los turnos de noche</small></span><Interruptor si={v.sueno} etiqueta="Da sueño" hacer={() => set({ ...v, sueno: !v.sueno })} /></div>
      <Campo t="Nota"><input value={v.nota} maxLength={160} autocomplete="off" onInput={(e) => set({ ...v, nota: e.currentTarget.value })} /></Campo>
      <Boton type="submit">Guardar</Boton>
      {!x.nuevo && <Boton tipo="texto" icono="papelera" onClick={hace(() => quitaUno(x.id), 'Quitado de tu lista')}>Quitarlo de la lista</Boton>}
    </form>)
}
