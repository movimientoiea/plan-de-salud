import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Cabecera, Campo, Fichas, Hoja, Icono, ir } from '../piezas/basicas.jsx'
import { avisar, guardar, guardarMedida, guardarRetrato, medidas, perfil, retratoDe, retratos } from '../lib/datos.js'
import { di, dias, hace, hoy, iso, leerNum, mayus, num } from '../lib/fechas.js'
import { encoger, fechaDe } from '../lib/foto.js'

// ---------- Qué se mide ----------
// s: cada semana · r: en la revisión de cada 4 semanas · o: solo si quieres
export const MEDIDAS = [
  ['kg', 'Peso', 'kg', 's', 30, 300], ['cintura', 'Cintura', 'cm', 's', 30, 250],
  ['pecho', 'Pecho', 'cm', 'r', 30, 250], ['cadera', 'Cadera', 'cm', 'r', 30, 250], ['cuello', 'Cuello', 'cm', 'r', 20, 80], ['brazo_i', 'Brazo izquierdo', 'cm', 'r', 10, 90], ['muslo_i', 'Muslo izquierdo', 'cm', 'r', 20, 120], ['muslo_d', 'Muslo derecho', 'cm', 'r', 20, 120],
  ['grasa', 'Grasa de la báscula', '%', 'o', 2, 70], ['brazo_d', 'Brazo derecho', 'cm', 'o', 10, 90], ['antebrazo_i', 'Antebrazo izquierdo', 'cm', 'o', 10, 70], ['antebrazo_d', 'Antebrazo derecho', 'cm', 'o', 10, 70], ['gemelo_i', 'Gemelo izquierdo', 'cm', 'o', 15, 80], ['gemelo_d', 'Gemelo derecho', 'cm', 'o', 15, 80], ['hombros', 'Hombros', 'cm', 'o', 30, 250],
]
const porClave = Object.fromEntries(MEDIDAS.map((m) => [m[0], m]))
export const serie = (k) => k === 'contornos' ? contornos() : medidas.value.filter((m) => m[k] != null).map((m) => ({ id: m.id, fecha: m.fecha, v: Number(m[k]) })).reverse()
// Grasa con la cinta: fórmula de la Marina de EE. UU. (Hodgdon y Beckett, 1984), en centímetros.
export function grasaCinta(m, altura, sexo) {
  if (!altura || !m.cintura || !m.cuello) return null
  const l = Math.log10
  if (sexo === 'm') return m.cadera ? 495 / (1.29579 - 0.35004 * l(m.cintura + m.cadera - m.cuello) + 0.221 * l(altura)) - 450 : null
  return m.cintura > m.cuello ? 495 / (1.0324 - 0.19077 * l(m.cintura - m.cuello) + 0.15456 * l(altura)) - 450 : null
}
const contornos = () => medidas.value.map((m) => ({ id: m.id, fecha: m.fecha, v: grasaCinta({ cintura: Number(m.cintura), cuello: Number(m.cuello), cadera: Number(m.cadera) }, Number(perfil.value?.altura_cm), perfil.value?.sexo) })).filter((x) => x.v > 2 && x.v < 60).map((x) => ({ ...x, v: Math.round(x.v * 10) / 10 })).reverse()

