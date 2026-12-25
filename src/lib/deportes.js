// Cualquier deporte, con minutos y ritmo. Reglas fijas, sin IA y sin importar nada: vale igual en el móvil y en el servidor.
// MET: Compendio de Actividad Física para adultos, 2024 (pacompendium.com). Entre paréntesis en FUENTE va el código de cada valor.
// Un valor con «e» no sale tal cual en el Compendio: es un cálculo a partir del valor general (un 20 % menos o más, o el punto medio). Lleva más margen.
export const GRUPOS = { pelota: 'Con pelota', raqueta: 'Raqueta', correr: 'Correr y monte', ruedas: 'Bici y ruedas', agua: 'Agua', combate: 'Combate', clases: 'Clases y baile', maquinas: 'Máquinas', nieve: 'Nieve y hielo', otros: 'Otros' }
// Lo que sirve para no juntar cargas ni chocar con lo que alguien cuida
//   C corre y frena · S salta · H brazos por encima de la cabeza · P cansa las piernas · G golpes o caídas
const D = (k, t, g, met, cod, pal = '', z = '', mas = '') => ({ k, t, g, met: met.map((x) => +String(x).replace('e', '')), est: met.map((x) => /e/.test(x)), cod, pal, z, mas })
export const DEPORTES = [
  D('futbol', 'Fútbol', 'pelota', ['5.6e', 7, 9.5], '15610, 15605', 'futbito pachanga partido futbol 7 futbol 11 soccer', 'CSP', 'partido'),
  D('futbol-sala', 'Fútbol sala', 'pelota', ['6.2e', 7.8, '9.4e'], '15195', 'futsal futbito', 'CSP', 'partido'),
  D('baloncesto', 'Baloncesto', 'pelota', [6, 7.5, 8], '15050, 15055, 15040', 'basket basquet 3x3', 'CSPH', 'partido'),
  D('balonmano', 'Balonmano', 'pelota', ['6.4e', 8, '9.6e'], '15330', 'handball', 'CSPHG', 'partido'),
  D('voleibol', 'Voleibol', 'pelota', [3, 4, 6], '15720, 15710, 15711', 'voley volley', 'SPH', 'partido'),
  D('voley-playa', 'Vóley playa', 'pelota', ['6.4e', 8, '9.6e'], '15725', 'voleibol arena volley', 'CSPH', 'partido'),
  D('rugby', 'Rugby', 'pelota', ['5e', 6.3, 8.3], '15562, 15560', 'touch', 'CSPG', 'partido'),
  D('hockey', 'Hockey', 'pelota', ['6.2e', 7.8, '9.4e'], '15350', 'hierba', 'CP', 'partido'),
  D('beisbol', 'Béisbol', 'pelota', [4, 5, 6], '15625, 15620, 15640', 'sofbol softball', 'CH', 'partido'),
  D('ultimate', 'Ultimate', 'pelota', ['6.4e', 8, '9.6e'], '15250', 'frisbee disco', 'CSP', 'partido'),
  D('padel', 'Pádel', 'raqueta', [4.5, 6, 6.9], '15685, 15680; Carrasco 2011', 'paddle pala', 'CPH', 'partido'),
  D('tenis', 'Tenis', 'raqueta', [5, 6.8, 8], '15695, 15675, 15676', 'tennis', 'CPH', 'partido'),
  D('fronton', 'Frontón', 'raqueta', ['5.6e', 7, 10], '15530, 15520', 'pelota vasca frontenis raquetbol', 'CPH', 'partido'),
  D('squash', 'Squash', 'raqueta', ['5.8e', 7.3, 12], '15652, 15650', '', 'CPH', 'partido'),
  D('badminton', 'Bádminton', 'raqueta', [5.5, 7, 9], '15030, 15020, 15025', 'volante', 'CSPH', 'partido'),
  D('ping-pong', 'Tenis de mesa', 'raqueta', ['3.2e', 4, '4.8e'], '15660', 'ping pong pimpon', '', 'partido'),
  D('correr', 'Correr', 'correr', [6.5, 7.5, 9.3], '12028, 12020, 12050', 'running carrera trote footing cinta series 10k 5k maraton', 'CP', 'km'),
  D('trail', 'Correr por monte', 'correr', ['7.4e', 9.3, '11.2e'], '12140', 'trail montana cross obstaculos spartan', 'CSP', 'km'),
  D('senderismo', 'Senderismo', 'correr', [3.8, 5.3, 7.8], '17081, 17082, 17012', 'ruta excursion hiking monte caminata trekking', 'P', 'km'),
  D('nordica', 'Marcha nórdica', 'correr', [4.3, 5.3, 8.5], '17302, 17304, 17305', 'bastones', '', 'km'),
  D('escalada', 'Escalada', 'correr', [5.8, 7.3, 8.8], '15537, 15535, 15534', 'rocodromo boulder bulder rapel', 'H'),
  D('bici', 'Bici', 'ruedas', [4.3, 7, 9], '01015, 01016, 01017', 'ciclismo carretera gravel', 'P', 'km'),
  D('btt', 'Bici de montaña', 'ruedas', [5.8, 8.5, '10.2e'], '01013, 01009', 'btt mtb enduro', 'PG', 'km'),
  D('bici-electrica', 'Bici eléctrica', 'ruedas', [4, 6, 6.8], '01088, 01084, 01080', 'ebike', '', 'km'),
  D('patines', 'Patines', 'ruedas', [7, 7.5, 9.8], '15590, 15591, 15592', 'patinar roller patinaje', 'PG', 'km'),
  D('skate', 'Skate', 'ruedas', ['4e', 5, 6], '15580, 15582', 'monopatin longboard', 'SPG'),
  D('nadar', 'Nadar', 'agua', [5.8, 8, 9.8], '18240, 18290, 18230', 'natacion piscina largos crol braza', 'H', 'm'),
  D('aguas-abiertas', 'Nadar en el mar', 'agua', ['4.8e', 6, 10.5], '18300, 18285', 'aguas abiertas travesia playa', 'H', 'm'),
  D('aquagym', 'Aquagym', 'agua', [3.8, 5.5, 7.5], '18356, 18355, 18358', 'gimnasia agua', ''),
  D('waterpolo', 'Waterpolo', 'agua', ['8e', 10, '12e'], '18360', '', 'HG', 'partido'),
  D('surf', 'Surf', 'agua', ['2.4e', 3, 5], '18220, 18222', 'bodyboard olas', 'H'),
  D('paddle-surf', 'Paddle surf', 'agua', [3.8, 6.5, 9.8], '18226, 18224, 18228', 'sup tabla remo', 'H'),
  D('piragua', 'Piragua', 'agua', ['4e', 5, 9], '18100, 18106', 'kayak canoa', 'H', 'km'),
  D('remo', 'Remo', 'agua', [3.5, 5.8, 12], '18070, 18050, 18080', 'traina trainera barco', 'P', 'km'),
  D('vela', 'Vela', 'agua', [3, 3.3, 4.5], '18120, 18140, 18130', 'barco', ''),
  D('windsurf', 'Windsurf y kitesurf', 'agua', ['4e', 5, 11], '18380, 18385', 'kite', 'HG'),
  D('buceo', 'Buceo', 'agua', [5.3, 5.8, 6.8], '18202, 18204, 18208', 'submarinismo snorkel', ''),
  D('boxeo', 'Boxeo', 'combate', [5.8, 7.8, 9.3], '15110, 15120, 15125', 'saco guantes sparring', 'HG'),
  D('kickboxing', 'Kickboxing y muay thai', 'combate', [5.3, 7.3, 10.3], '15425, 15457, 15430', 'k1 thai full contact', 'SPG'),
  D('jiu-jitsu', 'Jiu-jitsu y MMA', 'combate', [5.3, '7.8e', 10.3], '15425, 15430', 'bjj grappling luchas lucha artes marciales mixtas', 'PHG'),
  D('judo', 'Judo', 'combate', [5.3, '7.8e', 10.3], '15425, 15430', '', 'PHG'),
  D('karate', 'Kárate y taekwondo', 'combate', [5.3, '7.8e', 10.3], '15425, 15430', 'artes marciales krav maga kung fu defensa personal', 'SPG'),
  D('esgrima', 'Esgrima', 'combate', ['4.8e', 6, 9.8], '15200, 15203', 'espada florete', 'CP'),
  D('cross', 'Entreno cruzado', 'clases', [5, 7.5, 11], '02035, 02040, 02214', 'crossfit wod box hyrox funcional', 'SPH'),
  D('hiit', 'HIIT', 'clases', ['5.6e', 7, 11], '02210, 02214', 'intervalos tabata', 'SP'),
  D('pesas-clase', 'Clase con barra y discos', 'clases', [3.5, 5, 6], '02054, 02052, 02050', 'body pump bodypump', 'PH'),
  D('spinning', 'Ciclo', 'clases', [6.8, 9, '10.8e'], '01200, 01270', 'spinning indoor bici clase', 'P'),
  D('aerobic', 'Aeróbic y step', 'clases', [4.8, 7.3, 8], '02005, 02000, 02006', 'body combat', 'SP'),
  D('zumba', 'Zumba', 'clases', [5.5, 6.5, '7.8e'], '02315, 02310', 'baile clase', 'SP'),
  D('baile', 'Baile', 'clases', [3, 4.8, 6], '03040, 03090, 03005', 'salsa bachata bailar', ''),
  D('ballet', 'Ballet y danza', 'clases', ['4e', 5, 6.8], '03010, 03012', 'contemporaneo jazz', 'S'),
  D('yoga', 'Yoga', 'clases', [2.3, 2.7, 4], '02175, 02185, 02160', 'vinyasa hatha power', ''),
  D('pilates', 'Pilates', 'clases', [1.8, 2.8, '3.4e'], '02103, 02105', 'reformer core', ''),
  D('taichi', 'Taichí', 'clases', ['2.6e', 3.3, 6], '15670, 15674', 'chi kung qi gong', ''),
  D('calistenia', 'Calistenia', 'clases', [2.8, 3.8, 7.5], '02024, 02022, 02020', 'dominadas parque barras', 'H'),
  D('comba', 'Comba', 'clases', ['7.2e', 9, 11], '02069, 02068', 'saltar cuerda', 'SP'),
  D('eliptica', 'Elíptica', 'maquinas', [5, '7e', 9], '02048, 02049', '', 'P'),
  D('bici-aire', 'Bici de aire', 'maquinas', [4, 6.8, 8.8], '01214, 01200, 01290 (los de la bici estática: con brazos no viene)', 'assault airbike air bike echo airdyne crossfit brazos', 'PH'),
  D('bici-estatica', 'Bici estática', 'maquinas', [4, 6.8, 8.8], '01214, 01200, 01290', 'zwift rodillo', 'P', 'km'),
  D('remo-maquina', 'Remo en máquina', 'maquinas', [5, 7.3, 11], '02071, 02070, 02073', 'concept2 ergometro', 'P', 'm'),
  D('ski-maquina', 'Ski en máquina', 'maquinas', ['5.4e', 6.8, 10.5], '02080, 02082', 'skierg concept2', 'H', 'm'),
  D('escaladora', 'Escaleras en máquina', 'maquinas', ['7.4e', 9.3, '11.2e'], '02065', 'stairmaster escaladora', 'P'),
  D('esqui', 'Esquí y snow', 'nieve', [4.3, 6.3, 8], '19150, 19160, 19170', 'snowboard alpino', 'PG', 'activo'),
  D('esqui-fondo', 'Esquí de fondo', 'nieve', [6.8, 8.5, 11.3], '19080, 19090, 19100', 'nordico travesia', 'P', 'km'),
  D('raquetas', 'Raquetas de nieve', 'nieve', ['4.2e', 5.3, 10], '19190, 19192', '', 'P', 'km'),
  D('patinar-hielo', 'Patinar sobre hielo', 'nieve', [5.5, 7, 9], '19020, 19030, 19040', 'patinaje', 'PG'),
  D('golf', 'Golf', 'otros', [3.5, 4.3, '5.2e'], '15290, 15265', 'hoyos', ''),
  D('caballo', 'Montar a caballo', 'otros', [3.8, 5.5, 7.3], '15400, 15370, 15395', 'equitacion hipica', 'G'),
  D('gimnasia', 'Gimnasia artística', 'otros', ['3e', 3.8, 6], '15300, 15138', 'acrobacias', 'SHG'),
  D('cama-elastica', 'Cama elástica', 'otros', ['5e', 6.3, 10.3], '15700, 15702', 'trampolin', 'SP'),
]
export const de = (k) => DEPORTES.find((d) => d.k === k) ?? null
// Lo que no está en la lista: valores prudentes, siempre como estimación
export const otro = (t) => ({ k: 'otro', t, g: 'otros', met: [3.5, 5, 7], est: [true, true, true], cod: '', pal: '', z: '', mas: '' })
export const RITMOS = [
  { n: 0, t: 'Suave', d: 'Hablas sin problema.', e: 4 },
  { n: 1, t: 'Normal', d: 'Hablas, pero a ratos.', e: 6 },
  { n: 2, t: 'Fuerte', d: 'Casi no puedes hablar.', e: 8 },
]
export const nivelDe = (e) => e >= 8 ? 2 : e >= 6 ? 1 : 0

