import { useRef } from 'preact/hooks'
import { ESFUERZO, discos } from '../lib/calculo.js'
import { num } from '../lib/fechas.js'

// Las piezas de la marca Aplomo: el disco de acero, la plomada que señala y lo que se dibuja con ellas.
// Las medidas salen del lienzo, donde la esfera mide 350: aquí se dibujan igual y crecen o encogen enteras.
const PLOMADA = 'M47 -1h6V24h6v8c9 2 13 8 13 15c0 8-14 30-22 47c-8-17-22-39-22-47c0-7 4-13 13-15v-8h6z'
const pol = (r, a, c = r) => { const t = (a - 90) * Math.PI / 180; return [c + r * Math.cos(t), c + r * Math.sin(t)] }
const f1 = (n) => +n.toFixed(1)

export const Disco = ({ clase = '' }) => <span class={`disco-marca ${clase}`} aria-hidden="true"><i class="metal" /><svg viewBox="0 0 100 100"><path d={PLOMADA} class="f-rojo" /></svg></span>
export const Simbolo = ({ t = 24 }) => <svg class="simbolo" width={t} height={t} viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" class="f-tinta" /><path d={PLOMADA.replace('M47 -1h6V24', 'M47 2.200h6V24')} class="f-rojo" /></svg>
export const Palabra = ({ t = 54 }) => <span class="palabra-marca" role="img" aria-label="Aplomo" style={{ fontSize: `${t}px` }}><span aria-hidden="true">aplom</span><span style={{ marginTop: `${Math.round(t * .13)}px`, marginLeft: `${Math.round(t * .03)}px` }}><Simbolo t={Math.round(t * .64)} /></span></span>
// La plomada que cuelga: en rojo, señala lo que toca; en grafito, solo cuelga recta
export const Plomada = ({ alto = 84, ancho = 20, roja = true }) => { const w = ancho, k = roja ? 'rojo' : 'tinta'; return <svg class="plomada" width={w + 8} height={alto} viewBox={`0 0 ${w + 8} ${alto}`} aria-hidden="true"><path d={`M${w / 2 + 4} 0V${f1(alto - w * 1.7)}`} class={`s-${k}`} stroke-width="4" /><path d={`M4 ${f1(alto - w * 1.5)}a${w / 2} ${w / 2} 0 0 1 ${w} 0c0 ${f1(w * .5)}-${f1(w * .28)} ${f1(w)}-${w / 2} ${f1(w * 1.4)}c-${f1(w * .22)}-${f1(w * .4)}-${w / 2}-${f1(w * .9)}-${w / 2}-${f1(w * 1.4)}z`} class={`f-${k}`} /></svg> }

// Las rayas del borde: n grandes y entre cada dos, cinco finas
const Rayas = ({ n, giro = 360, desde = 0, cierra }) => { const R = 175, t = n * (cierra ? 5 : 6) + (cierra ? 1 : 0), paso = giro / (cierra ? t - 1 : t), cada = cierra ? 5 : 6
  return <g class="s-tinta">{Array.from({ length: t }, (_, k) => { const g = k % cada === 0, a = desde + k * paso, [x, y] = pol(R * .975, a, R), [X, Y] = pol(R * (g ? .905 : .93), a, R); return <path key={k} d={`M${f1(x)} ${f1(y)}L${f1(X)} ${f1(Y)}`} stroke-width={g ? 2 : 1} opacity={g ? 1 : .55} /> })}</g> }
