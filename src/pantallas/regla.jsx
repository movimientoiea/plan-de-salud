import { useEffect, useState } from 'preact/hooks'
import { Boton, Campo, Fichas, Fila, Hoja } from '../piezas/basicas.jsx'
import { Plomada } from '../piezas/marca.jsx'
import { avisar, guardarPerfil, perfil } from '../lib/datos.js'
import { aqui } from '../lib/avisos.js'
import { dias as entre, hoy, num } from '../lib/fechas.js'
import { ocupa } from '../lib/frente.js'
import { HAGO, PIDE, avisoDe, frase, laRegla, propone, repasaRegla, sirve } from '../lib/regla.js'

const PIDES = Object.keys(PIDE).map((k) => [k, { dulce: 'Dulce', patatas: 'Salado', aburrido: 'Me aburro', cansado: 'Cansancio' }[k]]), HAGOS = [['plan', 'Adelanto la merienda'], ['cena', 'Pongo ya la cena'], ['infusion', 'Una infusión'], ['paseo', 'Salgo de la cocina']]
const domingo = () => new Date(hoy() + 'T12:00').getDay() ? 'El domingo' : 'El domingo que viene'
export const veredicto = (r) => {
  const s = sirve(r)
  if (s.van < 7) return s.van === 1 ? `Empieza hoy. ${domingo()} la miramos` : `Lleva ${s.van} días. ${domingo()} la miramos`
  if (s.ayuda === null) return s.n ? `A esa hora has podido con ${s.bien} de ${s.n}. A las dos semanas, decido si sirve` : 'Ningún antojo a esa hora. A las dos semanas, decido si sirve'
  return s.ayuda ? s.antes ? `Sirve: de ${num(s.antes, 1)} a ${num(s.ahora, 1)} picoteos por semana a esa hora` : 'Sirve: a esa hora no se cuela nada' : 'No está ayudando: cámbiala o quítala'
}
const Frase = ({ t, roja }) => <div class="frase-plan"><span aria-hidden="true"><Plomada alto={150} ancho={20} roja={!!roja} /></span><p>{t}</p></div>
// El aviso llega un cuarto de hora antes. Con los avisos apagados, la línea lleva a donde se encienden
const Aviso15 = ({ h, avisa, aun }) => { const a = avisoDe(h).replace(/^0/, ''); return avisa ? <Fila icono="campana" t={`${aun ? 'Te avisaré' : 'Te aviso'} a las ${a}`} d="Solo si ayuda. En dos semanas lo miro" /> : <Fila icono="campana" href="#/yo/avisos" t="Tus avisos están apagados" d={`Enciéndelos en Yo y te aviso a las ${a}`} /> }
// Una sola frase, con su motivo. Tú la aceptas, la cambias o la quitas
export function Regla({ hay }) {
  const [cambia, setCambia] = useState(null), [otra, setOtra] = useState(false), q = perfil.value?.regla?.quitada, r = laRegla(), p = r ? null : propone(), avisa = perfil.value?.avisos?.si && aqui.value
  useEffect(repasaRegla, [])
  const pon = (x, t) => { guardarPerfil({ regla: { si: true, h: x.h, que: x.que, hago: x.hago, ...(x.texto ? { texto: x.texto } : {}), desde: hoy(), aviso: true, frase: frase(x) } }); avisar(t) }
  const quita = () => { const antes = r; guardarPerfil({ regla: { ...r, si: false, quitada: hoy() } }); avisar('Quitada', 'Deshacer', () => guardarPerfil({ regla: antes })) }
  const hoja = <Hoja titulo="Tu plan contra el picoteo" abierta={!!cambia} alCerrar={() => setCambia(null)}>{cambia && <Cambiar x={cambia} alGuardar={(x) => { pon(x, 'Hecho: esta es la tuya'); setCambia(null) }} />}</Hoja>
  // Un solo frente cada vez: con otro en marcha no se propone este
  if (!r && ocupa()) return hay ? <section class="junto poco"><h2>Tu plan contra el picoteo</h2><p class="gris">Ahora estás con otro cambio. Este te lo propongo cuando acabes: un solo frente cada vez.</p></section> : null
  if (!r && p.falta) return hay ? <section class="junto poco"><h2>Tu plan contra el picoteo</h2><p class="gris">{p.falta === 'dias' ? 'Con dos semanas de apuntes te propongo una sola frase para tu hora mala.' : p.falta === 'antojos' ? 'Toca «Tengo antojo» cuando te llegue uno. Con cinco, te propongo una sola frase para tu hora mala.' : 'Tus antojos llegan a horas distintas: aún no hay una hora que atacar.'}</p></section> : null
  // Recién quitada no insiste
  if (!r && q && entre(q, hoy()) < 14 && !otra) return <section class="junto poco"><h2>Tu plan contra el picoteo</h2><p class="gris">Lo has quitado. En dos semanas te propongo otro.</p><Boton tipo="texto" onClick={() => setOtra(true)}>Proponme uno ya</Boton></section>
  if (!r) return (<section class="junto"><h2 class="solo-voz">Tu plan contra el picoteo</h2><Frase t={frase(p)} roja /><p class="gris">{p.motivo}</p>
    <ul class="filas"><Aviso15 h={p.h} avisa={avisa} aun /><Fila icono="reloj" t="¿Está sirviendo?" d="Cada domingo te digo cómo va, y a las dos semanas, si ha servido" /></ul>
    <div class="dos"><Boton onClick={() => pon(p, 'Hecho: desde hoy')}>Me vale</Boton><Boton tipo="borde" onClick={() => setCambia(p)}>Cambiarla</Boton></div>{hoja}</section>)
  return (<section class="junto"><h2 class="solo-voz">Tu plan contra el picoteo</h2><Frase t={frase(r)} />
    <ul class="filas">{r.aviso ? <Aviso15 h={r.h} avisa={avisa} /> : <Fila icono="campana" t="Ya no te aviso" d="En dos semanas no ha ayudado" />}
      <Fila icono="reloj" t="¿Está sirviendo?" d={veredicto(r)} /></ul>
    <div class="dos"><Boton tipo="borde" onClick={() => setCambia(r)}>Cambiarla</Boton><Boton tipo="borde" onClick={quita}>Quitarla</Boton></div>{hoja}</section>)
}
function Cambiar({ x, alGuardar }) {
  const [v, set] = useState({ h: x.h, que: x.que, hago: x.texto ? null : x.hago, texto: x.texto ?? '' }), bien = /^\d\d:\d\d$/.test(v.h) && (v.texto.trim() || v.hago), final = { ...v, texto: v.texto.trim().replace(/\.$/, '') }
  return (<form onSubmit={(e) => { e.preventDefault(); if (bien) alGuardar(final) }}>
    <Campo t="A qué hora"><input type="time" value={v.h} required onInput={(e) => set({ ...v, h: e.currentTarget.value })} /></Campo>
    <span class="etiqueta">Qué te pasa</span><Fichas etiqueta="Qué te pasa" opciones={PIDES} valor={v.que} alCambiar={(que) => set({ ...v, que })} />
    <span class="etiqueta">Qué haces</span><Fichas etiqueta="Qué haces" opciones={HAGOS} valor={v.texto ? null : v.hago} alCambiar={(hago) => set({ ...v, hago, texto: '' })} />
    <Campo t="O dilo a tu manera"><input value={v.texto} maxLength={120} autocomplete="off" placeholder="llamo a alguien" onInput={(e) => set({ ...v, texto: e.currentTarget.value })} /></Campo>
    {bien && <p class="gris">{frase(final)}</p>}
    <Boton type="submit" disabled={!bien}>Usar esta</Boton></form>)
}
