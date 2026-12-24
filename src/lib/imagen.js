// «Guardar como imagen»: la semana dibujada como una pantalla de móvil. Nada sale del aparato hasta que él la comparte o la guarda.
const W = 390, H = 844, K = 3
const CLARO = { fondo: '#e6eaea', tinta: '#15181a', gris: '#50575b', linea: '#bfc6c8', filo: '#fff', rojo: '#d3231b', metal: ['#fbfcfc', '#c3cacc', '#eef1f1', '#aab2b5', '#f6f8f8', '#bfc6c8', '#f1f3f3', '#a7afb2', '#fbfcfc'] }
const OSCURO = { fondo: '#111415', tinta: '#f0f3f3', gris: '#aeb6b9', linea: '#3a4245', filo: '#111415', rojo: '#c22a20', metal: ['#59646a', '#262d30', '#4a5459', '#1f2528', '#586369', '#283033', '#4b555a', '#20272a', '#59646a'] }
const PASOS = [0, .12, .22, .36, .5, .62, .73, .87, 1]
const PLOMADA = 'M47 2.2h6V24h6v8c9 2 13 8 13 15c0 8-14 30-22 47c-8-17-22-39-22-47c0-7 4-13 13-15v-8h6z'

// filas: [qué, detalle, dato]
export async function imagenDeSemana({ titulo, fechas, letras, hechos, n, de, filas, noche }) {
  await Promise.all([400, 600, 700].map((p) => document.fonts.load(`${p} 32px Archivo`)))
  const c = noche ? OSCURO : CLARO, lienzo = document.createElement('canvas'); lienzo.width = W * K; lienzo.height = H * K
  const x = lienzo.getContext('2d'); x.scale(K, K); x.fillStyle = c.fondo; x.fillRect(0, 0, W, H)
  const pon = (t, px, py, { s = 16, p = 400, color = c.tinta, al = 'left', ancho } = {}) => { x.font = `${p} ${s}px Archivo, sans-serif`; if ('fontStretch' in x) x.fontStretch = ancho ? 'semi-expanded' : 'normal'; x.fillStyle = color; x.textAlign = al; x.fillText(t, px, py) }
  const mide = (t, s, p, ancho) => { x.font = `${p} ${s}px Archivo, sans-serif`; if ('fontStretch' in x) x.fontStretch = ancho ? 'semi-expanded' : 'normal'; return x.measureText(t).width }
  // Parte un texto en líneas que quepan
  const parte = (t, s, p, max, ancho) => { const l = []; for (const w of t.split(' ')) { const u = l.at(-1); if (u != null && mide(`${u} ${w}`, s, p, ancho) <= max) l[l.length - 1] = `${u} ${w}`; else l.push(w) } return l }
  const hueco = W - 40 - mide(fechas, 16, 400) - 12, tl = parte(titulo, 32, 700, hueco, true).slice(0, 2)
  tl.forEach((t, i) => pon(t, 20, 86 + i * 35, { s: 32, p: 700, ancho: true })); pon(fechas, W - 20, 86, { color: c.gris, al: 'right' })
  // La esfera, en reposo: la plomada cuelga a plomo
  const S = 300, R = S / 2, cx = W / 2, cy = 110 + (tl.length - 1) * 35 + R, pol = (r, a) => { const t = (a - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] }
  const g = x.createConicGradient ? x.createConicGradient(-70 * Math.PI / 180, cx, cy) : null; if (g) PASOS.forEach((k, i) => g.addColorStop(k, c.metal[i]))
  x.fillStyle = g ?? c.linea; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill()
  x.strokeStyle = c.tinta; for (let i = 0; i < 42; i++) { const b = i % 6 === 0, a = i * 360 / 42; x.globalAlpha = b ? 1 : .55; x.lineWidth = b ? 2 : 1; x.beginPath(); x.moveTo(...pol(R * .975, a)); x.lineTo(...pol(R * (b ? .905 : .93), a)); x.stroke() }
  x.globalAlpha = 1
  const h = S * .235, p = R * .665, al = Math.acos(h / p), tx = h * Math.sin(al), ty = h * Math.cos(al), forma = new Path2D(); forma.arc(cx, cy, h, 0, 7)
  forma.moveTo(cx + tx, cy + ty); forma.lineTo(cx, cy + p); forma.lineTo(cx - tx, cy + ty); forma.closePath(); forma.rect(cx - S * .011, cy - R, S * .022, R); forma.rect(cx - S * .045, cy - h - S * .035, S * .09, S * .035 + 4)
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.strokeStyle = c.filo; x.lineWidth = 6; x.lineJoin = 'round'; x.stroke(forma); x.fillStyle = c.tinta; x.fill(forma); x.restore()
  letras.forEach((t, i) => { const [a, b] = pol(R * .8, i * 360 / 7), si = hechos.includes(i); if (si) { x.fillStyle = c.tinta; x.beginPath(); x.arc(a, b, S * .056, 0, 7); x.fill() } pon(t, a, b + 5.4, { s: 15, p: 700, al: 'center', color: si ? c.fondo : c.tinta }) })
  pon(n, cx, cy + 14, { s: 68, p: 700, al: 'center', color: c.fondo, ancho: true }); pon(de, cx, cy + 34, { p: 600, al: 'center', color: c.fondo })
  let y = cy + R + 18
  for (const [t, d, v] of filas) {
    x.fillStyle = c.linea; x.fillRect(20, y, W - 40, 1); const vw = v ? mide(v, 22, 700) + 12 : 0, dl = parte(d, 16, 400, W - 40 - vw).slice(0, 3)
    pon(t, 20, y + 30, { s: 18, p: 600 }); dl.forEach((q, i) => pon(q, 20, y + 53 + i * 21, { color: c.gris })); if (v) pon(v, W - 20, y + 30, { s: 22, p: 700, al: 'right' }); y += 74 + (dl.length - 1) * 21
  }
  pon('aplom', 20, 812, { s: 32, p: 700, ancho: true }); const a = 20 + mide('aplom', 32, 700, true) + 2, z = .22
  x.fillStyle = c.tinta; x.beginPath(); x.arc(a + 11, 802, 10.5, 0, 7); x.fill(); x.save(); x.translate(a, 791); x.scale(z, z); x.fillStyle = c.rojo; x.fill(new Path2D(PLOMADA)); x.restore()
  return new Promise((bien) => lienzo.toBlob(bien, 'image/png'))
}
