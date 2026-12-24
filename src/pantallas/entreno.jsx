import { useEffect, useState } from 'preact/hooks'
import { Aviso, BarraEsfuerzo, Boton, BotonFoto, Cabecera, Campo, Contador, Fichas, Hoja, Icono, ir, useReloj, volver } from '../piezas/basicas.jsx'
import { Pizarra } from '../piezas/pizarra.jsx'
import { ESFUERZO, TIPOS, banda, calorias, kcalDe, minutos } from '../lib/calculo.js'
import { avisar, cambiarFoto, cerrarEntreno, fotoDe, guardar, nuevoEntreno, pedirIA, pensando, perfil, primeraBajada, toast, todos } from '../lib/datos.js'
import { cuando, di, hoy, leerNum, mayus, num } from '../lib/fechas.js'
import { prepararFoto } from '../lib/foto.js'

export const FALLOS = {
  no_se_lee: 'No he encontrado un entreno en la foto.', sin_clave: 'Falta la clave de la IA. En cuanto esté puesta, lo leo solo.', clave_mala: 'La clave de la IA no vale: hay que poner otra.',
  sin_saldo: 'Se ha acabado el crédito de la IA de este mes.', tope: 'Has llegado a tu tope de gasto de este mes.', ocupada: 'La IA está saturada ahora mismo. Prueba en un minuto.', sin_foto: 'La foto no ha llegado a subirse.', fallo: 'Algo ha fallado al leerlo.',
}
export function Entreno({ id }) {
  const e = todos.value.find((x) => x.id === id && !x.borrado)
  if (!e) return <main class="pantalla"><Cabecera titulo={primeraBajada.value ? 'Este entreno ya no está' : 'Buscando tu entreno…'} atras="/entrenos" /></main>
  return e.fase === 'hecho' ? <Ficha e={e} /> : <Sesion e={e} />
}

// ---------- La foto ----------
function Foto({ e }) {
  const [url, setUrl] = useState(null), [grande, setGrande] = useState(false)
  useEffect(() => { let u; fotoDe(e).then((b) => { if (b) setUrl(u = URL.createObjectURL(b)) }).catch(() => {}); return () => u && URL.revokeObjectURL(u) }, [e.id, e.tiene_foto])
  if (!e.tiene_foto || !url) return null
  return (<>
    <button type="button" class="foto" onClick={() => setGrande(true)} aria-label="Ver la foto en grande"><img src={url} alt="Foto de tu tabla" /></button>
    <Hoja titulo="La foto de tu tabla" abierta={grande} alCerrar={() => setGrande(false)}><img class="entera" src={url} alt="Foto de tu tabla" /></Hoja></>)
}
function Lectura({ e }) {
  const otra = async (f) => { try { await cambiarFoto(e.id, await prepararFoto(f)) } catch { avisar('Esa imagen no se puede abrir. Prueba con otra foto.') } }
  if (pensando(e, 'lectura')) return !navigator.onLine
    ? <Aviso icono="nube">Sin cobertura. Tu {e.tiene_foto ? 'foto' : 'tabla'} está guardada y la leo en cuanto vuelva.</Aviso>
    : <div class="leyendo" role="status"><span class="carga" aria-hidden="true"><i class="disco d-verde" /><i class="disco d-ambar" /><i class="disco d-azul" /><i class="disco d-rojo" /></span><p><b>Leyendo tu tabla…</b> Puedes ir calentando: sigo aunque bloquees el móvil.</p></div>
  if (e.lectura_estado === 'error' || e.lectura_estado === 'leyendo') return (
    <Aviso tono="ojo" icono="ojo">{e.lectura_estado === 'leyendo' ? 'Está tardando demasiado.' : FALLOS[e.lectura_error] ?? FALLOS.fallo} {e.lectura_error === 'no_se_lee' && e.lectura?.dudas}
      <span class="dos"><Boton tipo="borde" onClick={() => pedirIA('leer', e.id)}>Leer otra vez</Boton>{e.tiene_foto && <BotonFoto tipo="borde" icono={null} camara alElegir={otra}>Otra foto</BotonFoto>}</span></Aviso>)
  if (e.leida && e.lectura?.dudas && e.fase !== 'hecho') return <Aviso icono="ojo">{e.lectura.dudas}</Aviso>
  return null
}

