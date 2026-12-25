// Nube de mentira para probar la app entera sin tocar la de verdad: Supabase, Claude y las funciones reales con Deno.
import http from 'node:http'
import { spawn } from 'node:child_process'
import { createHash, randomUUID, webcrypto as wc } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const SERVICIO = 'servicio', T = { invitaciones: [], perfil: [], entrenos: [], medidas: [], retratos: [], dietas: [], dias: [], gasto_ia: [], semanas: [], platos: [], avisos: [], avisos_hechos: [], copias: [], salud: [], llaves: [], mejoras: [], tablas: [], preguntas: [], ejercicios_avisos: [] }, claves = { ronda: 'ronda-de-prueba' }, usuarios = [], fotos = new Map(), fechas = new Map(), modo = { clave: true, ia: 'bien', lento: 600 }, visto = [], recuerda = [], enlaces = new Set()
const DEL_SERVIDOR = ['lectura', 'lectura_estado', 'lectura_error', 'lectura_desde', 'analisis', 'analisis_estado', 'analisis_error', 'analisis_desde', 'informe', 'informe_estado', 'informe_error', 'informe_desde', 'respuesta_estado', 'respuesta_error', 'respuesta_desde', 'fallos', 'actualizado', 'creado']
const invita = () => T.invitaciones.push({ codigo_hash: createHash('sha256').update('codigo-de-prueba-1234567890ab').digest('hex'), email: null, caduca: '2099-01-01T00:00:00Z', usada: null }); invita()
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const jwt = (u) => `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: u.id, role: 'authenticated', aud: 'authenticated', email: u.email, exp: Math.floor(Date.now() / 1000) + (modo.dura ?? 3600) })}.firmafal`
const sesion = (u) => ({ access_token: jwt(u), token_type: 'bearer', expires_in: modo.dura ?? 3600, expires_at: Math.floor(Date.now() / 1000) + (modo.dura ?? 3600), refresh_token: 'r-' + u.id, user: publico(u) })
const publico = (u) => ({ id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: {}, user_metadata: {}, created_at: '2026-12-23T00:00:00Z' })
const cuerpo = (q) => new Promise((ok) => { const p = []; q.on('data', (d) => p.push(d)); q.on('end', () => ok(Buffer.concat(p))) })
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': '*' }
const quien = (q) => { const t = (q.headers.authorization || '').replace('Bearer ', '') || q.headers.apikey; if (t === SERVICIO) return { rol: 'servicio' }; try { const c = JSON.parse(Buffer.from(t.split('.')[1], 'base64url')); return { rol: 'usuario', id: c.sub } } catch { return { rol: 'nadie' } } }
const cmp = (a, b) => typeof a === 'number' ? a - Number(b) : String(a).localeCompare(String(b))
function filtra(l, sp) {
  for (const [k, v] of sp) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(k)) continue
    const [, no, o, x] = v.match(/^(not\.)?(\w+)\.(.*)$/s); const [k0, k1] = k.split(/->>?/), val = (r) => k1 ? r[k0]?.[k1] : r[k0]; const f = { eq: (r) => String(val(r)) === x, neq: (r) => String(r[k]) !== x, gt: (r) => cmp(r[k], x) > 0, gte: (r) => cmp(r[k], x) >= 0, lt: (r) => cmp(r[k], x) < 0, lte: (r) => cmp(r[k], x) <= 0, is: (r) => String(val(r) ?? null) === x, in: (r) => x.slice(1, -1).split(',').includes(String(val(r))) }[o]
    l = l.filter((r) => no ? !f(r) : f(r))
  }
  return l
}
const srv = http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://x'), di = (e, c, h = {}) => { s.writeHead(e, { ...CORS, 'content-type': 'application/json', ...h }); s.end(c === undefined ? '' : Buffer.isBuffer(c) ? c : JSON.stringify(c)) }
  if (q.method === 'OPTIONS' && !u.pathname.startsWith('/functions')) return di(204)
  const b = await cuerpo(q), j = () => { try { return JSON.parse(b.toString()) } catch { return {} } }, p = u.pathname, yo = quien(q)
  if (p === '/_modo') { Object.assign(modo, j()); return di(200, modo) }
  if (p === '/_sembrar') { for (const [t, l] of Object.entries(j())) T[t].push(...l.map((x) => ({ user_id: usuarios[0].id, actualizado: new Date().toISOString(), creado: new Date().toISOString(), borrado: false, ...x }))); return di(200, {}) }
  if (p === '/_poner') { const c = j(); Object.assign(T.perfil[0], c.perfil ?? {}); for (const t of c.limpia ?? []) T[t].length = 0; if (c.dia) { const d = T.dias.find((x) => x.fecha === c.dia.fecha); if (d) Object.assign(d, c.dia); else T.dias.push({ id: randomUUID(), user_id: usuarios[0].id, borrado: false, actualizado: new Date().toISOString(), ...c.dia }) } return di(200, {}) }
  if (p === '/_ver') return di(200, { T, visto, claves, recuerda, sesiones: usuarios.map(sesion), fotos: [...fotos.keys()] })
  // Se pierde la nube entera y se empieza en otra, vacía
  if (p === '/_desastre') { for (const t in T) T[t].length = 0; usuarios.length = 0; fotos.clear(); fechas.clear(); invita(); return di(200, {}) }
  // Pone fecha a las fotos, para probar los paquetes por meses
  if (p === '/_fechar') { for (const [k, f] of Object.entries(j())) for (const x of fotos.keys()) if (x.includes(k)) fechas.set(x, { creada: f, tocada: f }); return di(200, {}) }
  if (p === '/auth/v1/token') { const c = j(); if (u.searchParams.get('grant_type') === 'refresh_token') { const x = !modo.caducada && usuarios.find((y) => 'r-' + y.id === c.refresh_token); return x ? di(200, sesion(x)) : di(400, { code: 'refresh_token_not_found', message: 'Invalid Refresh Token' }) } const x = usuarios.find((y) => y.email === c.email && y.clave === c.password); return x ? di(200, sesion(x)) : di(400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }) }
  if (p === '/auth/v1/recover') { recuerda.push({ email: j().email, a: u.searchParams.get('redirect_to') }); return di(200, {}) }
  if (p === '/auth/v1/user') { const x = usuarios.find((y) => y.id === yo.id); if (x && q.method === 'PUT') { if (j().password === x.clave) return di(422, { code: 422, error_code: 'same_password', msg: 'New password should be different from the old password.' }); x.clave = j().password } return x ? di(200, publico(x)) : di(401, { msg: 'bad jwt' }) }
  // El permiso de un solo uso con el que «entrada» llama a la IA en nombre de su dueño
  if (p === '/auth/v1/admin/generate_link') { if (yo.rol !== 'servicio') return di(403, {}); const x = usuarios.find((y) => y.email === j().email); enlaces.add('h-' + x.id); return di(200, { ...publico(x), action_link: '', email_otp: '', hashed_token: 'h-' + x.id, redirect_to: '', verification_type: 'magiclink' }) }
  if (p === '/auth/v1/verify') { const c = j(), x = enlaces.delete(c.token_hash) && usuarios.find((y) => 'h-' + y.id === c.token_hash); return x ? di(200, sesion(x)) : di(403, { error_code: 'otp_expired', msg: 'caducado' }) }
  if (p === '/auth/v1/logout') return di(204)
  if (p === '/auth/v1/admin/users') { if (yo.rol !== 'servicio') return di(403, {}); if (q.method === 'GET') return di(200, { users: usuarios.map(publico), aud: '' }); const c = j(); if (usuarios.some((x) => x.email === c.email)) return di(422, { code: 422, error_code: 'email_exists', msg: 'A user with this email address has already been registered' }); if (!T.invitaciones.some((x) => x.email?.toLowerCase() === c.email.toLowerCase() && !x.usada && x.caduca > new Date().toISOString())) return di(500, { code: 500, error_code: 'unexpected_failure', msg: 'Database error creating new user' }); const n = { id: randomUUID(), email: c.email, clave: c.password }; usuarios.push(n); return di(200, publico(n)) }
  if (p.startsWith('/auth/v1/admin/users/')) { if (yo.rol !== 'servicio') return di(403, {}); const x = usuarios.find((y) => y.id === p.split('/').pop()); if (!x) return di(404, { code: 404, error_code: 'user_not_found', msg: 'User not found' }); if (q.method === 'DELETE') { if (modo.sinBorrar) return di(500, { msg: 'fallo' }); usuarios.splice(usuarios.indexOf(x), 1); for (const t in T) T[t] = T[t].filter((r) => r.user_id !== x.id); return di(200, {}) } if (q.method === 'PUT') x.clave = j().password; return di(200, publico(x)) }
  if (p.startsWith('/rest/v1/')) {
    if (p.startsWith('/rest/v1/rpc/')) { if (yo.rol !== 'servicio') return di(403, { message: 'permission denied' }); const c = j(); if (p.endsWith('es_de_casa')) { const u = usuarios.find((x) => x.id === c.u); return di(200, u?.casa === true) } if (p.endsWith('mete_en_casa')) { usuarios.find((x) => x.id === c.u).casa = true; return di(204) } if (p.endsWith('copia_parada')) { const x = modo.sinCopia ? usuarios[0].id : null; modo.sinCopia = false; return di(200, x) } if (p.endsWith('guardar_clave_servidor')) claves[c.n] ??= c.v; return di(200, claves[c.n] ?? null) }
    const t = p.split('/')[3]; if (!T[t]) return di(404, { message: 'no existe' }); if (yo.rol === 'nadie') return di(401, { message: 'sin permiso' })
    const mias = () => yo.rol === 'servicio' ? T[t] : T[t].filter((r) => r.user_id === yo.id)
    if (q.method === 'GET') {
      let l = filtra(mias(), u.searchParams); const o = u.searchParams.get('order'); if (o) { const [k, d] = o.split('.'); l = [...l].sort((a, z) => (d === 'desc' ? -1 : 1) * cmp(a[k], z[k])) }
      l = l.slice(Number(u.searchParams.get('offset') || 0)).slice(0, Number(u.searchParams.get('limit') || 1000))
      if ((q.headers.accept || '').includes('pgrst.object')) return l.length === 1 ? di(200, l[0]) : di(406, { code: 'PGRST116', details: `The result contains ${l.length} rows`, message: 'x' })
      return di(200, l)
    }
    if (q.method === 'POST') {
      const c = j(), l = Array.isArray(c) ? c : [c], k = u.searchParams.get('on_conflict')
      if (t === 'mejoras' && l.some((f) => !/^[a-z]{1,20}(\/[a-z]{1,20})?$/.test(f.pantalla) || !['hoy', 'entreno', 'comida', 'cuerpo', 'plan', 'suplementos', 'yo', 'otra'].includes(f.seccion) || (f.tipo !== 'encanta' && f.texto.trim().length < 3))) return di(400, { code: '23514', message: 'check' })
      if (t === 'ejercicios_avisos' && l.some((f) => !['no_esta', 'cambiado', 'dibujo_mal'].includes(f.tipo) || !f.nombre || f.nombre.length > 60 || Object.keys(f).some((x) => !['id', 'tipo', 'nombre', 'clave', 'elegida', 'zona', 'cosa', 'motivo'].includes(x)))) return di(400, { code: '23514', message: 'check' })
      for (const f of l) { if (yo.rol === 'usuario') { const mal = Object.keys(f).filter((x) => DEL_SERVIDOR.includes(x) || (t === 'preguntas' && !['id', 'user_id', 'fecha', 'hora', 'texto', 'previa', 'contexto', 'borrado'].includes(x)) || (t === 'mejoras' && !['id', 'tipo', 'texto', 'seccion', 'pantalla', 'version'].includes(x))); if (mal.length || t === 'gasto_ia' || t === 'invitaciones' || t === 'avisos_hechos' || t === 'copias' || t === 'salud' || t === 'llaves') return di(403, { code: '42501', message: 'permission denied ' + mal }) }
        if (t === 'avisos_hechos' && T[t].some((r) => r.user_id === f.user_id && r.que === f.que && r.dia === f.dia)) return di(409, { code: '23505', message: 'duplicate key' })
        const ya = k && T[t].find((r) => r[k] === f[k]); if (ya && /ignore-duplicates/.test(q.headers.prefer || '')) continue; if (ya) Object.assign(ya, f, { actualizado: new Date().toISOString() }); else T[t].push({ user_id: yo.id, creado: new Date().toISOString(), ...(t === 'copias' ? { id: T[t].length + 1, hecha: new Date().toISOString() } : {}), ...(t === 'mejoras' ? { estado: 'recibida', visto: false, respuesta: null } : {}), ...f, actualizado: new Date().toISOString() }) }
      return di(201)
    }
    if (q.method === 'DELETE') { const l = filtra(mias(), u.searchParams); T[t] = T[t].filter((r) => !l.includes(r)); return di(204) }
    if (q.method === 'PATCH') { const l = filtra(mias(), u.searchParams); for (const r of l) Object.assign(r, j(), { actualizado: new Date().toISOString() }); return /return=representation/.test(q.headers.prefer || '') ? di(200, l) : di(204) }
  }
  if (p === '/storage/v1/object/list/fotos') {
    const c = j(), pre = `fotos/${c.prefix}/`, r = new Map(); if (yo.rol === 'usuario' && !`${c.prefix}/`.startsWith(`${yo.id}/`)) return di(200, [])
    for (const [k, v] of fotos) if (k.startsWith(pre)) { const [n, m] = k.slice(pre.length).split('/'), f = fechas.get(k); r.set(n, m ? { name: n, id: null } : { name: n, id: k, created_at: f.creada, updated_at: f.tocada, metadata: { size: v.length } }) }
    return di(200, [...r.values()].sort((a, z) => a.name < z.name ? -1 : 1).slice(c.offset ?? 0, (c.offset ?? 0) + (c.limit ?? 100)))
  }
  // Borrar fotos: solo las de su carpeta
  if (p === '/storage/v1/object/fotos' && q.method === 'DELETE') { const l = j().prefixes ?? []; if (yo.rol === 'usuario' && l.some((x) => !x.startsWith(`${yo.id}/`))) return di(403, { statusCode: '403', message: 'rls' }); return di(200, l.filter((x) => fotos.delete('fotos/' + x)).map((name) => ({ name }))) }
  if (p.startsWith('/storage/v1/object/')) {
    const k = decodeURIComponent(p.replace('/storage/v1/object/', '').replace('authenticated/', ''))
    if (q.method === 'GET') return fotos.has(k) ? di(200, fotos.get(k), { 'content-type': 'image/jpeg' }) : di(400, { statusCode: '404', error: 'not_found', message: 'Object not found' })
    if (yo.rol === 'usuario' && !k.startsWith(`fotos/${yo.id}/`)) return di(403, { statusCode: '403', message: 'rls' })
    const i = b.indexOf(Buffer.from([0xff, 0xd8, 0xff])), f = b.lastIndexOf(Buffer.from([0xff, 0xd9])); if (fotos.has(k) && q.headers['x-upsert'] !== 'true') return di(400, { statusCode: '409', error: 'Duplicate', message: 'The resource already exists' }); const ahora = new Date().toISOString(); fotos.set(k, b.subarray(i, f + 2)); fechas.set(k, { creada: fechas.get(k)?.creada ?? ahora, tocada: ahora }); return di(200, { Key: k, Id: randomUUID() })
  }
  if (p.startsWith('/functions/v1/')) {
    const r = await fetch(`http://127.0.0.1:${p.endsWith('alta') ? 9101 : p.endsWith('avisar') ? 9104 : p.endsWith('copia') ? 9105 : p.endsWith('entrada') ? 9106 : p.endsWith('cambios') ? 9107 : p.endsWith('cuenta') ? 9108 : modo.clave ? 9102 : 9103}/${u.search}`, { method: q.method, headers: { 'content-type': q.headers['content-type'] || 'application/json', authorization: q.headers.authorization || '', origin: q.headers.origin || '', ...(q.headers['x-ronda'] ? { 'x-ronda': q.headers['x-ronda'] } : {}), ...(q.headers['x-copia'] ? { 'x-copia': q.headers['x-copia'] } : {}) }, body: q.method === 'POST' ? b : undefined })
    s.writeHead(r.status, { ...Object.fromEntries(r.headers), }); return s.end(Buffer.from(await r.arrayBuffer()))
  }
  di(404, { p })
})
// ---------- Claude de mentira: revisa que la petición cumpla las normas de la API ----------
const mira = (e, donde = 'esquema') => { const m = []; if (e && typeof e === 'object') { if (e.anyOf && (e.type || e.properties)) m.push(donde + ': anyOf con type'); if (e.type === 'object' && e.additionalProperties !== false) m.push(donde + ': additionalProperties'); if (Array.isArray(e.type)) m.push(donde + ': type lista'); for (const k of ['minimum', 'maximum', 'oneOf', 'not', 'nullable', 'maxItems']) if (k in e) m.push(donde + ': ' + k); if (e.properties) { for (const k of e.required ?? []) if (!e.properties[k]) m.push(donde + ': falta ' + k); for (const [k, v] of Object.entries(e.properties)) m.push(...mira(v, donde + '.' + k)) } if (e.items) m.push(...mira(e.items, donde + '[]')); for (const v of e.anyOf ?? []) m.push(...mira(v, donde)) } return m }
const LEIDO = { es_tabla: true, titulo: 'Pecho y hombro', tipo: 'fuerza', dudas: 'El último ejercicio está medio borrado: he puesto plancha.', bloques: [
  { nombre: 'A', formato: '', ejercicios: [{ nombre: 'Press banca', series: 4, reps: '8', kg: null, detalle: 'Descanso 90 s', musculos: ['pecho', 'tríceps'], dudoso: false }, { nombre: 'Press militar', series: 3, reps: '10', kg: null, detalle: '', musculos: ['hombros', 'tríceps'], dudoso: false }, { nombre: 'Aperturas con mancuernas', series: 3, reps: '12', kg: 14, detalle: '', musculos: ['pecho'], dudoso: false }] },
  { nombre: 'B', formato: '3 rondas', ejercicios: [{ nombre: 'Fondos en paralelas', series: null, reps: '12', kg: null, detalle: '', musculos: ['tríceps', 'pecho'], dudoso: false }, { nombre: 'Elevaciones laterales', series: null, reps: '15', kg: 8, detalle: '', musculos: ['hombros'], dudoso: false }, { nombre: 'Plancha', series: null, reps: '40 s', kg: null, detalle: '', musculos: ['abdomen'], dudoso: true }] }] }
