import { SacaFotos } from '../piezas/sacafotos.jsx'
import { useEffect, useState } from 'preact/hooks'
import { minutosPrevistos } from '../lib/plan.js'
import { Aviso, Boton, BotonFoto, Cabecera, Campo, Contador, Fichas, Fila, Hoja, Icono, ir, useReloj, volver } from '../piezas/basicas.jsx'
import { EsferaEsfuerzo, Espera, Marca, Margen, Peso } from '../piezas/marca.jsx'
import { Descanso, HojaDescanso, HojaOtro, estaSerie, Choques, Elige, Pizarra, cambiaEn, elQueToca, hecho } from '../piezas/pizarra.jsx'
import { DE_TABLA, ESFUERZO, TIPOS, calorias, ejercicios, kcalDe } from '../lib/calculo.js'
import { avisar, cambiarFoto, cerrarEntreno, fotoDe, guardar, hechos, nuevoEntreno, pedirIA, pensando, perfil, primeraBajada, releer, toast, todos } from '../lib/datos.js'
import { RAYA, propuesta, seriesDe } from '../lib/fuerza.js'
import { aPorMarca, comoLlega } from '../lib/entrenador.js'
import { fiestaDe } from '../lib/fiestas.js'
import { ocupa } from '../lib/frente.js'
import { cuando, di, dias as entre, enLetra, hoy, leerNum, lista, mayus, minus, num } from '../lib/fechas.js'
import { llevaPeso, porElegir } from '../lib/tabla.js'
import { aMedio, antesEste, apunta, cierra, descansa, porSeries, primero, sigue, useDescanso, useLuz } from '../lib/series.js'
import { comoVa } from '../lib/refuerzo.js'
import { prepararFoto } from '../lib/foto.js'
import { ComoVa } from '../piezas/refuerzo.jsx'
import { Dia, alDia } from '../piezas/dia.jsx'
import { TrasEntrenar } from '../piezas/consejos.jsx'
import { FichaPaseo } from './paseo.jsx'
import { FichaDeporte } from './deporte.jsx'
import { DibujosDeLaTabla } from '../piezas/dibujo.jsx'
import { HojaReloj, Reloj } from '../piezas/reloj.jsx'
import { deEste, quitar as quitarReloj, relojDe, salio, ultimaVez } from '../lib/reloj.js'
import { paraOtraVez } from '../lib/tablas.js'
import { GuardarTabla, conReloj } from './tablas.jsx'

export const FALLOS = {
  no_se_lee: 'No he encontrado un entreno en la foto.', sin_clave: 'Falta la clave de la IA. En cuanto esté puesta, lo leo solo.', clave_mala: 'La clave de la IA no vale: hay que poner otra.',
  sin_saldo: 'Se ha acabado el crédito de la IA de este mes.', tope: 'Has llegado a tu tope de gasto de este mes.', ocupada: 'La IA está saturada ahora mismo. Prueba en un minuto.', sin_foto: 'La foto no ha llegado a subirse.', reserva: 'Lo que queda de la IA este mes lo guardo para leer tus fotos.', fallo: 'Algo ha fallado al leerlo.',
}
export function Entreno({ id }) {
  const e = todos.value.find((x) => x.id === id && !x.borrado)
  if (!e) return <main class="pantalla"><Cabecera titulo={primeraBajada.value ? 'Este entreno ya no está' : 'Buscando tu entreno…'} atras="/entrenos" /></main>
  return e.tipo === 'andar' ? <FichaPaseo e={e} /> : e.tipo === 'deporte' ? <FichaDeporte e={e} /> : e.fase === 'hecho' ? <Ficha e={e} /> : <Sesion e={e} />
}

