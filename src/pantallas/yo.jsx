import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Campo, Contador, Fichas, Fila, Hoja, Icono, Interruptor, ir } from '../piezas/basicas.jsx'
import { Disco, Palabra } from '../piezas/marca.jsx'
import { alta, avisar, borrarCuenta, cambiaClave, caraDe, cola, copiaDeDatos, correo, dieta, entrar, estadoIA, guardarCara, guardarPerfil, ia, medidas, mejoras, perfil, pideClave, poneClave, quitarCara, recuperando, salir, sinc, sincronizar } from '../lib/datos.js'
import { enLetra, leerNum, lista as enLista, mayus, num } from '../lib/fechas.js'
import { PASO, aqui, olvidar, repasarAvisos } from '../lib/avisos.js'
import { conf, enFiestas, navidad } from '../lib/fiestas.js'
import { META, config, lista, medida } from '../lib/camara.js'
import { Avisos } from './avisos.jsx'
import { AjustesFiestas } from './fiestas.jsx'
import { cuanto } from './camara.jsx'
import { bajarArchivo, diceCopia } from './copia.jsx'
import { laLlave, repasarCopias } from '../lib/copia.js'
import { llegado } from '../lib/salud.js'
import { elFrente, fase, total } from '../lib/frente.js'
import { puestos } from '../lib/turno.js'
import { AjustesTurnos } from './turno.jsx'
import { Cara, TuFoto } from './cara.jsx'
import { casa } from '../lib/historia.js'
import { GUIAS, busca } from '../lib/ayuda.js'
import { ve as veGuia } from './ayuda.jsx'
import { papelera } from '../lib/papelera.js'
import { rumboPara } from '../lib/voy.js'
import { sinPeso } from '../lib/rumbo.js'
import { TAMANOS, delMovil, elegida, elige, tamano } from '../lib/letra.js'

