import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Cabecera, Campo, Fichas, Hoja, Icono, Proponer, ir } from '../piezas/basicas.jsx'
import { Chispa, Cifra, Espera } from '../piezas/marca.jsx'
import { avisar, guardar, guardarMedida, guardarRetrato, medidas, perfil, retratoDe, retratos } from '../lib/datos.js'
import { di, dias, enLetra, hace, hoy, iso, leerNum, mayus, minus, num } from '../lib/fechas.js'
import { encoger, fechaDe } from '../lib/foto.js'
import { LIMITES } from '../lib/medidas-leidas.js'
import { SacaFotos } from '../piezas/sacafotos.jsx'
import { MedidasDeFoto } from './medidasfoto.jsx'
import { CamaraGuiada } from './avance.jsx'
import { Dia, HojaDia, alDia } from '../piezas/dia.jsx'
import { Explica } from './cocina.jsx'

// ---------- Qué se mide ----------
// m: lo mínimo · a: la ampliada. El orden es el de la pantalla
export const MEDIDAS = [
  ['kg', 'Peso', 'kg', 'm'], ['grasa', 'Grasa', '%', 'm'], ['cintura', 'Cintura', 'cm', 'm'], ['pecho', 'Pecho', 'cm', 'm'], ['cadera', 'Cadera', 'cm', 'm'], ['brazo_i', 'Brazo izquierdo', 'cm', 'm'], ['brazo_d', 'Brazo derecho', 'cm', 'm'], ['muslo_i', 'Muslo izquierdo', 'cm', 'm'], ['muslo_d', 'Muslo derecho', 'cm', 'm'],
  ['cuello', 'Cuello', 'cm', 'a'], ['hombros', 'Hombros', 'cm', 'a'], ['antebrazo_i', 'Antebrazo izquierdo', 'cm', 'a'], ['antebrazo_d', 'Antebrazo derecho', 'cm', 'a'], ['gemelo_i', 'Gemelo izquierdo', 'cm', 'a'], ['gemelo_d', 'Gemelo derecho', 'cm', 'a'],
]
// En los campos, corto, para que cada lado vaya al lado del otro
export const corto = (t) => t.replace('izquierdo', 'izq.').replace('derecho', 'der.')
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
const PARTES = [['m', 'Lo mínimo'], ['a', 'Ampliada']], NIVEL = 'plan-medidas'
export function Medirse({ alAcabar, corta, foto, alCambiarTitulo }) {
  const [v, set] = useState({ fecha: hoy() }), [n, setN] = useState(corta ? 'c' : localStorage.getItem(NIVEL) === 'a' ? 'a' : 'm'), [mal, setMal] = useState(''), [deFoto, setDeFoto] = useState(!!foto)
  const p = (k) => (e) => { setMal(''); set({ ...v, [k]: e.currentTarget.value }) }, nivel = (x) => { setN(x); localStorage.setItem(NIVEL, x) }
  useEffect(() => { alCambiarTitulo?.(deFoto) }, [deFoto])
  const envia = async (e) => {
    e.preventDefault()
    const m = {}
    for (const [k, t] of MEDIDAS) { const x = leerNum(v[k]), [a, b] = LIMITES[k]; if (x === null) continue; if (x < a || x > b) return setMal(`Revisa ${minus(t)}: ${num(x, 1)} no me cuadra.`); m[k] = x }
    if (!Object.keys(m).length) return setMal('Pon al menos un dato.')
    const f = v.fecha || hoy(), ya = medidas.value.find((x) => x.fecha === f)
    await guardarMedida({ ...m, id: ya?.id ?? crypto.randomUUID(), fecha: f }); alAcabar(); avisar('Medidas guardadas')
  }
  if (deFoto) return <MedidasDeFoto alAcabar={alAcabar} aMano={() => { setDeFoto(false); if (n === 'c') setN('m') }} />
  const campo = ([k, t, u]) => <Campo key={k} t={`${corto(t)} (${u})`} clase={k === 'kg' && n !== 'c' ? 'entero' : ''}><input inputMode="decimal" aria-label={`${t} (${u})`} value={v[k] ?? ''} onInput={p(k)} placeholder={ultimo(k)} /></Campo>, caen = MEDIDAS.filter((m) => n === 'c' ? ['kg', 'cintura'].includes(m[0]) : m[3] === 'm')
  return (
    <form onSubmit={envia}>
      <Boton tipo="borde" icono="fototeca" onClick={() => setDeFoto(true)}>Traerlas de una foto</Boton>
      <Campo t="Día"><input type="date" max={hoy()} value={v.fecha} onInput={p('fecha')} /></Campo>
      {n !== 'c' && <Fichas etiqueta="Cuántas medidas" opciones={PARTES} valor={n} alCambiar={nivel} />}
      {n !== 'c' && <p class="nota">Rellena solo las que te hayas tomado. En gris, lo último que apuntaste.</p>}
      <div class="dos">{caen.map(campo)}</div>
      {n === 'a' && <><p class="nota">Con el cuello y la cintura te calculo la grasa con la cinta, que es más de fiar que la de la báscula.</p><div class="dos">{MEDIDAS.filter((m) => m[3] === 'a').map(campo)}</div></>}
      {n === 'c' && <Boton tipo="texto" onClick={() => setN('m')}>Más medidas</Boton>}
      {mal && <p class="mal" role="alert">{mal}</p>}
      <Boton type="submit">Guardar</Boton>
    </form>)
}
const ultimo = (k) => { const m = medidas.value.find((x) => x[k] != null); return m ? num(m[k], 1) : '' }

