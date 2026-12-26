// «Añadir algo» a una comida, solo ese día: qué, cuánto y si va en vez de otra cosa
import { useMemo, useState } from 'preact/hooks'
import { Boton, Campo, Contador, Fila } from '../piezas/basicas.jsx'
import { EXTRAS, encuentra } from '../lib/alimentos.js'
import { mismo } from '../lib/calculo.js'
import { deEnvase, gramosDe, kcalDe, pasoDe, ponMas, ultimos } from '../lib/anade.js'
import { avisar, dias } from '../lib/datos.js'
import { leerNum, minus, num } from '../lib/fechas.js'
import { medida } from '../lib/medidas-caseras.js'
import { pesos } from '../lib/mesa.js'
import { limpio, propias } from './comida.jsx'

const minimo = (n) => minus(limpio(n)), conSigno = (k) => Math.abs(k) < 1 ? 'Las mismas calorías' : `${k > 0 ? '+' : '−'}${num(Math.abs(k))} kcal`
const cuanto = (x) => [`${num(x.gr)} g`, medida(x.n, x.gr, pesos())?.texto].filter(Boolean).join(', ')

export function AnadeAlgo({ c, alPoner, alFuera }) {
  const antes = useMemo(() => ultimos(dias.value), []), [t, setT] = useState(''), [x, setX] = useState(null), [envase, setEnvase] = useState(false)
  if (x) return <EnVezDe c={c} x={x} alCambiar={setX} alPoner={alPoner} alVolver={() => setX(null)} />
  if (envase) return <DelEnvase n={t} alSeguir={(y) => { setEnvase(false); setX(y) }} />
  const q = mismo(t.trim()), l = encuentra(t, 8), sueltos = q.length < 3 ? [] : EXTRAS.filter((e) => mismo(e.n).split(/[^a-z0-9ñ]+/).some((p) => p.length > 2 && (p.startsWith(q) || q.startsWith(p))) && !l.some((a) => mismo(a.n) === mismo(e.n)))
  return (<div class="junto">
    <Campo t="¿Qué te apetece?"><input value={t} onInput={(e) => setT(e.currentTarget.value)} autocomplete="off" placeholder="Escríbelo o díctalo" /></Campo>
    {!t.trim() && antes.length > 0 && <><h3>Lo último que añadiste</h3><ul class="filas">{antes.map((y) => <Fila key={y.n} t={limpio(y.n)} d={cuanto(y)} b={`${num(kcalDe(y))} kcal`} hacer={() => setX(y)} />)}</ul></>}
    {l.length > 0 && <ul class="filas">{l.map((a) => { const y = { n: a.n, gr: gramosDe(a, antes, pesos()) }; return <Fila key={a.n} t={a.n} d={cuanto(y)} b={`${num(kcalDe(y))} kcal`} hacer={() => setX(y)} /> })}</ul>}
    {sueltos.length > 0 && <ul class="filas">{sueltos.map((e) => <Fila key={e.n} t={e.n} d="Se apunta en «Me he salido»" hacer={alFuera} />)}</ul>}
    {q.length > 1 && !l.length && !sueltos.length && <p>No tengo «{t.trim()}» en mi tabla.</p>}
    <Boton tipo={q.length > 1 && !l.length && !sueltos.length ? 'lleno' : 'texto'} onClick={() => setEnvase(true)}>Poner los números del envase</Boton>
    <p class="nota">Solo en esta comida: tu dieta no cambia.</p></div>)
}
function EnVezDe({ c, x, alCambiar, alPoner, alVolver }) {
  const k = (i) => Math.round(propias(ponMas(c.al, x, i), c.o).kcal - propias(c.al, c.o).kcal), casero = medida(x.n, x.gr, pesos())?.texto
  const pon = (i) => alPoner(ponMas(c.al, x, i), i == null ? `${limpio(x.n)}, añadido.` : `${limpio(x.n)}, en vez de ${minimo(c.al[i].n)}.`)
  return (<div class="junto">
    <div class="contadores"><Contador etiqueta={limpio(x.n)} valor={x.gr} min={1} max={1500} paso={pasoDe(x.gr)} unidad="g" alCambiar={(gr) => alCambiar({ ...x, gr })} /></div>
    <p class="gris" aria-live="polite">{[casero, `${num(kcalDe(x))} kcal`].filter(Boolean).join(': ')}</p>
    <h3>¿En vez de algo?</h3>
    <ul class="filas"><Fila t="Además" d="Se suma a lo que ya hay" b={conSigno(k(null))} hacer={() => pon(null)} />
      {c.al.map((y, i) => <Fila key={i} t={`En vez de ${minimo(y.n)}`} d={`${num(y.gr)} g`} b={conSigno(k(i))} hacer={() => pon(i)} />)}</ul>
    <Boton tipo="texto" onClick={alVolver}>Elegir otra cosa</Boton></div>)
}
function DelEnvase({ n, alSeguir }) {
  const [v, setV] = useState({ n: n.trim(), kcal: '', p: '', gr: '' }), pon = (k) => (e) => setV({ ...v, [k]: e.currentTarget.value })
  const sigue = (e) => { e.preventDefault(); const r = deEnvase({ n: v.n, kcal: v.kcal.trim() ? leerNum(v.kcal) : NaN, p: v.p.trim() ? leerNum(v.p) ?? NaN : null, gr: leerNum(v.gr) }); if (r.mal) return avisar(r.mal); alSeguir(r.x) }
  return (<form class="alta" onSubmit={sigue}>
    <p>Cópialos de la etiqueta, de la columna «por 100 g».</p>
    <Campo t="Qué es"><input value={v.n} onInput={pon('n')} autocomplete="off" /></Campo>
    <Campo t="Calorías por 100 g"><input inputMode="decimal" value={v.kcal} onInput={pon('kcal')} /></Campo>
    <Campo t="Proteína por 100 g, si quieres"><input inputMode="decimal" value={v.p} onInput={pon('p')} /></Campo>
    <Campo t="Gramos que te comes"><input inputMode="numeric" value={v.gr} onInput={pon('gr')} /></Campo>
    <Boton type="submit">Seguir</Boton></form>)
}
// Lo que ya añadiste: su cantidad se cambia aquí
export function CuantoDe({ x, alGuardar }) {
  const [gr, setGr] = useState(x.gr)
  return (<div class="junto"><div class="contadores"><Contador etiqueta={limpio(x.n)} valor={gr} min={1} max={1500} paso={pasoDe(gr)} unidad="g" alCambiar={setGr} /></div>
    <p class="gris" aria-live="polite">{num(kcalDe({ ...x, gr }))} kcal</p><Boton disabled={gr === x.gr} onClick={() => alGuardar(gr)}>Guardar la cantidad</Boton></div>)
}
