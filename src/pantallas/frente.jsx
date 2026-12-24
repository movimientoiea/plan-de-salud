import { useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Campo, Fichas, Fila, Hoja, Icono, ir, useReloj } from '../piezas/basicas.jsx'
import { Cifra, Marca, Plomada } from '../piezas/marca.jsx'
import { avisar, dias, perfil } from '../lib/datos.js'
import { aqui } from '../lib/avisos.js'
import { di, hoy, leerNum, mayus, minus, num, suma } from '../lib/fechas.js'
import { MOMENTOS, PASO, PASOS, ahorro, apaga, apuntaDia, borraTodo, cambia, consejo, deDia, diceDia, elFrente, enciende, faltan, fase, fumadosEn, losMomentos, momento, puedeFijar, queda, repaso, total, vale } from '../lib/frente.js'

// Lo que se ve de «dejar de fumar». Los textos son fijos: nada de esto pasa por la IA
const PRE = Object.entries(MOMENTOS).map(([k, [t]]) => [k, t]), diasSin = (n) => n === 1 ? 'día sin fumar' : 'días sin fumar'
const Tel = ({ n, t, d }) => <Fila href={`tel:${n.replace(/ /g, '')}`} t={t} d={d} b={n} signo={null} etiqueta={`Llamar al ${n}. ${t}`} />

// ---------- Ayuda de verdad ----------
export const AyudaAhora = () => <details class="mas"><summary>Necesito ayuda ahora</summary><ul class="filas">
  <Tel n="112" t="Peligro inmediato" d="Emergencias" />
  <Tel n="024" t="Ideas de hacerte daño" d="Gratis, a cualquier hora" />
  <Tel n="900 850 300" t="Hablar con alguien del tabaco" d="Gratis, si vives en Andalucía" /></ul>
  <p class="nota">Si el ánimo te preocupa, aunque no sea urgente, habla con tu médico.</p></details>
const Gratis = () => <section><h2>Ayuda gratis que ya existe</h2><ul class="filas">
  <Fila t="Tu centro de salud" d="Talleres y tratamiento. Con apoyo profesional es como más se consigue" />
  <Tel n="900 850 300" t="El teléfono de la Junta" d="Si vives en Andalucía y no puedes ir a los talleres" />
  <Fila t="S’Acabó" d="App gratuita de especialistas en tabaquismo. La enseña el Ministerio" /></ul></section>

// ---------- Tengo ganas: tres minutos ----------
const FIN = 180
export function Ganas({ alAcabar }) {
  const [con, setCon] = useState(null), [ini, setIni] = useState(0), [ya, setYa] = useState(false), [fume, setFume] = useState(false), [cual] = useState(() => momento(true)), f = elFrente()
  useReloj(500)
  const van = ini ? Math.floor((Date.now() - ini) / 1000) : 0, faltaS = Math.max(0, FIN - van), listo = con && (ya || !faltaS)
  const empieza = (k) => { setCon(k); setIni(Date.now()) }
  const fin = async (x) => { const g = deDia(hoy()).ganas ?? []; await apuntaDia(hoy(), { ganas: [...g, { h: new Date().toTimeString().slice(0, 5), con, fin: x }] }) }
  if (fume) return <Recaida f={hoy()} alAcabar={alAcabar} />
  if (listo) return (<><p>¿Cómo vas?</p>
    <div class="dos"><Boton tipo="borde" onClick={async () => { await fin('paso'); alAcabar(); avisar('Una menos. Bien hecho.') }}>Se han pasado</Boton><Boton tipo="borde" onClick={async () => { await fin('sigue'); setYa(false); setCon(null); setIni(0) }}>Aún siguen</Boton></div>
    <Boton tipo="texto" onClick={async () => { await fin('fume'); setFume(true) }}>He fumado</Boton><AyudaAhora /></>)
  if (con) {
    const s = van % 10
    return (<><div class="espera"><span class="oscila" aria-hidden="true"><Plomada alto={76} ancho={20} roja={false} /></span><div role="timer"><b class="cuenta-atras">{Math.floor(faltaS / 60)}:{String(faltaS % 60).padStart(2, '0')}</b>{con === 'respira' ? s < 4 ? 'Coge aire por la nariz' : 'Suéltalo despacio' : con === 'paseo' ? 'Muévete, aunque sea por casa' : 'Léelos despacio'}</div></div>
      {con === 'motivos' && <p class="cita motivos">{f?.motivos || 'Aún no has escrito tus motivos. Piensa en uno, ahora.'}</p>}
      {con === 'respira' && <p class="gris">Cuatro segundos hacia dentro y seis hacia fuera. Si te mareas, respira normal.</p>}
      <Boton tipo="borde" onClick={() => setYa(true)}>Ya está</Boton><AyudaAhora /></>)
  }
  return (<><p>Las ganas suben y bajan solas. Tres minutos, y luego decides.</p>
    {cual && <p class="cita"><b>{MOMENTOS[cual.que][0]}.</b> {MOMENTOS[cual.que][1]}</p>}
    <Boton onClick={() => empieza('respira')}>Respirar</Boton>
    <div class="dos"><Boton tipo="borde" onClick={() => empieza('paseo')}>Un paseo</Boton><Boton tipo="borde" onClick={() => empieza('motivos')}>Mis motivos</Boton></div>
    <Boton tipo="texto" onClick={() => setFume(true)}>He fumado</Boton><AyudaAhora /></>)
}

