// Las medidas que ya tienes apuntadas en otro sitio, desde una foto. Se ven, se corrigen y solo entonces se guardan
import { useState } from 'preact/hooks'
import { Aviso, Boton, BotonFoto, Campo, Fichas, Icono } from '../piezas/basicas.jsx'
import { Espera } from '../piezas/marca.jsx'
import { avisar, guardar, guardarMedida, medidas } from '../lib/datos.js'
import { FALLOS, leeMedidas } from '../lib/cambios.js'
import { LIMITES, MINIMO, numero, paraGuardar, repasa } from '../lib/medidas-leidas.js'
import { prepararFoto } from '../lib/foto.js'
import { di, hoy, lista, mayus, minus, num } from '../lib/fechas.js'
import { MEDIDAS, corto } from './cuerpo.jsx'

const DE = () => Object.fromEntries(MEDIDAS.map(([k, t, u]) => [k, { t, u }])), MALAS = { ...FALLOS, es_cuerpo: 'Eso parece una foto tuya. Aquí solo van números.', no_se_lee: 'Ahí no veo ninguna medida. Prueba más cerca y sin reflejos.' }
const claveDe = (x) => x.que === 'peso' ? 'kg' : x.lado ? `${x.que}_${x.lado === 'izquierdo' ? 'i' : 'd'}` : LIMITES[x.que] ? x.que : null
export function MedidasDeFoto({ alAcabar, aMano }) {
  const [va, setVa] = useState(false), [mal, setMal] = useState(null), [r, setR] = useState(null)
  const lee = async (l) => {
    setMal(null); setVa(true)
    let f = []; try { for (const a of l.slice(0, 4)) f.push(await prepararFoto(a, 2000)) } catch { setVa(false); return setMal('Esa imagen no se puede abrir. Prueba con otra.') }
    const x = await leeMedidas(f).catch(() => ({ error: 'fallo' })); setVa(false)
    if (x.error) return setMal(MALAS[x.error] ?? MALAS.fallo)
    if (!repasa(x.r, medidas.value, hoy()).filas.length) return setMal(MALAS.no_se_lee)
    setR(x.r)
  }
  if (va) return <Espera><b>Leyendo tus medidas…</b><p>Tarda unos segundos. No cierres la app.</p></Espera>
  if (r) return <Repaso crudo={r} alAcabar={alAcabar} alRepetir={() => setR(null)} />
  return (<div class="junto">
    <p>Una captura de otra app, una nota o un papel. Pongo cada número en su sitio y lo ves antes de guardar.</p>
    {mal && <Aviso tono="ojo" icono="ojo">{mal}</Aviso>}
    <Aviso icono="ojo"><b>Solo números.</b> Si en la captura sale una foto de tu cuerpo, recórtala antes.</Aviso>
    <BotonFoto icono="fototeca" varias alElegir={lee}>Elegir la captura</BotonFoto>
    <BotonFoto camara tipo="borde" alElegir={(a) => lee([a])}>Hacer una foto</BotonFoto>
    <Boton tipo="texto medio-c" onClick={aMano}>Apuntarlas a mano</Boton>
    <p class="gris">Hasta cuatro a la vez. Las lee la IA y no se guardan.</p></div>)
}
function Repaso({ crudo, alAcabar, alRepetir }) {
  const [r, setR] = useState(crudo), [p, setP] = useState({}), [el, setEl] = useState({}), [mal, setMal] = useState(null), [van, setVan] = useState(false), nom = DE()
  const h = hoy(), { filas, otros, dudas } = repasa(r, medidas.value, h), diaDeUno = (d) => repasa({ dias: [d] }, [], h).filas[0]?.fecha
  const pon = (f, k, v) => { setMal(null); setP({ ...p, [`${f} ${k}`]: v }) }, elige = (f, k, v) => { setMal(null); setEl({ ...el, [`${f} ${k}`]: v }) }, puesto = (f, c) => p[`${f.fecha} ${c.k}`] ?? num(c.v, 1), elegido = (f, k) => el[`${f.fecha} ${k}`]
  const muda = (de, a) => {
    if (!a || a > h || a === de) return
    const pasa = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => k.startsWith(de) ? [a + k.slice(10), v] : [k, v]))
    setR({ ...r, dias: r.dias.map((d) => diaDeUno(d) === de ? { ...d, fecha: a } : d) }); setP(pasa(p)); setEl(Object.fromEntries(Object.entries(pasa(el)).filter(([k]) => !k.startsWith(a) || k.endsWith('?')))); setMal(null)
  }
  // Los huecos: lo que no cuadraba, para ponerlo a mano si quiere
  const huecos = (f) => f.fuera.map((x) => ({ ...x, k: claveDe(x) })).filter((x, i, l) => x.k && !f.campos.some((c) => c.k === x.k) && l.findIndex((y) => y.k === x.k) === i)
  const guarda = async () => {
    const l = []
    for (const f of filas) {
      const v = {}, ojo = (t) => `${filas.length > 1 ? `${mayus(di(f.fecha, 'corta'))}: ` : ''}${t}`
      for (const c of f.campos) { const t = puesto(f, c); if (!t.trim()) continue; if (c.tenia != null && !elegido(f, c.k)) return setMal(ojo(`dime qué dejo en ${minus(nom[c.k].t)}.`)); if (c.tenia != null && elegido(f, c.k) === 'no') continue; v[c.k] = t }
      for (const x of huecos(f)) { const t = p[`${f.fecha} ${x.k}`]; if (t?.trim()) v[x.k] = t }
      for (const [i, x] of f.sinLado.entries()) { const e = elegido(f, `${x.que}${i}?`); if (!e) return setMal(ojo(`dime de qué lado es ${x.que === 'pierna' ? 'la' : 'el'} ${x.que}.`)); if (e === 'no') continue; const k = `${x.que}_${e}`; if (v[k] != null) return setMal(ojo(`${minus(nom[k].t)} sale dos veces.`)); v[k] = num(x.v, 1) }
      for (const [k, t] of Object.entries(v)) { const n = numero(t), [a, b] = LIMITES[k]; if (n == null || n < a || n > b) return setMal(ojo(`revisa ${minus(nom[k].t)}: «${t}» no me cuadra.`)) }
      const m = paraGuardar(f, v, crypto.randomUUID()); if (m) l.push(m)
    }
    if (!l.length) return setMal('No queda nada que guardar.')
    setVan(true); const antes = l.map((m) => { const y = medidas.value.find((x) => x.id === m.id); return y ? { id: m.id, ...Object.fromEntries(Object.keys(m).filter((k) => k !== 'id').map((k) => [k, y[k] ?? null])) } : { id: m.id, borrado: true } })
    for (const m of l) await guardarMedida(m)
    alAcabar(); avisar(l.length > 1 ? `Medidas de ${l.length} días, guardadas` : 'Medidas guardadas', 'Deshacer', async () => { for (const m of antes) await (m.borrado ? guardar('medidas', m) : guardarMedida(m)) })
  }
  const faltan = filas.length === 1 ? MINIMO.filter((k) => !filas[0].campos.some((c) => c.k === k) && !huecos(filas[0]).some((x) => x.k === k) && !filas[0].sinLado.some((x) => k.startsWith(x.que))) : []
  return (<div class="junto repaso">
    <p>Esto es lo que he leído. Corrige lo que haga falta.</p>
    {dudas && <Aviso tono="ojo" icono="ojo">{dudas}</Aviso>}
    {filas.map((f) => <section key={f.fecha} class="junto poco">
      <Campo t="Día"><input type="date" max={h} value={f.fecha} onChange={(e) => muda(f.fecha, e.currentTarget.value)} /></Campo>
      {f.sinFecha && <p class="con-ojo"><Icono n="ojo" t={20} />No ponía la fecha: he puesto hoy.</p>}
      <div class="dos">{f.campos.map((c) => <div key={c.k} class={c.k === 'kg' || c.duda || c.tenia != null ? 'entero' : ''}><Campo t={`${corto(nom[c.k].t)} (${nom[c.k].u})`}><input inputMode="decimal" aria-label={`${nom[c.k].t} (${nom[c.k].u})`} value={puesto(f, c)} onInput={(e) => pon(f.fecha, c.k, e.currentTarget.value)} /></Campo>
        {c.duda && <p class="con-ojo"><Icono n="ojo" t={20} />{c.duda}</p>}
        {c.tenia != null && <Fichas etiqueta={`Qué dejo en ${minus(nom[c.k].t)}`} opciones={[['no', `Dejar ${num(c.tenia, 1)}`], ['si', 'Poner lo de la foto']]} valor={elegido(f, c.k)} alCambiar={(v) => elige(f.fecha, c.k, v)} />}</div>)}
        {huecos(f).map((x) => <div key={x.k} class="entero"><Campo t={`${corto(nom[x.k].t)} (${nom[x.k].u})`}><input inputMode="decimal" aria-label={`${nom[x.k].t} (${nom[x.k].u})`} value={p[`${f.fecha} ${x.k}`] ?? ''} onInput={(e) => pon(f.fecha, x.k, e.currentTarget.value)} /></Campo><p class="con-ojo"><Icono n="ojo" t={20} />Ponía «{x.pone}». {x.por}</p></div>)}</div>
      {f.sinLado.map((x, i) => <div key={i} class="junto poco"><p><b>{mayus(x.que)}, {num(x.v, 1)} cm.</b> No dice de qué lado.</p><Fichas etiqueta={`De qué lado es ${x.que}`} opciones={[['i', 'Izquierdo'], ['d', 'Derecho'], ['no', 'No ponerlo']]} valor={elegido(f, `${x.que}${i}?`)} alCambiar={(v) => elige(f.fecha, `${x.que}${i}?`, v)} /></div>)}
    </section>)}
    {faltan.length > 0 && faltan.length < 9 && <p class="gris">No salía: {lista(faltan.map((k) => minus(nom[k].t)))}.</p>}
    {otros.length > 0 && <p class="gris">También ponía {lista(otros)}, que aquí no tienen sitio.</p>}
    {mal && <p class="mal" role="alert">{mayus(mal)}</p>}
    <Boton disabled={van} onClick={guarda}>{filas.length > 1 ? `Guardar los ${filas.length} días` : 'Guardar'}</Boton>
    <Boton tipo="texto medio-c" onClick={alRepetir}>Probar con otra foto</Boton></div>)
}
