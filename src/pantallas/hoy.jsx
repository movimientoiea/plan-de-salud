import { useEffect, useState } from 'preact/hooks'
import { Aviso, BarraSemana, Boton, BotonFoto, Cabecera, Campo, Fichas, Hoja, Icono, ir } from '../piezas/basicas.jsx'
import { TIPOS, kcalDe, minutos, musculos, semana } from '../lib/calculo.js'
import { esIphone, instalada } from '../lib/avisos.js'
import { aMedias, avisar, dias, dieta, hechos, ia, medidas, nuevoEntreno, perfil, retratos, semanas, sinc, cola } from '../lib/datos.js'
import { cuando, di, hace, hoy, lunes, mayus, num, suma } from '../lib/fechas.js'
import { cerrado, semanaDe } from '../lib/semana.js'
import { prepararFoto } from '../lib/foto.js'
import { Medirse } from './cuerpo.jsx'
import { EnMarcha, HojasDeComida, cuentas, limpio } from './comida.jsx'
import { BotonPlato, PlatosAMedias } from './plato.jsx'
import { Cierre } from './semana.jsx'
import { diceBalance, enFiestas, fiestaDe, tocaPesarse } from '../lib/fiestas.js'
import { AjustesFiestas, DeFiestas, LineaDeFiestas } from './fiestas.jsx'
import { BotonQueComo, DeAnoche } from './quecomo.jsx'
import { CopiaParada, LineaDeCopia } from './copia.jsx'


