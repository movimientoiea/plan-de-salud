// El repaso del mes, para llevárselo al nutricionista: en una hoja o en palabras. Se comparte solo si tú lo compartes
import { useState } from 'preact/hooks'
import { Aviso, Boton, Cabecera, Campo, Fila, Interruptor, Paginas } from '../piezas/basicas.jsx'
import { useReglas } from '../piezas/consejos.jsx'
import { bajarArchivo } from '../lib/baja.js'
import { avisar } from '../lib/datos.js'
import { hoy, mayus, num } from '../lib/fechas.js'
import { enPDF } from '../lib/hoja.js'
import { antesQueNada, enPalabras, mesDe, nombreDe, otroMes, preguntasDe, primerMes, repasoDe, titulos } from '../lib/mes.js'

export function Repaso({ mes }) {
  // La primera semana de un mes, lo que interesa es el que acaba de terminar
  const este = mesDe(hoy()), pasado = otroMes(este, -1), pide = /^\d{4}-(0[1-9]|1[0-2])$/.test(mes ?? '') && mes <= este ? mes : null
  const [m, setM] = useState(pide ?? (+hoy().slice(8) <= 7 && primerMes() <= pasado ? pasado : este)), [cuerpo, setCuerpo] = useState(true), [mia, setMia] = useState(''), [va, setVa] = useState(false)
  useReglas()
  const r = repasoDe(m, cuerpo), hayCuerpo = cuerpo ? r.grupos[0]?.[0] === 'Cuerpo' : true, q = [...preguntasDe(m), mia.trim()].filter(Boolean), t = titulos(r), ya = antesQueNada()
  const comparte = async () => {
    setVa(true)
    try {
      const b = await enPDF({ ...t, grupos: r.grupos, preguntas: q }), nombre = `${t.titulo} ${m.slice(0, 4)}.pdf`, f = new File([b], nombre, { type: 'application/pdf' })
      if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }) } catch (e) { if (e.name !== 'AbortError') bajarArchivo(b, nombre) } } else { bajarArchivo(b, nombre); avisar('Hoja guardada') }
    } catch (e) { console.error('hoja', e.message); avisar('No he podido hacer la hoja. Prueba a copiarlo como texto.') }
    setVa(false)
  }
  const copia = async () => { try { await navigator.clipboard.writeText(enPalabras(r, q)); avisar('Copiado') } catch { avisar('No he podido copiarlo') } }
  return (<main class="pantalla">
    <Cabecera titulo="Repaso del mes" atras="/progreso/semana" />
    <Paginas t={`${mayus(nombreDe(m))} ${m.slice(0, 4)}`} dAtras="Mes anterior" dSigue="Mes siguiente" atras={m > primerMes() && (() => setM(otroMes(m, -1)))} sigue={m < este && (() => setM(otroMes(m, 1)))} />
    {ya.length > 0 && <Aviso tono="ojo" icono="ojo">{ya.join(' ')}</Aviso>}
    {!r.grupos.length ? <p>{m === este ? 'Este mes aún no has apuntado nada. En cuanto lo hagas, aquí se ordena solo para tu nutricionista.' : 'Ese mes no apuntaste nada.'}</p> : <>
      <p>{r.poco ? `Solo hay ${r.apuntados === 1 ? 'un día apuntado' : `${num(r.apuntados)} días apuntados`}: dice poco todavía. Con una semana entera ya se puede enseñar.` : `Tienes algo apuntado ${r.apuntados} de ${r.hasta} días. Esto es lo que vería tu nutricionista.`}</p>
      {r.grupos.map(([g, l]) => <section key={g}><h2>{g}</h2><ul class="filas">{l.map(([a, b, c]) => <Fila key={a} t={a} d={b} b={c} />)}</ul></section>)}
      <section><h2>Lo que le preguntaría</h2>{q.length > 0 ? <ul class="llano">{q.map((x) => <li key={x}>{x}</li>)}</ul> : <p class="gris">No tengo ninguna duda que pasarle.</p>}
        <Campo t="Añade la tuya"><textarea rows={2} maxLength={300} value={mia} onInput={(e) => setMia(e.currentTarget.value)} placeholder="¿Puedo cambiar el snack de sitio?" /></Campo></section>
      <section class="banda"><h2 class="titular">Para llevárselo</h2>
        {hayCuerpo && <div class="linea-si"><span><b>Con mi peso y mis medidas</b></span><Interruptor si={cuerpo} etiqueta="Con mi peso y mis medidas" hacer={() => setCuerpo(!cuerpo)} /></div>}
        <Boton icono="bajar" disabled={va} onClick={comparte}>{va ? 'Preparando la hoja…' : 'Compartir la hoja'}</Boton>
        <Boton tipo="borde" onClick={copia}>Copiar como texto</Boton>
        <p class="nota">Son tus datos: salen de tu móvil solo si tú los compartes, y solo a quien elijas.</p></section></>}
  </main>)
}
