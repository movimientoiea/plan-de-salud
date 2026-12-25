import { useEffect, useState } from 'preact/hooks'
import { Aviso, Boton, Fichas, Icono } from '../piezas/basicas.jsx'
import { NUEVOS, apagar, aqui, encender, esIphone, instalada, prepara, probar, puede } from '../lib/avisos.js'
import { avisar, guardarPerfil, perfil } from '../lib/datos.js'
import { resumenAntojos } from './comida.jsx'

const DIAS = [[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']]
const CUALES = [['antojo', 'Antes de tu hora mala', 'Te recuerdo lo que tienes por comer y abro «Tengo antojo»'], ['paso', 'El siguiente paso', 'Solo si aún puedes hacer algo hoy, y se calla si no te sirve'], ['semana', 'Tu semana, los domingos', 'La que viene, ya montada, si aún no la has mirado. Cuenta como uno de los dos del día'], ['noche', 'Cerrar el día', 'Solo si aún no lo has cerrado'], ['medirse', 'Medirte y hacerte las fotos', 'Solo si no lo has hecho esa semana']]
export function Avisos({ alAcabar }) {
  const p = perfil.value?.avisos, [va, setVa] = useState(false), [mal, setMal] = useState(''), hora = resumenAntojos().hora, buena = hora != null ? `${String(hora - 1).padStart(2, '0')}:45` : null
  useEffect(() => { if (puede()) prepara().catch(() => {}) }, [])
  const pon = (k, c) => guardarPerfil({ avisos: { ...p, [k]: { ...(p[k] ?? NUEVOS[k]), ...c } } })
  const enciende = async () => {
    setVa(true); setMal('')
    try { const r = await encender(hora); avisar(r?.bien ? 'Encendidos. Te acabo de mandar uno.' : 'Encendidos') } catch (e) { setMal(e.message === 'permiso' ? 'El iPhone no tiene permiso para avisarte. Ábrelo en Ajustes, Notificaciones, Aplomo.' : 'No he podido encenderlos. Prueba otra vez con cobertura.') }
    setVa(false)
  }
  if (esIphone && !instalada()) return <Aviso icono="compartir"><b>Primero, el icono.</b> El iPhone solo deja avisar a las apps de tu pantalla de inicio. En Safari, toca Compartir y «Añadir a pantalla de inicio», abre la app desde ahí y vuelve aquí.</Aviso>
  if (!puede()) return <p>Este navegador no puede mandar avisos. En el iPhone hace falta iOS 16.4 o posterior.</p>
  if (!p?.si || !aqui.value) return (<>
    <p>Pocos avisos y ninguno de más: antes de tu hora mala, a media tarde si aún puedes hacer algo, para cerrar el día, para medirte y, los domingos, con tu semana. Si ya está hecho, no te molesto.</p>
    {mal && <p class="mal" role="alert">{mal}</p>}
    <Boton icono="campana" disabled={va} onClick={enciende}>{va ? 'Un momento…' : 'Encender los avisos'}</Boton></>)
  return (<>
    <ul class="filas checks">{CUALES.map(([k, t, d]) => { const c = p[k] ?? NUEVOS[k] ?? {}, si = !!c.si; return (
      <li key={k}><div class="con-hora"><button type="button" role="checkbox" aria-checked={si} onClick={() => pon(k, { si: !si })}><i class={`check ${si ? 'si' : ''}`}>{si && <Icono n="bien" t={20} />}</i><span><b>{t}</b><small>{d}</small></span></button>{si && <input type="time" aria-label={`Hora de «${t}»`} value={c.h} onChange={(e) => e.currentTarget.value && pon(k, { h: e.currentTarget.value })} />}</div>
        {k === 'medirse' && si && <Fichas clase="siete" etiqueta="Qué día" opciones={DIAS} valor={c.d} alCambiar={(n) => pon(k, { d: n })} />}
        {k === 'antojo' && si && buena && buena !== c.h && <button type="button" class="enlace" onClick={() => pon(k, { h: buena })}>Tus antojos empiezan sobre las {hora}: avisarme a las {buena}</button>}</li>) })}</ul>
    <p class="nota">Pueden llegar hasta 5 minutos después de la hora.</p>
    <Boton tipo="borde" onClick={async () => { try { const r = await probar(); avisar(r.bien ? 'Enviado' : 'No ha salido: apágalos y vuelve a encenderlos') } catch { avisar('Sin cobertura') } }}>Mandarme uno de prueba</Boton>
    <Boton tipo="texto" onClick={async () => { await apagar(); alAcabar?.(); avisar('Avisos apagados') }}>Apagar los avisos</Boton></>)
}