export async function conFoto(archivo) {
  try { const e = await nuevoEntreno({ foto: await prepararFoto(archivo) }); ir(`/entreno/${e.id}`) } catch { avisar('Esa imagen no se puede abrir. Prueba con otra foto.') }
}
export function Hoy({ abre }) {
  const [escribe, setEscribe] = useState(false), [pesa, setPesa] = useState(false), [otro, setOtro] = useState(false), [hoja, setHoja] = useState(null), [cierra, setCierra] = useState(null), [fiestas, setFiestas] = useState(false)
  const [sinIcono, setSinIcono] = useState(() => esIphone && !instalada() && !localStorage.getItem('plan-sin-icono'))
  const h = hechos.value, p = perfil.value || {}, dia = hoy(), sem = semana(h), n = sem.filter((d) => d.n).length, meta = p.dias_semana || 3
  const medio = aMedias.value[0], deHoy = h.find((e) => e.fecha === dia), ultimo = h[0], peso = medidas.value.find((m) => m.kg)
  const faltan = meta - n, hora = new Date().getHours(), ayer = suma(dia, -1), cenando = ['cena', 'dos'].includes(fiestaDe(dia)?.que), deNoche = hora >= 20 && !cerrado(dia) && !cenando, deAyer = hora < 14 && !cerrado(ayer) && !!dias.value[ayer]
  // La semana que acaba de terminar, hasta el miércoles y mientras no la hayas abierto
  const pasada = suma(lunes(dia), -7), verla = sem.findIndex((d) => d.hoy) < 3 && localStorage.getItem('plan-semana-vista') !== pasada && !semanas.value[pasada]?.informe && ((s) => s.entrenos.n + s.comida.apuntados + s.cerrados > 0)(semanaDe(pasada))
  // Lo que abre un aviso al tocarlo
  useEffect(() => { if (abre === 'antojo' && dieta.value) setHoja('antojo'); if (abre === 'cierre') setCierra(dia); if (abre === 'medirse') setPesa(true) }, [abre])
  const deja = (f) => () => { f(); if (abre) ir('/hoy', true) }
  const titulo = !h.length ? 'Empieza por una foto' : deHoy ? 'Hoy ya has cargado tu disco' : faltan <= 0 ? `Semana cumplida: ${n} de ${meta}` : n === 0 ? `Esta semana tocan ${meta === 1 ? '1 entreno' : `${meta} entrenos`}` : `Te ${faltan === 1 ? 'falta 1 entreno' : `faltan ${faltan} entrenos`} esta semana`
  const olvidado = h.length >= 4 ? musculos(h).filter((m) => m.dias >= 10 && m.dias < 60 && !['cardio', 'lumbar', 'gemelo'].includes(m.grupo)).sort((a, b) => b.dias - a.dias)[0] : null
  // De noche va antes lo de cenar y cerrar el día; el resto del día, el entreno
  const acciones = medio
        ? <section class="medio"><h2>{medio.fecha === dia ? 'Tienes un entreno a medias' : `Se quedó sin cerrar el entreno ${cuando(medio.fecha).replace(/^el /, 'del ').replace(/^ayer/, 'de ayer')}`}</h2>
          <p>{medio.titulo || (medio.tiene_foto ? 'La foto de tu tabla' : 'Sin tabla')}</p>
          <Boton icono="barra" onClick={() => ir(`/entreno/${medio.id}`)}>Seguir</Boton></section>
        : deHoy && !otro ? <Boton tipo="borde" icono="mas" onClick={() => setOtro(true)}>Apuntar otro entreno hoy</Boton>
        : <div class="acciones">
          <BotonFoto camara alElegir={conFoto}>Foto de la tabla</BotonFoto>
          <div class="dos"><BotonFoto tipo="borde" icono="fototeca" alElegir={conFoto}>Fototeca</BotonFoto><Boton tipo="borde" icono="lapiz" onClick={() => setEscribe(true)}>Escribirla</Boton></div>
        </div>
  const alDia = <>
      {dieta.value && <DeComer alPicar={() => setHoja('antojo')} />}
      <PlatosAMedias f={dia} /><DeAnoche />
      {deNoche && <section class="medio"><h2>Cierra el día</h2><p>Hambre, energía, sueño y pasos: 15 segundos.</p><Boton icono="luna" onClick={() => setCierra(dia)}>Cerrar el día</Boton></section>}
  </>
  return (
    <main class="pantalla">
      <p class="fecha">{mayus(di(dia))}</p>
      <Cabecera titulo={titulo}><Nube /></Cabecera>
      {!h.length && <p>Haz una foto a la tabla de tu gimnasio. Yo la leo, y al acabar tú solo me dices el esfuerzo y los minutos.</p>}
      <BarraSemana dias={sem} />
      {dieta.value && <EnMarcha />}
      <DeFiestas alAjustar={() => setFiestas(true)} alPesarse={() => setPesa(true)} />
      {sinIcono && <Aviso icono="compartir" accion="Entendido" hacer={() => { localStorage.setItem('plan-sin-icono', '1'); setSinIcono(false) }}><b>Ponla en tu pantalla de inicio.</b> En Safari, toca Compartir y «Añadir a pantalla de inicio», con «Abrir como app web» activado.</Aviso>}
      {ia.value && !ia.value.clave && <Aviso tono="ojo" icono="candado">Falta la clave de la IA. Mientras tanto, guardo tus fotos y las leo en cuanto esté puesta.</Aviso>}
      <CopiaParada />
      {medio || !deNoche ? <>{acciones}{alDia}</> : <>{alDia}{acciones}</>}
      <ul class="filas">
        {deAyer && <li><button type="button" onClick={() => setCierra(ayer)}><span><b>Ayer se quedó sin cerrar</b><small>Hambre, energía, sueño y pasos</small></span><span class="dato"><small class="enlace">Cerrarlo</small></span></button></li>}
        {verla && <li><a href={`#/progreso/semana/${pasada}`} onClick={() => localStorage.setItem('plan-semana-vista', pasada)}><span><b>Tu semana pasada</b><small>Qué ha ido bien y qué cambiar</small></span><span class="dato"><small class="enlace">Verla</small></span></a></li>}
        {ultimo && <li><a href={`#/entreno/${ultimo.id}`}><span><b>{ultimo.titulo || TIPOS[ultimo.tipo]}</b><small>Tu último entreno, {cuando(ultimo.fecha)}</small></span><span class="dato">{num(kcalDe(ultimo))} kcal<small>{minutos(ultimo)} min</small></span></a></li>}
        {olvidado && <li><a href="#/progreso"><span><b>{mayus(olvidado.grupo)}</b><small>El músculo que más tiempo lleva parado</small></span><span class="dato">{olvidado.dias} días</span></a></li>}
        <LineaDeFiestas alAjustar={() => setFiestas(true)} />
        <li><button type="button" onClick={() => setPesa(true)}><span><b>{peso && diasDesde(peso.fecha) >= 7 ? 'Toca medirse' : 'Tu peso'}</b><small>{!peso ? 'Con él calculo tus calorías' : diasDesde(peso.fecha) >= 7 ? `Peso y cintura: la última vez, ${hace(diasDesde(peso.fecha))}` : tocaPesarse() && hora >= 15 ? 'Mañana toca pesarse, en ayunas' : (enFiestas() && diceBalance()) || `Apuntado ${hace(diasDesde(peso.fecha))}`}</small></span><span class="dato">{peso?.kg || p.peso_kg ? `${num(peso?.kg ?? p.peso_kg, 1)} kg` : ''}<small class="enlace">Apuntar</small></span></button></li>
        {retratos.value.length > 0 && diasDesde(retratos.value[0].fecha) >= 7 && <li><a href="#/progreso/fotos"><span><b>Toca hacerse las fotos</b><small>Las 3 de la semana: las últimas, {hace(diasDesde(retratos.value[0].fecha))}</small></span><span class="dato"><small class="enlace">Añadir</small></span></a></li>}
        <LineaDeCopia />
      </ul>
      {hoja && <HojasDeComida que={hoja} alCerrar={deja(() => setHoja(null))} />}
      <Hoja titulo={cierra === ayer ? '¿Cómo fue ayer?' : 'Cierra el día'} abierta={!!cierra} alCerrar={deja(() => setCierra(null))}>{cierra && <Cierre f={cierra} alAcabar={deja(() => setCierra(null))} />}</Hoja>
      <Hoja titulo="Escribe o dicta tu tabla" abierta={escribe} alCerrar={() => setEscribe(false)}><Escribir alAcabar={() => setEscribe(false)} /></Hoja>
      <Hoja titulo="Modo Navidad" abierta={fiestas} alCerrar={() => setFiestas(false)}>{fiestas && <AjustesFiestas alAcabar={() => setFiestas(false)} />}</Hoja>
      <Hoja titulo="Peso y cintura" abierta={pesa} alCerrar={deja(() => setPesa(false))}><Medirse corta alAcabar={deja(() => setPesa(false))} /></Hoja>
    </main>)
}
// Lo que te queda por comer hoy. El botón del antojo sale por la tarde y la noche, que es cuando hace falta
function DeComer({ alPicar }) {
  const { comidas, lleva, falta, fi } = cuentas(), c = comidas.find((x) => !x.hecha && !x.fiesta)
  if (!comidas.length) return null
  return (<section><h2>{fi ? (c ? 'De tu plan, hoy te queda' : 'Tu plan de hoy, hecho') : c ? `Te quedan ${num(falta.kcal)} kcal y ${num(falta.p)} g de proteína` : 'Comidas de hoy, hechas'}</h2>
    <ul class="filas"><li><a href="#/comida"><span><b>{c ? `${c.nombre}${c.hora ? `, a las ${c.hora}` : ''}` : 'Tu día de comida'}</b><small>{c ? c.al.slice(0, 4).map((x) => limpio(x.n)).join(', ') : 'Mira cómo ha quedado'}</small></span><span class="dato">{num(c ? c.n.kcal : lleva.kcal)} kcal<small class="enlace">Ver</small></span></a></li></ul>
    <div class="dos"><BotonQueComo /><BotonPlato tipo="borde" icono={null}>Foto del plato</BotonPlato></div>
    {new Date().getHours() >= 16 && <Boton tipo="borde" onClick={alPicar}>Tengo antojo</Boton>}</section>)
}
const diasDesde = (f) => Math.round((new Date(hoy() + 'T12:00') - new Date(f + 'T12:00')) / 864e5)
function Nube() {
  const n = [...cola.value].length
  if (sinc.value === 'sinred' && n) return <span class="estado" role="status"><Icono n="nube" t={18} /> Sin cobertura: lo subo luego</span>
  if (sinc.value === 'error') return <a class="estado mal" href="#/yo"><Icono n="ojo" t={18} /> Algo no se ha subido</a>
  return null
}
function Escribir({ alAcabar }) {
  const [t, set] = useState(''), [tipo, setTipo] = useState('fuerza')
  return (
    <form onSubmit={async (e) => { e.preventDefault(); const x = await nuevoEntreno(t.trim() ? { texto: t.trim().slice(0, 4000) } : { base: { tipo, titulo: '', bloques: [] } }); alAcabar(); ir(`/entreno/${x.id}${t.trim() ? '' : '/cerrar'}`) }}>
      <Campo t="Qué vas a hacer" ayuda="Dilo a tu manera: lo ordeno yo."><textarea rows={5} maxLength={4000} value={t} onInput={(e) => set(e.currentTarget.value)} placeholder="Press banca 4 de 10 con 60 kilos, jalón 3 de 12, plancha 3 de 40 segundos…" /></Campo>
      {t.trim() ? <Boton type="submit">Leer mi tabla</Boton> : <>
        <span class="etiqueta">¿Sin tabla? Di solo qué tipo de entreno es</span>
        <Fichas etiqueta="Tipo de entreno" opciones={Object.entries(TIPOS)} valor={tipo} alCambiar={setTipo} />
        <Boton type="submit" tipo="borde">Apuntar solo el tiempo</Boton></>}
    </form>)
}