// Dichas así, las reglas saben qué mirar (objetivoDe, en de-app.js)
export const METAS = [['Perder grasa', 'Perder grasa'], ['Ganar músculo', 'Ganar músculo'], ['Perder grasa y ganar músculo', 'Las dos cosas'], ['Mantenerme en forma', 'Mantenerme']]
export const NACE = [String(new Date().getFullYear() - 100) + '-01-01', String(new Date().getFullYear() - 14) + '-12-31']
export function Datos({ alAcabar }) {
  const p = perfil.value || {}, kg = p.peso_kg ?? medidas.value.find((m) => m.kg)?.kg
  const [v, set] = useState({ nombre: p.nombre ?? '', nacimiento: p.nacimiento ?? '', sexo: p.sexo ?? null, altura: p.altura_cm ? num(p.altura_cm, 1) : '', peso: kg ? num(kg, 1) : '', dias: p.dias_semana ?? 3, objetivo: p.objetivo ?? '', cuidado: p.cuidado ?? '', cal: p.calentamiento_min ?? 10, ses: p.sesion_min ?? 60 }), [mal, setMal] = useState('')
  const c = (k) => (e) => { setMal(''); set({ ...v, [k]: e.currentTarget.value }) }
  const envia = async (e) => {
    e.preventDefault()
    const peso = leerNum(v.peso); let alt = leerNum(v.altura); if (alt && alt < 3) alt = alt * 100
    if (!peso || peso < 30 || peso > 300) return setMal('Pon tu peso en kilos: sin él no puedo calcular las calorías.')
    if (alt && (alt < 100 || alt > 250)) return setMal('Revisa la altura: en centímetros, como 178.')
    const kilos = Math.round(peso * 100) / 100, rumbo = v.objetivo.trim() !== (p.objetivo ?? '') ? rumboPara(v.objetivo, kilos) : null
    await guardarPerfil({ ...(rumbo ? { rumbo } : {}), nombre: v.nombre.trim() || null, nacimiento: v.nacimiento || null, sexo: v.sexo, altura_cm: alt || null, peso_kg: kilos, dias_semana: v.dias, objetivo: v.objetivo.trim() || null, cuidado: v.cuidado.trim() || null, calentamiento_min: v.cal, sesion_min: Math.max(10, v.ses) })
    if (rumbo) avisar('Guardado. También en «¿Voy bien?»', ...(sinPeso(rumbo.que) ? [] : ['Poner peso', () => ir('/progreso')])); else avisar('Guardado')
    alAcabar?.()
  }
  return (
    <form class="datos-form" onSubmit={envia}>
      <Campo t="Cómo te llamo"><input value={v.nombre} maxLength={60} onInput={c('nombre')} autocomplete="given-name" /></Campo>
      <div class="dos"><Campo t="Peso (kg)"><input inputMode="decimal" value={v.peso} onInput={c('peso')} /></Campo><Campo t="Altura (cm)"><input inputMode="decimal" value={v.altura} onInput={c('altura')} /></Campo></div>
      <Campo t="Fecha de nacimiento"><input type="date" min={NACE[0]} max={NACE[1]} value={v.nacimiento} onInput={c('nacimiento')} /></Campo>
      <span class="etiqueta">Sexo</span><Fichas etiqueta="Sexo" opciones={[['h', 'Hombre'], ['m', 'Mujer']]} valor={v.sexo} alCambiar={(s) => set({ ...v, sexo: s })} />
      <span class="etiqueta">Días que quieres entrenar por semana</span><Fichas clase="siete" etiqueta="Días por semana" opciones={[1, 2, 3, 4, 5, 6, 7].map((n) => [n, String(n)])} valor={v.dias} alCambiar={(n) => set({ ...v, dias: n })} /><p class="nota">Es tu punto de partida. Cada semana la decides en Hoy, en «Tu semana».</p>
      <span class="etiqueta">Tu sesión de siempre</span>
      <div class="contadores"><Contador etiqueta="Calentamiento" valor={v.cal} max={60} alCambiar={(n) => set({ ...v, cal: n })} /><Contador etiqueta="En total" valor={v.ses} max={240} alCambiar={(n) => set({ ...v, ses: n })} /></div>
      <span class="etiqueta">¿Qué buscas?</span><Fichas clase="dos-f" etiqueta="Qué buscas" opciones={METAS} valor={v.objetivo} alCambiar={(x) => set({ ...v, objetivo: x })} />
      <Campo t="Con tus palabras" ayuda="Con esto sé qué mirar en tu dieta y en tus entrenos."><input value={v.objetivo} maxLength={300} onInput={c('objetivo')} /></Campo>
      <Campo t="¿Algo que deba tener en cuenta?" ayuda="Una lesión, una operación, algo que te han prohibido. Solo lo ves tú, y se lo paso a la IA al leer tu tabla, para avisarte antes de entrenar, y cuando te aconseja."><textarea rows={3} maxLength={1000} value={v.cuidado} onInput={c('cuidado')} /></Campo>
      {mal && <p class="mal" role="alert">{mal}</p>}
      <Boton type="submit">Guardar</Boton>
    </form>)
}
const deLetra = () => `${TAMANOS.find(([k]) => k === tamano())[1]}${!elegida.value && delMovil.value ? ', como en tu iPhone' : ''}`
// Se ve el cambio al momento, en la propia hoja y en lo que hay detrás
const Letra = () => <>
  <div class="letras" role="group" aria-label="Tamaño de letra">{TAMANOS.map(([k, t]) => <button key={k} type="button" class={k} aria-pressed={tamano() === k} onClick={() => elige(k)}><b aria-hidden="true">Aa</b><span>{t}</span>{tamano() === k && <Icono n="bien" t={26} w={3} />}</button>)}</div>
  <p>Hoy toca espalda. Empieza con 10 minutos suaves y mira que nada moleste.</p>
  <p class="nota">Cambia en toda la app, solo en este aparato. Los dibujos y las cifras grandes se quedan igual.</p>
  {delMovil.value && (elegida.value ? <Boton tipo="texto" onClick={() => elige(null)}>Usar la de mi iPhone</Boton> : <p class="nota">Ahora sigue la de tu iPhone.</p>)}</>

