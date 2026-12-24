// Afinar la cámara: se compara lo que ve la IA con lo que has pesado, y se corrige el tamaño de tus platos.
import { computed } from '@preact/signals'
import { deAlimento } from './alimentos.js'
import { guardarPerfil, perfil, platos } from './datos.js'

export const META = 20, MINIMO = 10
export const config = () => perfil.value?.camara ?? {}
export const guardarCamara = (cambios) => guardarPerfil({ camara: { ...config(), ...cambios } })
const kcalDe = (l) => l.reduce((s, i) => s + deAlimento(i).kcal, 0), media = (l) => l.reduce((s, n) => s + n, 0) / l.length
// Cuánto hay que multiplicar lo que ve. Con pocas fotos se corrige menos de lo que sale, por prudencia
const factor = (l) => { if (!l.length) return 1; const r = l.reduce((s, y) => s + y.real, 0) / l.reduce((s, y) => s + y.ia, 0); return Math.min(1.5, Math.max(0.6, 1 + (r - 1) * l.length / (l.length + 3))) }

export const fotos = computed(() => platos.value.filter((x) => x.afina))
export const medida = computed(() => {
  const l = fotos.value.filter((x) => x.lectura_estado === 'lista' && x.real?.kcal && x.lectura?.items?.length).map((x) => ({ x, ia: Math.round(kcalDe(x.lectura.items)), real: x.real.kcal })), vale = l.filter((y) => y.ia / y.real > 0.4 && y.ia / y.real < 2.5), n = vale.length
  return {
    l: l.map((y) => ({ ...y, vale: vale.includes(y) })), n, hechas: fotos.value.filter((x) => x.lectura_estado !== 'error' || x.lectura_error === 'sin_clave').length, factor: factor(vale), pasa: n ? Math.round((vale.reduce((s, y) => s + y.ia, 0) / vale.reduce((s, y) => s + y.real, 0) - 1) * 100) : 0,
    // Lo que falla en cada plato, antes y después de corregirlo con lo aprendido en los demás
    antes: n ? media(vale.map((y) => Math.abs(y.ia - y.real) / y.real)) : 0, error: n > 1 ? media(vale.map((y) => Math.abs(y.ia * factor(vale.filter((z) => z !== y)) - y.real) / y.real)) : 0,
  }
})
// Una caña, una lata o un vaso miden lo que miden: ahí no se equivoca de tamaño
const FIJO = /ca[ñn]a|lata|tercio|quinto|botell|copa|vaso|jarra|taza|sobre|brik/i
export const corrige = (i, k) => k === 1 || FIJO.test(i.cuanto || '') ? i : { ...i, gr: Math.max(1, Math.round(i.gr * k)), k }
export const lista = () => medida.value.n >= MINIMO
export const correccion = () => lista() && !config().sin && Math.abs(medida.value.factor - 1) >= 0.02 ? Math.round(medida.value.factor * 1000) / 1000 : 1
