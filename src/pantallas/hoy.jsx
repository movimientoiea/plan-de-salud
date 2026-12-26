import { useEffect, useState } from 'preact/hooks'
import { Aviso, Avisos, Boton, BotonFoto, Cabecera, Campo, Fichas, Fila, Hoja, Icono, ir, ruta, useReloj } from '../piezas/basicas.jsx'
import { Esfera } from '../piezas/marca.jsx'
import { DE_TABLA, TIPOS, entrena, kcalDe, minutos, musculos, ritmoDe, semana } from '../lib/calculo.js'
import { RITMOS as NIVELES, nivelDe } from '../lib/deportes.js'
import { esMovil, instalada } from '../lib/avisos.js'
import { aMedias, avisar, dias, dieta, guardar, hechos, ia, medidas, nuevoEntreno, primeraBajada, retratos, semanas, sinc, cola, tablas } from '../lib/datos.js'
import { cuando, di, enLetra, hace, hoy, lista, lunes, mayus, minus, num, suma } from '../lib/fechas.js'
import { acabado, cerrado, semanaDe } from '../lib/semana.js'
import { diaDe, prepararFoto } from '../lib/foto.js'
import { Dia, deDia } from '../piezas/dia.jsx'
import { Medirse } from './cuerpo.jsx'
import { HojasDeComida, conArticulo, cuentas, useAntojo } from './comida.jsx'
import { HojaPaseo } from './paseo.jsx'
import { propuestaHecha } from './mejoras.jsx'
import { PrimeraSemana, novedad } from './ayuda.jsx'
import { HojaDeporte } from './deporte.jsx'
import { ElegirTabla } from './tablas.jsx'
import { platosAMedias } from './plato.jsx'
import { Cierre, loQueCambia } from './semana.jsx'
import { diceBalance, enFiestas, fiestaDe, tocaPesarse } from '../lib/fiestas.js'
import { AjustesFiestas, DiaDeFiesta, LineaDeFiestas, avisosDeFiestas } from './fiestas.jsx'
import { deAnoche } from './quecomo.jsx'
import { LineaDeCopia, copiaParada } from './copia.jsx'
import { deSalud } from '../lib/salud.js'
import { elFrente, fase, ocupa, repaso } from '../lib/frente.js'
import { SuplementosDeAhora } from './suplementos.jsx'
import { FrenteDeHoy, Ganas, LineaDeFrente, Recaida } from './frente.jsx'
import { ahoraMismo, cierraMañana, puestos, turnoDe } from '../lib/turno.js'
import { DiscoDia, MeVoyASalir, PaseoEnMarcha, SiguientePaso, TresToques, conMolestias, faltanToques, nombreSalida, queda, tituloDeDia, useDia } from './dia.jsx'
import { Entrenador, FilaDeBarra, FilaDeCarta, subeDeNivel } from './avance.jsx'
import { DiaDeTurno, FilasDeTurno, MarcaTurno, conReloj } from './turno.jsx'
import { SalesDeNoche, filaDePrevision, invitaARespirar } from './ritmo.jsx'
import { diaDePlan, maloDe, metaDe, nombreDeSalidas, porEncajar, salidasDe, sinContar, tocaHoy, turnoFijo } from '../lib/plan.js'
import { PlanDeHoy, Tira, invitaASemana } from './plan.jsx'
import { HojaDeCambios } from './cambios.jsx'
import { elHilo, horaDeEntrenar, horaDeHecho } from '../lib/agenda.js'
import { Apuntar, Decidido, LoDeAhora, TocaComer, TodoDecidido, nombreAhora } from './ahora.jsx'
import { avisoDeManana } from './cocina.jsx'
import { aplicaTurno } from '../lib/mesa.js'

