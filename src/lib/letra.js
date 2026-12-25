// El tamaño de la letra: normal, grande o muy grande. Si no se elige, el del móvil. Se guarda solo en este aparato
import { signal } from '@preact/signals'
export const TAMANOS = [['normal', 'Normal'], ['grande', 'Grande'], ['muy', 'Muy grande']]
const vale = (t) => TAMANOS.some(([k]) => k === t)
const guardada = () => { try { const t = localStorage.getItem('plan-letra'); return vale(t) ? t : null } catch { return null } }
export const elegida = signal(guardada()), delMovil = signal(null)

// El iPhone dice el tamaño que has puesto en sus Ajustes a través de su letra de sistema: 17 es el de serie, 19 o más ya es grande y 23 o más, muy grande
export const segun = (px) => px >= 23 ? 'muy' : px >= 19 ? 'grande' : 'normal'
function mira() {
  if (!/iPhone|iPad|iPod/.test(navigator.userAgent) || !CSS.supports('font', '-apple-system-body')) return null
  const e = document.createElement('span'); e.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden'; e.textContent = 'a'; document.documentElement.append(e)
  const px = parseFloat(getComputedStyle(e).fontSize); e.remove(); return px > 0 ? segun(px) : null
}
export const tamano = () => elegida.value ?? delMovil.value ?? 'normal'
// Lo que va de dos en dos se pone uno debajo de otro con la letra muy grande, y con la grande si la pantalla es estrecha
const estrecha = matchMedia('(max-width:413px)')
const pon = () => { const t = tamano(), d = document.documentElement.dataset; if (t === 'normal') delete d.letra; else d.letra = t; if (t === 'muy' || (t === 'grande' && estrecha.matches)) d.apila = ''; else delete d.apila }
export function elige(t) { elegida.value = vale(t) ? t : null; try { if (elegida.value) localStorage.setItem('plan-letra', t); else localStorage.removeItem('plan-letra') } catch { /* sin sitio: vale hasta cerrar */ } pon() }
export function repasa() { delMovil.value = mira(); pon() }
export function arrancaLetra() { repasa(); document.addEventListener('visibilitychange', () => { if (!document.hidden) repasa() }); estrecha.addEventListener('change', pon) }