const al = (t) => t.split(',')
const DIETA = { es_dieta: true, dudas: 'En la cena, la opción 2 sale cortada por abajo: puede faltar un alimento.', menus: [
  { nombre: 'Con boniato', comidas: [{ nombre: 'Comida', hora: '14:30', nota: '', opciones: [{ kcal: 690, alimentos: al('180|Boniato,220|Lomo de cerdo - La Huerta,170|Verdura variada,100|+ Proteinas Sabor Vainilla - La Huerta,8|Aceite de Oliva') }, { kcal: 735, alimentos: al('180|Boniato,170|Verdura variada,230|Lubina,100|+ Proteinas Sabor Vainilla - La Huerta,8|Aceite de Oliva') }] }, { nombre: 'Snack', hora: '', nota: 'Con canela, si quieres', opciones: [{ kcal: 240, alimentos: al('220|Skyr natural,80|Fresas,10|Nueces') }] }, { nombre: 'Cena', hora: '', nota: '', opciones: [{ kcal: 555, alimentos: al('40|Pan integral,240|Bacalao,260|Verdura variada,100|+ Proteinas Sabor Vainilla - La Huerta,8|Aceite de Oliva') }, { kcal: 460, alimentos: al('12|Aceite de Oliva,140|Tomate,80|Sardinas - La Huerta,50|Aguacate') }] }] },
  { nombre: 'Sin boniato', comidas: [{ nombre: 'Comida', hora: '14:30', nota: '', opciones: [{ kcal: 505, alimentos: al('220|Lomo de cerdo - La Huerta,260|Verdura variada,100|+ Proteinas Sabor Vainilla - La Huerta,8|Aceite de Oliva') }] }, { nombre: 'Cena', hora: '', nota: '', opciones: [{ kcal: 545, alimentos: al('40|Pan integral,260|Verdura variada,240|Ternera magra,8|Aceite de Oliva') }] }] }],
  suplementos: [{ cuando: 'Con la comida', cosas: ['1 cápsula de omega 3'], nota: 'Con un vaso de agua' }, { cuando: 'Con el desayuno', cosas: ['1 cápsula de vitamina D'], nota: '' }] }
