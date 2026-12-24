import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Campo, Contador, Fichas, Hoja, Icono, ir } from '../piezas/basicas.jsx'
import { alta, avisar, cola, copiaDeDatos, correo, dieta, entrar, estadoIA, guardarPerfil, ia, medidas, perfil, salir, sinc, sincronizar } from '../lib/datos.js'
import { leerNum, mayus, num } from '../lib/fechas.js'
import { aqui, olvidar, repasarAvisos } from '../lib/avisos.js'
import { conf, enFiestas, navidad } from '../lib/fiestas.js'
import { META, config, lista, medida } from '../lib/camara.js'
import { Avisos } from './avisos.jsx'
import { AjustesFiestas } from './fiestas.jsx'
import { cuanto } from './camara.jsx'
import { bajarArchivo, diceCopia } from './copia.jsx'
import { laLlave, repasarCopias } from '../lib/copia.js'

const NACE = [String(new Date().getFullYear() - 100) + '-01-01', String(new Date().getFullYear() - 14) + '-12-31']
export function Datos({ alAcabar, nuevo }) {
  const p = perfil.value || {}, kg = p.peso_kg ?? medidas.value.find((m) => m.kg)?.kg
  const [v, set] = useState({ nombre: p.nombre ?? '', nacimiento: p.nacimiento ?? '', sexo: p.sexo ?? null, altura: p.altura_cm ? num(p.altura_cm, 1) : '', peso: kg ? num(kg, 1) : '', dias: p.dias_semana ?? 3, objetivo: p.objetivo ?? '', cuidado: p.cuidado ?? '', cal: p.calentamiento_min ?? 10, ses: p.sesion_min ?? 60 }), [mal, setMal] = useState('')
  const c = (k) => (e) => { setMal(''); set({ ...v, [k]: e.currentTarget.value }) }
  const envia = async (e) => {
    e.preventDefault()
    const peso = leerNum(v.peso); let alt = leerNum(v.altura); if (alt && alt < 3) alt = alt * 100
    if (!peso || peso < 30 || peso > 300) return setMal('Pon tu peso en kilos: sin él no puedo calcular las calorías.')
    if (alt && (alt < 100 || alt > 250)) return setMal('Revisa la altura: en centímetros, como 178.')
    await guardarPerfil({ nombre: v.nombre.trim() || null, nacimiento: v.nacimiento || null, sexo: v.sexo, altura_cm: alt || null, peso_kg: Math.round(peso * 100) / 100, dias_semana: v.dias, objetivo: v.objetivo.trim() || null, cuidado: v.cuidado.trim() || null, calentamiento_min: v.cal, sesion_min: Math.max(10, v.ses) })
    avisar('Guardado'); alAcabar?.()
  }
  return (
    <form class="datos-form" onSubmit={envia}>
      <Campo t="Cómo te llamo"><input value={v.nombre} maxLength={60} onInput={c('nombre')} autocomplete="given-name" /></Campo>
      <div class="dos"><Campo t="Peso (kg)"><input inputMode="decimal" value={v.peso} onInput={c('peso')} /></Campo><Campo t="Altura (cm)"><input inputMode="decimal" value={v.altura} onInput={c('altura')} /></Campo></div>
      <Campo t="Fecha de nacimiento"><input type="date" min={NACE[0]} max={NACE[1]} value={v.nacimiento} onInput={c('nacimiento')} /></Campo>
      <span class="etiqueta">Sexo</span><Fichas etiqueta="Sexo" opciones={[['h', 'Hombre'], ['m', 'Mujer']]} valor={v.sexo} alCambiar={(s) => set({ ...v, sexo: s })} />
      <span class="etiqueta">Días que quieres entrenar por semana</span><Fichas clase="siete" etiqueta="Días por semana" opciones={[1, 2, 3, 4, 5, 6, 7].map((n) => [n, String(n)])} valor={v.dias} alCambiar={(n) => set({ ...v, dias: n })} />
      <span class="etiqueta">Tu sesión de siempre</span>
      <div class="contadores"><Contador etiqueta="Calentamiento" valor={v.cal} max={60} alCambiar={(n) => set({ ...v, cal: n })} /><Contador etiqueta="En total" valor={v.ses} max={240} alCambiar={(n) => set({ ...v, ses: n })} /></div>
      <Campo t="¿Qué buscas?" ayuda="Perder grasa, ganar fuerza, llegar bien al verano…"><input value={v.objetivo} maxLength={300} onInput={c('objetivo')} /></Campo>
      <Campo t="¿Algo que deba tener en cuenta?" ayuda="Una lesión, una operación, algo que te han prohibido. Solo lo ves tú, y se lo paso a la IA al analizar cada entreno."><textarea rows={3} maxLength={1000} value={v.cuidado} onInput={c('cuidado')} /></Campo>
      {mal && <p class="mal" role="alert">{mal}</p>}
      <Boton type="submit">{nuevo ? 'Empezar' : 'Guardar'}</Boton>
    </form>)
}
export const Bienvenida = () => <main class="pantalla"><Cabecera titulo="Unos datos y empezamos" /><p>{medidas.value.length ? 'Ya he metido lo que me has contado. Repásalo y pon lo que falte: la altura me sirve para calcular tu grasa con la cinta.' : 'Con el peso me basta para las calorías. Lo demás afina lo que te digo, y puedes dejarlo para luego.'}</p><Datos nuevo alAcabar={() => { ir('/hoy', true); scrollTo(0, 0) }} /></main>