// ---------- Buscar ----------
const liso = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
// Primero lo que empieza igual; después, lo que lo lleva dentro o es otra forma de llamarlo. «Andar» abre la hoja que ya existe
export function busca(q) {
  const n = liso(q); if (!n) return []
  return DEPORTES.map((d) => { const t = liso(d.t), p = liso(d.pal); return [d, t === n ? 0 : t.startsWith(n) ? 1 : ` ${t}`.includes(` ${n}`) ? 2 : ` ${p}`.includes(` ${n}`) ? 3 : 9] }).filter((x) => x[1] < 9).sort((a, b) => a[1] - b[1]).map((x) => x[0])
}
export const esAndar = (q) => /^(andar|caminar|paseo|pasear)$/.test(liso(q))

// ---------- Gasto ----------
// Con distancia, el ritmo de verdad manda sobre la palabra: [km/h desde, MET]
const CORRER = [[0, 3.3], [6.4, 6.5], [6.9, 7.8], [8, 8.5], [8.8, 9], [9.6, 9.3], [10.7, 10.5], [11.2, 11], [12, 11.8], [12.8, 12], [13.8, 12.5], [14.4, 13], [15, 14.8]]
const BICI = [[0, 4], [16, 6.8], [19.3, 8], [22.5, 10], [25.7, 12]]
export function metDe(d, n, { km, min } = {}) {
  const l = d.k === 'correr' ? CORRER : d.k === 'bici' ? BICI : null, v = l && km > 0 && min > 0 ? km / min * 60 : 0
  return v ? { met: l.findLast((x) => v >= x[0])[1], est: false } : { met: d.met[n], est: d.est[n] }
}
// Calorías de más: se resta 1 MET, lo que gastarías igual sin moverte. Como en el resto de la app. Las del reloj mandan si las pones
export function gasta(d, n, min, kg, x = {}) {
  if (!kg || !(min > 0)) return null
  const { met, est } = metDe(d, n, { ...x, min }), k = (met - 1) * kg * min / 60, m = est ? .3 : .2, r5 = (v) => Math.round(v / 5) * 5
  return { kcal: Math.round(k), min: r5(k * (1 - m)), max: r5(k * (1 + m)), est }
}