// ---------- He fumado: se apunta, no borra nada y se sigue ----------
export function Recaida({ f, alAcabar }) {
  const [que, setQue] = useState(deDia(f).que ?? null), [hecho, setHecho] = useState(false), n = total(), varias = fumadosEn(suma(f, -6), f) >= 3
  if (hecho) return (<>{que && MOMENTOS[que] && <p class="cita"><b>Para la próxima.</b> {MOMENTOS[que][1]}</p>}
    <p>{varias ? 'Varios días seguidos cuestan. No es falta de ganas: puede que te venga bien ayuda de tu médico o de tu farmacéutico.' : 'Un cigarro no es volver a fumar. Se sigue desde ya.'}</p>
    <Boton tipo="borde" onClick={alAcabar}>Seguir</Boton>
    {varias && <Boton tipo="texto" onClick={async () => { await cambia({ dia: null, prepara: hoy() }); alAcabar(); ir('/yo/frente') }}>Elegir otro día para dejarlo</Boton>}<AyudaAhora /></>)
  return (<><p>No borra nada: {n ? `sigues teniendo ${num(n)} ${diasSin(n)}.` : 'lo que consigas a partir de ahora se suma.'}</p>
    <span class="etiqueta">¿Qué pasó?</span><Fichas etiqueta="Qué pasó" opciones={Object.entries(PASO)} valor={que} alCambiar={setQue} />
    <Boton tipo="tinta" onClick={async () => { await apuntaDia(f, { sin: false, ...(que ? { que } : {}) }); setHecho(true) }}>{que ? 'Apuntarlo' : 'Apuntarlo sin decir qué pasó'}</Boton></>)
}

// ---------- El repaso: un minuto ----------
export function Repaso({ alAcabar }) {
  const [r] = useState(repaso), ya = r ? fumadosEn(r.de, r.hasta) : 0, [f, setF] = useState(ya || null), [como, setComo] = useState(null), [fin, setFin] = useState(false)
  if (!r) return <p>Este repaso ya está hecho.</p>
  if (fin) return (<><p>{como === 'mal' ? 'Dejarlo puede bajar el ánimo. Si dura o te preocupa, habla con tu médico: tiene arreglo.' : 'Apuntado, y no borra nada. Si un momento se te repite, cámbialo en tu programa y te aviso antes.'}</p><Boton tipo="borde" onClick={alAcabar}>Seguir</Boton><AyudaAhora /></>)
  const bien = f != null && f <= r.dias && como
  const guarda = async (e) => { e.preventDefault(); if (!bien) return; await apuntaDia(hoy(), { repaso: { hasta: r.hasta, dias: r.dias, fumados: f, como } }); if (como === 'mal' || f > 0) return setFin(true); alAcabar(); avisar(`Repaso hecho: ${num(total())} ${diasSin(total())}`) }
  return (<form onSubmit={guarda}>
    <span class="etiqueta">¿Cuántos días has fumado desde el {di(r.de, 'larga')}?</span>
    <div class="cuenta-dias"><Fichas etiqueta="Ningún día" opciones={[[0, 'Ninguno']]} valor={f} alCambiar={setF} />
      <div class="contador"><button type="button" class="redondo borde" aria-label="Quitar un día" disabled={!f} onClick={() => setF(f - 1)}><Icono n="menos" w={2.5} /></button>
        <span class="cifra" role="status" aria-label={f == null ? 'Sin decir todavía' : `${f} ${f === 1 ? 'día' : 'días'}`}>{f != null && <b>{f}</b>}</span>
        <button type="button" class="redondo borde" aria-label="Añadir un día" disabled={f >= r.dias} onClick={() => setF((f ?? 0) + 1)}><Icono n="mas" w={2.5} /></button></div></div>
    <p class="nota">{r.dias === 1 ? 'Ha pasado un día desde entonces.' : `Han pasado ${num(r.dias)} días desde entonces.`}</p>
    <span class="etiqueta">¿Cómo lo llevas?</span><Fichas etiqueta="Cómo lo llevas" opciones={[['bien', 'Bien'], ['regular', 'Regular'], ['mal', 'Mal']]} valor={como} alCambiar={setComo} />
    <Boton type="submit" disabled={!bien}>Guardar el repaso</Boton></form>)
}