const ANALIZADO = { valoracion: 'Has cargado sobre todo pecho y hombro, con un esfuerzo alto. Es tu tercer entreno de la semana y el más duro de los tres.', siguiente: 'Toca pierna o espalda: la espalda lleva 12 días parada. Deja un día de descanso antes si mañana notas el hombro cargado.', comer: 'En las próximas dos horas, algo con proteína y con hidrato: pollo con arroz o yogur con fruta. Bebe agua, que has sudado.', aviso: null, titular: 'Buen día de empuje: ahora toca tirar' }
const SEMANA = { titular: 'Tres entrenos y menos picoteo: vas en la buena dirección', bien: ['Has entrenado tus tres días.', 'Has podido con 5 de los 7 antojos.', 'La proteína se ha quedado cerca de lo que pide tu plan.'], frena: 'Los antojos se juntan entre las 19 y las 21, y los días que duermes poco son más.', cambio: { que: 'Tómate el snack a las 18:30', como: 'Déjalo preparado al mediodía y tómatelo antes de que llegue la hora mala, no después.' }, entreno: 'Empieza por la espalda, que lleva 12 días parada. Deja un día entre pecho y hombro.', comida: 'Deja la cena preparada los días que entrenas: son los que más se te complican.', aviso: null }
const PLATO = { es_comida: true, etiqueta: false, titulo: 'Montadito de lomo y bravas', margen: 25, dudas: 'No sé si el pan llevaba mantequilla: no la he contado.', items: [
  { n: 'Patatas bravas', cuanto: '', gr: 200, kcal100: 190, p100: 2.5, h100: 24, g100: 9.5 }, { n: 'Montadito de lomo', cuanto: '2 unidades', gr: 180, kcal100: 240, p100: 15, h100: 25, g100: 9 },
  { n: 'Salsa brava', cuanto: '', gr: 40, kcal100: 180, p100: 1, h100: 8, g100: 16 }, { n: 'Cerveza', cuanto: '1 caña', gr: 200, kcal100: 43, p100: 0.4, h100: 3.5, g100: 0 }],
  pregunta: { texto: '¿Cuánta salsa te has comido?', linea: 2, opciones: [{ t: 'Casi nada', gr: 10, kcal100: 180, p100: 1, h100: 8, g100: 16 }, { t: 'La mitad', gr: 20, kcal100: 180, p100: 1, h100: 8, g100: 16 }, { t: 'Toda', gr: 40, kcal100: 180, p100: 1, h100: 8, g100: 16 }] } }
