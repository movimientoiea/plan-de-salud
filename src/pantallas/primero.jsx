// El primer día, en tres pasos: tú, qué buscas y qué cuido. Con el peso basta para empezar; el resto se puede dejar para luego
import { useEffect, useRef, useState } from 'preact/hooks'
import { Boton, Campo, Fichas, Icono, ir } from '../piezas/basicas.jsx'
import { guardarPerfil, medidas, perfil } from '../lib/datos.js'
import { enLetra, leerNum, mayus, num } from '../lib/fechas.js'
import { NACE } from './yo.jsx'

const METAS = ['Perder grasa', 'Ganar fuerza', 'Estar en forma', 'Vivir mejor']
const TITULOS = ['Empezamos por ti', '¿Qué buscas?', '¿Qué cuido?']
export function Bienvenida() {
  const p = perfil.value || {}, kg = p.peso_kg ?? medidas.value.find((m) => m.kg)?.kg, h = useRef(), antes = useRef(0)
  const [paso, setPaso] = useState(0), [mal, setMal] = useState(''), [va, setVa] = useState(false), [v, set] = useState({ nombre: p.nombre ?? '', peso: kg ? num(kg, 1) : '', altura: p.altura_cm ? num(p.altura_cm, 1) : '', nacimiento: p.nacimiento ?? '', sexo: p.sexo ?? null, objetivo: p.objetivo ?? '', dias: p.dias_semana ?? 3, cuidado: p.cuidado ?? '' })
  const c = (k) => (e) => { setMal(''); set({ ...v, [k]: e.currentTarget.value }) }
  // Al cambiar de paso se empieza arriba, y quien usa la voz oye el título nuevo
  useEffect(() => { if (antes.current !== paso) { antes.current = paso; scrollTo(0, 0); h.current?.focus({ preventScroll: true }) } }, [paso])
  const revisa = () => {
    const peso = leerNum(v.peso); let alt = leerNum(v.altura); if (alt && alt < 3) alt = alt * 100
    if (!peso || peso < 30 || peso > 300) { setPaso(0); setMal('Pon tu peso en kilos: sin él no puedo calcular las calorías.'); return null }
    if (alt && (alt < 100 || alt > 250)) { setPaso(0); setMal('Revisa la altura: en centímetros, como 178.'); return null }
    return { peso_kg: Math.round(peso * 100) / 100, altura_cm: alt || null }
  }
  const acaba = async () => {
    const x = revisa(); if (!x || va) return; setVa(true)
    await guardarPerfil({ ...x, nombre: v.nombre.trim() || null, nacimiento: v.nacimiento || null, sexo: v.sexo, dias_semana: v.dias, objetivo: v.objetivo.trim() || null, cuidado: v.cuidado.trim() || null })
    localStorage.setItem('plan-primeros', '1'); ir('/hoy', true); scrollTo(0, 0)
  }
  const sigue = (e) => { e.preventDefault(); if (paso === 2) return acaba(); if (paso || revisa()) setPaso(paso + 1) }
  return (<main class="pantalla primero">
    <div class="pasos3"><button type="button" class="redondo" aria-label="Paso anterior" disabled={!paso} onClick={() => setPaso(paso - 1)}><Icono n="atras" /></button><ol aria-hidden="true">{TITULOS.map((t, i) => <li key={t} class={i <= paso ? 'si' : ''} />)}</ol><span>Paso {paso + 1} de 3</span></div>
    <h1 ref={h} tabIndex={-1}>{TITULOS[paso]}</h1>
    <form class="datos-form" onSubmit={sigue}>
      {paso === 0 && <><p>{medidas.value.length ? 'Ya he metido lo que me has contado. Repásalo y pon lo que falte.' : 'Con el peso me basta. Lo demás afina las calorías.'}</p>
        <Campo t="Cómo te llamo"><input value={v.nombre} maxLength={60} onInput={c('nombre')} autocomplete="given-name" /></Campo>
        <div class="dos"><Campo t="Peso (kg)"><input inputMode="decimal" value={v.peso} onInput={c('peso')} /></Campo><Campo t="Altura (cm)"><input inputMode="decimal" value={v.altura} onInput={c('altura')} /></Campo></div>
        <Campo t="Fecha de nacimiento"><input type="date" min={NACE[0]} max={NACE[1]} value={v.nacimiento} onInput={c('nacimiento')} /></Campo>
        <span class="etiqueta">Sexo</span><Fichas etiqueta="Sexo" opciones={[['h', 'Hombre'], ['m', 'Mujer']]} valor={v.sexo} alCambiar={(s) => set({ ...v, sexo: s })} /></>}
      {paso === 1 && <><Fichas clase="dos-f" etiqueta="Qué buscas" opciones={METAS.map((x) => [x, x])} valor={v.objetivo} alCambiar={(x) => set({ ...v, objetivo: x })} />
        <Campo t="O dilo a tu manera"><input value={METAS.includes(v.objetivo) ? '' : v.objetivo} maxLength={300} onInput={c('objetivo')} /></Campo>
        <span class="etiqueta">Días que quieres entrenar por semana</span><Fichas clase="siete" etiqueta="Días por semana" opciones={[1, 2, 3, 4, 5, 6, 7].map((n) => [n, String(n)])} valor={v.dias} alCambiar={(n) => set({ ...v, dias: n })} /><p class="nota">Cada semana puedes cambiarlo.</p></>}
      {paso === 2 && <><Campo t="¿Algo que deba tener en cuenta?" ayuda="Una lesión, una operación, algo que te han prohibido. Solo lo ves tú, y se lo paso a la IA para que te aconseje bien."><textarea rows={3} maxLength={1000} value={v.cuidado} onInput={c('cuidado')} /></Campo>
        <section class="haz"><h2>Así empiezas</h2><ul class="llano"><li>{v.dias === 1 ? 'Un entreno' : `${mayus(enLetra(v.dias))} entrenos`} por semana, los días que mejor te vengan</li><li>Hoy te dice qué toca ahora, una cosa cada vez</li><li>Tu tabla y tu dieta entran con una foto</li></ul></section></>}
      {mal && <p class="mal" role="alert">{mal}</p>}
      <Boton type="submit" disabled={va}>{paso === 2 ? 'Empezar' : 'Seguir'}</Boton>
      {paso < 2 && <Boton tipo="texto" onClick={acaba}>Empezar ya, lo demás luego</Boton>}
    </form></main>)
}