// ---------- La preparación, paso a paso ----------
const MEDICO = [['medicinas', 'Tomo medicinas a diario'], ['embarazo', 'Estoy embarazada o dando el pecho'], ['enfermedad', 'Tengo una enfermedad'], ['animo', 'He tenido depresión u otro problema de salud mental']]
function Comprueba({ alAcabar }) {
  const [l, set] = useState([]), [ya, setYa] = useState(elFrente()?.medico === 'pendiente')
  if (ya) return (<><p><b>Habla antes con tu médico.</b> Dejar de fumar puede cambiar el efecto de algunas medicinas, y hay casos que conviene mirar antes. Llévale la lista de todo lo que tomas, suplementos incluidos. No cambies ninguna dosis por tu cuenta.</p>
    <p>Mientras, puedes preparar lo demás. El día se elige después.</p>
    <Boton tipo="borde" onClick={async () => { await cambia({ medico: 'hablado' }); alAcabar(); avisar('Bien. Ya puedes elegir tu día.') }}>Ya lo he hablado</Boton><Boton tipo="texto" onClick={alAcabar}>Lo haré estos días</Boton></>)
  const marca = (k) => set(l.includes(k) ? l.filter((x) => x !== k) : [...l, k])
  return (<><p>¿Algo de esto te toca? Lo que marques no se guarda.</p>
    <ul class="filas checks">{MEDICO.map(([k, t]) => { const si = l.includes(k); return <li key={k}><button type="button" role="checkbox" aria-checked={si} onClick={() => marca(k)}><i class={`check ${si ? 'si' : ''}`}>{si && <Icono n="bien" t={20} />}</i><span><b>{t}</b></span></button></li> })}</ul>
    <Boton onClick={async () => { await cambia({ medico: l.length ? 'pendiente' : 'nada' }); if (l.length) setYa(true); else alAcabar() }}>{l.length ? 'Seguir' : 'Nada de esto'}</Boton></>)
}
function Motivos({ f, alAcabar }) {
  const [t, set] = useState(f.motivos ?? '')
  return <form onSubmit={async (e) => { e.preventDefault(); if (!t.trim()) return; await cambia({ motivos: t.trim() }); alAcabar() }}><Campo t="Por qué quieres dejarlo" ayuda="Dilo como te salga. Te lo enseño cuando lleguen las ganas."><textarea rows={5} maxLength={600} value={t} onInput={(e) => set(e.currentTarget.value)} placeholder="Subir las escaleras sin ahogarme…" /></Campo><Boton type="submit" disabled={!t.trim()}>Guardar</Boton></form>
}
function Momentos({ f, alAcabar }) {
  const [v, set] = useState([0, 1].map((i) => f.momentos?.[i] ?? { h: '', que: null })), pon = (i, c) => set(v.map((x, j) => j === i ? { ...x, ...c } : x)), lleno = v.filter((x) => x.que && vale(x.h)), aMedias = v.some((x) => !!x.que !== vale(x.h)), bien = lleno.length > 0 && !aMedias
  return (<form onSubmit={async (e) => { e.preventDefault(); if (!bien) return; await cambia({ momentos: lleno }); alAcabar() }}><p>Los dos ratos del día en que más te cuesta. Te aviso un poco antes.</p>
    {v.map((x, i) => <fieldset class="momento" key={i}><legend class="etiqueta">{i ? 'El segundo, si lo hay' : 'El primero'}</legend><Fichas etiqueta={i ? 'Segundo momento' : 'Primer momento'} opciones={PRE} valor={x.que} alCambiar={(que) => pon(i, x.que === que ? { que: null, h: '' } : { que })} />{x.que && <Campo t="A qué hora suele ser" ayuda={vale(x.h) ? null : 'Toca el recuadro y elige la hora.'}><input type="time" value={x.h} onInput={(e) => pon(i, { h: e.currentTarget.value })} /></Campo>}</fieldset>)}
    <Boton type="submit" disabled={!bien}>Guardar</Boton></form>)
}
function Cita({ alAcabar }) {
  const pon = async (cita) => { await cambia({ cita }); alAcabar() }
  return (<><p>Lo que más ayuda es un tratamiento con un profesional detrás. Pide cita con tu médico o pregunta en tu farmacia. Qué te conviene lo deciden ellos.</p>
    <p>Lleva la lista de todo lo que tomas, suplementos incluidos. Si dudas entre dejarlo o fumar menos, o te planteas vapear, pregúntaselo también.</p>
    <Boton onClick={() => pon('pedida')}>Ya la he pedido</Boton><Boton tipo="texto" onClick={() => pon('luego')}>Prefiero empezar sin ella</Boton></>)
}
const Cafe = ({ alAcabar }) => (<><p><b>El café, más o menos a la mitad.</b> Al dejar de fumar, la cafeína dura más en el cuerpo y se nota más. Empieza a bajarlo antes del día.</p>
  <p><b>La casa, limpia.</b> La víspera, fuera el tabaco, los mecheros y los ceniceros. También del coche.</p>
  <p><b>Díselo a alguien.</b> Que quien vive o trabaja contigo sepa qué día empiezas.</p>
  <Boton onClick={async () => { await cambia({ cafe: true }); alAcabar() }}>Hecho</Boton></>)
