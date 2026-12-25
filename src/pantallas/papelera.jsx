import { Boton, Cabecera, Icono } from '../piezas/basicas.jsx'
import { avisar } from '../lib/datos.js'
import { GUARDA, papelera, quedan, recupera } from '../lib/papelera.js'
export function Papelera() {
  const l = papelera.value
  const vuelve = async (y) => { const r = await recupera(y); avisar(r?.no ?? r) }
  return (<main class="pantalla"><Cabecera titulo="Papelera" atras="/yo" />
    <p>{l.length ? `Lo que quitas se queda aquí ${GUARDA} días. Recupéralo de un toque.` : `No hay nada. Lo que quites se quedará aquí ${GUARDA} días.`}</p>
    {l.length > 0 && <ul class="filas de-papelera">{l.map((y) => <li key={`${y.t}${y.x.id}`}><div><Icono n={y.icono} /><span><b>{y.n}</b><small>{y.d}</small><small>{quedan(y.q) === 1 ? 'Último día' : `Quedan ${quedan(y.q)} días`}</small></span><Boton tipo="borde pastilla" aria-label={`Recuperar ${y.n}, ${y.d}`} onClick={() => vuelve(y)}>Recuperar</Boton></div></li>)}</ul>}
  </main>)
}
