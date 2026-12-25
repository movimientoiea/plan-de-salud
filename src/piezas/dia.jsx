// El día de lo que apuntas: se ve siempre y se cambia de dos toques, también cuando ya está guardado
import { useEffect, useState } from 'preact/hooks'
import { Boton, Campo, Fichas, Fila, Hoja } from './basicas.jsx'
import { di, hoy, mayus, suma } from '../lib/fechas.js'

export const nombreDia = (f) => f === hoy() ? `Hoy, ${di(f, 'dia')}` : f === suma(hoy(), -1) ? `Ayer, ${di(f, 'dia')}` : mayus(di(f, 'larga'))
// En mitad de una frase: «a hoy», «al jueves 24»
export const alDia = (f) => f === hoy() ? 'a hoy' : f === suma(hoy(), -1) ? 'a ayer' : `al ${di(f, 'larga')}`
export const deDia = (f) => f === suma(hoy(), -1) ? 'de ayer' : `del ${di(f, 'larga')}`
export function HojaDia({ abierta, f, alCambiar, alCerrar }) {
  const h = hoy(), [v, set] = useState(''), vale = /^\d{4}-\d\d-\d\d$/.test(v) && v >= '2000-01-01' && v <= h
  useEffect(() => { set('') }, [abierta])
  const pon = (x) => { alCerrar(); if (x !== f) alCambiar(x) }
  return (<Hoja titulo="¿De qué día es?" abierta={abierta} alCerrar={alCerrar}>
    <Fichas etiqueta="El día" opciones={[[h, 'Hoy'], [suma(h, -1), 'Ayer'], [suma(h, -2), mayus(di(suma(h, -2), 'dia'))], [suma(h, -3), mayus(di(suma(h, -3), 'dia'))]]} valor={f} alCambiar={pon} />
    <Campo t="Otro día"><input type="date" max={h} value={v} onInput={(e) => set(e.currentTarget.value)} /></Campo>
    <Boton tipo="tinta" disabled={!vale} onClick={() => pon(v)}>{vale ? `Pasarlo ${alDia(v)}` : 'Elige un día'}</Boton></Hoja>)
}
export function Dia({ f, alCambiar, d }) {
  const [abre, setAbre] = useState(false)
  return (<><ul class="filas"><Fila t={nombreDia(f)} d={d} signo="lapiz" etiqueta={`${nombreDia(f)}. Cambiar el día`} hacer={() => setAbre(true)} /></ul>
    <HojaDia abierta={abre} f={f} alCambiar={alCambiar} alCerrar={() => setAbre(false)} /></>)
}
