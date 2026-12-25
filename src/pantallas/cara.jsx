// La foto de perfil: se elige, se encuadra con el dedo y se guarda pequeña. Solo la ve su dueño: no pasa por la IA ni la ve nadie más.
import { useEffect, useRef, useState } from 'preact/hooks'
import { Boton, BotonFoto, Hoja, Icono } from '../piezas/basicas.jsx'

export const LADO = 512 // de sobra para verla en grande en el móvil, y pesa unos 50 KB
// Dónde cae la foto en un marco cuadrado de lado L: el zoom la agranda y nunca deja un hueco
export function encuadre(w, h, L, { z = 1, x = .5, y = .4 } = {}) {
  const k = L / Math.min(w, h) * Math.max(1, Math.min(4, z)), W = w * k, H = h * k, tope = (v, t) => Math.min(0, Math.max(L - t, v))
  return { W, H, x: tope(L / 2 - x * W, W), y: tope(L / 2 - y * H, H) }
}
// Mover el dedo es mover el centro. Se devuelve ya dentro de los topes, para que al volver atrás responda al momento
export function mueve(w, h, L, e, dx, dy) {
  const a = encuadre(w, h, L, e), b = { x: Math.min(0, Math.max(L - a.W, a.x + dx)), y: Math.min(0, Math.max(L - a.H, a.y + dy)) }
  return { ...e, x: (L / 2 - b.x) / a.W, y: (L / 2 - b.y) / a.H }
}
export async function recorta(img, e) {
  const c = document.createElement('canvas'), w = img.naturalWidth, h = img.naturalHeight, a = encuadre(w, h, LADO, e); c.width = c.height = LADO
  const p = c.getContext('2d'); p.fillStyle = '#fff'; p.fillRect(0, 0, LADO, LADO); p.imageSmoothingQuality = 'high'; p.drawImage(img, a.x, a.y, a.W, a.H)
  // Al volver a dibujarla se pierden la fecha y el sitio que lleva escondidos la original
  const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .86)); c.width = c.height = 1; if (!b) throw new Error('foto'); return b
}

// Redonda, con su foto o, si no hay, con lo que se pase dentro
export function Cara({ foto, t = 96, children, hacer }) {
  const [u, set] = useState(null)
  useEffect(() => { if (!foto) { set(null); return } const x = URL.createObjectURL(foto); set(x); return () => URL.revokeObjectURL(x) }, [foto])
  return <button type="button" class="cara" style={{ '--c': `${t}px` }} aria-label={foto ? 'Cambiar tu foto' : 'Poner tu foto'} onClick={hacer}>{u ? <img src={u} alt="" /> : children}<i aria-hidden="true"><Icono n={foto ? 'lapiz' : 'camara'} t={18} /></i></button>
}

export function TuFoto({ foto, abierta, alCerrar, alGuardar, alQuitar }) {
  const [img, setImg] = useState(null), [e, setE] = useState({ z: 1, x: .5, y: .4 }), [mal, setMal] = useState(''), [va, setVa] = useState(false), marco = useRef(), dedo = useRef(null), L = 280
  useEffect(() => { if (!abierta) { setImg(null); setMal(''); setVa(false) } }, [abierta])
  const elige = (f) => { setMal(''); const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { setE({ z: 1, x: .5, y: .4 }); setImg(i) }; i.onerror = () => { URL.revokeObjectURL(u); setMal('No he podido abrir esa foto. Prueba con otra.') }; i.src = u }
  const w = img?.naturalWidth, h = img?.naturalHeight, a = img && encuadre(w, h, L, e), pon = (dx, dy) => setE((v) => mueve(w, h, L, v, dx, dy))
  const guarda = async () => { setVa(true); try { await alGuardar(await recorta(img, e)); URL.revokeObjectURL(img.src); alCerrar() } catch { setMal('No he podido guardarla. Prueba otra vez.') } setVa(false) }
  const teclas = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }
  return (<Hoja titulo="Tu foto" abierta={abierta} alCerrar={alCerrar}>
    {img ? <>
      <div ref={marco} class="marco-cara" style={{ width: `${L}px`, height: `${L}px` }} role="img" tabIndex={0} aria-label="Tu foto en el marco. Muévela con el dedo o con las flechas."
        onKeyDown={(x) => { const t = teclas[x.key]; if (t) { x.preventDefault(); pon(...t) } }}
        onPointerDown={(x) => { marco.current.setPointerCapture(x.pointerId); dedo.current = [x.clientX, x.clientY] }}
        onPointerMove={(x) => { if (!dedo.current) return; const [q, r] = dedo.current; dedo.current = [x.clientX, x.clientY]; pon(x.clientX - q, x.clientY - r) }}
        onPointerUp={() => { dedo.current = null }} onPointerCancel={() => { dedo.current = null }}>
        <img src={img.src} alt="" draggable={false} style={{ width: `${a.W}px`, height: `${a.H}px`, transform: `translate(${a.x}px,${a.y}px)` }} /></div>
      <p class="nota centrado">Muévela con el dedo para encajarla.</p>
      <label class="zoom"><span class="etiqueta">Acercar</span><input type="range" min="1" max="4" step="0.05" value={e.z} onInput={(x) => { const z = +x.currentTarget.value; setE((v) => mueve(w, h, L, { ...v, z }, 0, 0)) }} /></label>
      {mal && <p class="mal" role="alert">{mal}</p>}
      <Boton disabled={va} onClick={guarda}>{va ? 'Guardando…' : 'Guardar'}</Boton><BotonFoto tipo="texto" icono={null} alElegir={elige}>Elegir otra</BotonFoto></>
      : <><p>Es opcional y solo la ves tú. No se la enseño a nadie ni a la IA.</p>{mal && <p class="mal" role="alert">{mal}</p>}
        <BotonFoto icono="fototeca" alElegir={elige}>{foto ? 'Cambiarla' : 'Elegir una foto'}</BotonFoto>{foto && <Boton tipo="texto" onClick={async () => { await alQuitar(); alCerrar() }}>Quitar mi foto</Boton>}</>}
  </Hoja>)
}