export async function conFoto(archivo) {
  try {
    // Una foto de la fototeca lleva su día: el entreno va a ese, y se puede cambiar
    const fecha = await diaDe(archivo, 60), e = await nuevoEntreno({ foto: await prepararFoto(archivo), ...(fecha ? { fecha } : {}) }); ir(`/entreno/${e.id}`)
    if (fecha) avisar(`La foto es ${deDia(fecha)}: lo pongo en ese día`, 'Es de hoy', () => guardar('entrenos', { id: e.id, fecha: hoy() }))
  } catch { avisar('Esa imagen no se puede abrir. Prueba con otra foto.') }
}
export function Hoy({ abre, todo: entero }) {
  useReloj(30000)
  const tn = ahoraMismo(), enSala = conReloj(tn), [cambiaHoy, setCambia] = useState(false), [elegido, setElegido] = useState(null), [apunta, setApunta] = useState(false), [eligeTabla, setTablas] = useState(false), [ganas, setGanas] = useState(null)
  const [escribe, setEscribe] = useState(false), [pesa, setPesa] = useState(false), [otro, setOtro] = useState(false), [hoja, setHoja] = useState(null), [cierra, setCierra] = useState(null), [fiestas, setFiestas] = useState(false), [fume, setFume] = useState(null), [anda, setAnda] = useState(false), [juega, setJuega] = useState(false), [paso, setPaso] = useState(false), [sale, setSale] = useState(false), [, otraVez] = useState(0)
  const [sinIcono, setSinIcono] = useState(() => esMovil && !instalada() && !localStorage.getItem('plan-sin-icono'))
  const todo = hechos.value, h = todo.filter(entrena), dia = hoy(), sem = semana(h), n = sem.filter((d) => d.n).length, meta = metaDe(lunes(dia)), plan = h.length > 0 ? diaDePlan(dia) : null, toca = tocaHoy(dia), malo = maloDe(dia)
  const medio = aMedias.value[0], deHoy = h.find((e) => e.fecha === dia), ultimos = todo.filter((e, i) => !i || (e.fecha === dia && todo[0].fecha === dia)), peso = medidas.value.find((m) => m.kg && m.origen !== 'salud') ?? medidas.value.find((m) => m.kg)
  const faltan = meta - n, hora = new Date().getHours(), ayer = suma(dia, -1), cenando = ['cena', 'dos'].includes(fiestaDe(dia)?.que), deNoche = hora >= 20 && !cerrado(dia) && !cenando && !cierraMañana(turnoDe(dia)), deAyer = hora < (cierraMañana(turnoDe(ayer)) ? 18 : 14) && !cerrado(ayer) && !!dias.value[ayer]
  // La semana que acaba de terminar, hasta el miércoles y mientras no la hayas abierto
  const pasada = suma(lunes(dia), -7), verla = sem.findIndex((d) => d.hoy) < 3 && localStorage.getItem('plan-semana-vista') !== pasada && !semanas.value[pasada]?.informe && ((s) => s.entrenos.n + s.comida.apuntados + s.cerrados > 0)(semanaDe(pasada))
  // La noche que toca el repaso, va en lugar del cierre
  const repasa = !!repaso()?.toca && !cerrado(dia)
  useEffect(() => { aplicaTurno() }, [dia, turnoFijo(dia), primeraBajada.value])
  // Lo que abre un aviso al tocarlo
  useEffect(() => { if (abre === 'antojo' && dieta.value) setHoja('antojo'); if (abre === 'ganas' && elFrente()) setHoja('ganas'); if (abre === 'cierre') { if (repasa) ir('/yo/frente/repaso', true); else setCierra(dia) } if (abre === 'cierre-ayer') setCierra(ayer); if (abre === 'medirse') setPesa(true); if (abre === 'paso') setPaso(true); ({ escribe: setEscribe, tabla: setTablas, juega: setJuega, anda: setAnda, sale: setSale })[abre]?.(true) }, [abre])
  const deja = (f) => () => { f(); if (abre && ruta.value === `/hoy/${abre}`) ir('/hoy', true) }
  const fi = fiestaDe(dia), cambio = loQueCambia(), quedaHoy = medio?.fecha === dia || (plan ? toca && !medio : !deHoy && !medio && faltan > 0), nombre = (e) => minus(e.titulo || TIPOS[e.tipo])
  // Con tu dieta y algún entreno, el disco es el del día. En la sala manda el reloj del turno y en una fiesta, la fiesta
  const x = useDia(!!dieta.value && h.length > 0 && !fi && !enSala)
  const titulo = malo && plan && !fi ? 'Hoy, a descansar' : x && medio?.fecha !== dia ? toca && !deHoy ? 'Hoy entrenas' : tituloDeDia(x) : tn && !fi && (enSala || h.length) ? { noche: 'Noche de sala', dia: 'Día de sala', oficina: 'Día de oficina', libre: 'Día libre' }[tn.t] : fi ? fi.nombre : !h.length ? 'Empieza por una foto' : medio?.fecha === dia ? `Hoy, ${medio.titulo ? minus(medio.titulo) : 'entreno'}` : deHoy ? 'Hoy, hecho' : faltan <= 0 ? 'Semana hecha' : plan ? toca ? 'Hoy entrenas' : plan.e === 'no' ? 'Hoy no entrenas' : 'Hoy descansas' : 'Hoy, entreno'
  const frase = !h.length ? 'Haz una foto a la tabla de tu gimnasio. Yo la leo, y al acabar tú solo me dices el esfuerzo y los minutos.' : faltan <= 0 ? deHoy ? 'Semana hecha. Ahora, a descansar.' : 'Lo que hagas ahora, de regalo.' : deHoy ? `Te ${faltan === 1 ? 'queda otro' : `quedan otros ${enLetra(faltan)}`} esta semana.` : faltan === 1 ? 'Con otro más, semana hecha.' : n ? `Con otros ${enLetra(faltan)}, semana hecha.` : `Esta semana tocan ${enLetra(faltan)}.`
  const olvidado = h.length >= 4 ? musculos(h).filter((m) => m.dias >= 10 && m.dias < 60 && !['cardio', 'lumbar', 'gemelo'].includes(m.grupo)).sort((a, b) => b.dias - a.dias)[0] : null
  // Con algún entreno y un día corriente, Hoy es una sola cosa. En la sala y en una fiesta mandan ellas, y «Todo lo de hoy» lo enseña entero
  const { comidas, falta } = dieta.value ? cuentas() : { comidas: [] }, m = hora * 60 + new Date().getMinutes()
  const una = !entero && h.length > 0 && !fi && !enSala, sinDecir = una && plan && !malo && !medio && !!sinContar(dia), encaja = una && plan && !malo && !medio && porEncajar(dia)
  const hilo = una && elHilo({ comidas: comidas.filter((c) => !c.fiesta), m, entreno: malo ? null : medio?.fecha === dia ? { h: m } : deHoy ? { h: horaDeHecho(deHoy), hecha: true } : toca ? { h: horaDeEntrenar() } : null, cierre: cenando || cierraMañana(turnoDe(dia)) ? null : { hecha: acabado(dia) } })
  // La opción ligera no se propone desde aquí: está dentro, para quien la busque
  const sinLigera = (x?.pasos ?? []).filter((p) => p.que !== 'ligera')
  const ya = !una ? null : medio ? { k: 'entreno', tipo: 'entreno' } : faltanToques() ? { k: 'toques', tipo: 'toques' } : sinDecir ? { k: 'ayer', tipo: 'ayer' } : encaja ? { k: 'encaja', tipo: 'encaja' } : hilo.l.find((y) => y.k === elegido && !y.hecha) ?? (acabado(dia) ? null : hilo.ya ?? (hilo.luego && sinLigera.length ? { k: 'paso', tipo: 'paso' } : hilo.luego))
  // Un solo botón rojo: el entreno a medias, elegir los caprichos, cerrar el día por la noche o la foto de la tabla. En una fiesta con los caprichos ya elegidos no queda nada pendiente
  const quedaEntreno = !!plan && !malo && (medio?.fecha === dia || (toca && !deHoy)), primero = !entero && !h.length && !fi && !enSala && !dieta.value && !elFrente(), rojo = primero ? 'foto' : una ? { entreno: medio ? 'medio' : 'foto', cierre: 'noche', paso: 'paso' }[ya?.tipo] : medio ? 'medio' : fi && !fi.listo ? 'fiesta' : deNoche ? 'noche' : fi ? null : x?.pasos.length ? 'paso' : malo ? null : 'foto', antojo = useAntojo(), debe = peso && diasDesde(peso.fecha) >= 7
  const acciones = medio
    ? <section class="medio"><h2>{medio.fecha === dia ? 'Tienes un entreno a medias' : `Se quedó sin cerrar el entreno ${cuando(medio.fecha).replace(/^el /, 'del ').replace(/^ayer/, 'de ayer')}`}</h2>
      <p>{medio.titulo || (medio.tiene_foto ? 'La foto de tu tabla' : 'Sin tabla')}</p>
      <Boton icono="barra" onClick={() => ir(`/entreno/${medio.id}`)}>Seguir</Boton></section>
    : deHoy && !otro ? null : <BotonFoto camara tipo={rojo === 'foto' ? x && !plan ? 'tinta' : 'lleno' : 'borde'} alElegir={conFoto}>Foto de la tabla</BotonFoto>
  const otras = medio ? null : deHoy && !otro ? <Boton tipo="borde" icono="mas" onClick={() => setOtro(true)}>Apuntar otro entreno hoy</Boton>
    : <div class="dos"><BotonFoto tipo="borde" icono="fototeca" alElegir={conFoto}>Fototeca</BotonFoto><Boton tipo="borde" icono="lapiz" onClick={() => setEscribe(true)}>Escribirla</Boton></div>
  const paseo = <Boton tipo="borde" icono="andar" onClick={() => setAnda(true)}>Salir a andar</Boton>
  const cerrar = (deNoche || ya?.tipo === 'cierre') && repasa ? <section class="medio"><h2>Tu repaso {repaso().nombre}</h2><p>Un minuto, y hoy no hace falta cerrar el día.</p><Boton tipo={rojo === 'noche' ? 'lleno' : 'tinta'} onClick={() => ir('/yo/frente/repaso')}>Hacer el repaso</Boton></section> : (deNoche || ya?.tipo === 'cierre') && <section class="medio cierra"><h2>Cierra el día</h2><p>{queCierra(dia)}: 15 segundos.</p><Boton tipo={rojo === 'noche' ? 'lleno' : 'tinta'} icono="luna" onClick={() => setCierra(dia)}>Cerrar el día</Boton></section>
  // Con entreno puesto hoy, o malo, eso va lo primero; si no, después del disco
  const arriba = !!plan && !fi && !enSala && !medio && (toca || malo), deHoyPlan = plan && <PlanDeHoy medio={!!medio} foto={acciones} otras={otras} alCambiar={() => setCambia(true)} />
  const nivel = x ? subeDeNivel() : null
  const pend = comidas.filter((c) => !c.hecha && !c.fiesta), sig = pend[0]
  const dias7 = sem.map((d, i) => d.n ? i : -1).filter((i) => i >= 0), NOM = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
  // Siempre en este orden, y solo el primero desplegado
  const deFiestas = avisosDeFiestas({ alAjustar: () => setFiestas(true), alPesarse: () => setPesa(true) }), avisos = [
    propuestaHecha(), dieta.value && antojo, invitaARespirar(), conMolestias(), x && !ocupa() && nivel && { k: 'nivel', t: `Nivel ${nivel}`, d: 'Un disco nuevo', v: <section class="medio"><h2>Has subido al nivel {nivel}</h2><p>Tu disco lleva una marca más.</p><Boton tipo="tinta" icono="barra" onClick={() => ir('/progreso/barra')}>Verlo</Boton></section> }, h.length > 0 && !medio && invitaASemana(() => otraVez((n) => n + 1)), ...deFiestas.filter((x) => x.k !== 'fiestas'),
    cerrar && rojo !== 'noche' && { k: 'cerrar', t: repasa ? `Tu repaso ${repaso().nombre}` : 'Cierra el día', d: repasa ? 'Un minuto' : queCierra(dia), v: cerrar },
    ...platosAMedias(dia), ...deAnoche(), copiaParada(),
    ia.value && !ia.value.clave && { k: 'clave', t: 'Falta la clave de la IA', d: 'Mientras tanto, guardo tus fotos', v: <Aviso tono="ojo" icono="candado">Falta la clave de la IA. Mientras tanto, guardo tus fotos y las leo en cuanto esté puesta.</Aviso> },
    sinIcono && { k: 'icono', t: 'Ponla en tu pantalla de inicio', d: 'Se abre como una app más', v: <section class="medio"><h2>Ponla en tu pantalla de inicio</h2><p>Se abre como una app más. Es un minuto y se hace una vez.</p><Boton tipo="tinta" onClick={() => ir('/yo/icono')}>Ver cómo se hace</Boton><Boton tipo="texto medio-c" onClick={() => { localStorage.setItem('plan-sin-icono', '1'); setSinIcono(false) }}>Ahora no</Boton></section> },
    ...deFiestas.filter((x) => x.k === 'fiestas'), novedad(h.length > 0, () => otraVez((n) => n + 1)), dieta.value && !fi && avisoDeManana(),
  ].filter(Boolean)
  const apuntar = <Apuntar abierta={apunta} alCerrar={() => setApunta(false)} conFoto={conFoto} hacer={{ pregunta: () => ir('/pregunta'), antojo: dieta.value && ((k) => { setGanas(k); setHoja('antojo') }), plato: dieta.value && (() => ir('/comida')), escribe: () => setEscribe(true), tabla: tablas.value.some((t) => t.bloques?.length) && (() => setTablas(true)), juega: () => setJuega(true), anda: () => setAnda(true), sale: x && (() => setSale(true)), pesa: () => setPesa(true) }} />
  const hojas = <>
      {cambiaHoy && <HojaDeCambios alCerrar={() => setCambia(false)} alSalir={x || fi ? () => setSale(true) : null} />}
      <Hoja titulo="Tengo ganas" abierta={hoja === 'ganas'} alCerrar={deja(() => setHoja(null))}>{hoja === 'ganas' && <Ganas alAcabar={deja(() => setHoja(null))} />}</Hoja>
      <Hoja titulo="He fumado" abierta={!!fume} alCerrar={() => setFume(null)}>{fume && <Recaida f={fume} alAcabar={() => setFume(null)} />}</Hoja>
      {hoja && hoja !== 'ganas' && <HojasDeComida que={hoja} ganas={ganas} alCerrar={deja(() => { setHoja(null); setGanas(null) })} />}
      <Hoja titulo={cierra === ayer ? '¿Cómo fue ayer?' : cierra && cierra !== dia ? '¿Cómo fue ese día?' : 'Cierra el día'} abierta={!!cierra} alCerrar={deja(() => setCierra(null))}>{cierra && <><Dia f={cierra} alCambiar={setCierra} d="El día que cierras" /><Cierre key={cierra} f={cierra} alAcabar={deja(() => setCierra(null))} /></>}</Hoja>
      <Hoja titulo="Escribe o dicta tu tabla" abierta={escribe} alCerrar={deja(() => setEscribe(false))}><Escribir alAcabar={() => setEscribe(false)} /></Hoja>
      {x && <SiguientePaso x={x} abierta={paso} alCerrar={deja(() => setPaso(false))} />}
      <MeVoyASalir abierta={sale} alCerrar={deja(() => setSale(false))} />
      <ElegirTabla abierta={eligeTabla} alCerrar={deja(() => setTablas(false))} />
      <HojaPaseo abierta={anda} alCerrar={deja(() => setAnda(false))} />
      <HojaDeporte abierta={juega} alCerrar={deja(() => setJuega(false))} alAndar={() => { setJuega(false); setAnda(true) }} />
      <Hoja titulo="Modo Navidad" abierta={fiestas} alCerrar={() => setFiestas(false)}>{fiestas && <AjustesFiestas alAcabar={() => setFiestas(false)} />}</Hoja>
      <Hoja titulo="Tus medidas" abierta={pesa} alCerrar={deja(() => setPesa(false))}><Medirse corta alAcabar={deja(() => setPesa(false))} /></Hoja>
  </>
  if (una) {
    // Con todo decidido se queda limpia: ese día ya no salen novedades, solo lo que falle
    const nada = !ya, fallo = avisos.find((y) => FALLA.includes(y.k)), uno = fallo ?? (nada || malo ? null : avisos.filter((y) => y.k !== 'cerrar').sort((p, q) => orden(p) - orden(q))[0])
    // Con el día cerrado, lo que quedaba por delante ya no se pide
    const pend = hilo.l.filter((y) => !y.hecha && y.k !== ya?.k), sin = pend.filter((y) => y.h < m), luego = pend.filter((y) => y.h >= m)
    const tarjeta = nada ? null
      : ya.tipo === 'toques' ? <TresToques alDejar={() => otraVez((n) => n + 1)} />
        : ya.tipo === 'ayer' ? <PlanDeHoy solo="ayer" /> : !plan && ya.tipo === 'entreno' ? acciones : ya.tipo === 'encaja' || ya.tipo === 'entreno' ? <PlanDeHoy solo="hoy" medio={!!medio} foto={acciones} otras={otras} />
          : ya.tipo === 'cierre' ? cerrar : ya.tipo === 'comida' ? <TocaComer c={ya.c} comidas={comidas} x={ya} luego={ya.h > m + 45} alSalir={() => setSale(true)} />
            : <div class="tarj"><div class="cuando"><span>Cuando puedas</span></div><h2>{tituloDeDia({ ...x, pasos: sinLigera })}</h2><p>{queda({ pasos: sinLigera })}. Suma, y si hoy no te viene bien, no pasa nada.</p><Boton onClick={() => setPaso(true)}>Ver qué puedo hacer</Boton></div>
    const dice = nada ? 'Todo decidido' : ya.tipo === 'toques' ? 'Buenos días' : ya.tipo === 'paso' ? 'Un rato para ti' : ya.tipo === 'ayer' ? 'Una cosa de ayer' : ya.tipo === 'comida' || ya.tipo === 'cierre' ? nombreAhora(ya, m) : ya.tipo === 'encaja' ? 'Hoy, entreno hecho' : medio && medio.fecha !== dia ? 'Quedó un entreno a medias' : medio ? 'Entreno en marcha' : 'Hoy entrenas'
    const hechas = comidas.filter((c) => c.hecha).length, sueltas = comidas.filter((c) => c.suelta).length, manana = nada && dieta.value ? cuentas(suma(dia, 1)).comidas[0] : null
    const decidido = [
      hechas + sueltas > 0 && { t: 'Comida', libre: sueltas > 0, d: sueltas ? pendientes(comidas) ? `${sueltas === 1 ? 'una libre' : `${enLetra(sueltas, true)} libres`}` : hechas ? `${hechas === 1 ? 'una hecha' : `${enLetra(hechas, true)} hechas`}, el resto libre` : 'día libre' : hechas === comidas.length ? 'todo hecho' : hechas === 1 ? 'una hecha' : `${enLetra(hechas, true)} hechas`, href: '#/comida' },
      deHoy ? { t: 'Entreno', d: 'hecho', href: `#/entreno/${deHoy.id}` } : malo ? { t: 'Entreno', d: 'a descansar', href: '#/hoy/semana' } : plan?.e === 'no' && { t: 'Entreno', d: 'hoy no', href: '#/hoy/semana' },
      salidasDe(dia).length > 0 && { t: 'Hoy sales', d: minus(nombreSalida() || nombreDeSalidas(salidasDe(dia))), hacer: () => setSale(true) },
      acabado(dia) && { t: 'El día', d: 'cerrado', hacer: () => setCierra(dia) },
    ].filter(Boolean)
    return (<main class="pantalla una">
      <Cabecera titulo="Hoy" dato={di(dia, 'dia')} />
      <p class="ahora-dice" role="status">{dice}.</p>
      <Nube />
      {puestos() && !turnoFijo(tn?.f ?? dia) && <MarcaTurno f={tn?.f ?? dia} />}
      <PaseoEnMarcha />
      {nada ? <TodoDecidido falta={sin.length > 0} manana={manana?.hora ? `Mañana, ${minus(manana.nombre)} a las ${manana.hora}.` : 'Mañana, más.'} />
        : <LoDeAhora luego={luego} alElegir={(k) => { setElegido(k); scrollTo({ top: 0, behavior: 'smooth' }) }}>{tarjeta}</LoDeAhora>}
      <Decidido l={decidido} sin={sin} alElegir={(k) => { setElegido(k); scrollTo({ top: 0, behavior: 'smooth' }) }} />
      {malo && plan && <PlanDeHoy solo="hoy" />}
      <SuplementosDeAhora />
      {fase() === 'mes' && <FrenteDeHoy alTenerGanas={() => setHoja('ganas')} alFumar={setFume} sueno={deSalud(dia).sueno ?? dias.value[dia]?.sueno} comida={null} entreno={false} />}
      {uno?.v ?? (!nada && !malo && <PrimeraSemana corta alQuitar={() => otraVez((n) => n + 1)} />)}
      <div class="pie-hoy"><Boton tipo="borde" onClick={() => setCambia(true)}>Ha cambiado algo hoy</Boton><button type="button" class="apunta" aria-label="Apuntar algo" onClick={() => setApunta(true)}><Icono n="mas" t={26} /></button></div>
      {new Date().getDay() === 0 && !nada && <><Tira /><ul class="filas"><FilaDeCarta /></ul></>}
      <ul class="filas"><Fila href="#/hoy/dia" t="Todo lo de hoy" d="Cómo vas, tu entrenador y lo apuntado" /></ul>
      {apuntar}
      {hojas}
    </main>)
  }
  // El primer día, una sola cosa: ni disco, ni gráficas vacías
  if (primero) return (<main class="pantalla una">
    <Cabecera titulo="Empezamos" dato={di(dia, 'dia')} />
    <Nube />
    <section class="medio primer acciones"><h2>{medio ? 'Tienes un entreno a medias' : 'Empieza por una foto'}</h2><p>{medio ? medio.titulo || 'La foto de tu tabla' : frase}</p>
      {medio ? <Boton icono="barra" onClick={() => ir(`/entreno/${medio.id}`)}>Seguir</Boton> : <><BotonFoto camara alElegir={conFoto}>Foto de la tabla</BotonFoto><div class="dos"><BotonFoto tipo="borde" icono="fototeca" alElegir={conFoto}>Fototeca</BotonFoto><Boton tipo="borde" icono="lapiz" onClick={() => setEscribe(true)}>Escribirla</Boton></div></>}</section>
    <PaseoEnMarcha />
    {!medio && ultimos.length > 0 && <ul class="filas">{ultimos.map((e) => <Fila key={e.id} href={`#/entreno/${e.id}`} t={`${mayus(cuando(e.fecha))}, ${nombre(e)}`} d={`${minutos(e)} minutos`} b={`${num(kcalDe(e))} kcal`} />)}</ul>}
    <Boton tipo="borde" icono="mas" onClick={() => setApunta(true)}>Apuntar algo</Boton>
    <PrimeraSemana alQuitar={() => otraVez((n) => n + 1)} />
    <Avisos l={avisos.filter((y) => y.k !== 'cerrar')} />
    {cerrar}
    <ul class="filas"><Fila href="#/hoy/dia" t="Todo lo de hoy" d="Tu semana, tus medidas y lo apuntado" /><Fila href="#/pregunta" t="Pregúntame lo que quieras" d="Contesto con tus datos delante" /></ul>
    {apuntar}{hojas}
  </main>)
  return (
    <main class="pantalla">
      <Cabecera titulo={titulo} dato={di(dia, 'dia')} atras={entero ? '/hoy' : undefined} />
      <Nube />
      {rojo === 'noche' && <div class="junto acciones">{cerrar}</div>}
      <MarcaTurno f={tn?.f ?? dia} />
      {plan && <Tira />}
      {!enSala && !fi && h.length > 0 && faltanToques() && <TresToques alDejar={() => otraVez((n) => n + 1)} />}
      {arriba && <div class="junto acciones">{deHoyPlan}</div>}
      {fi ? <DiaDeFiesta fi={fi} key={dia} alAjustar={() => setFiestas(true)} /> : enSala ? <DiaDeTurno a={tn} /> : x ? <DiscoDia x={x} entreno={quedaEntreno} tipo={rojo === 'paso' ? 'lleno' : 'tinta'} alVer={() => setPaso(true)} /> : <Esfera puntos={sem.map((d) => d.letra)} hechos={dias7} toca={quedaHoy ? sem.findIndex((d) => d.hoy) : -1} n={faltan > 0 && !deHoy ? faltan : n} de={faltan > 0 && !deHoy ? 'por hacer' : `de ${meta}`} talla={350}
        dice={`Tu semana: ${dias7.length ? `has entrenado ${lista(dias7.map((i) => `el ${NOM[i]}`))}` : 'aún no has entrenado'}. ${n} de ${meta}`} />}
      <div class="junto acciones">
        {!fi && !x && <p>{frase}</p>}
        <PaseoEnMarcha />
        {!plan ? acciones : !arriba && deHoyPlan}
        {dieta.value && comidas.length > 0 && <div class="dos"><a class="boton borde" href="#/comida">{sig ? `${sig.nombre} ${sig.hora ?? ''}`.trim() : 'Tu comida'}</a><Boton tipo="borde" onClick={() => setHoja('antojo')}>Tengo antojo</Boton></div>}
        {!plan && otras}
        {!plan && h.length > 0 && !medio && <Boton tipo="texto medio-c" onClick={() => setCambia(true)}>Ha cambiado algo hoy</Boton>}
        {x || fi ? <div class="dos">{paseo}<Boton tipo="borde" onClick={() => setSale(true)}>Me voy a salir</Boton></div> : paseo}
        <Boton tipo="borde" onClick={() => setJuega(true)}>He hecho deporte</Boton>
        {!entero && <Boton tipo="borde" icono="mas" onClick={() => setApunta(true)}>Apuntar algo</Boton>}
      </div>
      {fase() === 'mes' && <FrenteDeHoy alTenerGanas={() => setHoja('ganas')} alFumar={setFume} sueno={deSalud(dia).sueno ?? dias.value[dia]?.sueno} comida={sig && !fi ? conArticulo(sig.nombre) : null} entreno={quedaHoy} />}
      {!enSala && x && <Entrenador />}
      <SuplementosDeAhora />
      {enSala && !fi && <FilasDeTurno a={tn} />}
      {!enSala && <SalesDeNoche />}
      {!entero && <PrimeraSemana alQuitar={() => otraVez((n) => n + 1)} />}
      <Avisos l={avisos} />
      <ul class="filas">
        {dieta.value && comidas.length > 0 && <Fila href="#/comida" t={sig ? `Te quedan ${num(falta.kcal)} kcal` : fi ? 'Tu plan de hoy, hecho' : 'Comidas de hoy, hechas'} d={sig ? `${mayus(lista(pend.map((c) => c.nombre.toLowerCase())))}, con ${num(falta.p)} g de proteína` : 'Mira cómo ha quedado'} />}
        {nombreSalida() && <Fila hacer={() => setSale(true)} t={`Hoy sales: ${minus(nombreSalida())}`} d="Toca para cambiarlo o quitarlo" />}
        {!nombreSalida() && salidasDe(dia).length > 0 && !fi && <Fila hacer={() => setSale(true)} t={`Hoy tienes ${minus(nombreDeSalidas(salidasDe(dia)))}`} d="Toca y preparamos el resto del día" />}
        {dieta.value && filaDePrevision()}
        <FilaDeCarta />
        {x && !ocupa() && <FilaDeBarra />}
        {x && <Fila href={plan ? '#/hoy/semana' : '#/progreso/semana'} t={`${n} de ${meta} entrenos esta semana`} d={frase} />}
        <LineaDeFrente />
        {deAyer && <Fila hacer={() => setCierra(ayer)} t="Ayer se quedó sin cerrar" d={queCierra(ayer)} />}
        {verla && <Fila href={`#/progreso/semana/${pasada}`} hacer={() => localStorage.setItem('plan-semana-vista', pasada)} t="Tu semana pasada" d="Qué ha ido bien y qué cambiar" />}
        {cambio && <Fila href={`#/progreso/semana/${cambio.l}`} t={cambio.que} d="Lo que cambias esta semana" />}
        {ultimos.map((e) => <Fila key={e.id} href={`#/entreno/${e.id}`} t={`${mayus(cuando(e.fecha))}, ${nombre(e)}`} d={`${minutos(e)} minutos, ${e.tipo === 'deporte' ? minus(NIVELES[nivelDe(e.esfuerzo)].t) : entrena(e) ? `esfuerzo ${e.esfuerzo}` : minus(ritmoDe(e).t)}`} b={`${num(kcalDe(e))} kcal`} />)}
        {olvidado && <Fila href="#/progreso/entreno" t={mayus(olvidado.grupo)} d="El músculo que más tiempo lleva parado" b={`${olvidado.dias} días`} />}
        <LineaDeFiestas alAjustar={() => setFiestas(true)} />
        <Fila hacer={() => setPesa(true)} t="Peso y medidas" d={!peso ? 'Con tu peso calculo tus calorías' : debe ? `Toca medirse: la última vez, ${hace(diasDesde(peso.fecha))}` : tocaPesarse() && hora >= 15 ? 'Mañana toca pesarse, en ayunas' : (enFiestas() && diceBalance()) || (peso.fecha === suma(dia, -6) ? 'Toca mañana' : `Toca el ${di(suma(peso.fecha, 7), 'dia').split(' ')[0]}${peso.fecha === dia ? ' que viene' : ''}`)} />
        {retratos.value.length > 0 && diasDesde(retratos.value[0].fecha) >= 7 && <Fila href="#/progreso/fotos" t="Toca hacerse las fotos" d={`Las 3 de la semana: las últimas, ${hace(diasDesde(retratos.value[0].fecha))}`} />}
        <LineaDeCopia />
      </ul>
      {!entero && apuntar}{hojas}
    </main>)
}
// Un solo aviso cada vez en Hoy: primero lo que falla, después lo que caduca hoy y al final las novedades. Los demás esperan, y en «Todo lo de hoy» están todos
const FALLA = ['copia', 'clave'], URGE = ['molestias', 'antojo', 'manana'], AL_FINAL = ['icono', 'fiestas', 'novedad'], orden = (y) => URGE.includes(y.k) ? 0 : AL_FINAL.includes(y.k) ? 2 : 1
const pendientes = (l) => l.some((c) => !c.hecha && !c.fiesta)
const queCierra = (f) => { const s = deSalud(f); return mayus(lista(['hambre', 'energía', s.sueno == null && 'sueño', s.pasos == null && 'pasos', s.sueno != null && s.pasos != null && 'ánimo'].filter(Boolean))) }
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
        <Fichas etiqueta="Tipo de entreno" opciones={DE_TABLA} valor={tipo} alCambiar={setTipo} />
        <Boton type="submit" tipo="borde">Apuntar solo el tiempo</Boton></>}
    </form>)
}