const lin = (n, gr, kcal100, p100, h100, g100, cuanto = '') => ({ n, cuanto, gr, kcal100, p100, h100, g100 })
const CONSULTA = {
  carta: { se_entiende: true, respuesta: 'Aquí se cena bien: tira de plancha y de verdura.', mejor_otro_dia: 'Las bravas con alioli y las croquetas.', dudas: null, opciones: [
    { nombre: 'Bacalao a la plancha y ensalada', como: 'Pide el aceite aparte.', margen: 25, items: [lin('Bacalao', 220, 95, 18, 0, 2.5), lin('Ensalada', 180, 25, 1.2, 3.5, 0.4), lin('Aceite de oliva', 15, 900, 0, 0, 100)] },
    { nombre: 'Media de solomillo al whisky y espinacas', como: 'La salsa, aparte.', margen: 30, items: [lin('Solomillo de cerdo', 150, 165, 26, 0, 6.5), lin('Salsa al whisky', 40, 200, 1, 8, 16), lin('Espinacas con garbanzos', 180, 130, 6, 12, 6)] },
    { nombre: 'Salmorejo y media de gambas', como: 'Sin más pan.', margen: 30, items: [lin('Salmorejo', 220, 110, 2, 9, 7.5), lin('Gambas', 90, 100, 21, 0, 1.5), lin('Caña', 200, 43, 0.4, 3.5, 0, '1 caña')] }] },
  casa: { se_entiende: true, respuesta: 'Con eso te sale una cena redonda.', mejor_otro_dia: null, dudas: 'He supuesto que el queso es fresco.', opciones: [{ nombre: 'Tortilla de calabacín con queso', como: 'Pocha el calabacín, cuaja los huevos y pon el queso al final.', margen: 12, items: [lin('Huevo', 180, 143, 12.6, 0.7, 9.5, '3 unidades'), lin('Calabacín', 250, 17, 1.2, 3.1, 0.3), lin('Queso fresco', 80, 170, 12, 3, 12), lin('Aceite de oliva', 5, 900, 0, 0, 100)] }] },
  duda: { se_entiende: true, respuesta: 'Sí, te caben. Dos cañas son unas 170 kcal: tómatelas con la cena y deja el pan para otro día.', mejor_otro_dia: null, dudas: null, opciones: [{ nombre: 'Dos cañas', como: '', margen: 10, items: [lin('Cerveza', 400, 43, 0.4, 3.5, 0, '2 cañas')] }] } }