// Una línea con su interruptor: el texto abre los detalles y el interruptor enciende o apaga
const Con = ({ ic, t, d, si, hacer, cambia }) => <li class="con-interruptor"><div><button type="button" class="abre" onClick={hacer}><Icono n={ic} /><span><b>{t}</b><small>{d}</small></span></button><Interruptor si={si} etiqueta={t} hacer={cambia ?? hacer} /></div></li>
const GRUPOS = { tu: 'Tú', dia: 'Tu día', app: 'La app, a tu gusto', ayuda: 'Ayuda', cuenta: 'Tu cuenta y tus datos' }
export function Yo({ abre }) {
  const [ve, setVe] = useState(abre === 'avisos' ? 'avisos' : null), [q, setQ] = useState(''), [cara, setCara] = useState(null), p = perfil.value || {}, i = ia.value, n = cola.value.size, cierra = () => setVe(null)
  useEffect(() => { estadoIA(); repasarAvisos(); repasarCopias() }, [])
  useEffect(() => { let vivo = true; setCara(null); if (p.cara) caraDe(p.cara)?.then((f) => vivo && setCara(f)); return () => { vivo = false } }, [p.cara])
  const bajar = async () => bajarArchivo(await copiaDeDatos(), `Aplomo ${new Date().toISOString().slice(0, 10)}.json`)
  const avisos = p.avisos?.si && aqui.value, fiestas = enFiestas(navidad()?.desde), copia = laLlave(), dd = p.dias_semana ?? 3, parte = i ? Math.min(100, i.gastado / (i.tope || 1) * 100) : 0, nuevas = mejoras.value.some((x) => x.contestado && !x.visto), abrir = (k) => () => setVe(k)
  // Cada ajuste, en su grupo. «di» son otras palabras con las que alguien lo buscaría; «con», que lleva interruptor
  const L = [
    { g: 'tu', icono: 'yo', hacer: abrir('datos'), t: 'Tus datos y tu objetivo', d: 'Peso, altura y lo que buscas', di: 'nombre edad nacimiento sexo dias entrenar semana sesion calentamiento lesion perfil cambiar' },
    { g: 'tu', icono: 'camara', hacer: abrir('foto'), t: 'Tu foto', d: p.cara ? 'Cambiarla o quitarla' : 'Opcional. Solo la ves tú', di: 'imagen cara avatar perfil retrato' },
    { g: 'tu', icono: 'hoy', href: '#/yo/frente', t: 'Dejar de fumar', d: !elFrente() ? 'Un programa corto, para cuando tú quieras' : fase() === 'prep' ? 'Preparando tu día' : total() === 1 ? 'Un día en total' : `${num(total())} días en total`, di: 'tabaco cigarro cigarrillos vapear' },
    { g: 'dia', con: 1, icono: 'campana', t: 'Avisos', si: avisos, hacer: abrir('avisos'), d: avisos ? mayus(['antojo', 'paso', 'noche', 'medirse'].filter((k) => (p.avisos[k] ?? (k === 'paso' ? PASO : null))?.si).map((k) => k === 'medirse' ? 'medirte' : `${{ antojo: 'hora mala', paso: 'siguiente paso', noche: 'cierre' }[k]} a las ${(p.avisos[k] ?? PASO).h}`).join(', ')) || 'Ninguno puesto' : 'Tu hora mala, el cierre y medirte', di: 'notificaciones recordatorios alertas hora silencio sonido' },
    { g: 'dia', con: 1, icono: 'luna', t: 'Mis turnos', si: puestos(), hacer: abrir('turnos'), cambia: () => puestos() ? guardarPerfil({ turnos: { ...p.turnos, si: false } }) : setVe('turnos'), d: puestos() ? 'Cada mañana, en Hoy, un toque' : 'Oficina, sala de día, de noche o libre', di: 'trabajo horario guardia cuadrante' },
    { g: 'dia', icono: 'pulso', href: '#/yo/salud', t: 'Apple Salud', d: llegado.value ? `Entran solos ${enLista(['pasos', 'sueno', 'kg'].filter((k) => llegado.value[k]).map((k) => ({ pasos: 'los pasos', sueno: 'el sueño', kg: 'el peso' })[k]))}` : 'Pasos, sueño y peso, sin apuntarlos', di: 'reloj watch bascula atajo iphone conectar' },
    (navidad() || enFiestas()) && { g: 'dia', con: 1, icono: 'fiesta', t: 'Modo Navidad', si: fiestas, hacer: abrir('fiestas'), d: fiestas ? `Puesto, con ${Object.keys(conf().dias).length} días de fiesta` : 'Hasta Reyes, la meta es mantenerte', di: 'fiestas reyes nochebuena nochevieja' },
    { g: 'app', icono: 'letra', hacer: abrir('letra'), t: 'Letra', d: deLetra(), di: 'tamaño grande texto ver mejor leer' },
    { g: 'app', icono: 'barra', href: '#/yo/ejercicios', t: 'Tus ejercicios', d: Object.keys(p?.dibujos ?? {}).length ? 'Cómo llamas tú a cada uno' : 'Qué dibujo sale con cada nombre', di: 'dibujos nombres maquinas gimnasio' },
    dieta.value && { g: 'app', icono: 'camara', href: '#/comida/camara', t: 'Tu cámara', d: !lista() ? medida.value.hechas ? `${medida.value.hechas} de ${META} fotos para afinarla` : 'Afínala con los platos que ya pesas' : config().sin ? 'Afinada, pero sin corregir' : cuanto() ? `Corrige ${cuanto()} de lo que ve` : 'Contigo acierta', di: 'afinar foto plato calorias' },
    { g: 'ayuda', icono: 'carta', href: '#/yo/guias', t: 'Todas las guías', d: 'Cómo se hace cada cosa, en tres pasos', di: 'ayuda instrucciones manual como' },
    { g: 'ayuda', icono: 'cambio', href: '#/yo/novedades', t: 'Qué ha cambiado', d: 'Lo nuevo de cada versión, en una frase', di: 'novedades version actualizar' },
    { g: 'ayuda', icono: 'idea', href: '#/yo/propuestas', t: 'Proponer una mejora', d: nuevas ? 'Tienes una respuesta nueva' : mejoras.value.length ? `${mejoras.value.length === 1 ? 'Una enviada' : `${mejoras.value.length} enviadas`}, y qué pasa con ${mejoras.value.length === 1 ? 'ella' : 'ellas'}` : 'Algo que falla, falta o te encanta', b: nuevas ? <i class="punto-nuevo"><span class="solo-voz">Nueva</span></i> : null, di: 'idea sugerencia fallo error mis propuestas' },
    { g: 'cuenta', icono: 'nube', hacer: () => sincronizar(), t: 'Tu nube', d: sinc.value === 'subiendo' ? 'Subiendo…' : n ? `${n === 1 ? 'Falta 1 cosa' : `Faltan ${n} cosas`} por subir` : 'Todo guardado', di: 'sincronizar subir guardar otro movil' },
    { g: 'cuenta', con: 1, icono: 'candado', t: 'Copia de seguridad', si: copia, hacer: () => ir('/yo/copia'), d: copia ? diceCopia() : 'Cada domingo, cifrada, en tu Drive', di: 'backup recuperar llave' },
    { g: 'cuenta', icono: 'bajar', hacer: bajar, t: 'Descargar mis datos', d: 'Un archivo con todo', di: 'exportar archivo' },
    { g: 'cuenta', icono: 'papelera', href: '#/yo/papelera', t: 'Papelera', d: papelera.value.length ? `${papelera.value.length === 1 ? 'Una cosa' : `${mayus(enLetra(papelera.value.length))} cosas`} que puedes recuperar` : 'Lo que quites, 30 días', di: 'borrado recuperar deshacer eliminado' },
    { g: 'cuenta', icono: 'candado', hacer: abrir('clave'), t: 'Cambiar la contraseña', d: 'La de entrar en la app', di: 'clave password acceso' },
  ].filter(Boolean)
  // Estos dos, al pie: solo salen como líneas al buscarlos
  const PIE = [{ icono: 'salir', hacer: abrir('salir'), t: 'Cerrar sesión', d: 'En este aparato', di: 'salir desconectar otra cuenta' }, { icono: 'papelera', href: '#/yo/borrar', t: 'Borrar mi cuenta', d: 'Y todo lo que hay en ella', di: 'eliminar baja darme cancelar quitar' }, { icono: 'idea', hacer: () => { setQ(''); setTimeout(() => document.querySelector('.la-ia')?.scrollIntoView({ block: 'center' }), 50) }, t: 'La IA', d: 'Lo que llevas gastado este mes', di: 'inteligencia artificial claude gasto tope dinero coste' }]
  const pinta = ({ g, di, con, ...x }) => con ? <Con key={x.t} ic={x.icono} {...x} /> : <Fila key={x.t} {...x} />
  const bq = q.trim(), hall = bq ? [...L, ...PIE].filter((x) => casa(`${x.t} ${x.di}`, bq)) : [], gu = bq.length > 2 ? busca(bq, 3, veGuia) : []
  return (
    <main class="pantalla aire">
      <div class={`yo-cab ${cara ? 'con-cara' : ''}`}>{cara ? <Cara foto={cara} t={132} hacer={abrir('foto')} /> : <Disco />}<div><h1>{p.nombre || 'Tus datos'}</h1><p>{dd === 1 ? 'Un día' : `${mayus(enLetra(dd))} días`}<br />por semana</p></div></div>
      <Campo t="Buscar un ajuste"><input type="search" value={q} onInput={(e) => setQ(e.currentTarget.value)} autocomplete="off" placeholder="Avisos, letra, contraseña" /></Campo>
      {bq ? <>{hall.length > 0 && <ul class="filas" aria-label="Ajustes">{hall.map(pinta)}</ul>}
        {gu.length > 0 && <section><h2>Cómo se hace</h2><ul class="filas">{gu.map((k) => <Fila key={k} icono="carta" href={`#/yo/guia/${k}`} t={GUIAS[k].t} />)}</ul></section>}
        <p class={hall.length || gu.length ? 'solo-voz' : ''} role="status">{hall.length || gu.length ? `${hall.length + gu.length} encontrados` : 'No lo encuentro. Prueba con una sola palabra.'}</p>
        <Boton tipo="texto" onClick={() => setQ('')}>Ver todos los ajustes</Boton></>
        : <>{Object.entries(GRUPOS).map(([k, t]) => <section key={k}><h2>{t}</h2><ul class="filas">{L.filter((x) => x.g === k).map(pinta)}</ul>
          {k === 'app' && <div class="la-ia"><div><b>La IA</b><span>{i ? <><b>{i.gastado ? i.gastado.toFixed(2).replace('.', ',') : 0} $</b> de {num(i.tope)} este mes</> : 'Mirando cómo está…'}</span></div><span class="barrita" aria-hidden="true"><i style={{ width: `${parte}%` }} /></span>{i && !i.clave && <small>Falta poner su clave</small>}</div>}
          {k === 'cuenta' && sinc.value === 'error' && <Aviso tono="ojo" icono="ojo" accion="Volver a intentarlo" hacer={() => sincronizar()}>Algo no se ha podido subir. Sigue guardado en este móvil.</Aviso>}</section>)}
          <p class="nota">Las calorías son una estimación. Lo que dice la IA orienta, no es un consejo médico.</p>
          <Boton tipo="borde" icono="salir" onClick={abrir('salir')}>Cerrar sesión</Boton>
          <Boton tipo="texto" onClick={() => ir('/yo/borrar')}>Borrar mi cuenta</Boton>
          <p class="nota">{correo.value}<br /><Version /></p></>}
      <TuFoto foto={cara} abierta={ve === 'foto'} alCerrar={cierra} alGuardar={async (f) => { await guardarCara(f); setCara(f); avisar('Guardada') }} alQuitar={async () => { await quitarCara(); setCara(null); avisar('Quitada') }} />
      <Hoja titulo="Avisos en este móvil" abierta={ve === 'avisos'} alCerrar={cierra}><Avisos alAcabar={cierra} /></Hoja>
      <Hoja titulo="Modo Navidad" abierta={ve === 'fiestas'} alCerrar={cierra}>{ve === 'fiestas' && <AjustesFiestas alAcabar={cierra} />}</Hoja>
      <Hoja titulo="Letra" abierta={ve === 'letra'} alCerrar={cierra}><Letra /></Hoja>
      <Hoja titulo="Mis turnos" abierta={ve === 'turnos'} alCerrar={cierra}>{ve === 'turnos' && <AjustesTurnos alAcabar={cierra} />}</Hoja>
      <Hoja titulo="Cambiar la contraseña" abierta={ve === 'clave'} alCerrar={cierra}>{ve === 'clave' && <CambiaClave alAcabar={cierra} />}</Hoja>
      <Hoja titulo="Tus datos" abierta={ve === 'datos'} alCerrar={cierra}><Datos alAcabar={cierra} /></Hoja>
      <Hoja titulo="¿Cerrar sesión en este aparato?" abierta={ve === 'salir'} alCerrar={cierra}><p>{n ? 'Hay cosas sin subir a la nube: si cierras ahora, se pierden. Busca cobertura y espera a que ponga «Todo guardado».' : 'Tus entrenos siguen en la nube. Para volver, entra con tu correo y tu contraseña.'}</p><Boton tipo={n ? 'tinta' : 'lleno'} onClick={async () => { cierra(); await olvidar(); await salir(); ir('/hoy', true) }}>{n ? 'Cerrar y perderlo' : 'Cerrar sesión'}</Boton></Hoja>
    </main>)
}