// ---------- Mientras entrenas ----------
const crono = (desde) => { const s = Math.max(0, Math.floor((Date.now() - new Date(desde)) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, d = (x) => String(x).padStart(2, '0'); return h ? `${h}:${d(m)}:${d(s % 60)}` : `${d(m)}:${d(s % 60)}` }
function Sesion({ e }) {
  useReloj()
  const pon = (c) => guardar('entrenos', { id: e.id, ...c }), ahora = () => new Date().toISOString()
  const hay = (e.bloques || []).some((b) => b.ejercicios.length), espera = pensando(e, 'lectura')
  const quitar = async () => { await pon({ borrado: true }); ir('/hoy', true); avisar('Entreno quitado', 'Deshacer', () => pon({ borrado: false })) }
  return (
    <main class="pantalla con-pie">
      <Cabecera titulo={e.titulo || (e.fecha === hoy() ? 'Tu tabla de hoy' : `Tu tabla ${cuando(e.fecha).replace(/^el /, 'del ')}`)} atras={() => ir('/hoy')}><Foto e={e} /></Cabecera>
      <Lectura e={e} />
      {(hay || !espera) && <Pizarra e={e} alCambiar={(bloques) => pon({ bloques })} />}
      {hay && <p class="nota">Toca un ejercicio para corregirlo. Los kilos son opcionales: con ellos te llevo las marcas.</p>}
      <Boton tipo="texto rojo" icono="papelera" onClick={quitar}>Quitar este entreno</Boton>
      <div class="pie">
        {e.fase === 'borrador' && <><Boton icono="barra" onClick={() => pon({ fase: 'calentando', empezado: ahora() })}>Empiezo a calentar</Boton><Boton tipo="texto" onClick={() => ir(`/entreno/${e.id}/cerrar`)}>Ya he terminado: pongo los minutos</Boton></>}
        {e.fase === 'calentando' && <><p class="crono"><span>Calentando</span><b>{crono(e.empezado)}</b></p><Boton onClick={() => pon({ fase: 'tabla', tabla_desde: ahora() })}>Empiezo la tabla</Boton><Boton tipo="texto" onClick={() => ir(`/entreno/${e.id}/cerrar`)}>Poner los minutos a mano</Boton></>}
        {e.fase === 'tabla' && <><p class="crono"><span>Tabla</span><b>{crono(e.tabla_desde)}</b></p><Boton tipo="lleno rojo" onClick={() => ir(`/entreno/${e.id}/cerrar`)}>He terminado</Boton></>}
      </div>
    </main>)
}

// ---------- Al terminar ----------
function tiempos(e, p) {
  const m = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000)), cal = p.calentamiento_min ?? 10, tab = Math.max(5, (p.sesion_min ?? 60) - cal)
  if (e.fase === 'hecho') return { cal: e.calentamiento_min ?? 0, tab: e.tabla_min ?? 0 }
  if (e.fase === 'tabla') { const t = m(e.tabla_desde, Date.now()), c = m(e.empezado, e.tabla_desde); return t > 180 ? { cal: Math.min(c, 60), tab, largo: true } : { cal: Math.min(c, 60), tab: Math.max(1, t) } }
  return { cal, tab }
}
export function Cerrar({ id }) {
  const e = todos.value.find((x) => x.id === id && !x.borrado), p = perfil.value || {}
  const [v, set] = useState(null), [mas, setMas] = useState(false)
  useEffect(() => { if (e && !v) { const t = tiempos(e, p); set({ esfuerzo: e.esfuerzo || 0, calentamiento_min: t.cal, tabla_min: t.tab, largo: t.largo, tipo: null, nota: e.nota || '', reloj: e.kcal_reloj ?? '', titulo: e.titulo }); setMas(!!(e.nota || e.kcal_reloj)) } }, [e?.id])
  if (!e || !v) return <main class="pantalla"><Cabecera titulo="Un momento…" atras="/hoy" /></main>
  const tipo = v.tipo ?? e.tipo, k = calorias({ ...v, tipo, peso_kg: e.peso_kg ?? p.peso_kg }), reloj = leerNum(v.reloj)
  const guarda = async () => {
    if (!v.esfuerzo) return avisar('Falta el esfuerzo: carga la barra')
    await cerrarEntreno(e.id, { esfuerzo: v.esfuerzo, calentamiento_min: v.calentamiento_min, tabla_min: v.tabla_min, tipo, nota: v.nota.trim() || null, kcal_reloj: reloj && reloj <= 6000 ? Math.round(reloj) : null, peso_kg: e.peso_kg ?? undefined, titulo: (v.titulo || e.titulo || '').trim() })
    sessionStorage.setItem('estrena', e.id); ir(`/entreno/${e.id}`, true)
  }
  return (
    <main class="pantalla con-pie">
      <Cabecera titulo={e.fase === 'hecho' ? 'Cambiar el entreno' : '¿Cuánto te ha costado?'} atras={`/entreno/${e.id}`} />
      <BarraEsfuerzo valor={v.esfuerzo} alCambiar={(n) => { toast.value = null; set({ ...v, esfuerzo: n }) }} />
      <p class="palabra" aria-hidden="true">{v.esfuerzo ? <><b>{v.esfuerzo}</b> {ESFUERZO[v.esfuerzo]}</> : 'Toca o arrastra para cargar la barra'}</p>
      {v.largo && <Aviso tono="ojo" icono="ojo">El cronómetro se quedó en marcha. He puesto tus minutos de siempre: corrígelos si no cuadran.</Aviso>}
      <div class="contadores">
        <Contador etiqueta="Calentamiento" valor={v.calentamiento_min} max={180} alCambiar={(n) => set({ ...v, calentamiento_min: n })} />
        <Contador etiqueta="Tabla" valor={v.tabla_min} max={400} alCambiar={(n) => set({ ...v, tabla_min: n })} />
        <p class="total"><span>En total</span><b>{v.calentamiento_min + v.tabla_min} min</b></p>
      </div>
      <span class="etiqueta">Tipo de entreno</span>
      <Fichas etiqueta="Tipo de entreno" opciones={Object.entries(TIPOS)} valor={tipo} alCambiar={(t) => set({ ...v, tipo: t })} />
      {mas ? <div class="extra">
        <Campo t="Nombre"><input value={v.titulo} maxLength={120} onInput={(x) => set({ ...v, titulo: x.currentTarget.value })} /></Campo>
        <Campo t="¿Algo que contar?" ayuda="Una molestia, un ejercicio que cambiaste, cómo dormiste…"><textarea rows={3} maxLength={2000} value={v.nota} onInput={(x) => set({ ...v, nota: x.currentTarget.value })} /></Campo>
        <Campo t="Calorías del reloj" ayuda="Si tu reloj lo ha medido, mandan las suyas (las «activas»)."><input inputMode="numeric" value={v.reloj} onInput={(x) => set({ ...v, reloj: x.currentTarget.value })} /></Campo>
      </div> : <Boton tipo="texto" icono="mas" onClick={() => setMas(true)}>Añadir nota o calorías del reloj</Boton>}
      <div class="pie">
        <p class="crono"><span>{reloj ? 'Según tu reloj' : 'Has gastado unas'}</span><b>{reloj ? num(reloj) : k ? num(k.kcal) : '–'} kcal</b></p>
        <Boton tipo="lleno rojo" onClick={guarda}>Guardar entreno</Boton>
      </div>
    </main>)
}

