// La foto se encoge en el móvil: se lee igual de bien y sube en un segundo con poca cobertura.
import { hoy, suma } from './fechas.js'
const cargar = (f) => new Promise((ok, mal) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 1000) }; i.onerror = mal; i.src = u })
export async function prepararFoto(archivo, max = 2000) { return (await encoger(archivo, max)).foto }
export async function encoger(archivo, max, calidad = 0.84) {
  let img
  try { img = await createImageBitmap(archivo, { imageOrientation: 'from-image' }) } catch { img = await cargar(archivo) }
  const W = img.width || img.naturalWidth, H = img.height || img.naturalHeight, k = Math.min(1, max / Math.max(W, H))
  const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k)
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height)
  const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', calidad))
  const r = { foto: b, ancho: c.width, alto: c.height }
  img.close?.(); c.width = c.height = 1 // el iPhone libera así la memoria
  if (!b) throw new Error('foto')
  return r
}
// El día de una foto de otro día, para apuntarla en el suyo. Si es de hoy, muy vieja o no lleva fecha, null
export async function diaDe(archivo, tope) { const f = await fechaDe(archivo); return f && f < hoy() && f >= suma(hoy(), -tope) ? f : null }
// La fecha en que se hizo la foto, que viaja escondida dentro del archivo (EXIF). null si no la lleva.
export async function fechaDe(archivo) {
  try {
    const v = new DataView(await archivo.slice(0, 262144).arrayBuffer())
    if (v.getUint16(0) !== 0xffd8) return null
    for (let p = 2; p + 4 < v.byteLength;) {
      const m = v.getUint16(p), n = v.getUint16(p + 2)
      if (m === 0xffe1 && v.getUint32(p + 4) === 0x45786966) {
        const t = p + 10, l = v.getUint16(t) === 0x4949, u2 = (o) => v.getUint16(t + o, l), u4 = (o) => v.getUint32(t + o, l)
        const busca = (o, ks) => { const c = u2(o), r = {}; for (let i = 0; i < c; i++) { const e = o + 2 + i * 12, k = u2(e); if (ks.includes(k)) r[k] = [u4(e + 8), u4(e + 4)] } return r }
        const a = busca(u4(4), [0x8769, 0x0132]), b = a[0x8769] ? busca(a[0x8769][0], [0x9003, 0x9004]) : {}, d = b[0x9003] ?? b[0x9004] ?? a[0x0132]
        if (!d) return null
        const s = Array.from({ length: 10 }, (_, i) => String.fromCharCode(v.getUint8(t + d[0] + i))).join('')
        return /^\d{4}:\d\d:\d\d$/.test(s) && s > '2000' ? s.replaceAll(':', '-') : null
      }
      if ((m & 0xff00) !== 0xff00) return null
      p += 2 + n
    }
  } catch { /* sin fecha */ }
  return null
}
