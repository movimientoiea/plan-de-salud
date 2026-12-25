// Los días que comes fuera: qué menú toca la víspera, ese día y el siguiente, y qué cambia en la compra. Reglas fijas, sin IA.
// Los menús los pone el nutricionista: cada uno puede llevar «papel». Sin él es normal, y si falta el que toca, sigue el normal.
// Sin importaciones: recibe los datos y devuelve cuentas. No lee ni escribe nada
export const PAPELES = [['vispera', 'El día antes de comer fuera'], ['evento', 'El día que como fuera'], ['despues', 'El día después']]
const liso = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
const mueve = (f, n) => { const [a, m, d] = f.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10) }
export const papelMenu = (m) => PAPELES.some(([k]) => k === m?.papel) ? m.papel : 'normal'
export const hayPapeles = (menus) => !!menus?.some((m) => papelMenu(m) !== 'normal') && menus.some((m) => papelMenu(m) === 'normal')

// «fuera(f)» dice qué se come fuera ese día: ['comida'], ['cena'], las dos o nada. Las copas y el dulce solos no cambian la dieta
// Seguidos: víspera solo antes del primero y después solo tras el último. Con un día libre en medio, después
export function papelDe(f, fuera) {
  if (fuera(f).length) return 'evento'
  if (fuera(mueve(f, -1)).length) return 'despues'
  return fuera(mueve(f, 1)).length ? 'vispera' : 'normal'
}

const PICA = /snack|merienda|media manana|tentempie|desayuno|recena|postre/, TEMPRANO = /desayuno|media manana/
export const esPica = (c) => PICA.test(liso(c.nombre))
export const deMediodia = (l) => l.find((c) => /^(comida|almuerzo)/.test(liso(c.nombre))) ?? l.find((c) => !esPica(c)) ?? l[0]
export const deNoche = (l) => l.find((c) => /cena/.test(liso(c.nombre))) ?? l.filter((c) => !esPica(c)).at(-1) ?? l.at(-1)
const enHora = (c) => /^\d{1,2}:\d\d$/.test(c.hora ?? '') ? +c.hora.split(':')[0] * 60 + +c.hora.split(':')[1] : null
// Las comidas de un día que se come fuera, ya colocadas. «base» es el menú normal de ese día: de él salen los nombres y las horas, que es como se guarda el día.
// La que se hace fuera conserva las opciones de siempre, para que las cuentas tengan con qué compararse. «hechas(nombre)»: lo ya comido
export function comidasDelDia(menu, base, fuera, { principal = 'cena', hechas = () => false } = {}) {
  const l = base.comidas, dia = deMediodia(l), cena = deNoche(l), dos = fuera.includes('comida') && fuera.includes('cena')
  const va = (c) => (c === dia && fuera.includes('comida')) || (c === cena && fuera.includes('cena'))
  const sale = (c) => ({ ...c, fuera: c === cena && fuera.includes('cena') ? 'cena' : 'comida', ligera: dos && c === (principal === 'comida' ? cena : dia) }), deEvento = papelMenu(menu) === 'evento', otra = deEvento && menu.comidas.find((c) => !esPica(c))
  const en = (c) => otra ? { ...otra, nombre: c.nombre, hora: c.hora } : c
  // Si al final no se come fuera, vuelve el normal, y lo que ya se comió del otro se queda como estaba
  if (deEvento && !fuera.length) return l.map((c) => (c === dia || c === cena) && hechas(c.nombre) ? en(c) : c)
  if (!deEvento) return menu.comidas.map((c) => va(l.find((x) => x.nombre === c.nombre)) ? sale(c) : c)
  const picas = menu.comidas.filter((c) => esPica(c) && c !== otra).map((c) => ({ ...c, opcional: fuera.includes('comida') })), pon = (c) => va(c) ? sale(c) : en(c)
  const r = [...picas.filter((c) => TEMPRANO.test(liso(c.nombre))), pon(dia), ...picas.filter((c) => !TEMPRANO.test(liso(c.nombre))), ...(cena === dia ? [] : [pon(cena)])]
  return r.every((c) => enHora(c) != null) ? r.sort((a, b) => enHora(a) - enHora(b)) : r
}

// Qué cambia en la compra, de más a menos gramos. Lo ya cogido no se borra: si sobra, va en «tienes»
export function diferencia(antes, despues, cogido = []) {
  const A = new Map(antes.map((x) => [x.k, x])), B = new Map(despues.map((x) => [x.k, x])), mas = [], menos = [], tienes = []
  for (const k of new Set([...A.keys(), ...B.keys()])) {
    const d = Math.round((B.get(k)?.gr ?? 0) - (A.get(k)?.gr ?? 0)), n = (B.get(k) ?? A.get(k)).n
    if (d > 0) mas.push({ k, n, gr: d }); if (d < 0) (cogido.includes(k) ? tienes : menos).push({ k, n, gr: -d })
  }
  const orden = (l) => l.sort((a, b) => b.gr - a.gr || a.k.localeCompare(b.k, 'es'))
  return { mas: orden(mas), menos: orden(menos), tienes: orden(tienes) }
}
const minus = (t) => t[0].toLowerCase() + t.slice(1)
export function diceCompra({ mas, menos, tienes }) {
  const p = [menos[0] && `menos ${minus(menos[0].n)}`, mas[0] && `más ${minus(mas[0].n)}`].filter(Boolean).join(', ')
  return [p && `En la compra, ${p}.`, tienes[0] && `Ya tienes ${minus(tienes[0].n)} de sobra.`].filter(Boolean).join(' ')
}
