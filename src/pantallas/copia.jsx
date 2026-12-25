// «Copia de seguridad»: crear la llave, ver la última y comprobar o recuperar una. La llave que abre solo se enseña una vez.
import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Campo, Fila, Hoja, Icono, ir } from '../piezas/basicas.jsx'
import { TARDE, copias, cuantoFalta, devolver, encenderCopia, laLlave, mirarCopia, parada, porDia, probarLlave, repasarCopias, ultima } from '../lib/copia.js'
import { avisar } from '../lib/datos.js'
import { cuando, di, iso, mayus, num } from '../lib/fechas.js'
import { DICE, mismaLlave, nuevaLlave } from '../lib/llave.js'

const peso = (b) => b < 1e6 ? `${num(Math.max(1, b / 1e3))} KB` : `${num(b / 1e6, 1)} MB`
const RED = 'No hay cobertura. Prueba otra vez en un momento.'
export function bajarArchivo(b, nombre) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
export const diceCopia = () => !laLlave() ? 'Cada domingo, en tu Google Drive y cerrada con llave' : parada() > TARDE ? `Llevo ${parada()} días sin poder hacerla` : ultima() ? `La última, ${cuando(iso(new Date(ultima().hecha)))}` : 'La primera sale el domingo'
// En Hoy: falta crear la llave, o lleva demasiado sin hacerse
export const LineaDeCopia = () => laLlave() ? null : <Fila href="#/yo/copia" t="Tu copia de seguridad" d="Falta crear tu llave: un minuto" />
export const copiaParada = () => parada() > TARDE ? { k: 'copia', t: 'Tu copia de seguridad se ha parado', d: `Llevo ${parada()} días sin poder hacerla`, v: <Aviso tono="ojo" icono="ojo" accion="Ver qué pasa" hacer={() => ir('/yo/copia')}>Llevo {parada()} días sin poder hacer tu copia de seguridad. Dímelo en el chat y lo arreglo.</Aviso> } : null

export function Copia() {
  const c = laLlave(), [nueva, setNueva] = useState(null), [abre, setAbre] = useState(false), [otra, setOtra] = useState(false), u = ultima(), tarde = parada() > TARDE, l = porDia().slice(0, 6)
  useEffect(() => { repasarCopias() }, [])
  const crear = async () => { setOtra(false); setNueva(await nuevaLlave()); scrollTo(0, 0) }
  const recuperar = <Hoja titulo="Abrir una copia" abierta={abre} alCerrar={() => setAbre(false)}>{abre && <Recuperar alAcabar={() => setAbre(false)} />}</Hoja>
  if (nueva) return <Guardarla k={nueva} alSalir={() => setNueva(null)} />
  if (!c) return (<main class="pantalla"><Cabecera titulo="Tu copia de seguridad" atras={() => ir('/yo')} />
    <p>Lo que apuntas vive en la nube de la app. Con esto, si un día esa nube falla, como mucho pierdes lo de esa semana: cada domingo guardo otra copia de todo, con tus fotos, en tu Google Drive.</p>
    <p>Va cerrada con una llave que solo tienes tú. Ni Google ni yo podemos abrirla.</p>
    <Boton icono="candado" onClick={crear}>Crear mi llave</Boton>
    <Boton tipo="texto" onClick={() => setAbre(true)}>Ya tengo una copia y quiero abrirla</Boton>{recuperar}</main>)
  return (<main class="pantalla"><Cabecera titulo={tarde ? `Llevo ${parada()} días sin copiar` : u ? `Última copia: ${cuando(iso(new Date(u.hecha)))}` : 'Encendida: la primera sale el domingo'} atras={() => ir('/yo')} />
    {tarde ? <Aviso tono="ojo" icono="ojo">Algo falla al guardarla en tu Drive. Tus datos siguen en la nube de la app. Mientras vuelve, guarda tú una copia en Yo, en «Descargar mis datos».</Aviso>
      : <p>Cada domingo de madrugada guardo en tu Google Drive todo lo que has apuntado y tus fotos nuevas. Va cerrado con tu llave.</p>}
    <Boton tipo="borde" onClick={() => setAbre(true)}>Comprobar o recuperar una copia</Boton>
    {l.length > 0 && <section><h2>Las que tienes</h2><ul class="filas">{l.map((d) => { const t = <><span><b>{mayus(di(d.f))}</b><small>{[d.datos && 'Lo apuntado', d.fotos && `${num(d.fotos)} ${d.fotos === 1 ? 'foto' : 'fotos'}`].filter(Boolean).join(' y ')}</small></span><span class="dato">{peso(d.bytes)}{d.enlace && <small class="enlace">Abrir</small>}</span></>; return <li key={d.f}>{d.enlace ? <a href={d.enlace} target="_blank" rel="noopener noreferrer">{t}</a> : <div>{t}</div>}</li> })}</ul></section>}
    <p class="nota">Tu llave está solo donde la guardaste. Si la pierdes, crea otra: vuelvo a copiarlo todo con la nueva.</p>
    <Boton tipo="texto" onClick={() => setOtra(true)}>Crear otra llave</Boton>{recuperar}
    <Hoja titulo="¿Crear otra llave?" abierta={otra} alCerrar={() => setOtra(false)}><p>Desde ahora las copias se cerrarán con la nueva. Las que ya tienes solo se abren con la de antes: no la borres.</p><Boton onClick={crear}>Crear otra</Boton></Hoja></main>)
}

