import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Hoja, Icono, Interruptor, ir } from '../piezas/basicas.jsx'
import { avisar, guardarPerfil, perfil, sincronizar } from '../lib/datos.js'
import { hoy, num, suma } from '../lib/fechas.js'
import { COSAS, DIRECCION, anularLlave, deSalud, estadoEntrada, haLlegado, llaveDeAqui, nuevaLlave, quiere } from '../lib/salud.js'

const ICONO = { pasos: 'pulso', sueno: 'luna', kg: 'bascula' }
// Lo último de cada cosa: hoy, ayer o nada todavía
function ultimo(k, puede) {
  if (puede && !quiere(k)) return 'Apagado: lo apuntas tú'
  const h = hoy(), a = deSalud(h)[k], b = deSalud(suma(h, -1))[k], v = a ?? b; if (v == null) return k === 'sueno' ? 'Necesita un reloj o un anillo' : 'Aún no ha llegado'
  return `${k === 'sueno' ? a != null ? 'Anoche' : 'Anteanoche' : a != null ? 'Hoy' : 'Ayer'}, ${k === 'pasos' ? num(v) : k === 'sueno' ? `${num(v, 1)} horas` : `${num(v, 1)} kg`}`
}
export function Salud() {
  const [e, setE] = useState(null), [guia, setGuia] = useState(null), [quita, setQuita] = useState(false), [va, setVa] = useState(false)
  const mira = async () => { setVa(true); try { setE(await estadoEntrada()); await sincronizar() } catch { setE((x) => x ?? { red: true }) } setVa(false) }
  useEffect(() => { mira() }, [])
  // Hasta que haya llave no entra nada: sin interruptores. El del sueño espera a que llegue el primero
  const puede = (k) => (e ? !!e.hay || (e.red && haLlegado(k)) : haLlegado(k)) && (k !== 'sueno' || haLlegado(k))
  const ha = COSAS.some(([k]) => deSalud(hoy())[k] != null || deSalud(suma(hoy(), -1))[k] != null)
  return (<main class="pantalla aire"><Cabecera titulo="Apple Salud" atras={() => ir('/yo')} />
    <h2 class="titular grande">{ha ? 'Esto entra solo' : 'Que entre solo'}</h2>
    <ul class="filas">{COSAS.map(([k, t]) => <li class="con-interruptor" key={k}><div><span class="abre"><Icono n={ICONO[k]} /><span><b>{t}</b><small>{ultimo(k, puede(k))}</small></span></span>{puede(k) && <Interruptor si={quiere(k)} etiqueta={t} hacer={() => guardarPerfil({ salud: { ...perfil.value?.salud, [k]: !quiere(k) } })} />}</div></li>)}</ul>
    <p>Lo que entra solo ya no te lo pregunto al cerrar el día.</p>
    {e?.ultimo && <Aviso tono={e.ultimo.bien ? 'info' : 'ojo'} icono={e.ultimo.bien ? 'bien' : 'ojo'}>{e.ultimo.t}</Aviso>}
    {e?.red && <Aviso tono="ojo" icono="nube">No hay conexión: no puedo mirar qué ha llegado.</Aviso>}
    {e?.hay ? <Boton tipo="borde" disabled={va} onClick={mira}>{va ? 'Mirando…' : 'Mirar si ha llegado algo'}</Boton> : null}
    <Boton tipo={e?.hay ? 'borde' : 'lleno'} onClick={() => setGuia('salud')}>{e?.hay ? 'Ver los pasos del atajo' : 'Preparar el atajo'}</Boton>
    <section class="banda"><h2 class="titular">La foto, con dos toques</h2><p>Das dos toques detrás del iPhone, haces la foto y te salen las calorías. Sin abrir la app.</p>
      <Boton tipo="borde" onClick={() => setGuia('foto')}>Preparar la foto</Boton></section>
    {e?.hay && <Boton tipo="texto" onClick={() => setQuita(true)}>Anular la llave</Boton>}
    <Hoja titulo={guia === 'foto' ? 'El atajo de la foto' : 'El atajo de Salud'} abierta={!!guia} alCerrar={() => { setGuia(null); mira() }}>{guia && <Guia que={guia} hay={!!e?.hay} />}</Hoja>
    <Hoja titulo="¿Anular la llave?" abierta={quita} alCerrar={() => setQuita(false)}><p>Los dos atajos dejarán de funcionar hasta que les pongas otra. Lo que ya ha entrado se queda.</p><Boton tipo="tinta" onClick={async () => { try { await anularLlave(); setQuita(false); avisar('Llave anulada'); mira() } catch { avisar('No hay conexión. Prueba otra vez.') } }}>Anularla</Boton></Hoja>
  </main>)
}