// ---------- Ya hecho ----------
function Ficha({ e }) {
  const [estrena] = useState(() => { const s = sessionStorage.getItem('estrena') === e.id; if (s) sessionStorage.removeItem('estrena'); return s })
  const a = e.analisis, k = calorias(e), pon = (c) => guardar('entrenos', { id: e.id, ...c })
  const borrar = async () => { await pon({ borrado: true }); ir('/entrenos', true); avisar('Entreno borrado', 'Deshacer', () => pon({ borrado: false })) }
  const repetir = async () => { const n = await nuevoEntreno({ base: e }); ir(`/entreno/${n.id}`) }
  return (
    <main class="pantalla">
      <p class="fecha">{mayus(di(e.fecha))}</p>
      <Cabecera titulo={e.titulo || TIPOS[e.tipo]} atras={() => volver('/entrenos')}><Foto e={e} /></Cabecera>
      <div class="resumen">
        <span class={`hueco ${estrena ? 'estrena' : ''}`} aria-hidden="true"><i class={`disco d-${banda(e.esfuerzo || 1)}`}><b>{e.esfuerzo}</b></i></span>
        <div><p class="grande">{num(kcalDe(e))} <small>kcal</small></p>
          <p>{e.kcal_reloj ? 'Las ha medido tu reloj.' : k ? `Entre ${num(k.min)} y ${num(k.max)}. Es lo que gastas de más por entrenar.` : 'Falta tu peso para calcularlas.'}</p></div>
      </div>
      <dl class="datos"><div><dt>Calentamiento</dt><dd>{e.calentamiento_min ?? 0} min</dd></div><div><dt>Tabla</dt><dd>{e.tabla_min ?? 0} min</dd></div><div><dt>Esfuerzo</dt><dd>{e.esfuerzo} de 10</dd></div><div><dt>Total</dt><dd>{minutos(e)} min</dd></div></dl>
      <section class="consejo" aria-live="polite">
        {pensando(e, 'analisis') ? (navigator.onLine ? <div class="leyendo" role="status"><span class="carga" aria-hidden="true"><i class="disco d-verde" /><i class="disco d-ambar" /><i class="disco d-azul" /><i class="disco d-rojo" /></span><p><b>Analizando tu entreno…</b></p></div> : <p>Lo analizo en cuanto haya cobertura.</p>)
          : e.analisis_estado === 'error' || e.analisis_estado === 'leyendo' ? <Aviso tono="ojo" icono="ojo" accion="Volver a intentarlo" hacer={() => pedirIA('analizar', e.id)}>{(e.analisis_estado === 'leyendo' ? 'Está tardando demasiado.' : FALLOS[e.analisis_error] ?? FALLOS.fallo).replace('leerlo', 'analizarlo').replace('lo lea', 'lo analice')}</Aviso>
            : a ? <><h2>{a.titular}</h2>{a.aviso && <Aviso tono="ojo" icono="ojo">{a.aviso}</Aviso>}<p>{a.valoracion}</p><h3>La próxima vez</h3><p>{a.siguiente}</p><h3>Ahora, para comer</h3><p>{a.comer}</p></>
              : <Boton tipo="borde" onClick={() => pedirIA('analizar', e.id)}>Analizar este entreno</Boton>}
      </section>
      <Lectura e={e} />
      {!pensando(e, 'lectura') && <Pizarra e={e} alCambiar={(bloques) => pon({ bloques })} />}
      {e.nota && <p class="cita">«{e.nota}»</p>}
      <div class="acciones">
        <Boton tipo="borde" icono="repetir" onClick={repetir}>Repetir esta tabla hoy</Boton>
        <Boton tipo="borde" icono="lapiz" onClick={() => ir(`/entreno/${e.id}/cerrar`)}>Cambiar esfuerzo, minutos o nota</Boton>
        <Boton tipo="texto rojo" icono="papelera" onClick={borrar}>Borrar este entreno</Boton>
      </div>
    </main>)
}