// Cambiarlo de día no vuelve a gastar IA: el análisis habla de lo que hiciste, no de cuándo
const pasar = async (e, f) => { const antes = e.fecha; await guardar('entrenos', { id: e.id, fecha: f }); avisar(`Pasado ${alDia(f)}`, 'Deshacer', () => guardar('entrenos', { id: e.id, fecha: antes })) }
// ---------- La foto ----------
function Foto({ e }) {
  const [url, setUrl] = useState(null), [grande, setGrande] = useState(false)
  useEffect(() => { let u; fotoDe(e).then((b) => { if (b) setUrl(u = URL.createObjectURL(b)) }).catch(() => {}); return () => u && URL.revokeObjectURL(u) }, [e.id, e.tiene_foto])
  if (!e.tiene_foto || !url) return null
  return (<>
    <button type="button" class="foto" onClick={() => setGrande(true)} aria-label="Ver la foto en grande"><img src={url} alt="Foto de tu tabla" /></button>
    <Hoja titulo="La foto de tu tabla" abierta={grande} alCerrar={() => setGrande(false)}><img class="entera" src={url} alt="Foto de tu tabla" />{grande && <SacaFotos l={[{ k: e.id, fecha: e.fecha, nombre: 'tabla', trae: () => fotoDe(e) }]} />}</Hoja></>)
}
function Lectura({ e }) {
  const otra = async (f) => { try { await cambiarFoto(e.id, await prepararFoto(f)) } catch { avisar('Esa imagen no se puede abrir. Prueba con otra foto.') } }
  if (pensando(e, 'lectura')) return !navigator.onLine
    ? <Aviso icono="nube">Sin cobertura. Tu {e.tiene_foto ? 'foto' : 'tabla'} está guardada y la leo en cuanto vuelva.</Aviso>
    : <Espera><b>Leyendo tu tabla…</b>Puedes ir calentando: sigo aunque bloquees el móvil.</Espera>
  if (e.lectura_estado === 'error' || e.lectura_estado === 'leyendo') return (
    <Aviso tono="ojo" icono="ojo">{e.lectura_estado === 'leyendo' ? 'Está tardando demasiado.' : FALLOS[e.lectura_error] ?? FALLOS.fallo} {e.lectura_error === 'no_se_lee' && e.lectura?.dudas}
      <span class="dos"><Boton tipo="borde" onClick={() => pedirIA('leer', e.id)}>Leer otra vez</Boton>{e.tiene_foto && <BotonFoto tipo="borde" icono={null} camara alElegir={otra}>Otra foto</BotonFoto>}</span></Aviso>)
  if (e.leida && e.lectura?.dudas && e.fase !== 'hecho') return <Aviso icono="ojo">{e.lectura.dudas}</Aviso>
  return null
}

