// La compra: lo de tu dieta para siete días, sumado, y lo que añadas tú. Lo que siempre tienes en casa no sale
import { useState } from 'preact/hooks'
import { Boton, Cabecera, Campo, Fila, Hoja, Icono, Interruptor } from '../piezas/basicas.jsx'
import { Marca } from '../piezas/marca.jsx'
import { anade, cadaSemana, coge, enCasa, enva, ponCasa, ponEnva, quita, reparte } from '../lib/compra.js'
import { avisar, guardarPerfil, perfil } from '../lib/datos.js'
import { envaseDe, tamano, vale } from '../lib/envases.js'
import { enLetra, leerNum, lista, mayus, minus } from '../lib/fechas.js'
import { PASILLOS, cogido, hace, laCompra, lleva, pasillo, ponCogido } from '../lib/mesa.js'

const suya = () => perfil.value?.compra, pon = (compra) => guardarPerfil({ compra })
export function Compra() {
  const l = laCompra(), [ya, setYa] = useState(cogido), [t, set] = useState(''), [cual, setCual] = useState(null), [casa, setCasa] = useState(false), [envases, setEnvases] = useState(false), c = suya(), r = reparte(l, c, pasillo, PASILLOS), si = (x) => x.tuyo ? x.si : ya.includes(x.k), n = r.todo.filter(si).length, este = cual && r.todo.find((x) => x.k === cual)
  const deDieta = (v) => { setYa(v); ponCogido(v) }, toca = (x) => x.tuyo ? pon(coge(c, x.k, !x.si)) : deDieta(si(x) ? ya.filter((k) => k !== x.k) : [...ya, x.k])
  const mete = (e) => {
    e.preventDefault(); const antes = c ?? null, a = anade(c, t); if (!a.nuevos.length && !a.habia.length) return avisar('Escribe qué te falta')
    if (a.llena) return avisar('Tu lista está llena: quita algo antes')
    set(''); if (!a.nuevos.length) return avisar(`Ya lo tenías: ${minus(lista(a.habia))}`); pon(a.c); avisar(a.nuevos.length === 1 ? `Añadido: ${minus(a.nuevos[0])}` : `${mayus(enLetra(a.nuevos.length, true))} cosas añadidas`, 'Deshacer', () => pon(antes))
  }
  const comparte = async () => { const s = r.partes.map(([t, xs]) => [t, xs.filter((x) => !si(x))]).filter((x) => x[1].length).map(([t, xs]) => `${t}\n${xs.map((x) => x.tuyo ? `- ${x.n}` : `- ${x.n}: ${lleva(x)}`).join('\n')}`).join('\n\n'); try { if (navigator.share) await navigator.share({ text: s }); else { await navigator.clipboard.writeText(s); avisar('Lista copiada') } } catch { /* cancelado */ } }
  const desmarca = () => { deDieta([]); if (r.todo.some((x) => x.tuyo && x.si)) pon(r.todo.filter((x) => x.tuyo && x.si).reduce((a, x) => coge(a, x.k, false), c)) }
  const borra = (x) => { const antes = c; pon(quita(c, x.k)); setCual(null); avisar(`Quitado: ${minus(x.n)}`, 'Deshacer', () => pon(antes)) }
  return (<main class="pantalla"><Cabecera titulo={r.todo.length && n === r.todo.length ? 'Todo en el carro' : 'La compra'} atras="/comida" dato={r.todo.length ? `${n} de ${r.todo.length}` : undefined} />
    <p>{l.length ? 'Siete días de tu dieta, sumados. Toca lo que ya tengas en casa o en el carro.' : 'Aquí sale sola la compra de tu dieta. Mientras, apunta lo que te falte.'}</p>
    <form class="con-enviar" onSubmit={mete}><Campo t="Añadir algo tuyo"><input value={t} onInput={(e) => set(e.currentTarget.value)} autocomplete="off" enterkeyhint="done" placeholder="Café, leche" /></Campo><Boton tipo="borde" type="submit">Añadir</Boton></form>
    {r.partes.map(([t, xs]) => <section key={t}><h2>{t}</h2><ul class="filas">{xs.map((x) => !x.tuyo ? <Fila key={x.k} antes={<Marca si={si(x)} />} signo={null} t={x.n} d={hace(x)} b={lleva(x)} etiqueta={`${x.n}, ${lleva(x)}${hace(x) ? `. ${hace(x)}` : ''}${si(x) ? ', cogido' : ''}`} hacer={() => toca(x)} />
      : <li key={x.k}><div><button type="button" class="marca" aria-label={`${x.n}, lo añadiste tú${x.si ? ', cogido' : ''}`} onClick={() => toca(x)}><Marca si={x.si} /><span><b>{x.n}</b><small>{x.cada ? 'Cada semana' : 'Lo añadiste tú'}</small></span></button><button type="button" class="redondo" aria-label={`Cambiar ${x.n}`} onClick={() => setCual(x.k)}><Icono n="lapiz" t={20} /></button></div></li>)}</ul></section>)}
    {l.length > 0 && <ul class="filas"><Fila icono="nevera" t="Siempre en casa" d={r.casa.length ? `${mayus(lista(r.casa.slice(0, 3).map((x) => minus(x.n))))}${r.casa.length > 3 ? ` y ${r.casa.length - 3} más` : ''}: no lo apunto` : 'Lo que nunca te falta, fuera de la lista'} hacer={() => setCasa(true)} />{deTus(l).length > 0 && <Fila icono="carro" t="Tamaño de tus envases" d="Para que la cuenta salga con lo que tú compras" hacer={() => setEnvases(true)} />}</ul>}
    {r.todo.length > 0 && <Boton icono="compartir" disabled={n === r.todo.length} onClick={comparte}>Compartir lo que falta</Boton>}
    {n > 0 && <Boton tipo="texto" onClick={desmarca}>Desmarcar todo</Boton>}
    <Hoja titulo={este?.n ?? ''} abierta={!!este} alCerrar={() => setCual(null)}>{este && <><ul class="filas"><li><div><span><b>Comprarlo cada semana</b><small>Vuelve a salir a los seis días de cogerlo</small></span><Interruptor si={este.cada} etiqueta={`Comprar ${este.n} cada semana`} hacer={() => pon(cadaSemana(c, este.k, !este.cada))} /></div></li></ul><Boton onClick={() => setCual(null)}>Listo</Boton><Boton tipo="texto" onClick={() => borra(este)}>Quitarlo de la lista</Boton></>}</Hoja>
    <Hoja titulo="Siempre en casa" abierta={casa} alCerrar={() => setCasa(false)}>{casa && <><p>Toca lo que nunca te falta. Deja de salir en la compra hasta que lo quites de aquí.</p><ul class="filas">{l.map((x) => { const e = enCasa(c, x.k); return <Fila key={x.k} antes={<Marca si={e} />} signo={null} t={x.n} etiqueta={`${x.n}${e ? ', siempre en casa' : ''}`} hacer={() => pon(ponCasa(c, x.k, !e))} /> })}</ul><Boton onClick={() => setCasa(false)}>Listo</Boton></>}</Hoja>
    <Hoja titulo="Tamaño de tus envases" abierta={envases} alCerrar={() => setEnvases(false)}>{envases && <Envases l={deTus(l)} alAcabar={() => setEnvases(false)} />}</Hoja>
  </main>)
}
// Los envases de lo que lleva tu dieta, sin repetir
const deTus = (l) => { const v = {}; for (const x of l) { const e = envaseDe(x.n); if (e) v[e.id] = e } return Object.values(v) }
const UNIDAD = { g: 'gramos', l: 'mililitros', u: 'unidades' }
function Envases({ l, alAcabar }) {
  const antes = enva(suya()), [v, set] = useState(() => Object.fromEntries(l.map((e) => [e.id, antes[e.id] ?? e.g]))), [mal, setMal] = useState(null)
  const guarda = (ev) => {
    ev.preventDefault(); const n = Object.fromEntries(l.map((e) => [e.id, leerNum(String(v[e.id]))])), no = l.find((e) => !vale(e, n[e.id]))
    if (no) return setMal(no.id)
    pon(ponEnva(suya(), { ...antes, ...Object.fromEntries(l.map((e) => [e.id, n[e.id] === e.g ? null : n[e.id]])) })); alAcabar(); avisar('Guardado')
  }
  return (<form onSubmit={guarda}><p>He puesto los más habituales. Si el tuyo es otro, cámbialo.</p>
    {l.map((e) => <Campo key={e.id} t={`${e.t} (${UNIDAD[e.unidad]})`} ayuda={mal === e.id ? `Revisa este número: lo habitual es ${tamano(e)}.` : undefined}><input inputMode="numeric" value={v[e.id]} aria-invalid={mal === e.id} onInput={(x) => { setMal(null); set({ ...v, [e.id]: x.currentTarget.value }) }} /></Campo>)}
    <Boton type="submit">Guardar</Boton></form>)
}