// ---------- El servicio de avisos de mentira: hace de iPhone, descifra lo que llega y mira la firma ----------
const EC = { name: 'ECDH', namedCurve: 'P-256' }, movil = await wc.subtle.generateKey(EC, true, ['deriveBits']), mpub = Buffer.from(await wc.subtle.exportKey('raw', movil.publicKey)), msec = Buffer.from(wc.getRandomValues(new Uint8Array(16))), llegan = []
const hkdf = async (sal, ikm, info, n) => Buffer.from(await wc.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info }, await wc.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8))
const push = http.createServer(async (q, s) => {
  const b = await cuerpo(q); if (q.url === '/_ver') { s.writeHead(200, { ...CORS, 'content-type': 'application/json' }); return s.end(JSON.stringify({ llegan, p256dh: mpub.toString('base64url'), auth: msec.toString('base64url') })) }
  if (q.url.startsWith('/baja')) { s.writeHead(410); return s.end() }
  // Como Apple: el tema tiene que ser base64 de verdad, de 32 letras como mucho
  if (q.headers.topic && (!/^[\w-]{1,32}$/.test(q.headers.topic) || q.headers.topic.length % 4 === 1 || q.url.startsWith('/sintema'))) { llegan.push({ mal: 'BadWebPushTopic' }); s.writeHead(400, { 'content-type': 'application/json' }); return s.end('{"reason":"BadWebPushTopic"}') }
  try {
    const sal = b.subarray(0, 16), n = b[20], suya = b.subarray(21, 21 + n), ecdh = Buffer.from(await wc.subtle.deriveBits({ name: 'ECDH', public: await wc.subtle.importKey('raw', suya, EC, false, []) }, movil.privateKey, 256))
    const ikm = await hkdf(msec, ecdh, Buffer.concat([Buffer.from('WebPush: info\0'), mpub, suya]), 32), cek = await hkdf(sal, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(sal, ikm, Buffer.from('Content-Encoding: nonce\0'), 12)
    const claro = Buffer.from(await wc.subtle.decrypt({ name: 'AES-GCM', iv }, await wc.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), b.subarray(21 + n)))
    const [, t, k] = q.headers.authorization.match(/^vapid t=([^,]+), k=(.+)$/), [h, c, f] = t.split('.'), cc = JSON.parse(Buffer.from(c, 'base64url'))
    const firma = await wc.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await wc.subtle.importKey('raw', Buffer.from(k, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']), Buffer.from(f, 'base64url'), Buffer.from(`${h}.${c}`))
    llegan.push({ m: JSON.parse(claro.subarray(0, claro.lastIndexOf(2)).toString()), firma, aud: cc.aud, sub: cc.sub, dura: cc.exp - Date.now() / 1000, enc: q.headers['content-encoding'], ttl: q.headers.ttl, topic: q.headers.topic, k }); s.writeHead(201); s.end()
  } catch (e) { console.log('push', e); llegan.push({ mal: String(e) }); s.writeHead(400); s.end() }
})
push.listen(9300)
// «Pregúntale a Aplomo»: varias vueltas con consultas. modo.pregunta = { pide: [[nombre, entrada]…] por vuelta, dice: la respuesta, para: con qué acaba }
const DICE = { respuesta: 'Sí, vas bien. Has entrenado lo que tocaba y no te has saltado comidas.\n\nEl peso se mueve solo de un día a otro.', haz: 'Apunta tu peso el lunes al levantarte.', pregunta_nutricionista: null, reglas: [] }
let antesDe = null
function charla(b, mal) {
  const p = modo.pregunta ?? {}, vuelta = (b.messages.length + 1) / 2
  if (!Array.isArray(b.system) || !b.system[0].cache_control) mal.push('system sin memoria')
  for (const h of b.tools ?? []) { if (!h.strict) mal.push(h.name + ' sin strict'); mal.push(...mira(h.input_schema, h.name)) }
  if ((JSON.stringify(b).match(/"cache_control"/g) ?? []).length > 4) mal.push('más de 4 puntos de memoria')
  b.messages.forEach((m, i) => { if (m.role !== (i % 2 ? 'assistant' : 'user')) mal.push('turnos'); if (i % 2) { const ids = m.content.filter((c) => c.type === 'tool_use').map((c) => c.id), r = b.messages[i + 1].content; if (ids.some((k, n) => r[n]?.tool_use_id !== k)) mal.push('falta un resultado'); if (!m.content.some((c) => c.signature === 'x' + i)) mal.push('sin lo que pensó') } })
  // Solo se añade al final: lo de antes, idéntico
  if (vuelta > 1 && JSON.stringify(b.messages.slice(0, -2)) !== antesDe) mal.push('ha cambiado lo de antes'); antesDe = JSON.stringify(b.messages)
  const pide = p.pide?.[vuelta - 1], firma = { type: 'thinking', thinking: '', signature: 'x' + b.messages.length }
  return pide ? { content: [firma, ...pide.map(([name, input], n) => ({ type: 'tool_use', id: `t${vuelta}-${n}`, name, input }))], stop_reason: 'tool_use' } : { content: [firma, { type: 'text', text: JSON.stringify({ ...DICE, ...(p.dice ?? {}) }) }], stop_reason: p.para ?? 'end_turn' }
}
const claude = http.createServer(async (q, s) => {
  const b = JSON.parse((await cuerpo(q)).toString()), mal = [...mira(b.output_config?.format?.schema)], preg = Array.isArray(b.system), sale = preg && charla(b, mal); if (preg) b.system = b.system[0].text
  for (const k of ['temperature', 'top_p', 'top_k', 'thinking', 'tool_choice']) if (k in b) mal.push('no admite ' + k)
  if (q.headers['anthropic-version'] !== '2026-10-21') mal.push('versión'); if (!q.headers['x-api-key']) mal.push('clave')
  const lee = /tabla de entrenamiento/.test(b.system), dieta = /la dieta que un nutricionista/.test(b.system), sem = /Una vez por semana lees/.test(b.system), pla = /calculando platos a ojo/.test(b.system), cons = /Te pregunta antes de comer/.test(b.system), impre = /qué ha cambiado en su día/.test(b.system), cuad = /cuadrante de turnos de un mes/.test(b.system), medi = /Copias las medidas del cuerpo/.test(b.system), con = b.messages[0].content
  visto.push({ que: preg ? 'pregunta' : medi ? 'medidas' : impre ? 'imprevisto' : cuad ? 'cuadrante' : cons ? 'consulta' : pla ? 'plato' : sem ? 'semana' : dieta ? 'dieta' : lee ? 'leer' : 'analizar', imagenes: con.filter((c) => c.type === 'image').length, mal, modelo: b.model, max: b.max_tokens, effort: b.output_config.effort, imagen: con.find((c) => c.type === 'image')?.source.data.length ?? 0, texto: con.find((c) => c.type === 'text').text, ...(preg ? { mensajes: b.messages, sistema: b.system } : {}) })
  await new Promise((r) => setTimeout(r, modo.lento))
  const di = (e, c) => { s.writeHead(e, { 'content-type': 'application/json' }); s.end(JSON.stringify(c)) }
  if (mal.length) return di(400, { type: 'error', error: { type: 'invalid_request_error', message: mal.join('; ') } })
  if (modo.ia === 'sin_saldo') return di(400, { error: { message: 'Your credit balance is too low to access the Anthropic API.' } })
  if (modo.ia === 'mala') return di(401, { error: { message: 'invalid x-api-key' } })
  if (modo.ia === 'saturada') return di(529, { error: { message: 'overloaded' } })
  if (preg) return di(200, { id: 'm', ...sale, usage: { input_tokens: 300, cache_creation_input_tokens: 4000, cache_read_input_tokens: 2000, output_tokens: 500 } })
  const cual = /^Está en un bar/.test(con.at(-1).text) ? 'carta' : /^Está en casa/.test(con.at(-1).text) ? 'casa' : 'duda'
  const r = medi ? { que_es: 'medidas', dias: [], otros: [], dudas: null, ...(modo.medidas ?? {}) } : impre ? { turnos: [], salidas: [], entrenos: [], dormido: null, malo: false, duele: false, duda: null, ...(modo.imprevisto ?? {}) } : cuad ? { es_cuadrante: modo.ia !== 'no_se_lee', filas: [], mes: null, noches: [], dias: [], libres: [], dudas: null, ...(/Su fila es/.test(con.at(-1).text) ? { ...modo.cuadrante, filas: [] } : modo.cuadrante ?? {}) } : cons ? (modo.ia === 'no_se_lee' ? { se_entiende: false, respuesta: '', opciones: [], mejor_otro_dia: null, dudas: 'Se ve un perro en un sofá.' } : CONSULTA[cual]) : pla ? (modo.ia === 'no_se_lee' ? { es_comida: false, etiqueta: false, titulo: '', items: [], margen: 25, pregunta: null, dudas: 'Se ve un perro en un sofá.' } : { ...PLATO, ...(modo.plato ?? {}) }) : sem ? { ...SEMANA, ...(modo.informe ?? {}) } : dieta ? (modo.ia === 'no_se_lee' ? { es_dieta: false, menus: [], suplementos: [], dudas: 'Se ve un paisaje.' } : DIETA) : lee ? (modo.ia === 'no_se_lee' ? { es_tabla: false, titulo: '', tipo: 'fuerza', dudas: 'Se ve una mancuerna, pero ninguna tabla.', bloques: [] } : { ...LEIDO, ...(modo.tabla ?? {}) }) : { ...ANALIZADO, ...(modo.analisis ?? {}) }
  di(200, { id: 'm', content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: JSON.stringify(r) }], stop_reason: modo.para ?? 'end_turn', usage: { input_tokens: 4200, output_tokens: 900 } })
})
const web = http.createServer((q, s) => { let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (f.endsWith('/')) f += 'index.html'; f = join(process.env.WEB || 'prueba', f); if (!existsSync(f)) { s.writeHead(404); return s.end() } s.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }[extname(f)] || 'text/plain' }); s.end(readFileSync(f)) })
srv.listen(9100); claude.listen(9200); web.listen(8080)
const deno = (f, puerto, extra) => { const h = spawn('node_modules/.bin/deno', ['run', '-A', '--node-modules-dir=none', '--no-check', `funciones/${f}/index.ts`], { env: { ...process.env, DENO_SERVE_ADDRESS: `tcp:127.0.0.1:${puerto}`, SUPABASE_URL: 'http://127.0.0.1:9100', SUPABASE_SERVICE_ROLE_KEY: SERVICIO, IA_URL: 'http://127.0.0.1:9200', ...extra }, stdio: ['ignore', 'inherit', 'inherit'] }); process.on('exit', () => h.kill()) }
// Al cerrarla desde fuera, cierra también sus funciones: si no, se quedan abiertas y se comen la memoria
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0))
deno('alta', 9101, {}); deno('ia', 9102, { ANTHROPIC_API_KEY: 'clave-de-prueba' }); deno('ia', 9103, {}); deno('avisar', 9104, { AVISOS_PRUEBA: 'http://127.0.0.1:9300/' }); deno('copia', 9105, { COPIA_HUELLA: createHash('sha256').update('copia-de-prueba').digest('hex'), COPIA_BASE: 'http://127.0.0.1:9100/functions/v1/copia', COPIA_TOPE: '500000' }); deno('entrada', 9106, {}); deno('cambios', 9107, { ANTHROPIC_API_KEY: 'clave-de-prueba' }); deno('cuenta', 9108, {})
process.on('SIGTERM', () => process.exit())
console.log('lista')