// La plomada hecha aguja: un círculo con la punta fuera
const Aguja = ({ a, punta, cuerda, gris, cae }) => {
  const S = 350, R = 175, h = S * .235, p = R * punta, al = Math.acos(h / p), tx = h * Math.sin(al), ty = R - h * Math.cos(al)
  const forma = <><circle cx={R} cy={R} r={f1(h)} /><path d={`M${f1(R - tx)} ${f1(ty)}L${R} ${f1(R - p)}L${f1(R + tx)} ${f1(ty)}z`} /><rect x={f1(R - S * .011)} y={R} width={f1(S * .022)} height={f1(cuerda)} /><rect x={f1(R - S * .045)} y={f1(R + h - 4)} width={f1(S * .09)} height={f1(S * .035 + 4)} /></>
  return <g class={cae ? 'cae' : ''}><g class="aguja" style={{ transform: `rotate(${a.toFixed(2)}deg)` }}><g class="f-filo s-filo" stroke-width="6" stroke-linejoin="round">{forma}</g><g class={gris ? 'f-tinta' : 'f-rojo'}>{forma}</g></g></g>
}
// La esfera: hasta siete puntos, los hechos en grafito y la plomada en el que toca. En reposo cuelga recta, a plomo
export function Esfera({ puntos, hechos = [], toca = -1, n, de, dice, reposo, talla = 350, letra = 72 }) {
  const m = puntos.length, S = 350, R = 175, largos = puntos.some((t) => t.length > 1), fs = S * (largos ? .038 : .050), rr = S * (largos ? .064 : .056), quieta = reposo || toca < 0
  return (
    <div class={`esfera ${quieta ? 'reposo' : ''}`} role="img" aria-label={dice} style={{ '--talla': `${talla}px` }}>
      <div class="metal"><svg viewBox="0 0 350 350" aria-hidden="true"><Rayas n={m} /><Aguja a={quieta ? 180 : toca * 360 / m} punta={.665} cuerda={R + 4} gris={quieta} cae />
        {puntos.map((t, i) => { const [x, y] = pol(R * .8, i * 360 / m, R), si = i === toca && !quieta, h = hechos.includes(i), bajo = !quieta && i === (toca + m / 2) % m; return <g key={i}><circle cx={f1(x)} cy={f1(y)} r={f1(rr * (si ? 1.08 : 1))} class={si ? 'f-rojo s-filo' : h ? 'f-tinta' : bajo ? 'f-fondo' : quieta && !i ? 'punto-quieto' : 'f-nada'} stroke-width={si ? 3 : quieta && !i && !h ? 2 : 0} /><text x={f1(x)} y={f1(y + fs * .36)} text-anchor="middle" font-size={fs} class={si ? 'f-blanco' : h ? 'f-fondo' : 'f-tinta'}>{t}</text></g> })}</svg></div>
      <div class="centro" aria-hidden="true"><b style={{ fontSize: `${letra}px` }}>{n}</b><span>{de}</span></div>
    </div>)
}
// El disco del día: la plomada cuelga. Si queda algo en tu mano se ladea y se pone roja; si no, cuelga recta y en grafito, aunque te hayas pasado
// Cada nivel de la barra le pone un aro más al disco, hasta seis
export const EsferaDia = ({ n, ang = 0, dice, talla = 350, de = 'por hacer', nivel = 1, reposo = !n }) => (
  <div class={`esfera del-dia ${reposo ? 'reposo' : ''}`} role="img" aria-label={dice} style={{ '--talla': `${talla}px` }}>
    <div class="metal"><svg viewBox="0 0 350 350" aria-hidden="true"><Rayas n={12} />{Array.from({ length: Math.min(6, nivel - 1) }, (_, i) => <circle key={i} cx="175" cy="175" r={146 - i * 8} fill="none" class="s-gris" stroke-width="2" />)}<path d="M175 348V315" class="s-tinta" stroke-width="6" /><Aguja a={180 - (reposo ? 0 : ang)} punta={.76} cuerda={179} gris={reposo} cae /></svg></div>
    <div class="centro" aria-hidden="true"><b style={{ fontSize: '72px' }}>{n}</b><span>{de}</span></div>
  </div>)