// ---------- Borrar la cuenta ----------
// Tres frenos: la descarga delante, la contraseña y escribir la palabra. Sin cobertura no se puede
export function BorrarCuenta() {
  const [c, setC] = useState(''), [w, setW] = useState(''), [va, setVa] = useState(false), [mal, setMal] = useState(''), listo = c && w.trim().toUpperCase() === 'BORRAR'
  const envia = async (ev) => {
    ev.preventDefault(); if (!listo || va) return; setMal(''); setVa(true)
    try { await borrarCuenta(c); await olvidar(); ir('/hoy', true); avisar('Tu cuenta está borrada') } catch (x) { setMal({ clave: 'La contraseña no es esa. No se ha borrado nada.', red: 'No hay conexión. No se ha borrado nada.', casa: 'Esta cuenta se borra desde su propia baja. No se ha borrado nada.', sesion: 'Cierra sesión, vuelve a entrar y prueba otra vez.' }[x.codigo] ?? 'No he podido terminar. Prueba otra vez: sigue donde se quedó.') }
    setVa(false)
  }
  return (<main class="pantalla"><Cabecera titulo="Borrar mi cuenta" atras="/yo" />
    <p><b>No se puede deshacer.</b> Se borra al momento, de la nube y de este móvil:</p>
    <ul class="llano"><li>Tus entrenos, comidas, dietas y medidas</li><li>Todas tus fotos</li><li>Tu correo y tu contraseña</li></ul>
    <p class="nota">Las copias que tengas en tu Drive las borras tú allí. Para volver a entrar te haría falta una invitación nueva.</p>
    <section><h2>Antes, llévate tus datos</h2><Boton tipo="borde" icono="bajar" onClick={async () => bajarArchivo(await copiaDeDatos(), `Aplomo ${new Date().toISOString().slice(0, 10)}.json`)}>Descargar mis datos</Boton><p class="nota">Las fotos no van en ese archivo. Guárdalas desde Progreso, en Fotos.</p></section>
    <form class="datos-form" onSubmit={envia}><input type="email" name="email" value={correo.value} autocomplete="username" hidden readOnly />
      <CampoClave t="Tu contraseña" v={c} set={setC} />
      <Campo t="Escribe BORRAR"><input value={w} onInput={(e) => setW(e.currentTarget.value)} autocomplete="off" autocapitalize="characters" spellcheck={false} /></Campo>
      <Mal>{mal}</Mal><Boton type="submit" disabled={!listo || va}>{va ? 'Borrando…' : 'Borrar mi cuenta para siempre'}</Boton></form>
    <Boton tipo="texto" onClick={() => ir('/yo')}>No, me quedo</Boton></main>)
}

