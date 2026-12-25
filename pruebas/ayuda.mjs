// La ayuda: cada guía nombra botones que existen, cada frase lleva a la suya y lo urgente va delante. Sin navegador
import { execSync } from 'node:child_process'
import { GRUPOS, GUIAS, PALABRAS, busca, urgente } from '../src/lib/ayuda.js'
import { NOVEDADES } from '../src/lib/novedades.js'
import { readFileSync } from 'node:fs'
let mal = 0, n = 0; const ok = (c, q) => { n++; if (!c) { mal++; console.log('MAL ', q) } }
const src = execSync(`cat $(find ${new URL('../src', import.meta.url).pathname} -name '*.js*' | grep -vE 'lib/(ayuda|dibujos|novedades).js')`, { maxBuffer: 1e8 }).toString()
for (const [k, g] of Object.entries(GUIAS)) {
  ok(GRUPOS[g.g], k + ' grupo'); ok(g.pasos.length <= 3 && g.pasos.every((p) => p.length <= 110), k + ' pasos ' + g.pasos.map((p) => p.length))
  for (const b of [...g.pasos.flatMap((p) => [...p.matchAll(/«([^»]+)»/g)].map((m) => m[1])), ...(g.va?.[1] ? [g.va[1]] : [])]) ok(b === '+' || /Añadir a pantalla|Abrir como app|^Añadir$/.test(b) || src.includes(b), `${k}: no hay ningún botón «${b}»`)
  for (const f of [g.t, ...g.di]) ok(busca(f)[0] === k || urgente(f), `${k}: «${f}» da ${busca(f)}`)
}
const F = [['he estado caminando 40 minutos', 'andar'], ['me acabo de zampar una hamburguesa con patatas', 'plato'], ['no me acuerdo de la contraseña', 'clave'], ['como quito las notificaciones', 'avisos'], ['me e pesado esta mañana', 'peso'], ['peso', 'peso'], ['no se que hacer de cena', 'quecomo'], ['esta tarde tengo un cumple', 'salgo'], ['cumpleaños de mi hermana', 'salgo'], ['he jugado un partido de padel', 'deporte'], ['he ido en bici al trabajo', 'deporte'], ['borre el entreno de ayer', 'borre'], ['recuperar lo que borré', 'borre'], ['me he comprado otro movil', 'movil'], ['lista del super', 'compra'], ['como se hace una zancada', 'como'], ['hoy no me da tiempo al gimnasio', 'hoyno'], ['me han puesto dieta nueva', 'dieta'], ['tengo muchas ganas de dulce', 'antojo'], ['quien ve mis fotos', 'fotos'], ['borrar la cuenta', 'borrar'], ['quién ve mis datos', 'quien'], ['mi reloj no manda los pasos', 'salud'], ['he dormido fatal', 'dormir'], ['la app no carga', 'red'], ['tengo una sugerencia', 'opinar'], ['descargar la app', 'icono'], ['ya he desayunado', 'comi'], ['tomar la creatina', 'suplementos'], ['no entiendo nada', 'menu'], ['cambiar mi objetivo', 'datos'], ['foto a la pizarra del gym', 'foto'], ['quiero cambiar la hora de la alarma', 'avisos'], ['donde pongo cuanto peso', 'peso'], ['como meto la hoja del entrenador', 'foto'], ['me toca nochera en el trabajo', 'turnos'], ['ha puesto 60 kilos y eran 80', 'corregir'], ['que significa cada pantalla', 'menu'], ['he dormido cuatro horas', 'dormir'], ['se borro mi comida de ayer', 'borre'], ['la app va muy lenta', 'red'], ['fotos del antes', 'fotos']]
let uno = 0; for (const [f, k] of F) { const r = busca(f); uno += r[0] === k; ok(r.includes(k), `«${f}» da ${r} y no ${k}`) }
for (const f of ['asdf qwer', 'xyz', '', 'capital de francia']) ok(!busca(f).length, `debe callar: «${f}» da ${busca(f)}`)
for (const [f, t] of [['me duele el pecho', '112'], ['me falta el aire', '112'], ['estoy mareado', '112'], ['quiero suicidarme', '024'], ['me duele la rodilla', undefined], ['me hice un esguince', undefined], ['me ha dado un tirón', undefined]]) ok(urgente(f) && urgente(f).tel?.[0] === t, 'urgente ' + f)
for (const f of ['press de pecho', 'foto del pecho', 'cómo se hace el press de pecho', 'pechuga de pollo', 'tengo hambre']) ok(!urgente(f), 'aviso de más: ' + f)
ok(busca('ganas de fumar')[0] === 'ganas' && !busca('ganas de fumar', 3, (k) => !GUIAS[k].solo).includes('ganas'), 'la guía que solo ve quien la usa')
const v = JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version
ok(NOVEDADES[0].v === v, `falta contar la ${v} en novedades.js`); for (const x of NOVEDADES) ok(x.t.length <= 60 && x.d.length <= 160, 'novedad larga ' + x.v)
console.log(mal ? `${mal} mal de ${n}` : `${n} bien, 0 mal`, `· ${uno} de ${F.length} a la primera · ${Object.keys(GUIAS).length} guías, ${Object.keys(PALABRAS).length} palabras`); process.exit(mal ? 1 : 0)
