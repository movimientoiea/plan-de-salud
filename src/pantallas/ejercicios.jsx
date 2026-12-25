// Lo que ha aprendido de cómo llamas tú a cada ejercicio. Se ve y se borra
import { useEffect } from 'preact/hooks'
import { Boton, Cabecera, Icono, ir } from '../piezas/basicas.jsx'
import { D, olvida, recordados, recupera, trae } from '../lib/ejercicio.js'
import { avisar, perfil } from '../lib/datos.js'
import { minus } from '../lib/fechas.js'

export function MisEjercicios() {
  useEffect(() => { trae() }, [])
  const l = recordados(), borra = (hacer, dicho) => { const eran = perfil.value.dibujos; hacer(); avisar(dicho, 'Deshacer', () => recupera(eran)) }
  return <main class="pantalla"><Cabecera titulo="Tus ejercicios" atras="/yo" />
    {l.length ? <><p>Un mismo nombre puede ser varios ejercicios. Esto es lo que has elegido tú. Si borras uno, te lo vuelvo a preguntar.</p>
      <ul class="filas con-quitar">{l.map((x) => <li key={x.f}><div><span class="que"><b>{x.n}</b><small>{!x.c ? 'Sin dibujo por ahora' : D.value?.EJERCICIOS[x.c] ? `Para ti es ${minus(D.value.EJERCICIOS[x.c].nombre)}` : 'Elegido'}</small></span><button type="button" class="redondo" aria-label={`Olvidar ${x.n}`} onClick={() => borra(() => olvida(x.f), `Olvidado: ${minus(x.n)}`)}><Icono n="papelera" t={20} /></button></div></li>)}</ul>
      {l.length > 1 && <Boton tipo="texto medio-c" onClick={() => borra(() => recupera({}), 'Todos olvidados')}>Olvidarlos todos</Boton>}</>
      : <><p>Aún nada. Cuando un nombre de tu tabla valga para varios ejercicios, te los enseño dibujados, eliges el tuyo y queda aquí.</p><Boton tipo="borde" onClick={() => ir('/entrenos')}>Ir a tus entrenos</Boton></>}</main>
}