function Dia({ f, alAcabar }) {
  const [d, set] = useState(f.dia ?? ''), [g, setG] = useState(f.gasto ? num(f.gasto, 2) : ''), max = suma(hoy(), 60), bien = d >= hoy() && d <= max, gasto = leerNum(g)
  if (!puedeFijar()) return <><p>Antes de elegir el día, habla con tu médico.</p><Boton tipo="borde" onClick={async () => { await cambia({ medico: 'hablado' }); avisar('Bien. Ya puedes elegir tu día.') }}>Ya lo he hablado</Boton></>
  return (<form onSubmit={async (e) => { e.preventDefault(); if (!bien) return; await cambia({ dia: d, gasto: gasto > 0 && gasto <= 1000 ? gasto : null }); alAcabar(); avisar(`Tu día: ${diceDia(d)}`) }}><p>Uno normal, sin fiestas ni viajes, en las dos próximas semanas. Ese día ya no fumas.</p>
    <Campo t="Mi día" ayuda={d ? null : 'Toca el recuadro y elige el día.'}><input type="date" min={hoy()} max={max} value={d} required onInput={(e) => set(e.currentTarget.value)} /></Campo>
    <Campo t="Lo que gastas en tabaco a la semana (€)" ayuda="Solo si quieres ver lo que ahorras. Es aproximado."><input inputMode="decimal" value={g} onInput={(e) => setG(e.currentTarget.value)} /></Campo>
    <Boton type="submit" disabled={!bien}>Este es mi día</Boton></form>)
}
const HOJAS = { medico: ['Antes de nada', Comprueba], motivos: ['Tus motivos', Motivos], momentos: ['Tus dos momentos', Momentos], cita: ['Una cita que ayuda', Cita], cafe: ['El café y la casa', Cafe], dia: ['Tu día', Dia] }
const dicePaso = (k, f) => ({ motivos: f.motivos?.trim() && 'Escritos', momentos: f.momentos?.length && mayus(losMomentos().map((m) => `${minus(MOMENTOS[m.que][0])}, ${m.h.replace(/^0/, '')}`).join(' · ')), cita: f.cita && (f.cita === 'pedida' ? 'Pedida' : 'De momento, sin ella'), cafe: f.cafe && 'Hecho', dia: f.dia && mayus(di(f.dia, 'larga')) }[k])