const T = ({ children }) => <b>{children}</b>
const LEE = [
  ['Pasos', <><p>En el buscador de abajo escribe «muestras» y toca <T>Buscar muestras médicas</T>. <T>Registrar muestra médica</T> y <T>Obtener detalles de muestra médica</T> no valen: si has puesto una, quítala con su aspa.</p>
    <p>De tipo, elige los pasos: puede salir en inglés, <T>Steps</T>. Pon el filtro <T>Fecha de inicio</T>, <T>es hoy</T>, y en <T>Agrupar por</T>, <T>Día</T>. <T>Completar las que faltan</T> da igual cómo esté.</p></>],
  ['Peso', <><p>Añade otra vez <T>Buscar muestras médicas</T>. Mira cómo empieza: si pone <T>Filtrar</T> en vez de <T>Buscar</T>, se ha enganchado a la primera. Toca el texto azul <T>Muestras médicas</T> y después <T>Borrar variable</T>.</p>
    <p>De tipo, <T>Peso</T>, con el mismo filtro: <T>Fecha de inicio</T>, <T>es hoy</T>. En <T>Ordenar por</T>, <T>Fecha de inicio</T>; en <T>Orden</T>, <T>Más reciente primero</T>. Enciende <T>Límite</T> y déjalo en 1.</p></>],
]
// Los nombres exactos de los campos: el servidor los busca así
const CAMPOS = [['llave', 'la llave que has copiado'], ['pasos', <>déjalo vacío: se rellena en el paso siguiente</>], ['peso', <>vacío también</>]]
const DEL_SUENO = [['sueno', 'la etiqueta azul del sueño, con «Valor»'], ['sueno_de', 'la misma, con «Fecha de inicio»'], ['sueno_a', 'la misma, con «Fecha de fin»']]
const Campos = ({ l }) => <dl class="campos">{l.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
function Guia({ que, hay }) {
  const [k, setK] = useState(llaveDeAqui()), [mal, setMal] = useState(''), foto = que === 'foto'
  const copia = async (t, dice) => { try { await navigator.clipboard.writeText(t); setMal(''); avisar(dice) } catch { setMal(`No he podido copiarla. Mantén el dedo encima y elige Copiar, y que no salga en ninguna captura: ${t}`) } }
  const crea = async () => { try { setK(await nuevaLlave()); setMal('') } catch { setMal('No hay conexión. Prueba otra vez en un momento.') } }
  return (<>
    {!k ? <><p>{hay ? 'La llave la creaste en otro aparato. Si haces otra, la de antes deja de valer.' : 'Primero, una llave. Solo sirve para dejar aquí lo que mande el atajo: con ella no se puede leer nada tuyo.'}</p><Boton onClick={crea}>{hay ? 'Crear otra llave' : 'Crear la llave'}</Boton></> : <>
      <p>{foto ? 'Se hace una vez y tarda unos tres minutos.' : 'Se hace una vez y tarda unos diez minutos. Lo que no uses, sáltatelo.'}</p>
      <p class="gris">Algún nombre puede salir un poco distinto en tu iPhone. Si un paso no te sale, borra el atajo y empieza otra vez por el primero: aquí no se pierde nada.</p>
      <ol class="pasos numeros">
        <li><p>Abre la app <T>Atajos</T> y toca el <T>+</T>.</p></li>
        {foto ? <>
          <li><p>Añade <T>Hacer foto</T>.</p></li>
          <li><p>Añade <T>Redimensionar imagen</T> y pon 1600 de ancho.</p></li>
          <li><p>Añade <T>Convertir imagen</T> y elige <T>JPEG</T>.</p></li></>
          : LEE.map(([n, t]) => <li key={n}>{t}</li>)}
        <li><p>{foto ? 'Añade' : 'La última de todas: añade'} <T>Obtener contenido de URL</T> y pega la dirección.</p><Boton tipo="borde" onClick={() => copia(DIRECCION, 'Dirección copiada')}>Copiar la dirección</Boton></li>
        <li><p>Ábrela con su flecha. Pon el método <T>POST</T> y, en el cuerpo de la solicitud, <T>{foto ? 'Formulario' : 'JSON'}</T>.</p></li>
        <li><p>Añade estos campos, con el nombre tal cual{foto ? '' : ' y todos de tipo «Texto»'}:</p><Campos l={foto ? [['llave', 'de tipo «Texto», la llave que has copiado'], ['foto', 'de tipo «Archivo», la variable de la imagen convertida: se elige, no se escribe']] : CAMPOS} /><Boton tipo="borde" onClick={() => copia(k, 'Llave copiada')}>Copiar la llave</Boton></li>
        {!foto && <li><p>Ahora, los dos vacíos. Aquí no se escribe nada: se elige.</p>
          <p>En <T>pasos</T>, toca <T>Texto</T> y, encima del teclado, <T>Seleccionar variable</T>. Sube hasta el primer bloque, el de los pasos, y toca la etiqueta <T>Muestras médicas</T> que tiene debajo.</p>
          <p>Ojo: las dos etiquetas se llaman igual y la primera que se ve es la del peso.</p>
          <p>En <T>peso</T>, lo mismo, con la etiqueta de debajo del bloque del peso. Si se abre una ficha, déjala en <T>Valor</T>.</p>
          <p>Está bien si en cada hueco se ve una etiqueta de color, y no letras sueltas. Si no te salen las etiquetas, <T>Obtener contenido de URL</T> está por encima: mantén el dedo en ella y arrástrala al final.</p></li>}
        {foto ? <>
          <li><p>Añade <T>Mostrar resultado</T>, para ver las calorías.</p></li>
          <li><p>Pruébalo con el botón de reproducir. Después, en <T>Ajustes › Accesibilidad › Tocar › Tocar atrás</T>, toca <T>Tocar dos veces</T> y elige este atajo. Si tu iPhone tiene botón de acción, también vale: <T>Ajustes › Botón de acción</T>.</p></li></>
          : <>
          <li><p>Pruébalo con el botón de reproducir y di que sí a los permisos de Salud. Si contesta que Salud no ha dado nada y hoy ya has andado o te has pesado, falta el permiso: abre la app <T>Salud</T>, toca tu perfil, <T>Apps</T> y <T>Atajos</T>, y enciende <T>Pasos</T> y <T>Peso</T>. Recién pasada la medianoche es normal: aún no hay nada de hoy. Al cerrar esta hoja te digo qué ha llegado.</p></li>
          <li><p>Ponle un nombre que reconozcas: toca el que sale arriba del todo, elige <T>Renombrar</T> y escribe «Salud a Aplomo».</p></li>
          <li><p>Para que vaya solo, sin salir del atajo, toca <T>Automatización</T>, el botón azul del panel de abajo. Si ya lo habías cerrado, vuelve a él con <T>Editar</T>.</p>
            <p>Vas bien si sale una lista de momentos, como <T>Rutina diaria</T> o <T>Momento del día</T>. Si ves acciones, como «Enviar mensaje», es el buscador de acciones: ciérralo con su aspa.</p>
            <p>Toca <T>App</T>, elige una que abras todos los días, como WhatsApp, y pon que salte al abrirla y al cerrarla. Aplomo no vale para esto.</p>
            <p>Está bien si arriba del todo queda un bloque que dice <T>Al abrir o cerrar WhatsApp</T>, con <T>Automatización</T> encendida. Deja <T>Notificaciones</T> apagada, para que no te avise cada vez.</p>
            <p>En un iPhone sin actualizar, ese botón no está: la automatización se crea en la pestaña <T>Automatización</T>, abajo, fuera del atajo.</p>
            <p>Va con una app, y no con una hora, porque con el iPhone bloqueado Salud no deja leer nada. Mandarlo muchas veces no suma de más: me quedo con la cifra más alta de pasos del día.</p></li>
          <li><p>Si algún día no salta, abre <T>Atajos</T> y tócalo tú.</p></li></>}
      </ol>
      {!foto && <details class="mas"><summary>Si duermes con reloj o anillo</summary><p>Sin ellos, el iPhone no sabe cuánto duermes. Después del peso, añade otra acción <T>Buscar muestras médicas</T> con <T>Sueño</T>, el filtro <T>Fecha de fin</T>, <T>es hoy</T>, y sin agrupar. Luego añade también estos campos, eligiéndolos con <T>Seleccionar variable</T>. Para cambiar entre el valor y las fechas, toca la etiqueta ya puesta:</p><Campos l={DEL_SUENO} /></details>}</>}
    {mal && <p class="mal" role="alert">{mal}</p>}</>)
}
