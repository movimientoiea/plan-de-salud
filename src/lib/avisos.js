// Los avisos en el móvil: permiso, alta de este aparato y las horas, que van en el perfil.
import { signal } from '@preact/signals'
import { guardarPerfil, medidas, nube, perfil, quien } from './datos.js'

export const instalada = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone
export const esIphone = /iPhone|iPad|iPod/.test(navigator.userAgent), esMovil = esIphone || /Android/.test(navigator.userAgent)
export const puede = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
// Encendidos en este aparato: hay permiso y hay suscripción
export const aqui = signal(null)
// El del siguiente paso, encendido de serie para quien ya tenía avisos
export const PASO = { si: true, h: '19:00' }
// Lo que se añadió después y sale encendido aunque no esté guardado
export const NUEVOS = { paso: PASO, semana: PASO }
export const deSerie = (hora) => ({ si: true, antojo: { si: true, h: hora == null ? '17:30' : `${String(hora - 1).padStart(2, '0')}:45` }, paso: PASO, semana: PASO, noche: { si: true, h: '22:00' }, medirse: { si: true, d: medidas.value[0] ? new Date(medidas.value[0].fecha + 'T12:00').getDay() : 1, h: '08:00' } })
const bytes = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const llama = async (accion) => { const r = await nube.functions.invoke('avisar', { body: { accion } }); if (r.error) throw new Error('red'); return r.data }
let clave = null
export const prepara = async () => { clave ??= (await llama('publica')).clave }
async function apunta(s) {
  const j = s.toJSON(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(quien.value + j.endpoint)))].map((b) => b.toString(16).padStart(2, '0')).join('')
  const { error } = await nube.from('avisos').upsert({ id: `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`, user_id: quien.value, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, aparato: esIphone ? 'iPhone' : 'Otro' }, { onConflict: 'id' })
  if (error) throw new Error('red')
  localStorage.setItem('plan-aviso', j.endpoint)
}
const listo = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, mal) => setTimeout(() => mal(new Error('red')), 8000))])
const alta = async () => { await prepara(); const reg = await listo(), s = await reg.pushManager.getSubscription() ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(clave) }); await apunta(s) }
// El permiso se pide nada más tocar: iPhone no lo deja pedir más tarde
export async function encender(hora) {
  if (await Notification.requestPermission() !== 'granted') throw new Error('permiso')
  await alta(); await guardarPerfil({ avisos: { ...deSerie(hora), ...perfil.value?.avisos, si: true } }); aqui.value = true
  return llama('probar')
}
export const probar = () => llama('probar')
export async function apagar() {
  await olvidar(); await guardarPerfil({ avisos: { ...perfil.value?.avisos, si: false } })
}
// Al cerrar sesión, este móvil deja de recibirlos; las horas se quedan guardadas
export async function olvidar() {
  if (!puede()) return
  try { const s = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (s) { await nube.from('avisos').delete().eq('endpoint', s.endpoint); await s.unsubscribe() } } catch (e) { console.error('avisos', e?.message) }
  localStorage.removeItem('plan-aviso'); aqui.value = false
}
// Al abrir: si el iPhone ha cambiado la suscripción por su cuenta, se apunta la nueva
export async function repasarAvisos() {
  if (!puede() || !quien.value) { aqui.value = false; return }
  try {
    const reg = await navigator.serviceWorker.getRegistration(), s = await reg?.pushManager.getSubscription(), si = !!perfil.value?.avisos?.si && Notification.permission === 'granted'
    if (si && navigator.onLine && (!s || s.endpoint !== localStorage.getItem('plan-aviso'))) await alta()
    aqui.value = si && !!(s || localStorage.getItem('plan-aviso'))
  } catch (e) { console.error('avisos', e?.message); aqui.value = false }
}