// La barra con lo que llevas cargado: los discos de un lado, de mayor a menor
const ALTO = { 25: 150, 20: 140, 15: 122, 10: 104, 5: 82, 2.5: 64 }
export function Barra({ kg }) {
  let x = 44
  return <svg class="la-barra" viewBox="0 0 350 172" role="img" aria-label={`La barra, con ${num(kg)} kilos cargados`}><rect class="f-tinta" y="82" width="350" height="8" rx="4" /><rect class="f-tinta" x="28" y="76" width="9" height="20" rx="3" />
    {discos(kg).map((t, i) => { const w = t >= 10 ? 34 : t >= 5 ? 26 : 30, h = ALTO[t], a = x; x += w + 5; return <g key={i}><rect class="f-tinta" x={a} y={86 - h / 2} width={w} height={h} rx="6" /><text class="f-fondo" x={a + w / 2} y="92" text-anchor="middle" font-size="16">{num(t, 1)}</text></g> })}</svg>
}
// La esfera del esfuerzo: se toca, se arrastra o se mueve con las flechas
export function EsferaEsfuerzo({ valor, alCambiar }) {
  const ref = useRef(), tira = useRef(false), S = 350, R = 175, paso = 290 / 9, A = (i) => -145 + (i - 1) * paso
  const desde = (ev) => { const r = ref.current.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2; if (Math.hypot(x, y) < r.width * .12) return; const a = Math.atan2(x, -y) * 180 / Math.PI; alCambiar(Math.max(1, Math.min(10, Math.round((a + 145) / paso) + 1))) }
  const tecla = (ev) => { const v = valor || 5, n = { ArrowRight: v + 1, ArrowUp: v + 1, ArrowLeft: v - 1, ArrowDown: v - 1, Home: 1, End: 10 }[ev.key]; if (n) { ev.preventDefault(); alCambiar(Math.max(1, Math.min(10, n))) } }
  return (
    <div class="esfuerzo esfera" ref={ref} role="slider" tabIndex={0} aria-label="Esfuerzo del 1 al 10" aria-valuemin={1} aria-valuemax={10} aria-valuenow={valor || undefined} aria-valuetext={valor ? `${valor}. ${ESFUERZO[valor]}` : 'Sin elegir'} onKeyDown={tecla}
      onPointerDown={(e) => { tira.current = true; ref.current.setPointerCapture?.(e.pointerId); desde(e) }} onPointerMove={(e) => tira.current && desde(e)} onPointerUp={() => { tira.current = false }} onPointerCancel={() => { tira.current = false }}>
      <div class="metal"><svg viewBox="0 0 350 350" aria-hidden="true"><Rayas n={9} giro={290} desde={-145} cierra /><Aguja a={valor ? A(valor) : 180} punta={.645} cuerda={R * .6} gris={!valor} />
        {Array.from({ length: 10 }, (_, k) => { const i = k + 1, [x, y] = pol(R * .79, A(i), R), si = i === valor; return <g key={i}><circle cx={f1(x)} cy={f1(y)} r={f1(S * (.030 + .0032 * i))} class={si ? 'f-rojo s-filo' : i < valor ? 'f-tinta' : 'f-nada'} stroke-width={si ? 3 : 0} /><text x={f1(x)} y={f1(y + S * .017)} text-anchor="middle" font-size={S * .047} class={si ? 'f-blanco' : i < valor ? 'f-fondo' : 'f-tinta'}>{i}</text></g> })}
        {valor ? <text x={R} y={f1(R + S * .075)} text-anchor="middle" font-size={S * .22} class="f-blanco ancho">{valor}</text> : <text x={R} y={R + 10} text-anchor="middle" font-size="28" class="f-fondo ancho">Elige</text>}</svg></div>
    </div>)
}
// Doce horas de la tarde, de dos en dos: cuántas veces en cada tramo. La que toca vigilar, en rojo
export function EsferaHoras({ tramos, toca, dice }) {
  const S = 310, R = 155, m = Math.max(1, ...Object.values(tramos))
  return (
    <div class="esfera" role="img" aria-label={dice} style={{ '--talla': '310px' }}><div class="metal"><svg viewBox="0 0 310 310" aria-hidden="true">
      <g transform="scale(.8857)"><Rayas n={12} /></g>
      {Object.entries(tramos).filter(([, n]) => n > 0).map(([h, n]) => { const r = R * (.36 + .32 * n / m), a = (h % 12) * 30 + 2, [x, y] = pol(r, a, R), [X, Y] = pol(r, a + 56, R), [tx, ty] = pol(r - S * .045, a + 28, R), si = +h === toca; return <g key={h}><path d={`M${R} ${R}L${f1(x)} ${f1(y)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(X)} ${f1(Y)}z`} class={`s-filo ${si ? 'f-rojo' : 'f-tinta'}`} stroke-width="3" /><text x={f1(tx)} y={f1(ty + 6)} text-anchor="middle" font-size="18" class={si ? 'f-blanco' : 'f-fondo'}>{n}</text></g> })}
      {[12, 14, 16, 18, 20, 22].map((h) => { const [x, y] = pol(R * .81, (h % 12) * 30, R); return <text key={h} x={f1(x)} y={f1(y + 6)} text-anchor="middle" font-size="17" class="f-tinta">{h === 12 ? 24 : h}</text> })}
      <circle cx={R} cy={R} r={R * .14} class="f-filo" /></svg></div></div>)
}
// Un entreno, un disco: más grande, más esfuerzo
export const Peso = ({ n = 1, t, rojo, sin }) => { const s = Math.round(t ?? 26 + n * 2.4); return <svg class={`peso ${rojo ? 'rojo' : ''}`} width={s} height={s} viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" /><path d="M50 0v14" stroke-width="7" />{!sin && <text x="50" y="66" text-anchor="middle" font-size={n < 10 ? 48 : 44}>{n}</text>}</svg> }
// Lo hecho lleva su marca; lo que falta, el círculo vacío
// Barras con su cifra encima: horas dormidas, antojos por hora. «raya» es la línea de lo que se busca y «rayada», una barra distinta de las demás, también sin color
export function Horas({ l, max, raya, dice }) {
  const W = 342, H = 170, s = W / l.length, b = Math.min(34, s - 10), y = (n) => 28 + (H - 28) * (1 - Math.min(max, n) / max), dentro = (x) => raya && !x.rayada && !x.fuerte && H - y(x.v) > 34 // la cifra, dentro de la barra: así no pisa la raya
  return (<svg class="horas-g" viewBox={`0 0 ${W} ${H + 32}`} role="img" aria-label={dice}>
    <defs><pattern id="rayas" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="f-papel" /><path d="M0 0V7" class="s-tinta" stroke-width="6" /></pattern></defs>
    {raya && <path d={`M0 ${f1(y(raya))}H${W}`} class="s-gris" stroke-width="2" stroke-dasharray="3 6" />}
    {l.map((x, i) => { const cx = s * i + s / 2; return <g key={i}>{x.v != null && <><rect x={f1(cx - b / 2)} y={f1(Math.min(H - 3, y(x.v)))} width={f1(b)} height={f1(Math.max(3, H - y(x.v)))} class={x.fuerte ? 'f-rojo' : x.rayada ? 'rayada' : 'f-tinta'} fill={x.rayada ? 'url(#rayas)' : undefined} /><text x={f1(cx)} y={f1(Math.min(H - 3, y(x.v)) + (dentro(x) ? 22 : -8))} text-anchor="middle" class={dentro(x) ? 'f-papel d' : 'f-tinta n'}>{f1(x.v).toString().replace('.', ',')}</text></>}<text x={f1(cx)} y={H + 24} text-anchor="middle" class={x.fuerte ? 'f-tinta n' : 'f-gris'}>{x.t}</text></g> })}
    <path d={`M0 ${H}H${W}`} class="s-tinta" stroke-width="2" /></svg>)
}
export const Marca = ({ si = true }) => <i class={`marca-ok ${si ? 'si' : ''}`} aria-hidden="true">{si && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>}</i>
// El margen de una estimación: de cuánto a cuánto puede ir y, si hay plan, la línea roja que lo marca
export function Margen({ min, max, v, plan }) {
  const a = Math.min(min, v, plan ?? v), b = Math.max(max, v, plan ?? v), aire = Math.max(40, (b - a) * .45), lo = a - aire, hi = b + aire, X = (n) => f1(14 + (n - lo) / (hi - lo) * 322)
  return <svg class="margen" viewBox="0 0 350 58" aria-hidden="true">{Array.from({ length: 29 }, (_, i) => <path key={i} d={`M${14 + i * 11.5} 30V${i % 7 ? 44 : 52}`} class="s-gris" stroke-width={i % 7 ? 1.5 : 2} />)}<rect x={X(min)} y="16" width={f1(X(max) - X(min))} height="14" rx="7" class="f-tinta" /><circle cx={X(v)} cy="23" r="13" class="f-tinta s-fondo" stroke-width="4" />{plan != null && <path d={`M${X(plan)} 0V56`} class="s-rojo" stroke-width="4" />}</svg>
}
// La regla de los kilos: cada raya, 2,5. Se arrastra, y la marca roja se queda en el centro
export function Regla({ valor, alCambiar, nombre }) {
  const ref = useRef(), ini = useRef(null), v = valor ?? 0, W = 350, mid = 175, base = Math.round(v / 2.5) * 2.5, corre = (v - base) / 2.5 * 14
  const mueve = (e) => { if (!ini.current) return; const r = ref.current.getBoundingClientRect(), n = Math.max(0, Math.min(500, Math.round((ini.current.v - (e.clientX - ini.current.x) * (W / r.width) / 14 * 2.5) / 2.5) * 2.5)); if (n !== v) alCambiar(n) }
  const suelta = () => { ini.current = null }
  return (
    <div class="regla" ref={ref} role="slider" tabIndex={0} aria-label={`Kilos de ${nombre}, en la regla`} aria-valuemin={0} aria-valuemax={500} aria-valuenow={v} aria-valuetext={`${String(v).replace('.', ',')} kilos`}
      onKeyDown={(e) => { const d = { ArrowRight: 2.5, ArrowUp: 2.5, ArrowLeft: -2.5, ArrowDown: -2.5 }[e.key]; if (d) { e.preventDefault(); alCambiar(Math.max(0, v + d)) } }}
      onPointerDown={(e) => { ini.current = { x: e.clientX, v: base }; ref.current.setPointerCapture?.(e.pointerId) }} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta}>
      <svg viewBox="0 0 350 64" aria-hidden="true">{Array.from({ length: 27 }, (_, i) => { const k = i - 13, x = f1(mid + k * 14 - corre), n = base + k * 2.5, g = n % 10 === 0; return x > 6 && x < W - 6 && n >= 0 && <g key={k}><path d={`M${x} 0V${g ? 34 : 18}`} class="s-tinta" stroke-width="2" opacity={g ? 1 : .6} />{g && Math.abs(x - mid) > 22 && x > 22 && x < W - 22 && <text x={x} y="56" text-anchor="middle" font-size="16" class="f-gris">{n}</text>}</g> })}<rect x="170" y="0" width="10" height="64" class="f-rojo" /></svg>
    </div>)
}
// La línea pequeña de una marca o una medida, con su último punto
export function Chispa({ v }) {
  if (v.length < 2) return <span class="chispa" />
  const W = 78, H = 34, lo = Math.min(...v), k = Math.max(...v) - lo || 1, p = v.map((x, i) => [f1(5 + i * (W - 10) / (v.length - 1)), f1(H - 6 - (x - lo) / k * (H - 12))])
  return <svg class="chispa" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={'M' + p.map((q) => q.join(' ')).join('L')} class="s-tinta" stroke-width="2.5" stroke-linejoin="round" /><circle cx={p.at(-1)[0]} cy={p.at(-1)[1]} r="5" class="f-tinta" /></svg>
}
// Una medida grande y, al lado, qué es
export const Cifra = ({ n, children, letra = 88 }) => <p class="cifra-grande"><b style={{ fontSize: String(n).length > 4 ? `min(${letra}px, 17.5vw)` : `${letra}px` }}>{n}</b><span>{children}</span></p>
export const Espera = ({ children }) => <div class="espera" role="status"><span class="oscila" aria-hidden="true"><Plomada alto={76} ancho={20} /></span><div>{children}</div></div>

