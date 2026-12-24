// La página suelta para abrir una copia sin la app: va en Drive, al lado de las copias. No se conecta a nada.
import { DICE, abrir, piezas } from './lib/llave.js'
const q = (s) => document.querySelector(s), di = (t, mal) => { q('#dice').textContent = t; q('#dice').className = mal ? 'mal' : '' }
q('input').addEventListener('change', (e) => { const l = [...e.currentTarget.files]; q('#cual').textContent = !l.length ? 'Elegir la copia' : l.length === 1 ? l[0].name : `${l.length} archivos elegidos` })
q('form').addEventListener('submit', async (e) => {
  e.preventDefault(); const l = [...q('input').files], sale = q('#sale'); sale.replaceChildren(); if (!l.length) return di('Elige primero la copia: el archivo que acaba en «.copia».', true)
  di('Abriéndola…')
  try {
    for (const a of l) {
      const x = await abrir(a, q('textarea').value), n = [...piezas(x.zip).keys()].filter((k) => k.startsWith('fotos/')).length, li = document.createElement('li'), en = document.createElement('a')
      en.href = URL.createObjectURL(new Blob([x.zip], { type: 'application/zip' })); en.download = a.name.replace(/(\.copia)?$/, '.zip'); en.textContent = 'Guardar ' + en.download
      li.append(en, document.createElement('br'), `Es del ${new Date(x.hecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}. Dentro: ${n ? `${n} ${n === 1 ? 'foto' : 'fotos'}` : 'todo lo apuntado'}.`); sale.append(li)
    }
    di(l.length === 1 ? 'Abierta. Ya puedes guardarla: es un ZIP normal, que se abre con dos toques.' : 'Abiertas. Ya puedes guardarlas: son ZIP normales, que se abren con dos toques.')
  } catch (x) { if (!x?.que) console.error(x); di(DICE[x?.que] ?? 'No he podido abrirla. Prueba en Chrome, en Edge o en Safari al día.', true) }
})