// La llave se enseña una vez. No se enciende nada hasta que la pegas desde donde la has guardado
function Guardarla({ k, alSalir }) {
  const [t, setT] = useState(''), [mal, setMal] = useState(''), [va, setVa] = useState('')
  const copiar = async () => { try { await navigator.clipboard.writeText(k.llave); setMal(''); avisar('Llave copiada') } catch { setMal('No he podido copiarla. Mantén el dedo encima de la llave y elige Copiar.') } }
  const envia = async (e) => {
    e.preventDefault(); setMal('')
    try { if (!await mismaLlave(k.llave, t)) return setMal('Esa es otra llave. Pega la que acabo de darte.') } catch (x) { return setMal(DICE[x.que] ?? DICE.mal) }
    setVa('Encendiéndola…')
    try { await encenderCopia(k.pub) } catch { setVa(''); return setMal(RED) }
    setVa('Probando tu llave…')
    try { await probarLlave(t); avisar('Encendida. He hecho una copia y tu llave la abre.') } catch (x) { console.error('probar la llave', x?.message); avisar('Encendida, pero no he podido probarla. Cuando salga la primera, compruébala aquí.') }
    alSalir(); scrollTo(0, 0)
  }
  return (<main class="pantalla"><Cabecera titulo="Guarda tu llave" atras={alSalir} />
    <p>Es lo único que abre tus copias, y solo te la enseño ahora. Si la pierdes, nadie puede abrirlas.</p>
    <p class="llave" role="group" aria-label="Tu llave">{k.llave.split('-').map((x, i) => <span key={i}>{x}{i < 13 && <i>-</i>}</span>)}</p>
    <ol class="pasos">
      <li><Boton tipo="borde" onClick={copiar}>Copiar la llave</Boton></li>
      <li><p>Abre tu gestor de contraseñas, crea una entrada que se llame «Aplomo, copia» y pégala como contraseña.</p></li>
      <li><form onSubmit={envia}><Campo t="Cópiala de allí y pégala aquí" ayuda="Así sabemos los dos que está bien guardada."><textarea rows={3} value={t} onInput={(e) => { setMal(''); setT(e.currentTarget.value) }} autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} /></Campo>
        {mal && <p class="mal" role="alert"><Icono n="ojo" t={18} /> {mal}</p>}
        <Boton type="submit" disabled={!!va || !t.trim()}>{va || 'Comprobar y encender'}</Boton></form></li>
    </ol></main>)
}

