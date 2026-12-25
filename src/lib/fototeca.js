// Sacar tus fotos de la app: del móvil al menú de compartir del móvil, sin pasar por ningún sitio
import { hoy } from './fechas.js'
import { bajarArchivo } from './baja.js'

// Las fotos se guardan encogidas y así pierden su fecha: se la devolvemos, para que la fototeca las ponga en su día
export async function conFecha(b, fecha) {
  const a = new Uint8Array(await b.arrayBuffer()); if (a[0] !== 0xff || a[1] !== 0xd8 || (a[2] === 0xff && a[3] === 0xe1)) return b
  const h = new Date(), t = `${fecha.replaceAll('-', ':')} ${fecha === hoy() ? h.toTimeString().slice(0, 8) : '12:00:00'}\0`, x = new Uint8Array(4 + 6 + 8 + 18 + 30 + 40), v = new DataView(x.buffer), T = 10
  v.setUint16(0, 0xffe1); v.setUint16(2, x.length - 2); x.set([0x45, 0x78, 0x69, 0x66, 0, 0], 4)
  v.setUint16(T, 0x4949); v.setUint16(T + 2, 42, true); v.setUint32(T + 4, 8, true)
  const pon = (o, k, tipo, n, dato) => { v.setUint16(T + o, k, true); v.setUint16(T + o + 2, tipo, true); v.setUint32(T + o + 4, n, true); v.setUint32(T + o + 8, dato, true) }
  v.setUint16(T + 8, 1, true); pon(10, 0x8769, 4, 1, 26)
  v.setUint16(T + 26, 2, true); pon(28, 0x9003, 2, 20, 56); pon(40, 0x9004, 2, 20, 76)
  for (let i = 0; i < 20; i++) x[T + 56 + i] = x[T + 76 + i] = t.charCodeAt(i)
  return new Blob([a.subarray(0, 2), x, a.subarray(2)], { type: 'image/jpeg' })
}
export const archivoDe = async (b, fecha, nombre) => new File([await conFecha(b, fecha)], `Aplomo ${fecha} ${nombre}.jpg`, { type: 'image/jpeg' })
export const porElMenu = (l) => !!navigator.canShare?.({ files: l })
// true si salieron, false si lo dejó. En el ordenador, donde no hay menú, se descargan
export async function saca(l) {
  if (!porElMenu(l)) { for (const f of l) { bajarArchivo(f, f.name); await new Promise((r) => setTimeout(r, 300)) } return true }
  try { await navigator.share({ files: l }); return true } catch (e) { if (e.name === 'AbortError') return false; throw e }
}