export function Yo() {
  const [edita, setEdita] = useState(false), [fuera, setFuera] = useState(false), [av, setAv] = useState(false), [fi, setFi] = useState(false), p = perfil.value || {}, i = ia.value, n = cola.value.size
  useEffect(() => { estadoIA(); repasarAvisos(); repasarCopias() }, [])
  const bajar = async () => bajarArchivo(await copiaDeDatos(), `Plan de salud ${new Date().toISOString().slice(0, 10)}.json`)
  return (
    <main class="pantalla">
      <Cabecera titulo={p.nombre || 'Tus datos'} />
      <ul class="filas">
        <li><button type="button" onClick={() => setEdita(true)}><span><b>Tus datos y tu objetivo</b><small>{[p.peso_kg && `${num(p.peso_kg, 1)} kg`, p.altura_cm && `${num(p.altura_cm)} cm`, `${p.dias_semana ?? 3} días por semana`].filter(Boolean).join(', ')}</small></span><span class="dato"><small class="enlace">Cambiar</small></span></button></li>
        <li><button type="button" onClick={() => setAv(true)}><span><b>Avisos</b><small>{p.avisos?.si && aqui.value ? mayus(['antojo', 'noche', 'medirse'].filter((k) => p.avisos[k]?.si).map((k) => k === 'medirse' ? 'medirte' : `${k === 'antojo' ? 'hora mala' : 'cierre'} a las ${p.avisos[k].h}`).join(', ')) || 'Ninguno puesto' : 'Antes de tu hora mala, para cerrar el día y para medirte'}</small></span><span class="dato"><small class="enlace">{p.avisos?.si && aqui.value ? 'Cambiar' : 'Encender'}</small></span></button></li>
        {(navidad() || enFiestas()) && <li><button type="button" onClick={() => setFi(true)}><span><b>Modo Navidad</b><small>{enFiestas(navidad()?.desde) ? `Puesto, con ${Object.keys(conf().dias).length} días de fiesta` : 'Hasta Reyes, la meta es no coger peso'}</small></span><span class="dato"><small class="enlace">{enFiestas(navidad()?.desde) ? 'Cambiar' : 'Ponerlo'}</small></span></button></li>}
        {dieta.value && <li><a href="#/comida/camara"><span><b>Tu cámara</b><small>{!lista() ? medida.value.hechas ? `${medida.value.hechas} de ${META} fotos para afinarla` : 'Afínala con los platos que ya pesas' : config().sin ? 'Afinada, pero sin corregir' : cuanto() ? `Corrige ${cuanto()} de lo que ve` : 'Contigo acierta'}</small></span><span class="dato"><small class="enlace">{medida.value.hechas ? 'Ver' : 'Afinarla'}</small></span></a></li>}
        <li><div><span><b>La IA</b><small>{!i ? 'Mirando cómo está…' : i.clave ? 'Lista para leer y analizar' : 'Falta poner su clave'}</small></span>{i && <span class="dato">{num(i.gastado, 2)} $<small>de {num(i.tope)} $ este mes</small></span>}</div></li>
        <li><button type="button" onClick={() => sincronizar()}><span><b>Tu nube</b><small>{sinc.value === 'subiendo' ? 'Subiendo…' : n ? `${n === 1 ? 'Falta 1 cosa' : `Faltan ${n} cosas`} por subir` : 'Todo guardado'}</small></span><span class="dato"><small class="enlace">Repasar</small></span></button></li>
        <li><a href="#/yo/copia"><span><b>Copia de seguridad</b><small>{diceCopia()}</small></span><span class="dato"><small class="enlace">{laLlave() ? 'Ver' : 'Encender'}</small></span></a></li>
        <li><button type="button" onClick={bajar}><span><b>Descargar mis datos</b><small>Un archivo con todo lo que has apuntado</small></span><span class="dato"><small class="enlace">Descargar</small></span></button></li>
      </ul>
      {sinc.value === 'error' && <Aviso tono="ojo" icono="ojo" accion="Volver a intentarlo" hacer={() => sincronizar()}>Algo no se ha podido subir. Sigue guardado en este móvil.</Aviso>}
      <p class="nota">Las calorías son una estimación: se calculan con tu peso, los minutos y el esfuerzo (Compendio de Actividad Física, 2024). Lo que dice la IA es orientación, no un consejo médico.</p>
      <Boton tipo="texto rojo" onClick={() => setFuera(true)}>Cerrar sesión</Boton>
      <p class="nota">{correo.value}<br /><Version /></p>
      <Hoja titulo="Avisos en este móvil" abierta={av} alCerrar={() => setAv(false)}><Avisos alAcabar={() => setAv(false)} /></Hoja>
      <Hoja titulo="Modo Navidad" abierta={fi} alCerrar={() => setFi(false)}>{fi && <AjustesFiestas alAcabar={() => setFi(false)} />}</Hoja>
      <Hoja titulo="Tus datos" abierta={edita} alCerrar={() => setEdita(false)}><Datos alAcabar={() => setEdita(false)} /></Hoja>
      <Hoja titulo="¿Cerrar sesión en este aparato?" abierta={fuera} alCerrar={() => setFuera(false)}><p>{n ? 'Hay cosas sin subir a la nube: si cierras ahora, se pierden. Busca cobertura y espera a que ponga «Todo guardado».' : 'Tus entrenos siguen en la nube. Para volver, entra con tu correo y tu contraseña.'}</p><Boton tipo="lleno rojo" onClick={async () => { setFuera(false); await olvidar(); await salir(); ir('/hoy', true) }}>{n ? 'Cerrar y perderlo' : 'Cerrar sesión'}</Boton></Hoja>
    </main>)
}