// Dice también si ya está guardada en el móvil para abrirse sin cobertura
function Version() {
  const [sin, set] = useState(false)
  useEffect(() => { navigator.serviceWorker?.getRegistration().then((r) => set(!!r?.active)).catch(() => {}) }, [])
  return <>Aplomo {__VERSION__.replace(/\.0$/, '')}{sin && ', lista para abrirse sin cobertura'}</>
}

// ---------- La puerta ----------
const MAL = { ya_existe: 'Ese correo ya tiene su acceso. Entra con él; si no te acuerdas, toca «No recuerdo la contraseña».', invitacion: 'Este enlace ya se ha usado o ha caducado. Si ya creaste tu acceso, entra con tu correo y tu contraseña.', correo: 'Ese correo no parece correcto.', clave: 'La contraseña necesita 10 caracteres o más.', clave_debil: 'Esa contraseña es fácil de adivinar. Prueba con otra más larga.', red: 'No hay conexión. Prueba otra vez en un momento.', fallo: 'Algo ha fallado. Prueba otra vez en un momento.' }
const falloDe = (x) => /fetch|network|load/i.test(x.message) ? MAL.red : x.code === 'same_password' ? 'Esa es la que ya tenías. Pon otra distinta.' : x.code === 'weak_password' ? MAL.clave_debil : /rate_limit/.test(x.code ?? '') || x.status === 429 ? 'Has pedido varios seguidos. Espera una hora y prueba otra vez.' : /invalid/i.test(x.message) ? 'La contraseña de ahora no es esa.' : MAL.fallo
const CampoClave = ({ t, ayuda, v, set, nueva }) => { const [ve, setVe] = useState(false); return <Campo t={t} ayuda={ayuda}><span class="con-boton"><input type={ve ? 'text' : 'password'} name={nueva ? 'new-password' : 'password'} value={v} onInput={(x) => set(x.currentTarget.value)} autocomplete={nueva ? 'new-password' : 'current-password'} required /><button type="button" onClick={() => setVe(!ve)}>{ve ? 'Ocultar' : 'Ver'}</button></span></Campo> }
const Mal = ({ children }) => children ? <p class="mal" role="alert"><Icono n="ojo" t={18} /> {children}</p> : null
// Contraseña olvidada: el correo con el enlace. Se dice lo mismo exista o no la cuenta
function Olvido({ de, alAcabar }) {
  const [e, setE] = useState(de), [ido, setIdo] = useState(false), [va, setVa] = useState(false), [mal, setMal] = useState('')
  const envia = async (ev) => { ev.preventDefault(); setMal(''); setVa(true); try { await pideClave(e); setIdo(true) } catch (x) { setMal(falloDe(x)) } setVa(false) }
  return ido ? <><p>Si ese correo tiene cuenta, te llega un enlace en unos minutos. Ábrelo y pon otra contraseña. No pierdes nada.</p><p class="gris">¿No llega? Mira en el correo no deseado.</p><Boton onClick={alAcabar}>Listo</Boton></>
    : <form onSubmit={envia}><p>Te mando un correo con un enlace para poner otra.</p><Campo t="Correo"><input type="email" value={e} onInput={(x) => setE(x.currentTarget.value)} autocomplete="username" autocapitalize="none" spellcheck={false} required /></Campo><Mal>{mal}</Mal><Boton type="submit" disabled={va}>{va ? 'Un momento…' : 'Mandarme el enlace'}</Boton></form>
}
// Lo que abre ese enlace
export function Clave() {
  const [c, setC] = useState(''), [va, setVa] = useState(false), [mal, setMal] = useState(''), [ya, setYa] = useState(false), x = recuperando.value, sale = () => { recuperando.value = null; ir('/hoy', true) }
  const envia = async (ev) => { ev.preventDefault(); setMal(''); if (c.length < 10) return setMal(MAL.clave); setVa(true); try { await poneClave(c, x); setYa(true) } catch (y) { setMal(/session|jwt|token/i.test(y.message) ? 'Este enlace ya no vale. Pide otro.' : falloDe(y)) } setVa(false) }
  return (<main class="puerta"><div class="techo" aria-hidden="true"><Disco /></div><div class="dentro-p">
    {x.caducado ? <div class="junto"><h1>Este enlace ya no vale</h1><p>Dura una hora y sirve una sola vez. Pide otro en «No recuerdo la contraseña».</p><Boton onClick={sale}>Volver</Boton></div>
      : ya ? <div class="junto"><h1>Contraseña cambiada</h1><p>Abre Aplomo desde tu pantalla de inicio y entra con la nueva.</p><Boton onClick={sale}>Entrar aquí</Boton></div>
        : <><div class="junto poco"><h1>Pon otra contraseña</h1><p>Lo que tienes apuntado se queda como está.</p></div><form onSubmit={envia}><CampoClave t="Contraseña nueva" ayuda="10 caracteres o más." v={c} set={setC} nueva /><Mal>{mal}</Mal><Boton type="submit" disabled={va}>{va ? 'Un momento…' : 'Guardarla'}</Boton></form></>}
  </div></main>)
}
function CambiaClave({ alAcabar }) {
  const [de, setDe] = useState(''), [a, setA] = useState(''), [va, setVa] = useState(false), [mal, setMal] = useState('')
  const envia = async (ev) => { ev.preventDefault(); setMal(''); if (a.length < 10) return setMal(MAL.clave); setVa(true); try { await cambiaClave(de, a); alAcabar(); avisar('Contraseña cambiada') } catch (x) { setMal(falloDe(x)) } setVa(false) }
  return <form onSubmit={envia}><input type="email" name="email" value={correo.value} autocomplete="username" hidden readOnly /><CampoClave t="La de ahora" v={de} set={setDe} /><CampoClave t="La nueva" ayuda="10 caracteres o más." v={a} set={setA} nueva /><Mal>{mal}</Mal><Boton type="submit" disabled={va}>{va ? 'Un momento…' : 'Cambiarla'}</Boton></form>
}
export function Puerta({ codigo }) {
  const [e, setE] = useState(correo.value), [c, setC] = useState(''), [ve, setVe] = useState(false), [mal, setMal] = useState(''), [va, setVa] = useState(false), [olvido, setOlvido] = useState(false)
  const envia = async (ev) => {
    ev.preventDefault(); setMal('')
    if (codigo && c.length < 10) return setMal(MAL.clave)
    setVa(true)
    try { if (codigo) { await alta(codigo, e, c) } else await entrar(e, c); ir('/hoy', true) } catch (x) { setMal(x.codigo ? MAL[x.codigo] ?? MAL.fallo : /invalid/i.test(x.message) ? 'El correo o la contraseña no coinciden.' : /fetch|network|load/i.test(x.message) ? MAL.red : MAL.fallo) }
    setVa(false)
  }
  return (
    <main class="puerta"><div class="techo" aria-hidden="true"><Disco /></div><div class="dentro-p">
      {codigo ? <div class="junto poco"><h1>Crea tu acceso</h1><p>Solo tú vas a poder entrar. Deja que el iPhone guarde la contraseña y no tendrás que escribirla más.</p></div> : <div class="junto poco"><h1><Palabra t={54} /></h1><p class="lema">Sabes qué toca ahora.</p></div>}
      <form onSubmit={envia}>
        <Campo t="Correo"><input type="email" name="email" value={e} onInput={(x) => setE(x.currentTarget.value)} autocomplete="username" autocapitalize="none" spellcheck={false} placeholder="tu@correo.es" required /></Campo>
        <Campo t="Contraseña" ayuda={codigo ? '10 caracteres o más.' : ''}><span class="con-boton"><input type={ve ? 'text' : 'password'} name="password" value={c} onInput={(x) => setC(x.currentTarget.value)} autocomplete={codigo ? 'new-password' : 'current-password'} placeholder="Tu contraseña" required /><button type="button" onClick={() => setVe(!ve)}>{ve ? 'Ocultar' : 'Ver'}</button></span></Campo>
        {mal && <p class="mal" role="alert"><Icono n="ojo" t={18} /> {mal}</p>}
        <Boton type="submit" disabled={va}>{va ? 'Un momento…' : codigo ? 'Crear mi acceso' : 'Entrar'}</Boton>
      </form>
      {!codigo && <Boton tipo="texto" onClick={() => setOlvido(true)}>No recuerdo la contraseña</Boton>}
      <Hoja titulo="Pon otra contraseña" abierta={olvido} alCerrar={() => setOlvido(false)}>{olvido && <Olvido de={e} alAcabar={() => setOlvido(false)} />}</Hoja>
      <p class="nota centrado"><Version /></p>
    </div></main>)
}