const NOMBRES = { entrenos: ['entreno', 'entrenos'], medidas: ['medida', 'medidas'], dietas: ['dieta', 'dietas'], dias: ['día de comida', 'días de comida'], semanas: ['semana', 'semanas'], platos: ['plato', 'platos'], tablas: ['tabla guardada', 'tablas guardadas'], fotos: ['foto', 'fotos'] }
// Las fichas de las fotos del cuerpo solo se nombran si no hay nada más que contar: lo que se ve son las fotos
const cuenta = (o) => { const l = Object.entries(NOMBRES).filter(([t]) => o[t]).map(([t, [uno, varios]]) => `${num(o[t])} ${o[t] === 1 ? uno : varios}`); return l.length || !o.retratos ? l : [`la lista de tus fotos del cuerpo`] }
const sinMinis = (l) => l.filter((x) => !x.n.endsWith('-m.jpg')).length || l.length
const deCuando = (l) => { const d = [...new Set(l.map((h) => iso(new Date(h))))].map((f) => di(f, 'suelta')); return d.length === 1 ? `${l.length === 1 ? 'Es' : 'Son'} del ${d[0]}` : `Van del ${d[0]} al ${d.at(-1)}` }
const enFrase = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`
function Recuperar({ alAcabar }) {
  const [a, setA] = useState([]), [t, setT] = useState(''), [mal, setMal] = useState(''), [va, setVa] = useState(''), [r, setR] = useState(null)
  const envia = async (e) => {
    e.preventDefault(); setMal(''); setVa('Abriéndola…')
    try { setR(await mirarCopia(a, t)) } catch (x) { if (!x.que && x.message !== 'red') console.error('abrir copia', x); setMal(DICE[x.que] ?? RED) }
    setVa('')
  }
  const vuelve = async () => { setMal(''); setVa('Devolviendo…'); try { await devolver(r, t, (n, d) => setVa(`Devolviendo ${num(n)} de ${num(d)}…`)); avisar('Hecho: ya está todo en tu app'); alAcabar() } catch { setMal(`${RED} Lo que ya he devuelto se queda, y al repetirlo sigo por donde iba.`); try { setR(await mirarCopia(a, t)) } catch { setR(null) } } setVa('') }
  if (r) {
    const n = cuantoFalta(r), dentro = cuenta({ ...r.hay, fotos: sinMinis(r.fotos) }), falta = cuenta({ ...Object.fromEntries(Object.entries(r.falta).map(([k, l]) => [k, l.length])), fotos: sinMinis(r.faltanFotos) })
    return (<>
      <p class="nota hecho"><Icono n="bien" t={22} /> {r.hechas.length === 1 ? 'Se abre bien' : 'Se abren bien'}. {deCuando(r.hechas)}.</p>
      <p>{r.hechas.length === 1 ? 'Lleva' : 'Llevan'} {enFrase(dentro) || 'solo tu perfil'}.</p>
      {n ? <><p><b>{falta.length === 1 && /^(1|la) /.test(falta[0]) ? 'Te falta' : 'Te faltan'} {enFrase(falta)}.</b> Puedo devolverlo a tu app. Lo que tienes ahora no cambia.</p>{mal && <p class="mal" role="alert">{mal}</p>}<Boton disabled={!!va} onClick={vuelve}>{va || 'Devolver lo que falta'}</Boton></>
        : <p><b>No te falta nada:</b> todo esto ya está en tu app.</p>}
      {r.zip && <><Boton tipo={n ? 'texto' : 'borde'} disabled={!!va} onClick={() => bajarArchivo(new Blob([r.zip.zip], { type: 'application/zip' }), r.zip.nombre.replace(/(\.copia)?$/, '.zip'))}>Guardar lo de dentro en un archivo</Boton>
        <p class="nota">Ese archivo va sin llave: quien lo tenga puede verlo todo.</p></>}</>)
  }
  return (<form onSubmit={envia}>
    <label class="boton borde"><span>{a.length ? a.length === 1 ? a[0].name : `${a.length} archivos elegidos` : 'Elegir la copia'}</span><input type="file" multiple onChange={(e) => { const l = [...(e.currentTarget.files || [])]; if (l.length) { setA(l); setMal('') } }} /></label>
    <p class="nota">En Drive, dentro de «Copias de seguridad (Claude)». Acaban en «.copia», y puedes elegir varias.</p>
    <Campo t="Tu llave"><textarea rows={3} value={t} onInput={(e) => { setMal(''); setT(e.currentTarget.value) }} autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} /></Campo>
    {mal && <p class="mal" role="alert"><Icono n="ojo" t={18} /> {mal}</p>}
    <Boton type="submit" disabled={!!va || !a.length || !t.trim()}>{va || 'Abrirla'}</Boton></form>)
}