// ---------- Apuntar ----------
export function Medirse({ alAcabar, corta }) {
  const ultimaRevision = medidas.value.find((m) => m.pecho || m.muslo_i || m.cuello), toca = !ultimaRevision || dias(ultimaRevision.fecha, hoy()) >= 25
  const [v, set] = useState({ fecha: hoy() }), [rev, setRev] = useState(!corta && toca), [mas, setMas] = useState(false), [mal, setMal] = useState('')
  const p = (k) => (e) => { setMal(''); set({ ...v, [k]: e.currentTarget.value }) }
  const envia = async (e) => {
    e.preventDefault()
    const m = {}
    for (const [k, t, , , a, b] of MEDIDAS) { const x = leerNum(v[k]); if (x === null) continue; if (x < a || x > b) return setMal(`Revisa ${t.toLowerCase()}: ${num(x, 1)} no me cuadra.`); m[k] = x }
    if (!Object.keys(m).length) return setMal('Pon al menos un dato.')
    const f = v.fecha || hoy(), ya = medidas.value.find((x) => x.fecha === f)
    await guardarMedida({ ...m, id: ya?.id ?? crypto.randomUUID(), fecha: f }); alAcabar(); avisar('Medidas guardadas')
  }
  const campo = ([k, t, u]) => <Campo key={k} t={`${t} (${u})`}><input inputMode="decimal" value={v[k] ?? ''} onInput={p(k)} placeholder={ultimo(k)} /></Campo>
  return (
    <form onSubmit={envia}>
      <Campo t="Día"><input type="date" max={hoy()} value={v.fecha} onInput={p('fecha')} /></Campo>
      <div class="dos">{MEDIDAS.filter((m) => m[3] === 's').map(campo)}</div>
      {rev ? <><p class="nota">La revisión de cada 4 semanas. En gris, lo último que apuntaste.</p><div class="dos">{MEDIDAS.filter((m) => m[3] === 'r').map(campo)}</div></> : <button type="button" class="enlace" onClick={() => setRev(true)}>Hacer la revisión completa</button>}
      {rev && (mas ? <div class="dos">{MEDIDAS.filter((m) => m[3] === 'o').map(campo)}</div> : <button type="button" class="enlace" onClick={() => setMas(true)}>Más medidas</button>)}
      {mal && <p class="mal" role="alert">{mal}</p>}
      <Boton type="submit">Guardar</Boton>
    </form>)
}
const ultimo = (k) => { const m = medidas.value.find((x) => x[k] != null); return m ? num(m[k], 1) : '' }

