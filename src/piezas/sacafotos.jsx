// Guardar en la fototeca del móvil las fotos que hay en la app. El iPhone solo abre su menú con un toque y con las fotos ya listas: por eso se preparan antes
import { useEffect, useState } from 'preact/hooks'
import { Boton, Icono } from './basicas.jsx'
import { avisar } from '../lib/datos.js'
import { archivoDe, porElMenu, saca } from '../lib/fototeca.js'
import { mayus } from '../lib/fechas.js'

// l: [{ k, fecha, nombre, trae }] · elegir: deja quitar alguna · enlace: un botón pequeño, que no las prepara hasta que se toca
export function SacaFotos({ l, elegir, enlace }) {
  const [abre, setAbre] = useState(!enlace), [f, setF] = useState(null), [no, setNo] = useState([]), [mal, setMal] = useState(null), huella = l.map((x) => x.k).join()
  useEffect(() => {
    if (!abre) return
    let vivo = true; const urls = []; setF(null); setMal(null)
    Promise.all(l.map(async (x) => { const b = await x.trae(); if (!b) throw new Error('foto'); const a = await archivoDe(b, x.fecha, x.nombre), u = URL.createObjectURL(b); urls.push(u); return { k: x.k, n: x.nombre, a, u } })).then((r) => vivo && setF(r)).catch(() => vivo && setMal('No he podido traer alguna foto. Mira si tienes cobertura y vuelve a abrir esto.'))
    return () => { vivo = false; urls.forEach((u) => URL.revokeObjectURL(u)) }
  }, [abre, huella])
  if (!abre) return <button type="button" class="enlace" onClick={() => setAbre(true)}><Icono n="bajar" t={20} />{l.length > 1 ? 'Guardar las fotos en el móvil' : 'Guardar la foto en el móvil'}</button>
  const si = f?.filter((x) => !no.includes(x.k)) ?? [], menu = f && porElMenu(f.map((x) => x.a)), n = si.length
  // En algún iPhone el menú no avisa de que ha acabado: no se espera por él y el botón sigue vivo
  const va = () => { setMal(null); saca(si.map((x) => x.a)).then((ok) => { if (ok && !menu) avisar(n === 1 ? 'Foto descargada' : 'Fotos descargadas') }).catch((e) => setMal(e.name === 'InvalidStateError' ? 'El menú del móvil se ha quedado abierto. Cierra Aplomo, vuelve a entrar y prueba otra vez.' : 'El móvil no ha dejado sacarlas. Prueba otra vez.')) }
  return (<div class="junto poco">
    {elegir && f && f.length > 1 && <><div class="tres-fotos saca">{f.map((x) => { const esta = !no.includes(x.k); return <button type="button" key={x.k} role="checkbox" aria-checked={esta} aria-label={mayus(x.n)} class={esta ? '' : 'fuera'} onClick={() => setNo(esta ? [...no, x.k] : no.filter((k) => k !== x.k))}><img src={x.u} alt="" /><b>{mayus(x.n)}</b>{esta && <i class="check si"><Icono n="bien" t={20} /></i>}</button> })}</div><p class="gris">Toca la que no quieras.</p></>}
    <Boton tipo={elegir ? 'lleno' : 'borde'} icono="bajar" disabled={!n} onClick={va}>{!f && !mal ? 'Preparando…' : n > 1 ? `Guardar ${n} fotos en el móvil` : 'Guardar en el móvil'}</Boton>
    {menu && n > 0 && <p class="gris">Se abre el menú del móvil. Toca «{n > 1 ? `Guardar ${n} imágenes` : 'Guardar imagen'}» y {n > 1 ? 'quedan' : 'queda'} en tu fototeca.</p>}
    {mal && <p class="mal" role="alert">{mal}</p>}</div>)
}