// ---------- Cómo cuenta ----------
// Día de la semana: 20 minutos o más, y al menos 4 MET. Es lo que sale puesto; se cambia con un toque
export const cuentaDia = (d, n, min, x) => min >= 20 && metDe(d, n, { ...x, min }).met >= 4
// Minutos para los 150 de la semana (OMS): lo fuerte, desde 6 MET, cuenta doble; por debajo de 3, no suma
export const minutosOMS = (d, n, min, x) => { const m = metDe(d, n, { ...x, min }).met; return m >= 6 ? min * 2 : m >= 3 ? min : 0 }
// Deja las piernas cargadas para mañana
export const cargaPiernas = (d, n, min) => d.z.includes('P') && n > 0 && min >= 40
// Lo que alguien cuida, contra lo que pide el deporte. Apuntarlo se puede siempre: esto solo evita que la app lo proponga o lo anime
export function chocaCon(d, cuidado) {
  const c = liso(cuidado), t = (l) => [...l].some((x) => d.z.includes(x))
  return /rodilla|tobillo|cadera|pie\b/.test(c) && t('CS') || /hombro|codo|muneca/.test(c) && t('H') || /espalda|lumbar|cuello/.test(c) && t('SG')
}
// El mismo deporte, dos veces el mismo día: se pregunta antes de guardar
export const repetido = (hechos, k, fecha) => hechos.find((e) => e.deporte === k && e.fecha === fecha && !e.borrado) ?? null