// ---------- Cuerpo ----------
const signo = (n, u, d = 1) => n === 0 ? 'Igual' : `${n > 0 ? '+' : '−'}${num(Math.abs(n), d)}${u === '%' ? ' %' : ` ${u}`}`
export function Cuerpo() {
  const [abre, setAbre] = useState(false), [ve, setVe] = useState(null), m = medidas.value, p = perfil.value || {}
  const filas = [...MEDIDAS, ['contornos', 'Grasa con la cinta', '%', 'c']].map(([k, t, u, g]) => ({ k, t, u, g, s: serie(k) })).filter((x) => x.s.length)
  const kg = filas.find((x) => x.k === 'kg')?.s ?? [], cin = filas.find((x) => x.k === 'cintura')?.s ?? [], dif = (s) => s.length > 1 ? Math.round((s.at(-1).v - s[0].v) * 10) / 10 : null
  const dk = dif(kg), dc = dif(cin), cinta = filas.find((x) => x.k === 'contornos'), bas = filas.find((x) => x.k === 'grasa')
  const grupos = [['Cada semana', 's'], ['Grasa con la cinta', 'c'], ['Cada 4 semanas', 'r'], ['Lo demás', 'o']]
  return (<>
    <Cabecera titulo={dk === null ? 'Tus medidas' : dk < 0 ? `Has bajado ${num(-dk, 1)} kg` : dk > 0 ? `Has subido ${num(dk, 1)} kg` : 'Pesas lo mismo'} />
    {!m.length ? <p>Pésate siempre igual: en ayunas y el mismo día de la semana. Con dos medidas te dibujo la línea.</p>
      : dk !== null && <p>Desde el {di(kg[0].fecha, 'corta')}, en {Math.round(dias(kg[0].fecha, kg.at(-1).fecha) / 7)} semanas{dc !== null && dc !== 0 ? `. La cintura, ${num(Math.abs(dc), 1)} cm ${dc < 0 ? 'menos' : 'más'}` : ''}.</p>}
    {kg.length > 1 && <Curva s={kg} u="kg" />}
    <Boton icono="bascula" onClick={() => setAbre(true)}>Apuntar medidas</Boton>
    {grupos.map(([t, g]) => { const l = filas.filter((x) => x.g === g); return l.length > 0 && <section key={g}><h2>{t}</h2>
      {g === 'c' && <p class="nota">Sale de tu cintura, tu cuello y tu altura.{bas ? ' Las básculas miden mal la grasa: fíate más de esta línea que del número de la tuya.' : ''}</p>}
      <ul class="filas">{l.map((x) => { const d = dif(x.s); return <li key={x.k}><button type="button" onClick={() => setVe(x.k)}><span><b>{x.t}</b><small>{x.s.length > 1 ? `De ${num(x.s[0].v, 1)} a ${num(x.s.at(-1).v, 1)}` : mayus(hace(dias(x.s[0].fecha, hoy())))}</small></span><Mini s={x.s} /><span class="dato">{num(x.s.at(-1).v, 1)} {x.u}{d !== null && <small>{signo(d, x.u)}</small>}</span></button></li> })}</ul></section> })}
    {!p.altura_cm && m.some((x) => x.cuello && x.cintura) && <Aviso icono="bascula" accion="Poner mi altura" hacer={() => ir('/yo')}>Con tu altura te calculo la grasa con la cinta, que es más de fiar que la de la báscula.</Aviso>}
    <Hoja titulo="Tus medidas de hoy" abierta={abre} alCerrar={() => setAbre(false)}><Medirse alAcabar={() => setAbre(false)} /></Hoja>
    <Hoja titulo={ve ? filas.find((x) => x.k === ve)?.t ?? '' : ''} abierta={!!ve} alCerrar={() => setVe(null)}>{ve && <Detalle k={ve} />}</Hoja>
  </>)
}
function Detalle({ k }) {
  const s = serie(k), u = porClave[k]?.[2] ?? '%', [todo, setTodo] = useState(false), l = [...s].reverse()
  const quita = async (x) => { const antes = medidas.value.find((m) => m.id === x.id)?.[k], otras = MEDIDAS.some(([q]) => q !== k && medidas.value.find((m) => m.id === x.id)?.[q] != null); await guardar('medidas', { id: x.id, [k]: null, borrado: !otras }); avisar('Dato quitado', 'Deshacer', () => guardar('medidas', { id: x.id, [k]: antes, borrado: false })) }
  return (<>
    {s.length > 1 && <Curva s={s} u={u} />}
    <ul class="filas">{(todo ? l : l.slice(0, 8)).map((x, i, a) => { const ant = l[i + 1]; return <li key={x.id}><div><span><b>{mayus(di(x.fecha, 'corta'))}</b></span><span class="dato">{num(x.v, 1)} {u}{ant && <small>{signo(Math.round((x.v - ant.v) * 10) / 10, u)}</small>}</span>{k !== 'contornos' && <button type="button" class="redondo" aria-label={`Quitar el dato del ${di(x.fecha, 'corta')}`} onClick={() => quita(x)}><Icono n="papelera" t={20} /></button>}</div></li> })}</ul>
    {l.length > 8 && !todo && <Boton tipo="texto" onClick={() => setTodo(true)}>Ver los {l.length}</Boton>}</>)
}
function Mini({ s }) {
  if (s.length < 2) return <span />
  const v = s.slice(-20).map((x) => x.v), a = Math.min(...v), b = Math.max(...v), W = 64, H = 26, xy = v.map((n, i) => [3 + i * (W - 6) / (v.length - 1), H - 4 - (b === a ? 0.5 : (n - a) / (b - a)) * (H - 8)])
  return <svg class="linea" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={'M' + xy.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L')} /><circle cx={xy.at(-1)[0]} cy={xy.at(-1)[1]} r="3" /></svg>
}
export function Curva({ s, u }) {
  const W = 340, H = 172, v = s.map((x) => x.v), a = Math.min(...v), b = Math.max(...v), m = (b - a || 1) * 0.12, t = (f) => new Date(f).getTime(), t0 = t(s[0].fecha), t1 = t(s.at(-1).fecha) || t0 + 1
  const X = (x) => 8 + (t(x.fecha) - t0) / (t1 - t0 || 1) * (W - 16), Y = (n) => 22 + (b + m - n) / (b - a + 2 * m || 1) * (H - 72), p = s.map((x) => [X(x), Y(x.v)]), f = p.at(-1), i = p[0]
  // La última cifra va donde no pise la línea: por encima de los puntos que tiene al lado o, si no cabe, por debajo
  const lado = p.filter((q) => q[0] > W - 88).map((q) => q[1]), alto = Math.min(...lado) - 11, yf = alto > 16 ? alto : Math.max(...lado) + 24
  return (
    <svg class="curva" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`De ${num(v[0], 1)} a ${num(v.at(-1), 1)} ${u}, del ${di(s[0].fecha, 'corta')} al ${di(s.at(-1).fecha, 'corta')}`}>
      <path class="eje" d={`M8 ${H - 22}H${W - 8}`} /><path class="trazo" d={'M' + p.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L')} />
      {p.map((q, n) => <circle key={n} cx={q[0]} cy={q[1]} r={n === p.length - 1 ? 5 : p.length > 24 ? 1.8 : 3} />)}
      <text x={i[0]} y={Math.max(14, i[1] - 10)} text-anchor="start">{num(v[0], 1)}</text><text class="ult" x={W - 8} y={yf} text-anchor="end">{num(v.at(-1), 1)} {u}</text>
      <text x="8" y={H - 5}>{di(s[0].fecha, 'corta')}</text><text x={W - 8} y={H - 5} text-anchor="end">{di(s.at(-1).fecha, 'corta')}</text>
    </svg>)
}

// ---------- Fotos ----------
const POSES = [['frente', 'Frente'], ['perfil', 'Perfil'], ['espalda', 'Espalda']]
function Img({ id, mini, alt, clase }) {
  const [u, set] = useState(null)
  useEffect(() => { let x, vivo = true; set(null); retratoDe(id, mini).then((b) => { if (b && vivo) set(x = URL.createObjectURL(b)) }).catch(() => {}); return () => { vivo = false; if (x) URL.revokeObjectURL(x) } }, [id, mini])
  return u ? <img src={u} alt={alt} class={clase} draggable={false} /> : <span class={`sin-foto ${clase || ''}`} role="img" aria-label={alt} />
}
const junto = (f) => { const c = (k) => medidas.value.filter((m) => m[k] != null).map((m) => [Math.abs(dias(m.fecha, f)), m[k]]).sort((a, b) => a[0] - b[0])[0], kg = c('kg'), ci = c('cintura'); return [kg?.[0] <= 6 && `${num(kg[1], 1)} kg`, ci?.[0] <= 6 && `cintura ${num(ci[1], 1)}`].filter(Boolean).join(', ') }
export function Fotos() {
  const r = retratos.value, [sube, setSube] = useState(null), [ve, setVe] = useState(null), dd = [...new Set(r.map((x) => x.fecha))]
  const quita = async (x) => { setVe(null); await guardar('retratos', { id: x.id, borrado: true }); avisar('Foto quitada', 'Deshacer', () => guardar('retratos', { id: x.id, borrado: false })) }
  return (<>
    <Cabecera titulo={dd.length > 1 ? `${dd.length} semanas en fotos` : 'Tus fotos'} />
    {!r.length && <p>Elige de una vez todas las que ya tienes: las ordeno por la fecha en que las hiciste. Después, 3 cada semana: frente, perfil y espalda.</p>}
    {dd.length > 1 && <Comparar r={r} />}
    <BotonFoto varias tipo={r.length ? 'lleno' : 'lleno rojo'} icono="fototeca" alElegir={setSube}>Añadir fotos</BotonFoto>
    <p class="nota"><Icono n="candado" t={16} /> Solo las ves tú: están en tu espacio privado y no pasan por la IA.</p>
    {dd.map((f) => <section key={f} class="semana-fotos"><h3>{mayus(di(f, 'corta'))} <small>{junto(f)}</small></h3><div class="tres-fotos">{POSES.map(([p, t]) => { const x = r.filter((y) => y.fecha === f && y.pose === p); return x.length ? x.map((y) => <button type="button" key={y.id} onClick={() => setVe(y)}><Img id={y.id} mini alt={`${t}, ${di(f, 'corta')}`} /></button>) : <span key={p} class="sin-foto">{t}</span> })}</div></section>)}
    <Hoja titulo={sube ? 'Revisa y guarda' : ''} abierta={!!sube} alCerrar={() => setSube(null)}>{sube && <Importar archivos={sube} alAcabar={() => setSube(null)} />}</Hoja>
    <Hoja titulo={ve ? `${mayus(ve.pose)}, ${di(ve.fecha, 'corta')}` : ''} abierta={!!ve} alCerrar={() => setVe(null)}>{ve && <><Img id={ve.id} alt={`${ve.pose}, ${di(ve.fecha, 'corta')}`} clase="entera" /><p class="nota">{junto(ve.fecha)}</p><Boton tipo="texto rojo" icono="papelera" onClick={() => quita(ve)}>Quitar esta foto</Boton></>}</Hoja>
  </>)
}
function Comparar({ r }) {
  const [pose, setPose] = useState(() => POSES.map((p) => p[0]).find((p) => new Set(r.filter((x) => x.pose === p).map((x) => x.fecha)).size > 1) ?? 'frente'), [x, setX] = useState(50), [par, setPar] = useState([null, null]), caja = useRef(), tira = useRef(false)
  const l = useMemo(() => r.filter((y) => y.pose === pose).sort((a, b) => a.fecha.localeCompare(b.fecha)), [r, pose]), a = l.find((y) => y.id === par[0]) ?? l[0], b = l.find((y) => y.id === par[1]) ?? l.at(-1)
  const mueve = (e) => { const q = caja.current.getBoundingClientRect(); setX(Math.max(0, Math.min(100, (e.clientX - q.left) / q.width * 100))) }
  const elige = (i) => (e) => setPar(i ? [par[0], e.currentTarget.value] : [e.currentTarget.value, par[1]])
  return (
    <section class="comparar"><Fichas etiqueta="Postura" opciones={POSES.filter(([p]) => r.some((y) => y.pose === p))} valor={pose} alCambiar={(p) => { setPose(p); setPar([null, null]) }} />
      {l.length > 1 ? <><div class="dos">{[a, b].map((y, i) => <Campo key={i} t={i ? 'Después' : 'Antes'}><select value={y.id} onChange={elige(i)}>{l.map((z) => <option key={z.id} value={z.id}>{di(z.fecha, 'corta')}</option>)}</select></Campo>)}</div>
        <div class="telon" ref={caja} role="slider" tabIndex={0} aria-label="Mover entre antes y después" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(x)} onKeyDown={(e) => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { e.preventDefault(); setX(Math.max(0, Math.min(100, x + d))) } }}
          onPointerDown={(e) => { tira.current = true; caja.current.setPointerCapture?.(e.pointerId); mueve(e) }} onPointerMove={(e) => tira.current && mueve(e)} onPointerUp={() => { tira.current = false }} onPointerCancel={() => { tira.current = false }}>
          <Img id={b.id} alt={`Después: ${di(b.fecha, 'corta')}`} /><div class="encima" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}><Img id={a.id} alt={`Antes: ${di(a.fecha, 'corta')}`} /></div><i class="corte" style={{ left: `${x}%` }} aria-hidden="true"><Icono n="mover" /></i></div>
        <p class="pie-foto"><span>{junto(a.fecha) || di(a.fecha, 'corta')}</span><span>{junto(b.fecha) || di(b.fecha, 'corta')}</span></p></> : <p class="nota">Necesito dos semanas con esta postura para compararlas.</p>}
    </section>)
}
const GIRO = { frente: 'perfil', perfil: 'espalda', espalda: 'no', no: 'frente' }, ROTULO = { frente: 'Frente', perfil: 'Perfil', espalda: 'Espalda', no: 'No añadir' }
function Importar({ archivos, alAcabar }) {
  const [l, setL] = useState([]), [van, setVan] = useState(0), [mal, setMal] = useState(0), vivo = useRef(true), urls = useRef([])
  useEffect(() => {
    (async () => {
      const sale = []
      for (const f of archivos) {
        if (!vivo.current) return
        try {
          const { foto: mini } = await encoger(f, 420, 0.72), exif = await fechaDe(f), m = iso(new Date(f.lastModified || Date.now()))
          const url = URL.createObjectURL(mini); urls.current.push(url); sale.push({ f, mini, url, fecha: exif ?? (m !== hoy() ? m : null), seguro: !!exif })
        } catch { setMal((n) => n + 1) }
        const veces = {}; setL(sale.map((x) => { const k = x.fecha ?? '?', n = veces[k] = (veces[k] ?? 0) + 1; return { ...x, pose: x.pose ?? POSES[(n - 1) % 3][0] } }))
      }
    })()
    return () => { vivo.current = false; urls.current.forEach((u) => URL.revokeObjectURL(u)) }
  }, [])
  const listo = l.length + mal === archivos.length, gs = [...new Set(l.map((x) => x.fecha ?? '?'))].sort((a, b) => a === '?' ? -1 : b === '?' ? 1 : a.localeCompare(b)), sin = l.filter((x) => !x.fecha && x.pose !== 'no').length, si = l.filter((x) => x.pose !== 'no')
  const guarda = async () => {
    setVan(1); let n = 0
    for (const x of si) { try { const g = await encoger(x.f, 1600, 0.82); await guardarRetrato({ fecha: x.fecha, pose: x.pose, foto: g.foto, mini: x.mini, ancho: g.ancho, alto: g.alto }) } catch { setMal((m) => m + 1) } setVan(++n + 1) }
    alAcabar(); avisar(`${n === 1 ? '1 foto guardada' : `${n} fotos guardadas`}`)
  }
  if (van) return <div class="leyendo" role="status"><p><b>Guardando {Math.min(van, si.length)} de {si.length}…</b> No cierres la app.</p></div>
  return (<>
    <p>{!listo ? `Mirando ${l.length + mal} de ${archivos.length}…` : 'Toca una foto para cambiar su postura o dejarla fuera.'}</p>
    {mal > 0 && <p class="mal">{mal === 1 ? 'Una foto no se ha podido abrir.' : `${mal} fotos no se han podido abrir.`}</p>}
    {gs.map((g) => <section key={g} class="semana-fotos"><Campo t={g === '?' ? 'Estas no llevan fecha: ponla tú' : 'Fecha'}><input type="date" max={hoy()} value={g === '?' ? '' : g} onChange={(e) => { const f = e.currentTarget.value; if (f) setL(l.map((x) => (x.fecha ?? '?') === g ? { ...x, fecha: f } : x)) }} /></Campo>
      <div class="tres-fotos">{l.map((x, i) => (x.fecha ?? '?') === g && <button type="button" key={x.url} class={x.pose === 'no' ? 'fuera' : ''} onClick={() => setL(l.map((y, j) => j === i ? { ...y, pose: GIRO[y.pose] } : y))}><img src={x.url} alt="" /><b>{ROTULO[x.pose]}</b></button>)}</div></section>)}
    <Boton tipo="lleno rojo" disabled={!listo || !si.length || !!sin} onClick={guarda}>{sin ? 'Falta la fecha de algunas' : `Guardar ${si.length === 1 ? '1 foto' : `${si.length} fotos`}`}</Boton></>)
}
