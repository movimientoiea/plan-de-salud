// La llave de la copia de seguridad y cómo se abre una copia. No depende de la app: también lo usa la página suelta que va en Drive con las copias.
const EC = { name: 'ECDH', namedCurve: 'P-256' }, te = new TextEncoder(), td = new TextDecoder()
const url = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const bytes = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const fallo = (que) => Object.assign(new Error(que), { que })

// ---------- La llave, escrita ----------
// 14 grupos de 4, sin letras que se confundan (I, L, O, U). Los últimos 3 bytes son de control: dicen si falta o sobra algo
const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', LARGO = 56
const control = async (d) => new Uint8Array(await crypto.subtle.digest('SHA-256', d)).slice(0, 3)
async function escribe(d) {
  let n = 0, k = 0, s = ''
  for (const x of [...d, ...await control(d)]) { n = (n << 8) | x; k += 8; while (k >= 5) { k -= 5; s += LETRAS[(n >> k) & 31] } n &= (1 << k) - 1 }
  return s.match(/.{4}/g).join('-')
}
// Vale pegada con texto alrededor, en minúsculas o con espacios
async function lee(t) {
  const s = String(t).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '')
  if (s.length < LARGO) throw fallo('corta')
  for (let i = s.length - LARGO; i >= 0; i--) {
    const b = []; let n = 0, k = 0, bien = true
    for (const c of s.slice(i, i + LARGO)) { const v = LETRAS.indexOf(c); if (v < 0) { bien = false; break } n = (n << 5) | v; k += 5; if (k >= 8) { k -= 8; b.push((n >> k) & 255); n &= (1 << k) - 1 } }
    if (!bien) continue
    const d = new Uint8Array(b.slice(0, 32)); if ((await control(d)).every((x, j) => x === b[32 + j])) return d
  }
  throw fallo('mal')
}
export async function nuevaLlave() {
  const par = await crypto.subtle.generateKey(EC, true, ['deriveBits']), j = await crypto.subtle.exportKey('jwk', par.privateKey)
  return { llave: await escribe(bytes(j.d)), pub: { x: j.x, y: j.y } }
}
export const mismaLlave = async (a, b) => { const [x, y] = [await lee(a), await lee(b)]; return x.every((v, i) => v === y[i]) }

// ---------- Abrir una copia ----------
const secreto = async (mia, suya) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: suya }, mia, 256))
const publica = (p) => crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: p.x, y: p.y, ext: true }, EC, true, [])
export async function abrir(archivo, llave) {
  const b = new Uint8Array(await archivo.arrayBuffer()), corte = b.indexOf(10), fin = b.indexOf(10, corte + 1)
  if (corte !== 11 || td.decode(b.subarray(0, 11)) !== 'PLANDESALUD' || fin < 0) throw fallo('archivo')
  let cab; try { cab = JSON.parse(td.decode(b.subarray(12, fin))) } catch { throw fallo('archivo') }
  if (cab.v !== 1) throw fallo('version')
  const d = await lee(llave)
  // Primero, si es la llave de esta copia: así se distingue una llave que no es de un archivo estropeado
  let mia
  try {
    const otra = await crypto.subtle.generateKey(EC, true, ['deriveBits']); mia = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', d: url(d), x: cab.para.x, y: cab.para.y, ext: true }, EC, false, ['deriveBits'])
    const [p, q] = [await secreto(mia, otra.publicKey), await secreto(otra.privateKey, await publica(cab.para))]; if (!p.every((v, i) => v === q[i])) throw 0
  } catch { throw fallo('otra') }
  try {
    const comun = await crypto.subtle.importKey('raw', await secreto(mia, await publica(cab.epk)), 'HKDF', false, ['deriveKey'])
    const k = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: bytes(cab.sal), info: te.encode('plan-de-salud copia 1') }, comun, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
    return { ...cab, zip: new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(cab.iv), additionalData: b.subarray(0, fin + 1) }, k, b.subarray(fin + 1))) }
  } catch { throw fallo('rota') }
}

// ---------- Lo que lleva dentro ----------
export function piezas(zip) {
  const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength), f = zip.length - 22, r = new Map(); let i = v.getUint32(f + 16, true)
  for (let n = v.getUint16(f + 10, true); n > 0; n--) {
    const modo = v.getUint16(i + 10, true), tam = v.getUint32(i + 20, true), ln = v.getUint16(i + 28, true), sitio = v.getUint32(i + 42, true), nombre = td.decode(zip.subarray(i + 46, i + 46 + ln)), desde = sitio + 30 + v.getUint16(sitio + 26, true) + v.getUint16(sitio + 28, true), trozo = zip.subarray(desde, desde + tam)
    r.set(nombre, async () => modo === 0 ? trozo : new Uint8Array(await new Response(new Blob([trozo]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()))
    i += 46 + ln + v.getUint16(i + 30, true) + v.getUint16(i + 32, true)
  }
  return r
}
export const texto = async (p) => td.decode(await p())
export const DICE = { corta: 'Falta un trozo: la llave son 14 grupos de 4 letras y números.', mal: 'Hay algo mal en la llave. Cópiala entera otra vez.', otra: 'Esa llave no es la de esta copia. Prueba con la que tenías ese día.', archivo: 'Ese archivo no es una copia de Plan de salud. Acaba en «.copia».', version: 'Esa copia es de una versión más nueva. Actualiza la app y prueba otra vez.', rota: 'El archivo está dañado. Descárgalo otra vez o prueba con otra copia.' }