// ---------- Mientras entrenas ----------
const crono = (desde) => { const s = Math.max(0, Math.floor((Date.now() - new Date(desde)) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, d = (x) => String(x).padStart(2, '0'); return h ? `${h}:${d(m)}:${d(s % 60)}` : `${d(m)}:${d(s % 60)}` }
// ---------- Qué probar hoy ----------
// Antes de calentar, los kilos de hoy según lo que te guardaste la última vez, y las series que llevas de cada músculo
// Un día flojo, la misma tabla con una serie menos y sin subir. Nunca menos de dos series, y lo que ya era corto se queda igual
const menos = (x) => x.series > 2 ? { ...x, series: x.series - 1, de_tabla: x.series } : x
function Probar({ e, l }) {
  const s = seriesDe(hechos.value, e, { cuidado: perfil.value?.cuidado }), nuevos = ejercicios(e).filter((x) => llevaPeso(x) && !porElegir(x) && !l.some((y) => y.x.k === x.k)), tope = Math.max(14, ...s.lista.map((x) => x.n))
  return (<>
    <section class="probar"><h2 class="titular">Qué probar hoy</h2>
      <ul>{l.map(({ x, p }) => <li key={x.k}><span><b>{x.nombre}{x.series && x.reps ? <i> {x.series}×{x.reps}</i> : ''}</b><small>{p.por}</small></span><span class="de" aria-label={`Antes, ${num(p.antes, 2)} kilos`}>{num(p.antes, 2)}</span><Icono n="sigue" t={20} /><b class="a" aria-label={`Hoy, ${num(p.kg, 2)} kilos`}>{num(p.kg, 2)} kg</b></li>)}</ul>
      {nuevos.length > 0 && <p class="gris">Sin kilos de otras veces: {lista(nuevos.map((x) => minus(x.nombre)))}.</p>}
      <p class="gris">Sale del esfuerzo que pusiste la última vez. Si algo te duele, para: mandan tu médico o tu fisio.</p></section>
    {s.lista.length > 0 && <section><div class="junto poco"><h2>Tus series, con las de hoy</h2><p class="gris">Los últimos siete días. La raya son diez por músculo.</p></div>
      <ul class="series">{s.lista.map((x) => <li key={x.grupo}><span>{mayus(x.grupo)}</span><span class="barra" aria-hidden="true"><i style={{ width: `${x.n / tope * 100}%` }} /><u style={{ left: `${RAYA / tope * 100}%` }} /></span><b>{x.n}</b></li>)}</ul>
      {s.corto && <p>Se {s.corto.grupo === 'hombros' ? 'quedan cortos los' : s.corto.grupo === 'espalda' ? 'queda corta la' : 'queda corto el'} {s.corto.grupo}. La próxima vez, {s.corto.mas === 1 ? 'una serie' : `${enLetra(s.corto.mas, true)} series`} más.</p>}</section>}
  </>)
}
function Sesion({ e }) {
  useReloj()
  const [corrige, setCorrige] = useState(false), [cuanto, setCuanto] = useState(false), [otro, setOtro] = useState(false), pon = (c) => guardar('entrenos', { id: e.id, ...c }), ahora = () => new Date().toISOString()
  const hay = (e.bloques || []).some((b) => b.ejercicios.length), espera = pensando(e, 'lectura'), tabla = e.fase === 'tabla', elegido = tabla && primero.value?.id === e.id ? ejercicios(e).find((x) => x.k === primero.value.k && !x.hecho) : null, toca = elegido ?? elQueToca(e), cerrar = () => ir(`/entreno/${e.id}/cerrar`)
  // El bloque de ahora y su reloj. Cada minuto, por rondas o por tiempo se hace todo seguido: se marca el bloque entero
  const [conf, setConf] = useState(false), nb = tabla && toca ? e.bloques.findIndex((b) => b.ejercicios.some((x) => x.k === toca.k)) : -1, bl = e.bloques?.[nb], c = nb < 0 ? null : relojDe(bl), rid = `${e.id}-${nb}`, corre = c && deEste(rid), entero = !!c && !bl.ejercicios.some(porElegir) && (c.tipo !== 'super' || !!corre?.fin)
  const bloqueHecho = () => { const s = salio(corre), eran = e.bloques; quitarReloj(rid); pon({ bloques: e.bloques.map((b, i) => i === nb ? { ...b, ...(s ? { salio: s } : {}), ejercicios: b.ejercicios.map((x) => ({ ...x, hecho: true })) } : b) }); avisar('Bloque hecho', 'Deshacer', () => pon({ bloques: eran })) }
  // Con algo leído a medias, primero se corrige la tabla
  const pasado = e.fase === 'borrador' && e.fecha < hoy(), prueba = e.fase === 'borrador' && !pasado && !espera && !ejercicios(e).some((x) => x.dudoso || porElegir(x)) ? ejercicios(e).map((x) => ({ x, p: propuesta(hechos.value, x, { cuidado: perfil.value?.cuidado, id: e.id }) })).filter((y) => y.p) : []
  // Lo que se mira antes de empezar: cómo va lo que cuidas y lo que choca
  const antes = !pasado && !tabla, va = antes ? comoVa(hechos.value, perfil.value?.cuidado, { id: e.id }) : [], hinchadas = va.filter((x) => x.hoy === 'hinchada').map((x) => x.zona)
  // La dosis de hoy: solo antes de empezar y con la tabla de hoy. Los ejercicios los manda tu tabla
  const llega = e.fase === 'borrador' && e.fecha === hoy() && hay && !espera && !ejercicios(e).some((x) => x.dudoso || porElegir(x)) ? comoLlega() : null, flojo = llega?.como === 'flojo' && (ejercicios(e).some((x) => x.series > 2) || prueba.some((y) => y.p.kg > y.p.antes)), marca = llega?.como === 'fresco' && prueba.length > 0 && !ocupa() && !fiestaDe(hoy()) ? aPorMarca(prueba.map((y) => y.x), e.id) : null
  const deHoy = flojo ? prueba.map(({ x, p }) => ({ x: menos(x), p: p.kg > p.antes ? { ...p, kg: p.antes, por: 'Igual: hoy, sin subir' } : p })) : marca ? prueba.map((y) => y.x.k === marca.x.k ? { ...y, p: { ...y.p, por: 'Hoy, a por marca' } } : y) : prueba
  // Serie a serie, si el bloque no lleva reloj: un toque apunta los kilos y las repeticiones que ves, y empieza el descanso
  const serie = toca && !c && !porElegir(toca) && porSeries(toca), van = toca?.hechas?.length ?? 0, pausa = useDescanso(e.id); useLuz(tabla)
  const serieHecha = () => {
    const s = estaSerie(toca, e.id), cambio = apunta(toca, s), eran = e.bloques, bloques = cambiaEn(eran, toca.k, cambio), queda = bloques.some((b) => b.ejercicios.some((x) => !x.hecho))
    pon({ bloques }); if (queda) descansa(e.id); else sigue()
    if (cambio.hecho) { antesEste(null); avisar(hecho(toca.nombre), 'Deshacer', () => { sigue(); pon({ bloques: eran }) }) }
  }
  const pendientes = tabla ? ejercicios(e).filter((x) => !x.hecho && !porElegir(x)) : []
  const cambia = (bloques, dicho) => { const eran = e.bloques; pon({ bloques }); avisar(dicho, 'Deshacer', () => pon({ bloques: eran })) }
  const empieza = (l = prueba, corta = false) => pon({ fase: 'calentando', empezado: ahora(), bloques: (e.bloques || []).map((b) => ({ ...b, ejercicios: b.ejercicios.map((y) => { const x = corta ? menos(y) : y, p = l.find((z) => z.x.k === x.k)?.p; return p && p.kg !== x.kg ? { ...x, kg: p.kg, puesto: true } : x }) })) })
  const quitar = async () => { await pon({ borrado: true }); ir('/hoy', true); avisar('Entreno quitado', 'Deshacer', () => pon({ borrado: false })) }
  const calienta = e.fase !== 'borrador' && <div class="fila-e"><Marca si={tabla} /><span class="nombre">Calentamiento</span><b class="kg">{tabla ? `${Math.max(0, Math.min(60, Math.round((new Date(e.tabla_desde) - new Date(e.empezado)) / 60000)))} min` : ''}</b></div>
  return (
    <main class="pantalla con-pie">
      <Cabecera titulo={e.titulo || (e.fecha === hoy() ? 'Tu tabla de hoy' : `Tu tabla ${cuando(e.fecha).replace(/^el /, 'del ')}`)} atras={() => ir('/hoy')}><Foto e={e} /></Cabecera>
      {e.fase === 'borrador' && <Dia f={e.fecha} alCambiar={(f) => pasar(e, f)} d="El día del entreno" />}
      <Lectura e={e} />
      {antes && <ComoVa l={va} alResponder={(x, respuesta) => { const habia = x.respuesta ?? null; guardar('entrenos', { id: x.id, respuesta }); avisar('Apuntado', 'Deshacer', () => guardar('entrenos', { id: x.id, respuesta: habia })) }} />}
      {antes && !espera && <Choques e={e} hinchadas={hinchadas} alCambiar={cambia} />}
      {flojo && <Aviso icono="luna"><b>Hoy, un punto menos.</b> {llega.dice}. Misma tabla y mismos kilos, con una serie menos donde hay tres o más.</Aviso>}
      {marca && <Aviso icono="pulso"><b>Hoy, a por marca.</b> {llega.dice} y has dormido bien. Ve a por ella en {minus(marca.x.nombre)}: {num(marca.p.kg, 2)} kilos. Si la primera serie no sale limpia, vuelve a {num(marca.p.antes, 2)}.</Aviso>}
      {prueba.length > 0 && <Probar e={e} l={deHoy} />}
      {(hay || !espera) && <Pizarra e={e} sin={prueba.length > 0} ahora={entero ? null : toca?.k} antes={calienta} reloj={c ? (b, i) => i === nb && <Reloj id={rid} c={corre?.c ?? c} ultima={ultimaVez(hechos.value, b, c, e.id)} alCambiar={() => setConf(true)} /> : null} hoja={corrige} alCerrarHoja={() => setCorrige(false)} alCambiar={(bloques) => pon({ bloques })} />}
      {hay && !espera && !tabla && <DibujosDeLaTabla e={e} />}
      <div class="junto poco">{hay && <Boton tipo="texto" onClick={() => setCorrige(true)}>Corregir la tabla</Boton>}
        {hay && e.leida && e.tiene_foto && e.fase === 'borrador' && <Boton tipo="texto" onClick={async () => { const deshaz = await releer(e); avisar('Leo la foto otra vez', 'Deshacer', deshaz) }}>Leer la foto otra vez</Boton>}
        {serie && <Boton tipo="texto" onClick={() => setCuanto(true)}>Cambiar el descanso</Boton>}
        {toca && pendientes.length > 1 && <Boton tipo="texto" onClick={() => setOtro(true)}>Hacer otro antes</Boton>}
        {bl && !c && <Boton tipo="texto" icono="reloj" onClick={() => setConf(true)}>Poner un reloj</Boton>}
        <Boton tipo="texto" onClick={quitar}>Quitar este entreno</Boton></div>
      <HojaDescanso abierta={cuanto} alCerrar={() => setCuanto(false)} /><HojaOtro abierta={otro} l={pendientes.filter((x) => x.k !== toca?.k)} alElegir={(k) => { antesEste(e.id, k); setOtro(false); scrollTo(0, 0) }} alCerrar={() => setOtro(false)} />
      <HojaReloj abierta={conf} c={c} alCerrar={() => setConf(false)} alGuardar={(v) => pon({ bloques: e.bloques.map((b, i) => i === nb ? conReloj(b, v) : b) })} />
      <div class="pie">
        {pasado ? <Boton icono="bien" onClick={cerrar}>Ya está hecho: pongo los minutos</Boton> : e.fase === 'borrador' && (flojo ? <><Boton onClick={() => empieza(deHoy, true)}>Empezar así</Boton><Boton tipo="borde" onClick={() => empieza()}>La tabla entera</Boton></> : marca ? <><Boton onClick={() => empieza()}>Empezar con estos pesos</Boton><Boton tipo="borde" onClick={() => empieza(prueba.map((y) => ({ ...y, p: y.p.kg > y.p.antes ? { ...y.p, kg: y.p.antes } : y.p })))}>Los kilos de siempre</Boton></> : prueba.length ? <Boton onClick={() => empieza()}>Empezar con estos pesos</Boton> : <Boton icono="reloj" onClick={() => pon({ fase: 'calentando', empezado: ahora() })}>Empiezo a calentar</Boton>)}
        {e.fase === 'calentando' && <><p class="crono"><span>Calentando</span><b>{crono(e.empezado)}</b></p><Boton icono="barra" onClick={() => pon({ fase: 'tabla', tabla_desde: ahora() })}>Empiezo la tabla</Boton></>}
        {tabla && pausa && toca && <Descanso q={pausa} luego={serie && van ? `la serie ${van + 1} de ${toca.series}` : minus(toca.nombre)} />}
        {tabla && !pausa && (toca && porElegir(toca) ? <Boton disabled>Elige cuál haces</Boton> : entero ? <Boton icono="bien" onClick={bloqueHecho}>Bloque hecho</Boton> : serie ? <Boton icono="bien" onClick={serieHecha}>{toca.series === 1 || van >= toca.series ? hecho(toca.nombre) : `Serie ${van + 1} hecha`}</Boton> : toca ? <Boton icono="bien" onClick={() => pon({ bloques: cambiaEn(e.bloques, toca.k, { hecho: true }) })}>{hecho(toca.nombre)}</Boton> : <><p class="crono"><span>Tabla</span><b>{crono(e.tabla_desde)}</b></p><Boton icono="bien" onClick={cerrar}>He terminado</Boton></>)}
        {!pasado && (!tabla || toca) && <Boton tipo="texto" onClick={cerrar}>Ya he terminado: pongo los minutos</Boton>}
      </div>
    </main>)
}

// ---------- Al terminar ----------
function tiempos(e, p) {
  const m = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000)), cal = p.calentamiento_min ?? 10, tab = Math.max(5, (minutosPrevistos(e.fecha) ?? p.sesion_min ?? 60) - cal)
  if (e.fase === 'hecho') return { cal: e.calentamiento_min ?? 0, tab: e.tabla_min ?? 0 }
  if (e.fase === 'tabla') { const t = m(e.tabla_desde, Date.now()), c = m(e.empezado, e.tabla_desde); return t > 180 ? { cal: Math.min(c, 60), tab, largo: true } : { cal: Math.min(c, 60), tab: Math.max(1, t) } }
  return { cal, tab }
}
export function Cerrar({ id }) {
  const e = todos.value.find((x) => x.id === id && !x.borrado), p = perfil.value || {}
  const [v, set] = useState(null), [mas, setMas] = useState(false)
  useEffect(() => { if (e && !v) { const t = tiempos(e, p); set({ fecha: e.fecha, esfuerzo: e.esfuerzo || 0, calentamiento_min: t.cal, tabla_min: t.tab, largo: t.largo, tipo: null, nota: e.nota || '', reloj: e.kcal_reloj ?? '', titulo: e.titulo }); setMas(!!(e.nota || e.kcal_reloj)) } }, [e?.id])
  if (!e || !v) return <main class="pantalla"><Cabecera titulo="Un momento…" atras="/hoy" /></main>
  const tipo = v.tipo ?? e.tipo, k = calorias({ ...v, tipo, peso_kg: e.peso_kg ?? p.peso_kg }), reloj = leerNum(v.reloj)
  const faltan = ejercicios(e).filter(porElegir)
  const guarda = async () => {
    // Los kilos que puse yo en un ejercicio que no llegaste a marcar no cuentan como hechos
    if (ejercicios(e).some((x) => x.hecho || aMedio(x)) && ejercicios(e).some((x) => x.puesto && !x.hecho)) await guardar('entrenos', { id: e.id, bloques: e.bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.map((x) => x.puesto && !x.hecho ? { ...x, kg: null, puesto: false } : x) })) })
    const m = todos.value.find((x) => x.id === e.id) ?? e; if (ejercicios(m).some(aMedio)) await guardar('entrenos', { id: e.id, bloques: m.bloques.map((b) => ({ ...b, ejercicios: b.ejercicios.map(cierra) })) })
    sigue(); antesEste(null)
    await cerrarEntreno(e.id, { fecha: v.fecha, esfuerzo: v.esfuerzo, calentamiento_min: v.calentamiento_min, tabla_min: v.tabla_min, tipo, nota: v.nota.trim() || null, kcal_reloj: reloj && reloj <= 6000 ? Math.round(reloj) : null, peso_kg: e.peso_kg ?? undefined, titulo: (v.titulo || e.titulo || '').trim() })
    sessionStorage.setItem('estrena', e.id); ir(`/entreno/${e.id}`, true)
  }
  return (
    <main class="pantalla con-pie">
      <Cabecera titulo={e.fase === 'hecho' ? 'Cambiar el entreno' : 'Cómo ha ido'} atras={`/entreno/${e.id}`} dato={e.titulo && e.titulo.length < 16 ? minus(e.titulo) : null} />
      <Dia f={v.fecha} alCambiar={(fecha) => set({ ...v, fecha })} d="El día del entreno" />
      <EsferaEsfuerzo valor={v.esfuerzo} alCambiar={(n) => { toast.value = null; set({ ...v, esfuerzo: n }) }} />
      <p class="palabra" aria-hidden="true">{v.esfuerzo ? ESFUERZO[v.esfuerzo] : '¿Cuánto te ha costado?'}</p>
      {v.largo && <Aviso tono="ojo" icono="ojo">El cronómetro se quedó en marcha. He puesto tus minutos de siempre: corrígelos si no cuadran.</Aviso>}
      <div class="contadores">
        <Contador etiqueta="Calentamiento" valor={v.calentamiento_min} max={180} alCambiar={(n) => set({ ...v, calentamiento_min: n })} />
        <Contador etiqueta="Tabla" valor={v.tabla_min} max={400} alCambiar={(n) => set({ ...v, tabla_min: n })} />
        <p class="total"><span>En total</span><b>{v.calentamiento_min + v.tabla_min} min</b></p>
      </div>
      {faltan.map((x, i) => <Elige key={x.k} x={x} hecho explica={!i} alElegir={(c) => guardar('entrenos', { id: e.id, bloques: cambiaEn(e.bloques, x.k, { ...c, hecho: ejercicios(e).some((y) => y.hecho) }) })} />)}
      <section><h2>Tipo de entreno</h2><Fichas etiqueta="Tipo de entreno" opciones={DE_TABLA} valor={tipo} alCambiar={(t) => set({ ...v, tipo: t })} /></section>
      <Campo t="Nombre"><input value={v.titulo} maxLength={120} onInput={(x) => set({ ...v, titulo: x.currentTarget.value })} /></Campo>
      {mas ? <div class="extra">
        <Campo t="¿Algo que contar?" ayuda="Una molestia, un ejercicio que cambiaste, cómo dormiste…"><textarea rows={3} maxLength={2000} value={v.nota} onInput={(x) => set({ ...v, nota: x.currentTarget.value })} /></Campo>
        <Campo t="Calorías del reloj" ayuda="Si tu reloj lo ha medido, mandan las suyas (las «activas»)."><input inputMode="numeric" value={v.reloj} onInput={(x) => set({ ...v, reloj: x.currentTarget.value })} /></Campo>
      </div> : <Boton tipo="texto" onClick={() => setMas(true)}>Añadir nota o calorías del reloj</Boton>}
      <div class="pie">
        <p class="crono"><span>{reloj ? 'Según tu reloj' : 'Has gastado unas'}</span><b>{reloj ? num(reloj) : k ? num(k.kcal) : '–'} kcal</b></p>
        <Boton disabled={!v.esfuerzo || faltan.length > 0} onClick={guarda}>{!v.esfuerzo ? 'Elige el esfuerzo' : faltan.length ? 'Elige cuál hiciste' : 'Guardar entreno'}</Boton>
      </div>
    </main>)
}

