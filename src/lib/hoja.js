// Una hoja A4 para llevar o imprimir: se dibuja aquí, en el móvil, y no sale de él hasta que la compartes
const W = 794, H = 1123, K = 2, M = 56
const TINTA = '#15181a', GRIS = '#50575b', LINEA = '#bfc6c8', ROJO = '#d3231b'
const PLOMADA = 'M47 2.2h6V24h6v8c9 2 13 8 13 15c0 8-14 30-22 47c-8-17-22-39-22-47c0-7 4-13 13-15v-8h6z'

async function hojas({ titulo, nombre, fechas, pie, grupos, preguntas }) {
  await Promise.all([400, 600, 700].map((p) => document.fonts.load(`${p} 32px Archivo`)))
  const todas = []; let x, y
  const letra = (s, p, ancho) => { x.font = `${p} ${s}px Archivo, sans-serif`; if ('fontStretch' in x) x.fontStretch = ancho ? 'semi-expanded' : 'normal' }
  const pon = (t, px, py, { s = 14, p = 400, color = TINTA, al = 'left', ancho } = {}) => { letra(s, p, ancho); x.fillStyle = color; x.textAlign = al; x.fillText(t, px, py) }
  const parte = (t, s, p, max) => { letra(s, p); const l = []; for (const w of String(t ?? '').split(/[ \n]+/)) { const u = l.at(-1); if (u != null && x.measureText(`${u} ${w}`).width <= max) l[l.length - 1] = `${u} ${w}`; else l.push(w) } return l }
  const raya = (py, c = LINEA, h = 1) => { x.fillStyle = c; x.fillRect(M, py, W - 2 * M, h) }
  const nueva = () => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; x = c.getContext('2d'); x.scale(K, K); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); todas.push(c); y = M + 20 }
  const cabe = (n) => { if (y + n > H - 92) nueva() }
  nueva(); pon(titulo, M, y + 12, { s: 34, p: 700, ancho: true }); y += 42; pon([nombre, fechas].filter(Boolean).join('. '), M, y, { s: 15, color: GRIS }); y += 34
  for (const [g, l] of grupos) {
    cabe(92); raya(y, TINTA, 2); y += 26; pon(g, M, y, { s: 18, p: 700 }); y += 12
    l.forEach(([a, b, c], i) => { const d = parte(b, 13, 400, W - 2 * M - 230); cabe(26 + d.length * 17); if (i) raya(y); pon(a, M, y + 21, { s: 14, p: 600 }); d.forEach((t, j) => pon(t, M + 180, y + 21 + j * 17, { s: 13, color: GRIS })); pon(c, W - M, y + 21, { s: 15, p: 700, al: 'right' }); y += 15 + Math.max(1, d.length) * 17 }); y += 12
  }
  if (preguntas.length) { cabe(92); raya(y, TINTA, 2); y += 26; pon('Lo que quiero preguntarte', M, y, { s: 18, p: 700 }); y += 10; for (const q of preguntas) { const d = parte(q, 14, 400, W - 2 * M - 22); cabe(12 + d.length * 19); pon('·', M + 4, y + 20, { s: 18, p: 700 }); d.forEach((t, j) => pon(t, M + 22, y + 20 + j * 19)); y += 10 + d.length * 19 } }
  todas.forEach((c, i) => {
    x = c.getContext('2d'); raya(H - 72); parte(pie, 11, 400, W - 2 * M - 150).forEach((t, j) => pon(t, M, H - 50 + j * 15, { s: 11, color: GRIS })); if (todas.length > 1) pon(`${i + 1} de ${todas.length}`, W - M, H - 28, { s: 11, color: GRIS, al: 'right' })
    letra(18, 700, true); const an = x.measureText('aplom').width, px = W - M - an - 14; pon('aplom', px, H - 46, { s: 18, p: 700, ancho: true }); const a = px + an + 1, z = .125; x.fillStyle = TINTA; x.beginPath(); x.arc(a + 6.2, H - 51.7, 6, 0, 7); x.fill(); x.save(); x.translate(a - .05, H - 58); x.scale(z, z); x.fillStyle = ROJO; x.fill(new Path2D(PLOMADA)); x.restore()
  })
  return todas
}
// Un PDF de los de toda la vida: cada página, su dibujo. Sin librerías
export async function enPDF(datos) {
  const l = await hojas(datos), fotos = await Promise.all(l.map((c) => new Promise((bien, mal) => c.toBlob(async (b) => b ? bien(new Uint8Array(await b.arrayBuffer())) : mal(new Error('sin imagen')), 'image/jpeg', .92))))
  const e = new TextEncoder(), trozos = [], sitio = []; let n = 0; const echa = (t) => { const b = typeof t === 'string' ? e.encode(t) : t; trozos.push(b); n += b.length }, obj = (i, ...p) => { sitio[i] = n; echa(`${i} 0 obj\n`); p.forEach(echa); echa('\nendobj\n') }
  // El título, en UTF-16 para que las tildes se lean bien
  const utf = (t) => `<FEFF${[...t].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('')}>`
  echa('%PDF-1.4\n'); echa(new Uint8Array([37, 226, 227, 207, 211, 10]))
  obj(1, `<</Type/Catalog/Pages 2 0 R/Lang(es-ES)/ViewerPreferences<</DisplayDocTitle true>>>>`); obj(2, `<</Type/Pages/Count ${l.length}/Kids[${l.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}]>>`); obj(3, `<</Title${utf(datos.titulo)}/Creator(Aplomo)>>`)
  l.forEach((c, i) => { const p = 4 + i * 3, d = 'q 595 0 0 842 0 0 cm /F Do Q'; obj(p, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</F ${p + 2} 0 R>>>>/Contents ${p + 1} 0 R>>`); obj(p + 1, `<</Length ${d.length}>>stream\n${d}\nendstream`); obj(p + 2, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${fotos[i].length}>>stream\n`, fotos[i], '\nendstream') })
  const x = n; echa(`xref\n0 ${sitio.length}\n0000000000 65535 f \n${sitio.slice(1).map((s) => `${String(s).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${sitio.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`)
  return new Blob(trozos, { type: 'application/pdf' })
}