// ---------- La pantalla del programa ----------
const FASES = [['Preparación', 'Cinco pasos, uno al día, de un minuto'], ['Las 4 primeras semanas', 'Un toque al día y un aviso antes de tus dos peores ratos'], ['Hasta los 3 meses', 'Un repaso a la semana, que sustituye al cierre'], ['Hasta el año', 'Un repaso al mes']]
const PLAN = [['Tu dieta no se aprieta', 'Es frecuente coger algo de peso los primeros meses. La lleva tu nutricionista'], ['El café, a la mitad', 'Sin tabaco hace más efecto'], ['Tu entreno sigue', 'Por tu salud, a tu ritmo'], ['El ánimo puede bajar', 'Suele ser al principio. Si te preocupa, tu médico'], ['Tus medicinas', 'Ninguna dosis se cambia por tu cuenta']]
export function Frente({ abre }) {
  const f = elFrente(), k = fase(), [hoja, setHoja] = useState(abre === 'repaso' && repaso()?.toca ? 'repaso' : null), [borra, setBorra] = useState(false), [cual, setCual] = useState(hoy()), n = total(), r = repaso(), pend = faltan(), ahora = pend.find(([x]) => x !== 'dia' || puedeFijar())?.[0], cierra = () => { setHoja(null); if (abre) ir('/yo/frente', true) }
  const antes = <><Cabecera titulo="Dejar de fumar" atras={() => ir('/yo')} /></>
  const borrar = perfil.value?.frente && <><Boton tipo="texto" onClick={() => setBorra(true)}>Borrar todo lo de este programa</Boton><Hoja titulo="¿Borrarlo todo?" abierta={borra} alCerrar={() => setBorra(false)}><p>Se borran tus motivos, tus momentos y los días apuntados. No se puede deshacer. Lo que ya esté en una copia de seguridad se queda en ella.</p><Boton tipo="tinta" onClick={async () => { setBorra(false); await borraTodo(); avisar('Borrado') }}>Borrarlo</Boton></Hoja></>
  if (!f) return (<main class="pantalla aire">{antes}
    <h2 class="titular grande">Paso a paso, y sin regañar</h2>
    <p>Es un apoyo, no un tratamiento, y no promete resultados. Va con tu día: el café, la comida, el descanso y el entreno.</p>
    <Boton onClick={async () => { await enciende(); await cambia({ prepara: hoy() }); if (!elFrente()?.medico) setHoja('medico') }}>{perfil.value?.frente ? 'Volver a encenderlo' : 'Empezar la preparación'}</Boton>
    <ol class="filas">{FASES.map(([t, d]) => <Fila key={t} t={t} d={d} />)}</ol>
    <p class="gris">Mientras dure lo primero, no te propongo cambiar nada más: un solo frente cada vez.</p>
    <Gratis />{borrar}</main>)
  const [titulo, Dentro] = HOJAS[hoja] ?? [], m = k === 'mes' ? Math.min(4, Math.floor((new Date(hoy() + 'T12:00') - new Date(f.dia + 'T12:00')) / 6048e5) + 1) : 0, q = queda()
  return (<main class="pantalla aire">{antes}
    {k === 'prep' ? <>
      <h2 class="titular grande">{f.dia ? `Tu día es ${diceDia(f.dia)}` : 'Prepara tu día'}</h2>
      {!f.medico || f.medico === 'pendiente' ? <Aviso tono="ojo" icono="ojo" accion={f.medico ? 'Ya lo he hablado' : 'Hacer la comprobación'} hacer={() => f.medico ? cambia({ medico: 'hablado' }) : setHoja('medico')}>{f.medico ? 'Antes de elegir el día, habla con tu médico. Mientras, puedes preparar lo demás.' : 'Antes de elegir el día hay una comprobación de medio minuto.'}</Aviso> : <p>{pend.length ? 'Un paso al día, de un minuto. Si te apetece, haz varios.' : 'Todo listo. Hasta ese día, ve bajando el café.'}</p>}
    </> : <>
      {k === 'fin' ? <h2 class="titular grande">Ha pasado un año</h2> : null}
      <Cifra n={num(n)} letra={64}>{diasSin(n)}, en total</Cifra>
      {ahorro() > 0 && <p>Unos {num(ahorro())} € que no has gastado.</p>}
      <p class="gris">{k === 'mes' ? `Semana ${m} de 4. ${consejo({ sueno: dias.value[hoy()]?.sueno })}` : k === 'fin' ? 'El programa acaba aquí. Lo apuntado se queda contigo, y «Tengo ganas» también.' : r?.toca ? `Toca tu repaso ${r.nombre}: un minuto.` : `Tu próximo repaso, ${diceDia(r.cuando)}.`}</p>
      {r?.toca && <Boton onClick={() => setHoja('repaso')}>Hacer el repaso {r.nombre}</Boton>}
      {q ? <><Boton tipo="borde" onClick={() => setHoja('ganas')}>Tengo ganas</Boton><Toque f={q} alFumar={() => { setCual(q); setHoja('fume') }} /></>
        : <div class="dos"><Boton tipo="borde" onClick={() => setHoja('ganas')}>Tengo ganas</Boton><Boton tipo="borde" onClick={() => { setCual(hoy()); setHoja('fume') }}>He fumado</Boton></div>}</>}
    <section><h2>{k === 'prep' ? 'Los cinco pasos' : 'Lo que preparaste'}</h2><ul class="filas">{PASOS.map(([x, t, ok]) => { const toca = k === 'prep' && x === ahora; return [<Fila key={x} antes={toca ? <i class="marca-ok toca" aria-hidden="true" /> : <Marca si={ok(f)} />} t={t} d={dicePaso(x, f) || (toca ? 'Ahora toca este' : 'Un minuto')} hacer={() => setHoja(x)} />, toca && <li key={x + '-ya'} class="empezar"><Boton aria-label={`Empezar: ${minus(t)}`} onClick={() => setHoja(x)}>Empezar</Boton></li>] })}</ul>
      {f.momentos?.length > 0 && !(perfil.value?.avisos?.si && aqui.value) && <ul class="filas"><Fila icono="campana" href="#/yo/avisos" t="Tus avisos están apagados" d="Enciéndelos y te aviso antes de esos ratos" /></ul>}
      {f.momentos?.length > 0 && <p class="nota">En la pantalla del móvil solo pondrá «Tienes un recordatorio».</p>}</section>
    <section><h2>En el resto de tu plan</h2><ul class="filas">{PLAN.map(([t, d]) => <Fila key={t} t={t} d={d} />)}</ul></section>
    <Gratis /><AyudaAhora />
    <Boton tipo="borde" onClick={async () => { await apaga(); avisar('Apagado. Lo apuntado se queda guardado.') }}>Apagar el programa</Boton>{borrar}
    <Hoja titulo={hoja === 'ganas' ? 'Tengo ganas' : hoja === 'fume' ? 'He fumado' : hoja === 'repaso' ? `Tu repaso ${r?.nombre ?? ''}`.trim() : titulo ?? ''} abierta={!!hoja} alCerrar={cierra}>{hoja === 'ganas' ? <Ganas alAcabar={cierra} /> : hoja === 'fume' ? <Recaida f={cual} alAcabar={cierra} /> : hoja === 'repaso' ? <Repaso alAcabar={cierra} /> : Dentro ? <Dentro f={f} alAcabar={cierra} /> : null}</Hoja>
  </main>)
}

