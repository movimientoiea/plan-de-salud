// Lo que entra solo de Apple Salud. Un atajo del iPhone lo deja en la nube con su propia llave; aquí se lee y, cuando el día termina, se apunta en su sitio.
import { computed } from '@preact/signals'
import { dias, guardar, guardarDia, idDe, listo, medidas, nube, perfil, quien, todaSalud, todasMedidas } from './datos.js'
import { hoy, suma } from './fechas.js'

export const COSAS = [['pasos', 'Pasos'], ['sueno', 'Sueño'], ['kg', 'Peso']]
export const quiere = (k) => perfil.value?.salud?.[k] !== false
const porDia = computed(() => Object.fromEntries(todaSalud.value.filter((x) => !x.borrado).map((x) => [x.fecha, x])))
// Lo de un día, solo de lo que tienes encendido
export const deSalud = (f) => { const x = porDia.value[f]; return Object.fromEntries(COSAS.filter(([k]) => x?.[k] != null && quiere(k)).map(([k]) => [k, Number(x[k])])) }
// Si alguna vez ha llegado, aunque ahora esté apagado
export const haLlegado = (k) => todaSalud.value.some((x) => !x.borrado && x[k] != null)
// Lo que ha llegado en los siete últimos días, o nada
export const llegado = computed(() => { const h = hoy(), r = {}; for (let i = 0; i < 7; i++) Object.assign(r, deSalud(suma(h, -i))); return Object.keys(r).length ? r : null })

// Se llama justo después de bajarlo todo: con lo guardado de ayer, el total saldría corto.
// Los pasos y el sueño se apuntan en el día cuando ya ha pasado, con su total, y sin pisar lo que pusiste tú. El peso, en cuanto llega.
let va = false
export function asentar() {
  const l = todaSalud.value, h = hoy()
  if (!l.length || !listo.value || !quien.value || va) return
  const debe = l.flatMap((x) => {
    const s = deSalud(x.fecha), d = dias.value[x.fecha], c = {}
    if (x.fecha < h) for (const k of ['pasos', 'sueno']) if (s[k] != null && d?.[k] == null) c[k] = s[k]
    return [Object.keys(c).length && ['dia', x.fecha, c], s.kg && !medidas.value.some((m) => m.fecha === x.fecha && m.kg) && ['kg', x.fecha, s.kg]].filter(Boolean)
  })
  if (!debe.length) return
  va = true
  ;(async () => {
    for (const [que, f, v] of debe) {
      if (que === 'dia') { await guardarDia(f, v); continue }
      // Un peso que hayas quitado a mano no vuelve
      const id = await idDe(`salud-kg-${f}`); if (!todasMedidas.value.some((m) => m.id === id)) await guardar('medidas', { id, fecha: f, kg: v, origen: 'salud' })
    }
  })().catch((e) => console.error('salud', e?.message)).finally(() => { va = false })
}

// ---------- La llave de los atajos ----------
// Solo sirve para dejar cosas, no para leerlas. Se guarda en este móvil para poder copiarla en el segundo atajo
const llama = async (accion) => { const r = await nube.functions.invoke('entrada', { body: { accion } }); if (r.error) throw new Error('red'); return r.data }
export const DIRECCION = `${__NUBE__}/functions/v1/entrada`
export const estadoEntrada = () => llama('estado')
export const llaveDeAqui = () => localStorage.getItem('plan-llave-salud')
export async function nuevaLlave() { const { llave } = await llama('nueva'); localStorage.setItem('plan-llave-salud', llave); return llave }
export async function anularLlave() { await llama('anular'); localStorage.removeItem('plan-llave-salud') }
