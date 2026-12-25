// Cualquier deporte: qué, cuánto rato y a qué ritmo. Sin foto, sin tabla y sin IA. Las cuentas son las de lib/deportes.js
import { useEffect, useRef, useState } from 'preact/hooks'
import { Boton, Cabecera, Campo, Contador, Fichas, Fila, Hoja, Icono, Interruptor, ir, volver } from '../piezas/basicas.jsx'
import { Margen, Peso } from '../piezas/marca.jsx'
import { Dia, alDia } from '../piezas/dia.jsx'
import { deporteDe, diasEntrenados, entrena, esFuerza, kcalDe, moverse } from '../lib/calculo.js'
import { DEPORTES, GRUPOS, RITMOS, busca, cargaPiernas, cuentaDia, de, esAndar, gasta, nivelDe, otro, repetido } from '../lib/deportes.js'
import { avisar, guardar, guardarDeporte, hechos, perfil } from '../lib/datos.js'
import { cuando, di, hoy, leerNum, lunes, mayus, minus, num, suma } from '../lib/fechas.js'
import { metaDe } from '../lib/plan.js'

const CUANTO = [30, 45, 60, 90], QUEDO = ['Ganamos', 'Empate', 'Perdimos']
const mismoQue = (d, e) => e.tipo === 'deporte' && e.deporte === d.k && (d.k !== 'otro' || e.titulo === d.t)
const ritmoTxt = (e) => minus(RITMOS[nivelDe(e.esfuerzo)].t)
// Los tuyos: los últimos distintos, con lo que pusiste
const tuyos = () => hechos.value.filter((e) => e.tipo === 'deporte').filter((e, i, l) => l.findIndex((x) => x.deporte === e.deporte && x.titulo === e.titulo) === i).slice(0, 4)
const minSeg = (m) => { const s = Math.round(m * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
const aKm = (d, t) => { const n = leerNum(t); return n > 0 ? Math.min(999, Math.round((d.mas === 'm' ? n / 1000 : n) * 1000) / 1000) : null }
const velocidad = (d, km, min) => !km || !min ? null : d.mas === 'm' ? `${minSeg(min / km / 10)} cada 100 metros` : d.g === 'correr' ? `${minSeg(min / km)} por kilómetro` : `${num(km / min * 60, 1)} km por hora`
const distancia = (d, km) => d.mas === 'm' ? `${num(km * 1000)} metros` : `${num(km, km % 1 ? 1 : 0)} km`

// ---------- Elegir ----------
function Elegir({ q, setQ, g, setG, alElegir, alRepetir, alAndar }) {
  const t = q.trim(), l = t ? busca(t) : [], mios = tuyos(), exacto = l[0] && l[0].t.toLowerCase() === t.toLowerCase(), F = ({ d, s }) => <Fila t={d.t} d={s} hacer={() => alElegir(d)} />
  return (<>
    <Campo t="Busca un deporte"><input type="search" value={q} maxLength={40} autocomplete="off" placeholder="fútbol, pádel, nadar…" onInput={(e) => setQ(e.currentTarget.value)} /></Campo>
    <div class="junto" aria-live="polite">
      {t ? <ul class="filas">{esAndar(t) ? <Fila t="Salir a andar" d="Con sus minutos y su ritmo" hacer={alAndar} /> : <>{l.slice(0, 6).map((d) => <F key={d.k} d={d} s={GRUPOS[d.g]} />)}
        {!exacto && <Fila t={l.length ? `Otro: «${t}»` : `Apuntar «${t}»`} d={l.length ? 'Si no es ninguno de estos' : 'No está en la lista: lo guardo para la próxima'} hacer={() => alElegir(otro(mayus(t)))} />}</>}</ul>
        : g ? <><Boton tipo="texto" icono="atras" onClick={() => setG(null)}>Todos los grupos</Boton><ul class="filas">{DEPORTES.filter((d) => d.g === g).map((d) => <F key={d.k} d={d} />)}</ul></>
          : <>{mios.length > 0 && <section><h3>Los tuyos</h3><ul class="filas">{mios.map((e) => { const d = deporteDe(e); return <li key={e.id} class="con-interruptor"><div><button type="button" class="abre" onClick={() => alElegir(d, e)}><span><b>{d.t}</b><small>{e.tabla_min} min, {ritmoTxt(e)}, {cuando(e.fecha)}</small></span></button><button type="button" class="redondo borde" aria-label={`Apuntar ${d.t} hoy, igual que la última vez`} onClick={() => alRepetir(d, e)}><Icono n="mas" /></button></div></li> })}</ul></section>}
            <section><h3>{mios.length ? 'Todos' : 'O elige por grupo'}</h3><div class="grupos">{Object.entries(GRUPOS).map(([k, n]) => <button type="button" key={k} onClick={() => setG(k)}><b>{n}</b><span>{DEPORTES.filter((d) => d.g === k).length}</span></button>)}</div></section></>}
    </div></>)
}

// ---------- Apuntarlo ----------
function Ficha({ v, set, e, alGuardar, alVolver }) {
  const { d } = v, km = aKm(d, v.dist), min = v.min, x = { km }, kg = e?.peso_kg ?? perfil.value?.peso_kg, k = gasta(d, v.n, min, kg, x), dia = v.cuenta ?? cuentaDia(d, v.n, min, x), l = lunes(v.fecha)
  const llevas = diasEntrenados([...hechos.value.filter((y) => y.id !== e?.id), { tipo: 'deporte', fecha: v.fecha }], l, suma(l, 6)), pon = (c) => set({ ...v, ...c, otra: false }), ya = !e && repetido(hechos.value.filter((y) => mismoQue(d, y)), d.k, v.fecha), pide = ya && v.otra
  const distOk = d.mas === 'km' || d.mas === 'm', vel = distOk && velocidad(d, km, min)
  if (pide) return <div class="junto" role="alert"><p><b>{mayus(cuando(v.fecha))} ya tienes {minus(d.t)}, {ya.tabla_min} minutos.</b> ¿Es otro?</p><div class="dos"><Boton tipo="tinta" onClick={() => alGuardar(dia, km)}>Sí, es otro</Boton><Boton tipo="borde" onClick={() => pon({})}>No</Boton></div></div>
  return (<>
    {!e && <Boton tipo="texto" icono="atras" onClick={alVolver}>Elegir otro</Boton>}
    <div class="junto poco"><h3>Cuánto rato</h3><Fichas clase="cuatro" etiqueta="Minutos" opciones={CUANTO.map((n) => [n, `${n}`])} valor={min} alCambiar={(m) => pon({ min: m })} />{d.mas === 'activo' && <p class="gris">Solo el rato bajando, sin colas ni remontes.</p>}</div>
    <div class="contadores"><Contador etiqueta="Minutos" valor={min} min={1} max={400} alCambiar={(m) => pon({ min: m })} /></div>
    <div class="junto poco"><h3>A qué ritmo</h3><div class="ritmos" role="group" aria-label="Ritmo">{RITMOS.map((r) => <button type="button" key={r.n} class={r.n === v.n ? 'si' : ''} aria-pressed={r.n === v.n} onClick={() => pon({ n: r.n })}><b>{r.t}</b><small>{r.d}</small></button>)}</div></div>
    {v.mas ? <>
      {distOk && <Campo t={`Distancia, si la sabes (${d.mas === 'm' ? 'metros' : 'km'})`} ayuda={vel || undefined}><input inputMode="decimal" maxLength={7} value={v.dist} onInput={(y) => pon({ dist: y.currentTarget.value })} /></Campo>}
      {d.mas === 'partido' && <div class="junto poco"><h3>¿Cómo quedó?</h3><Fichas clase="tres-f" etiqueta="Resultado" opciones={QUEDO.map((y) => [y, y])} valor={v.res} alCambiar={(res) => pon({ res: res === v.res ? null : res })} /></div>}
      <Campo t="Algo que contar"><input value={v.nota} maxLength={500} placeholder="Una molestia, cómo te viste…" onInput={(y) => pon({ nota: y.currentTarget.value })} /></Campo></>
      : <Boton tipo="texto" onClick={() => pon({ mas: true })}>{distOk ? 'Poner la distancia o una nota' : d.mas === 'partido' ? 'Poner el resultado o una nota' : 'Poner una nota'}</Boton>}
    <Dia f={v.fecha} alCambiar={(fecha) => pon({ fecha })} d="El día que lo hiciste" />
    <div class="linea-si cuenta-dia"><span><b>Cuenta como día de tu semana</b><small>{dia ? `${v.fecha >= lunes(hoy()) ? 'Llevarías' : 'Esa semana serían'} ${llevas} de ${metaDe(l)}` : 'Suma gasto y minutos, y ya está'}</small></span><Interruptor si={dia} etiqueta="Cuenta como día de tu semana" hacer={() => pon({ cuenta: !dia })} /></div>
    {k && <div><p class="crono"><span>Has gastado unas</span><b>{num(k.kcal)} kcal</b></p><p class="nota">Entre {num(k.min)} y {num(k.max)}.{k.est && ' Este valor es más aproximado.'}</p></div>}
    <Boton icono="bien" onClick={() => ya ? set({ ...v, otra: true }) : alGuardar(dia, km)}>{e ? 'Guardar el cambio' : 'Guardar'}</Boton>
  </>)
}

// ---------- Qué cambia ----------
function Apuntado({ e, alAcabar }) {
  const d = deporteDe(e), l = lunes(e.fecha), fin = suma(l, 6), sem = hechos.value.filter((x) => x.fecha >= l && x.fecha <= fin), van = diasEntrenados(sem, l, fin), oms = moverse(e), total = sem.reduce((s, x) => s + moverse(x), 0), f = new Set(sem.filter(esFuerza).map((x) => x.fecha)).size
  return (<>
    <p>{d.t}, {e.tabla_min} minutos{e.fecha === hoy() ? '' : `, ${cuando(e.fecha)}`}.</p>
    <dl class="campos que-cambia">
      <div><dt>Tu semana</dt><dd>{entrena(e) ? `${van} de ${metaDe(l)} días${f ? `. De fuerza, ${f}` : ''}.` : `Sigues en ${van} de ${metaDe(l)}: esto suma, pero no gasta día.`}</dd></div>
      {kcalDe(e) > 0 && <div><dt>Tu gasto</dt><dd>{num(kcalDe(e))} kcal de más. Tu comida no cambia.</dd></div>}
      <div><dt>Moverte</dt><dd>{oms ? `${num(oms)} minutos más${oms > e.tabla_min ? ', porque lo fuerte cuenta doble' : ''}. Esta semana, ${num(total)} de 150.` : 'Va muy suave para sumar a los 150 minutos de la semana. Sigue siendo bueno.'}</dd></div>
      <div><dt>Tus pasos</dt><dd>Los de ese rato salen en tu total, pero no suman calorías otra vez.</dd></div>
      {cargaPiernas(d, nivelDe(e.esfuerzo), e.tabla_min) && e.fecha === hoy() && <div><dt>Mañana</dt><dd>Hoy ya has cargado las piernas. Si entrenas, mejor de cintura para arriba.</dd></div>}
    </dl>
    <Boton tipo="tinta" onClick={alAcabar}>Listo</Boton>
    <Boton tipo="texto" onClick={async () => { await guardar('entrenos', { id: e.id, borrado: true }); alAcabar(); avisar('Quitado') }}>Deshacer</Boton>
  </>)
}

function deEntreno(e) {
  const d = deporteDe(e), res = QUEDO.find((x) => e.nota === x || e.nota?.startsWith(`${x}. `)) ?? null, nota = res ? e.nota.slice(res.length + 2) : e.nota ?? ''
  return { d, fecha: e.fecha, min: e.tabla_min, n: nivelDe(e.esfuerzo), dist: e.km ? String(d.mas === 'm' ? Math.round(e.km * 1000) : e.km).replace('.', ',') : '', cuenta: e.cuenta, res, nota, mas: !!(e.km || e.nota), otra: false }
}
export function HojaDeporte({ abierta, e, alCerrar, alAndar }) {
  const [q, setQ] = useState(''), [g, setG] = useState(null), [v, set] = useState(null), [hecho, setHecho] = useState(null), arriba = useRef()
  useEffect(() => { if (abierta) { setQ(''); setG(null); setHecho(null); set(e ? deEntreno(e) : null) } }, [abierta])
  // Al cambiar de paso, desde arriba
  useEffect(() => { arriba.current?.closest('dialog')?.scrollTo(0, 0) }, [v?.d, hecho, g])
  const elige = (d, u = hechos.value.find((x) => mismoQue(d, x))) => set({ d, fecha: hoy(), min: u?.tabla_min ?? 60, n: u ? nivelDe(u.esfuerzo) : 1, dist: '', cuenta: null, res: null, nota: '', mas: false, otra: false })
  const guarda = async (dia, km, w = v) => {
    const x = await guardarDeporte({ id: e?.id, fecha: w.fecha, deporte: w.d.k, titulo: w.d.t, minutos: w.min, esfuerzo: RITMOS[w.n].e, km, cuenta: dia, nota: [w.res, w.nota.trim()].filter(Boolean).join('. ') || null, peso_kg: e?.peso_kg })
    if (e) { alCerrar(); avisar('Cambiado') } else setHecho(x.id)
  }
  const repite = (d, u) => { const w = { d, fecha: hoy(), min: u.tabla_min, n: nivelDe(u.esfuerzo), dist: '', cuenta: u.cuenta, res: null, nota: '', mas: false }; if (repetido(hechos.value.filter((y) => mismoQue(d, y)), d.k, hoy())) set({ ...w, otra: true }); else guarda(u.cuenta !== false, null, w) }
  const x = hecho && hechos.value.find((y) => y.id === hecho)
  return (<Hoja titulo={x ? 'Apuntado' : v ? v.d.t : '¿Qué has hecho?'} abierta={abierta} alCerrar={alCerrar}>{abierta && <div class="junto deporte" ref={arriba}>
    {x ? <Apuntado e={x} alAcabar={alCerrar} /> : v ? <Ficha v={v} set={set} e={e} alGuardar={guarda} alVolver={() => set(null)} /> : !e && <Elegir q={q} setQ={setQ} g={g} setG={setG} alElegir={elige} alRepetir={repite} alAndar={alAndar} />}</div>}</Hoja>)
}

// ---------- Ya guardado ----------
export function FichaDeporte({ e }) {
  const [cambia, setCambia] = useState(false), d = deporteDe(e), r = RITMOS[nivelDe(e.esfuerzo)], k = gasta(d, r.n, e.tabla_min, e.peso_kg, { km: e.km }), pon = (c) => guardar('entrenos', { id: e.id, ...c }), oms = moverse(e)
  const borrar = async () => { await pon({ borrado: true }); ir('/entrenos', true); avisar('Quitado', 'Deshacer', () => pon({ borrado: false })) }
  const pasar = async (f) => { const antes = e.fecha; await pon({ fecha: f }); avisar(`Pasado ${alDia(f)}`, 'Deshacer', () => pon({ fecha: antes })) }
  return (
    <main class="pantalla aire">
      <Cabecera titulo={e.titulo || d.t} atras={() => volver('/entrenos')} dato={di(e.fecha, e.fecha.slice(0, 7) === hoy().slice(0, 7) ? 'dia' : 'corta')} />
      <div class="resumen"><Peso n={e.esfuerzo || 1} t={128} /><div><b class="grande">{num(kcalDe(e))}</b><span>kcal de más por moverte</span></div></div>
      {k ? <div class="junto poco"><Margen min={k.min} max={k.max} v={k.kcal} /><p class="gris">Entre {num(k.min)} y {num(k.max)}.{k.est && ' Este valor es más aproximado.'}</p></div> : <p class="gris">Falta tu peso para calcularlas.</p>}
      <div class="junto poco"><p><b>{e.tabla_min} minutos, {r.t.toLowerCase()}.</b> {r.d}</p>{e.km > 0 && <p>{distancia(d, e.km)}: {velocidad(d, e.km, e.tabla_min)}.</p>}
        <p class="gris">{entrena(e) ? 'Cuenta como un día de tu semana' : 'No gasta un día de tu semana'}{oms ? ` y suma ${num(oms)} minutos a los 150 de moverte` : ''}.</p></div>
      {e.nota && <p class="cita">«{e.nota}»</p>}
      <Dia f={e.fecha} alCambiar={pasar} d="¿Fue otro día? Cámbialo" />
      <div class="junto"><Boton tipo="borde" icono="lapiz" onClick={() => setCambia(true)}>Cambiarlo</Boton><Boton tipo="texto medio-c" onClick={borrar}>Quitarlo</Boton></div>
      <HojaDeporte e={e} abierta={cambia} alCerrar={() => setCambia(false)} />
    </main>)
}