// ---------- Ya hecho ----------
const SIN_MAS = ['tope', 'reserva'] // este mes no sirve repetirlo
function Ficha({ e }) {
  const [corrige, setCorrige] = useState(false), [estrena] = useState(() => { const s = sessionStorage.getItem('estrena') === e.id; if (s) sessionStorage.removeItem('estrena'); return s })
  const a = e.analisis, k = calorias(e), pon = (c) => guardar('entrenos', { id: e.id, ...c })
  const borrar = async () => { await pon({ borrado: true }); ir('/entrenos', true); avisar('Entreno quitado', 'Deshacer', () => pon({ borrado: false })) }
  const repetir = async () => { const n = await nuevoEntreno({ base: { ...e, bloques: paraOtraVez(e.bloques) } }); ir(`/entreno/${n.id}`) }
  const falla = e.analisis_estado === 'error' || e.analisis_estado === 'leyendo', cal = e.calentamiento_min ?? 0, tab = e.tabla_min ?? 0
  return (
    <main class="pantalla aire">
      <Cabecera titulo={e.titulo || TIPOS[e.tipo]} atras={() => volver('/entrenos')} dato={di(e.fecha, e.fecha.slice(0, 7) === hoy().slice(0, 7) ? 'dia' : 'corta')}><Foto e={e} /></Cabecera>
      <div class={`resumen ${estrena ? 'estrena' : ''}`}><Peso n={e.esfuerzo || 1} t={128} /><div><b class="grande">{num(kcalDe(e))}</b><span>kcal de más por entrenar</span></div></div>
      {e.kcal_reloj ? <p class="gris">Las ha medido tu reloj. El esfuerzo, {e.esfuerzo} de 10.</p> : k ? <div class="junto poco"><Margen min={k.min} max={k.max} v={k.kcal} /><p class="gris">Entre {num(k.min)} y {num(k.max)}. El esfuerzo, {e.esfuerzo} de 10.</p></div> : <p class="gris">Falta tu peso para calcularlas.</p>}
      {cal + tab > 0 && <div class="tiempos">{cal > 0 && <span>{cal} min</span>}{tab > 0 && <span class="de-tabla">{tab} min de tabla</span>}</div>}
      <div class="junto" aria-live="polite">
        {pensando(e, 'analisis') ? (navigator.onLine ? <Espera><b>Mirando tu entreno…</b></Espera> : <p>Lo analizo en cuanto haya cobertura.</p>)
          : falla ? <Aviso tono="ojo" icono="ojo" accion={e.analisis_estado === 'error' && SIN_MAS.includes(e.analisis_error) ? null : 'Volver a intentarlo'} hacer={() => pedirIA('analizar', e.id)}>{(e.analisis_estado === 'leyendo' ? 'Está tardando demasiado.' : FALLOS[e.analisis_error] ?? FALLOS.fallo).replace('leerlo', 'analizarlo').replace('lo lea', 'lo analice')}</Aviso>
            : a ? <><section class="banda"><h2 class="titular">{a.titular}</h2><p>{a.valoracion}</p>{a.aviso && <Aviso tono="ojo" icono="ojo">{a.aviso}</Aviso>}</section><ul class="filas despues"><Fila t="La próxima vez" d={a.siguiente} icono="sigue" /><Fila t="Ahora, para comer" d={a.comer} icono="plato" /></ul></>
              : <Boton tipo="borde" onClick={() => pedirIA('analizar', e.id)}>Analizar este entreno</Boton>}
      </div>
      {(falla || !a) && !pensando(e, 'analisis') && entre(e.fecha, hoy()) <= 7 && <TrasEntrenar e={e} />}
      <Lectura e={e} />
      {!pensando(e, 'lectura') && <section><h2>Lo que has hecho</h2><Pizarra e={e} hoja={corrige} alCerrarHoja={() => setCorrige(false)} alCambiar={(bloques) => pon({ bloques })} /></section>}
      {e.nota && <p class="cita">«{e.nota}»</p>}
      <Dia f={e.fecha} alCambiar={(f) => pasar(e, f)} d="¿Fue otro día? Cámbialo" />
      <div class="junto"><div class="dos"><Boton tipo="borde" icono="repetir" onClick={repetir}>Repetir hoy</Boton><Boton tipo="borde" icono="lapiz" onClick={() => ir(`/entreno/${e.id}/cerrar`)}>Cambiarlo</Boton></div>
        <GuardarTabla e={e} />
        <Boton tipo="texto medio-c" onClick={() => setCorrige(true)}>Corregir la tabla</Boton>
        <Boton tipo="texto medio-c" onClick={borrar}>Quitar este entreno</Boton></div>
    </main>)
}