// ---------- En Hoy ----------
// El toque del día
function Toque({ f, alFumar }) {
  const es = f === hoy()
  return (<div class="junto poco"><h3>{es ? '¿Hoy, sin fumar?' : '¿Y ayer, sin fumar?'}</h3><div class="dos"><Boton tipo="borde" onClick={async () => { await apuntaDia(f, { sin: true }); avisar('Uno más') }}>Sí</Boton><Boton tipo="borde" onClick={alFumar}>He fumado</Boton></div></div>)
}
export function FrenteDeHoy({ alTenerGanas, alFumar, ...hoyVa }) {
  const n = total(), q = queda()
  return (<section class="banda"><h2>{n ? `${num(n)} ${diasSin(n)}` : 'Tu primer día'}</h2><Boton tipo="borde" onClick={alTenerGanas}>Tengo ganas</Boton><p>{consejo(hoyVa)}</p>{q && <Toque f={q} alFumar={() => alFumar(q)} />}</section>)
}
// Una línea en Hoy cuando no hace falta más: la preparación y, después del mes, el próximo repaso
export function LineaDeFrente() {
  const k = fase(), f = elFrente(); if (!k || k === 'mes') return null
  if (k === 'prep') { const p = faltan(); return p.length ? <Fila href="#/yo/frente" t="Prepara tu día" d={`${p[0][1]}: un minuto`} /> : <Fila href="#/yo/frente" t={`Tu día es ${diceDia(f.dia)}`} d="Está todo listo. Ve bajando el café" /> }
  const r = repaso(), n = total(); if (k === 'fin' && !r?.toca) return null
  return <Fila href={r?.toca ? '#/yo/frente/repaso' : '#/yo/frente'} t={r?.toca ? `Tu repaso ${r.nombre}` : `${num(n)} ${diasSin(n)}`} d={r?.toca ? 'Un minuto, y hoy no hace falta cerrar el día' : `El próximo repaso, ${diceDia(r.cuando)}`} />
}