// Tres plomadas colgadas de la misma barra: rectas si todo va en su sitio, inclinadas si algo se va
export const TresPlomadas = ({ l }) => <ul class="tres-plomadas">{l.map(([t, v, d, va]) => <li key={t}><b>{t}</b><span class="cuelga" aria-hidden="true"><svg width="110" height="170" viewBox="0 0 110 170"><g transform={`rotate(${va * -13} 55 0)`}><path d="M55 0V109" class="s-tinta" stroke-width="4" /><path d="M37 116a18 18 0 0 1 36 0c0 18-10.100 36-18 50.400c-7.900-14.400-18-32.400-18-50.400z" class="f-tinta" /></g></svg></span><b class="dato">{v}</b><span class="gris">{d}</span></li>)}</ul>

// El día de un turno en un reloj de 24 horas: el arco es el turno y la plomada, lo que toca
export function Reloj24({ de, a, toca, dice }) {
  const R = 175, g = (h) => { const [x, y] = h.split(':').map(Number); return (x * 60 + y) / 4 }, A = g(de), B = g(a), [x, y] = pol(R * .6, A, R), [X, Y] = pol(R * .6, B, R), t = toca ? g(toca.h) : 180, k = toca ? 'f-rojo' : 'f-tinta'
  return (
    <div class={`esfera ${toca ? '' : 'reposo'}`} role="img" aria-label={dice} style={{ '--talla': '350px' }}>
      <div class="metal"><svg viewBox="0 0 350 350" aria-hidden="true"><Rayas n={12} />
        {[[0, R, 41], [6, 315, R + 6], [12, R, 321], [18, 35, R + 6]].map(([n, px, py]) => <text key={n} x={px} y={py} text-anchor="middle" font-size="19" class="f-tinta">{n}</text>)}
        <path d={`M${f1(x)} ${f1(y)}A${R * .6} ${R * .6} 0 ${(B - A + 360) % 360 > 180 ? 1 : 0} 1 ${f1(X)} ${f1(Y)}`} class="s-tinta" stroke-width="21" />
        <g class="cae"><g class="aguja" style={{ transform: `rotate(${t}deg)` }}><path d={`M${f1(R * .712)} ${f1(R * .784)}L${R} ${f1(R * .12)}L${f1(R * 1.288)} ${f1(R * .784)}z`} class={`${k} s-filo`} stroke-width="3" /></g></g>
        <circle cx={R} cy={R} r="63" class={k} /></svg></div>
      <div class="centro" aria-hidden="true"><b style={{ fontSize: '32px' }}>{toca ? toca.h : 'Hecho'}</b>{toca && <span>{toca.corto}</span>}</div>
    </div>)
}