// ---------- Cuerpo ----------
const signo = (n, u, d = 1) => n === 0 ? 'Igual' : `${n > 0 ? '+' : '−'}${num(Math.abs(n), d)}${u === '%' ? ' %' : ` ${u}`}`
export function Cuerpo() {
  const [abre, setAbre] = useState(null), [deFoto, setDeFoto] = useState(false), [ve, setVe] = useState(null), [pq, setPq] = useState(false), m = medidas.value, p = perfil.value || {}
  const filas = [...MEDIDAS, ['contornos', 'Grasa con la cinta', '%', 'c']].map(([k, t, u, g]) => ({ k, t, u, g, s: serie(k) })).filter((x) => x.s.length)
  const kg = filas.find((x) => x.k === 'kg')?.s ?? [], dia = p.avisos?.medirse?.si ? ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][p.avisos.medirse.d] : null, dif = (s) => s.length > 1 ? Math.round((s.at(-1).v - s[0].v) * 10) / 10 : null
  const dk = dif(kg), sem = kg.length > 1 ? Math.round(dias(kg[0].fecha, kg.at(-1).fecha) / 7) : 0, bas = filas.find((x) => x.k === 'grasa')
  const grupos = [[dia ? `Cada ${dia}` : 'Lo mínimo', 'm'], ['Grasa con la cinta', 'c'], ['La ampliada', 'a']]
  return (<>
    {kg.length ? <><h1 class="solo-voz">Tu cuerpo</h1><Cifra n={num(kg.at(-1).v, 1)}>kg{dk !== null && <><br />{dk === 0 ? 'Igual que hace' : `${num(Math.abs(dk), 1)} ${dk < 0 ? 'menos' : 'más'} en`}<br />{sem <= 1 ? 'una semana' : `${enLetra(sem, true)} semanas`}</>}</Cifra></> : <Cabecera titulo="Tus medidas" />}
    {!m.length && <p>Pésate siempre igual: en ayunas y el mismo día de la semana. Con dos medidas te dibujo la línea.</p>}
    {kg.length > 1 && <Curva s={kg} u="kg" />}
    {kg.length > 1 && <Boton tipo="texto" onClick={() => setPq(true)}>¿Por qué sube y baja?</Boton>}<Explica k={pq ? 'sube' : null} alCerrar={() => setPq(false)} />
    <div class="junto poco"><Boton tipo={m.length ? 'tinta' : 'lleno'} icono="bascula" onClick={() => setAbre('mano')}>Apuntar mis medidas</Boton><Boton tipo="borde" icono="fototeca" onClick={() => setAbre('foto')}>Traerlas de una foto</Boton></div>
    {grupos.map(([t, g]) => { const l = filas.filter((x) => x.g === g); return l.length > 0 && <section key={g}><h2>{t}</h2>
      {g === 'c' && <p class="nota">Sale de tu cintura, tu cuello y tu altura.{bas ? ' Las básculas miden mal la grasa: fíate más de esta línea que del número de la tuya.' : ''}</p>}
      <ul class="filas">{l.map((x) => { const d = dif(x.s); return <li key={x.k}><button type="button" class="con-linea" onClick={() => setVe(x.k)}><span><b>{x.t}</b><small>{x.s.length > 1 ? `De ${num(x.s[0].v, 1)} a ${num(x.s.at(-1).v, 1)}` : mayus(hace(dias(x.s[0].fecha, hoy())))}</small></span><Chispa v={x.s.slice(-20).map((y) => y.v)} /><span class="dato">{num(x.s.at(-1).v, 1)} {x.u}{d !== null && <small>{d === 0 ? 'Igual' : `${d > 0 ? '+' : '−'}${num(Math.abs(d), 1)}`}</small>}</span></button></li> })}</ul></section> })}
    {!p.altura_cm && m.some((x) => x.cuello && x.cintura) && <Aviso icono="bascula" accion="Poner mi altura" hacer={() => ir('/yo')}>Con tu altura te calculo la grasa con la cinta, que es más de fiar que la de la báscula.</Aviso>}
    {kg.length > 0 && <Proponer />}
    <Hoja titulo={deFoto ? 'De una foto' : 'Tus medidas'} abierta={!!abre} alCerrar={() => setAbre(null)}>{abre && <Medirse key={abre} foto={abre === 'foto'} alCambiarTitulo={setDeFoto} alAcabar={() => setAbre(null)} />}</Hoja>
    <Hoja titulo={ve ? filas.find((x) => x.k === ve)?.t ?? '' : ''} abierta={!!ve} alCerrar={() => setVe(null)}>{ve && <Detalle k={ve} />}</Hoja>
  </>)
}
function Detalle({ k }) {
  const s = serie(k), u = porClave[k]?.[2] ?? '%', [todo, setTodo] = useState(false), [mueve, setMueve] = useState(null), l = [...s].reverse()
  // Si ese día hay más datos, el que se quita pasa a una fila suya, ya borrada: así sale en la papelera
  const quita = async (x) => {
    const m = medidas.value.find((y) => y.id === x.id), antes = m?.[k]
    if (!MEDIDAS.some(([q]) => q !== k && m?.[q] != null)) { await guardar('medidas', { id: x.id, borrado: true }); return avisar('Dato quitado', 'Deshacer', () => guardar('medidas', { id: x.id, borrado: false })) }
    const suelto = crypto.randomUUID(); await guardar('medidas', { id: suelto, fecha: m.fecha, [k]: antes, borrado: true }); await guardar('medidas', { id: x.id, [k]: null })
    avisar('Dato quitado', 'Deshacer', async () => { await guardar('medidas', { id: x.id, [k]: antes }); await guardar('medidas', { id: suelto, [k]: null }) })
  }
  // Se pasa todo lo que mediste ese día. Si el otro ya tenía medidas, se juntan, y nunca se pisa un dato
  const pasa = async (x, f) => {
    const m = medidas.value.find((y) => y.id === x.id), otro = medidas.value.find((y) => y.fecha === f && y.id !== m.id), suyas = MEDIDAS.map(([q]) => q).filter((q) => m[q] != null)
    if (otro && suyas.some((q) => otro[q] != null)) return avisar('Ese día ya tiene esos datos. Quita antes los que sobren.')
    if (!otro) { await guardarMedida({ id: m.id, fecha: f }); return avisar(`Pasado ${alDia(f)}`, 'Deshacer', () => guardarMedida({ id: m.id, fecha: x.fecha })) }
    const trae = Object.fromEntries(suyas.map((q) => [q, m[q]])), vuelve = Object.fromEntries(suyas.map((q) => [q, null]))
    await guardar('medidas', { id: m.id, ...vuelve, borrado: true }); await guardarMedida({ id: otro.id, ...trae })
    avisar(`Pasado ${alDia(f)}`, 'Deshacer', async () => { await guardar('medidas', { id: otro.id, ...vuelve }); await guardarMedida({ id: m.id, ...trae, borrado: false }) })
  }
  return (<>
    {s.length > 1 && <Curva s={s} u={u} />}
    <ul class="filas">{(todo ? l : l.slice(0, 8)).map((x, i, a) => { const ant = l[i + 1]; return <li key={x.id}><div><span><b>{mayus(di(x.fecha, 'corta'))}</b></span><span class="dato">{num(x.v, 1)} {u}{ant && <small>{signo(Math.round((x.v - ant.v) * 10) / 10, u)}</small>}</span>{k !== 'contornos' && medidas.value.find((m) => m.id === x.id)?.origen !== 'salud' && <button type="button" class="redondo" aria-label={`Cambiar el día del dato del ${di(x.fecha, 'corta')}`} onClick={() => setMueve(x)}><Icono n="lapiz" t={20} /></button>}{k !== 'contornos' && <button type="button" class="redondo" aria-label={`Quitar el dato del ${di(x.fecha, 'corta')}`} onClick={() => quita(x)}><Icono n="papelera" t={20} /></button>}</div></li> })}</ul>
    {l.length > 8 && !todo && <Boton tipo="texto" onClick={() => setTodo(true)}>Ver los {l.length}</Boton>}
    <HojaDia abierta={!!mueve} f={mueve?.fecha} alCambiar={(f) => pasa(mueve, f)} alCerrar={() => setMueve(null)} /></>)
}
// La línea del peso, con sus guías, y la tendencia en puntos: del primer día al último
export function Curva({ s, u }) {
  const W = 350, H = 210, v = s.map((x) => x.v), a = Math.min(...v), b = Math.max(...v), t = (f) => new Date(f).getTime(), t0 = t(s[0].fecha), t1 = t(s.at(-1).fecha)
  const paso = [.5, 1, 2, 5, 10, 20, 50].find((n) => (b - a) / n <= 3) ?? 100, guias = []; for (let n = Math.ceil((a - paso * .2) / paso) * paso; guias.length < 2 || guias.at(-1) <= b; n += paso) guias.push(n)
  const lo = Math.min(a, guias[0] ?? a) - (b - a || 1) * .12, hi = guias.at(-1), X = (x) => 12 + (t(x.fecha) - t0) / (t1 - t0 || 1) * (W - 70), Y = (n) => 20 + (hi - n) / (hi - lo) * (H - 50), p = s.map((x) => [X(x), Y(x.v)]), f = p.at(-1)
  return (
    <svg class="curva" viewBox={`0 0 ${W} ${H + 14}`} role="img" aria-label={`De ${num(v[0], 1)} a ${num(v.at(-1), 1)} ${u}, del ${di(s[0].fecha, 'corta')} al ${di(s.at(-1).fecha, 'corta')}`}>
      {guias.map((n) => <g key={n}><path d={`M0 ${Y(n).toFixed(1)}H${W - 44}`} class="s-acero" stroke-width="1.5" /><text x={W} y={Y(n) + 6} text-anchor="end" font-size="16" class="f-gris">{num(n, 1)}</text></g>)}
      <path d={`M${p[0].map((n) => n.toFixed(1)).join(' ')}L${f.map((n) => n.toFixed(1)).join(' ')}`} class="s-gris" stroke-width="2" stroke-dasharray="2 6" /><path class="trazo s-tinta" d={'M' + p.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L')} stroke-width="4" stroke-linejoin="round" stroke-linecap="round" />
      <circle cx={f[0]} cy={f[1]} r="9" class="f-tinta s-fondo" stroke-width="4" /><text x="12" y={H + 10} font-size="16" class="f-gris">{di(s[0].fecha, 'corta')}</text><text x={W - 58} y={H + 10} text-anchor="end" font-size="16" class="f-gris">{di(s.at(-1).fecha, 'corta')}</text>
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
  const [guia, setGuia] = useState(false), [saca, setSaca] = useState(null)
  const r = retratos.value, [sube, setSube] = useState(null), [ve, setVe] = useState(null), dd = [...new Set(r.map((x) => x.fecha))]
  const quita = async (x) => { setVe(null); await guardar('retratos', { id: x.id, borrado: true }); avisar('Foto quitada', 'Deshacer', () => guardar('retratos', { id: x.id, borrado: false })) }
  return (<>
    <Cabecera titulo={dd.length > 1 ? `${mayus(enLetra(dd.length, true))} semanas en fotos` : 'Tus fotos'} />
    {!r.length && <p>Elige de una vez todas las que ya tienes: las ordeno por la fecha en que las hiciste. Después, 3 cada semana: frente, perfil y espalda.</p>}
    {dd.length > 1 && <Comparar r={r} />}
    {navigator.mediaDevices?.getUserMedia && <Boton tipo="tinta" icono="camara" onClick={() => setGuia(true)}>Hacerlas con la silueta</Boton>}
    <BotonFoto varias tipo={r.length ? 'borde' : 'lleno'} icono="fototeca" alElegir={setSube}>Añadir fotos</BotonFoto>
    <p class="nota"><Icono n="candado" t={16} /> Solo las ves tú: están en tu espacio privado y no pasan por la IA.</p>
    {dd.map((f) => <section key={f} class="semana-fotos"><h3>{mayus(di(f, 'corta'))} <small>{junto(f)}</small></h3><div class="tres-fotos">{POSES.map(([p, t]) => { const x = r.filter((y) => y.fecha === f && y.pose === p); return x.length ? x.map((y) => <button type="button" key={y.id} onClick={() => setVe(y)}><Img id={y.id} mini alt={`${t}, ${di(f, 'corta')}`} /></button>) : <span key={p} class="sin-foto">{t}</span> })}</div><button type="button" class="enlace" aria-label={`Guardar en el móvil las fotos del ${di(f, 'corta')}`} onClick={() => setSaca(f)}><Icono n="bajar" t={20} />Guardar en el móvil</button></section>)}
    <Hoja titulo="La misma foto" abierta={guia} alCerrar={() => setGuia(false)}>{guia && <ConSilueta r={r} alAcabar={() => setGuia(false)} />}</Hoja>
    <Hoja titulo="A tu fototeca" abierta={!!saca} alCerrar={() => setSaca(null)}>{saca && <SacaFotos l={r.filter((x) => x.fecha === saca).map((x) => ({ k: x.id, fecha: x.fecha, nombre: x.pose, trae: () => retratoDe(x.id) }))} elegir />}</Hoja>
    <Hoja titulo={sube ? 'Revisa y guarda' : ''} abierta={!!sube} alCerrar={() => setSube(null)}>{sube && <Importar archivos={sube} alAcabar={() => setSube(null)} />}</Hoja>
    <Hoja titulo={ve ? `${mayus(ve.pose)}, ${di(ve.fecha, 'corta')}` : ''} abierta={!!ve} alCerrar={() => setVe(null)}>{ve && <><Img id={ve.id} alt={`${ve.pose}, ${di(ve.fecha, 'corta')}`} clase="entera" /><p class="nota">{junto(ve.fecha)}</p><Dia f={ve.fecha} d="El día de la foto" alCambiar={async (f) => { const antes = ve.fecha; await guardar('retratos', { id: ve.id, fecha: f }); setVe({ ...ve, fecha: f }); avisar(`Pasada ${alDia(f)}`, 'Deshacer', () => { guardar('retratos', { id: ve.id, fecha: antes }); setVe(null) }) }} /><SacaFotos key={ve.id} l={[{ k: ve.id, fecha: ve.fecha, nombre: ve.pose, trae: () => retratoDe(ve.id) }]} /><Boton tipo="texto" icono="papelera" onClick={() => quita(ve)}>Quitar esta foto</Boton></>}</Hoja>
  </>)
}
// Frente, perfil y espalda, con la silueta y tu última foto debajo. De aquí va a tu espacio privado, como las demás
function ConSilueta({ r, alAcabar }) {
  const [k, setK] = useState(0), [foto, setFoto] = useState(null), [mal, setMal] = useState(false), [van, setVan] = useState(false), [hechas, setHechas] = useState([]), [fin, setFin] = useState(false), [pose, nombre] = POSES[k], ultima = r.find((x) => x.pose === pose)
  useEffect(() => () => foto && URL.revokeObjectURL(foto.url), [foto])
  const sigue = (l = hechas) => { setFoto(null); if (k < 2) setK(k + 1); else if (l.length) setFin(true); else alAcabar() }
  const guarda = async () => { setVan(true); try { const { foto: mini } = await encoger(foto.b, 420, 0.72), g = await encoger(foto.b, 1600, 0.82); await guardarRetrato({ fecha: hoy(), pose, foto: g.foto, mini, ancho: g.ancho, alto: g.alto }); const l = [...hechas, { k: pose, fecha: hoy(), nombre: pose, trae: async () => foto.b }]; setHechas(l); avisar(`${nombre}, guardada`); sigue(l) } catch { avisar('No se ha podido guardar. Prueba otra vez.') } setVan(false) }
  if (fin) return <><p><b>Ya están en Aplomo.</b> Si también las quieres en tu fototeca, para subirlas a otro sitio, salen enteras, sin silueta ni marcas.</p><SacaFotos l={hechas} /><Boton tipo="borde" onClick={alAcabar}>Listo</Boton></>
  if (mal) return <><p>La cámara no se ha abierto. Puede que falte darle permiso: en el iPhone, Ajustes › Privacidad y seguridad › Cámara.</p><p>Mientras, hazlas con la cámara de siempre y añádelas desde aquí.</p><Boton onClick={alAcabar}>Entendido</Boton></>
  return (<>
    <p><b>{nombre}, {k + 1} de 3.</b> Apoya el móvil a la altura de la cintura y ponte dentro de la silueta. Misma distancia y misma luz que la última vez.</p>
    {foto ? <><div class="visor"><img src={foto.url} alt={`Tu foto de ${nombre.toLowerCase()}`} /></div><Boton disabled={van} onClick={guarda}>{van ? 'Guardando…' : 'Guardar'}</Boton><Boton tipo="borde" disabled={van} onClick={() => setFoto(null)}>Repetir</Boton></>
      : <CamaraGuiada key={pose} pose={pose} debajo={ultima && <Img id={ultima.id} alt="" clase="fantasma" />} alHacer={(b) => setFoto({ b, url: URL.createObjectURL(b) })} alFallar={() => setMal(true)} />}
    {!foto && <Boton tipo="texto" onClick={() => sigue()}>Saltar esta</Boton>}
    <p class="nota"><Icono n="candado" t={16} /> Se queda en tu espacio privado: la IA no la ve.</p></>)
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
  if (van) return <Espera><b>Guardando {Math.min(van, si.length)} de {si.length}…</b>No cierres la app.</Espera>
  return (<>
    <p>{!listo ? `Mirando ${l.length + mal} de ${archivos.length}…` : 'Toca una foto para cambiar su postura o dejarla fuera.'}</p>
    {mal > 0 && <p class="mal">{mal === 1 ? 'Una foto no se ha podido abrir.' : `${mal} fotos no se han podido abrir.`}</p>}
    {gs.map((g) => <section key={g} class="semana-fotos"><Campo t={g === '?' ? 'Estas no llevan fecha: ponla tú' : 'Fecha'}><input type="date" max={hoy()} value={g === '?' ? '' : g} onChange={(e) => { const f = e.currentTarget.value; if (f) setL(l.map((x) => (x.fecha ?? '?') === g ? { ...x, fecha: f } : x)) }} /></Campo>
      <div class="tres-fotos">{l.map((x, i) => (x.fecha ?? '?') === g && <button type="button" key={x.url} class={x.pose === 'no' ? 'fuera' : ''} onClick={() => setL(l.map((y, j) => j === i ? { ...y, pose: GIRO[y.pose] } : y))}><img src={x.url} alt="" /><b>{ROTULO[x.pose]}</b></button>)}</div></section>)}
    <Boton tipo="lleno" disabled={!listo || !si.length || !!sin} onClick={guarda}>{sin ? 'Falta la fecha de algunas' : `Guardar ${si.length === 1 ? '1 foto' : `${si.length} fotos`}`}</Boton></>)
}