// Dice también si ya está guardada en el móvil para abrirse sin cobertura
function Version() {
  const [sin, set] = useState(false)
  useEffect(() => { navigator.serviceWorker?.getRegistration().then((r) => set(!!r?.active)).catch(() => {}) }, [])
  return <>Versión {__VERSION__}{sin && ', lista para abrirse sin cobertura'}</>
}

// ---------- La puerta ----------
const MAL = { invitacion: 'Este enlace ya se ha usado o ha caducado. Pide otro en el chat.', correo: 'Ese correo no parece correcto.', clave: 'La contraseña necesita 10 caracteres o más.', clave_debil: 'Esa contraseña es fácil de adivinar. Prueba con otra más larga.', red: 'No hay conexión. Prueba otra vez en un momento.', fallo: 'Algo ha fallado. Prueba otra vez en un momento.' }
export function Puerta({ codigo }) {
  const [e, setE] = useState(correo.value), [c, setC] = useState(''), [ve, setVe] = useState(false), [mal, setMal] = useState(''), [va, setVa] = useState(false)
  const envia = async (ev) => {
    ev.preventDefault(); setMal('')
    if (codigo && c.length < 10) return setMal(MAL.clave)
    setVa(true)
    try { if (codigo) { await alta(codigo, e, c) } else await entrar(e, c); ir('/hoy', true) } catch (x) { setMal(x.codigo ? MAL[x.codigo] ?? MAL.fallo : /invalid/i.test(x.message) ? 'El correo o la contraseña no coinciden.' : /fetch|network|load/i.test(x.message) ? MAL.red : MAL.fallo) }
    setVa(false)
  }
  return (
    <main class="puerta"><div>
      <ol class="barra" aria-hidden="true">{[['verde', 52], ['ambar', 68], ['azul', 84], ['rojo', 100], ['azul', 84], ['ambar', 68], ['verde', 52]].map(([b, h], i) => <li key={i}><span class="hueco"><i class={`disco d-${b}`} style={{ height: h + '%' }} /></span></li>)}</ol>
      <h1>{codigo ? 'Crea tu acceso' : 'Plan de salud'}</h1>
      <p>{codigo ? 'Solo tú vas a poder entrar. Deja que el iPhone guarde la contraseña y no tendrás que escribirla más.' : 'Entra con tu correo y tu contraseña.'}</p>
      <form onSubmit={envia}>
        <Campo t="Correo"><input type="email" name="email" value={e} onInput={(x) => setE(x.currentTarget.value)} autocomplete="username" autocapitalize="none" spellcheck={false} required /></Campo>
        <Campo t="Contraseña" ayuda={codigo ? '10 caracteres o más.' : ''}><span class="con-boton"><input type={ve ? 'text' : 'password'} name="password" value={c} onInput={(x) => setC(x.currentTarget.value)} autocomplete={codigo ? 'new-password' : 'current-password'} required /><button type="button" onClick={() => setVe(!ve)}>{ve ? 'Ocultar' : 'Ver'}</button></span></Campo>
        {mal && <p class="mal" role="alert"><Icono n="ojo" t={18} /> {mal}</p>}
        <Boton type="submit" disabled={va}>{va ? 'Un momento…' : codigo ? 'Crear mi acceso' : 'Entrar'}</Boton>
      </form>
      {!codigo && <p class="nota">¿No recuerdas la contraseña? Pide un enlace nuevo en el chat donde hicimos la app.</p>}
      <p class="nota"><Version /></p>
    </div></main>)
}
