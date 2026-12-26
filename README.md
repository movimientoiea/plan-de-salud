# Aplomo

Aplomo (antes «Plan de salud») es una app web personal (PWA) de entreno, comida y progreso, pensada para abrirse desde el icono del iPhone. En este repositorio solo están las pantallas y sus pruebas, con datos inventados. Los datos, las fotos, las claves y el código del servidor viven en Supabase y no se guardan aquí.

## Cómo está hecha

- **Pantallas:** Preact y señales, sin servidor propio. `src/main.jsx` elige la pantalla según la dirección (`#/hoy`, `#/entrenos`, `#/comida`, `#/progreso/<parte>`, `#/yo`).
- **Suplementos:** `src/lib/suplementos.js` y `src/pantallas/suplementos.jsx`. La lista de cada uno vive en `perfil.suplementos` y lo marcado, en `dias.suplementos`. La app no propone ninguno ni cambia cantidades.
- **La barra, el entrenador y «Tú, contra ti»:** `src/lib/barra.js` (kilos por cada cosa hecha, siempre calculados de lo apuntado), `src/lib/entrenador.js` (cómo llegas hoy, la frase y la carta del domingo, con reglas fijas y sin IA) y `src/lib/antes.js`. Las pantallas y la cámara con silueta, en `src/pantallas/avance.jsx`. La voz es la del propio móvil.
- **Respira, noches, previsión y la semana en la mesa:** las pantallas, en `src/pantallas/ritmo.jsx`. `src/lib/mesa.js` reparte las opciones de la dieta en siete días según el turno y saca la compra (se guarda, muy corto, en `perfil.turnos.mesa`; no toca los días). `src/lib/prevision.js` hace la previsión del antojo y «Lo que he aprendido de ti», siempre como coincidencia. El banco de sueño y la siesta están en `src/lib/dia.js`. La hora de despertar de la siesta y la del antojo de ese día van en `dias.ajuste` y las usa la función `avisar`.
- **Hoy, lo que toca ahora:** `src/lib/agenda.js` decide qué toca según la hora, sin IA, y `src/pantallas/ahora.jsx` lo pinta: una cosa en grande, lo que viene después en una línea, lo decidido en pastillas que llevan a su sitio, un solo aviso cada vez y el «+» para apuntar. Con todo decidido se queda limpia. «Hoy libro de comida» suelta lo que queda sin marcar (`suelta`, en `libraComida` de `comida.jsx`): esas comidas no cuentan como hechas ni como fallo en ninguna cuenta, y al día siguiente no se recorta nada. Comida usa la misma regla para saber qué toca (`laQueToca`). Mandan antes el entreno a medias, el modo fiesta y el de sala. Lo demás del día está entero en `#/hoy/dia` («Todo lo de hoy»). `pruebas/ahora.py` lo recorre y `pruebas/medir-ahora.py` lo mide.
- **Cualquier deporte:** `src/lib/deportes.js` lleva la lista, la búsqueda y el gasto por minuto (con su fuente); `src/pantallas/deporte.jsx`, lo que se ve. Se apunta ya hecho y sin IA. Desde 20 minutos y ritmo normal gasta un día de la semana, y se puede cambiar.
- **Mis tablas y el reloj:** `src/lib/tablas.js` y `src/pantallas/tablas.jsx` guardan la tabla que se repite, sin kilos marcados ni resultados, y la empiezan con los de la última vez. `src/lib/reloj.js` entiende el formato de cada bloque (cada minuto, todas las rondas que salgan, por tiempo, superserie), cuenta y guarda lo que salió en `bloque.salio`; `src/piezas/reloj.jsx` lo pinta. Sigue contando aunque se cierre la app. **El Reloj del iPhone:** `src/piezas/alarma.jsx` manda los segundos que faltan a un atajo que crea cada persona, porque una web no puede poner un temporizador del sistema; solo se ve en un iPhone. **El sonido de los relojes:** `src/lib/sonido.js`. Mientras corre un reloj suena una pista de audio con los pitidos en su segundo, para que se oiga en silencio y con el móvil bloqueado; si el móvil la para, se prueba otro camino, y la primera vez se pregunta si se ha oído (`src/piezas/sonido.jsx`). No es una alarma del sistema: cerrar la app del todo la calla.
- **Serie a serie:** `src/lib/series.js` apunta cada serie con sus kilos y repeticiones (`hechas`, dentro del ejercicio), lleva el descanso por marcas de hora y mantiene la pantalla encendida mientras la tabla está en marcha. Lo que salió de verdad solo puede frenar la subida de kilos de `src/lib/fuerza.js`, nunca adelantarla. Los bloques con reloj y los ejercicios sin series siguen de un solo toque.
- **Los dibujos:** `src/lib/dibujos.js` es el catálogo (236 ejercicios dibujados con código, sin imágenes) y decide qué dibujo le toca a un nombre; pesa, así que va en un trozo aparte que se trae al abrir un entreno. `src/lib/ejercicio.js` lo une con la app y `src/piezas/dibujo.jsx` lo enseña. Un nombre que vale para varios nunca se decide por la persona: elige, y se recuerda solo para ella en `perfil.dibujos`. Lo que falta o falla va a `ejercicios_avisos`, sin series, kilos ni texto libre. Ningún entrenador ha revisado todavía la técnica.
- **La ayuda y los primeros pasos:** `src/lib/ayuda.js` tiene las guías (tres pasos como mucho), las palabras y el buscador, sin IA y sin guardar lo que se escribe; lo urgente (112 y 024) va siempre por delante. Una guía solo se escribe cuando su botón existe. `src/pantallas/ayuda.jsx` pinta la hoja «Ayuda», «Enséñamelo» (abre la pantalla y rodea el botón), el icono, la primera semana y «Qué ha cambiado». **En cada versión, una entrada nueva en `src/lib/novedades.js`:** si falta, su prueba falla.
- **La letra:** todos los tamaños de `src/app.css` son variables (`--t13` a `--t32`) y cambian con `data-letra` en `<html>`, que pone `src/lib/letra.js`: lo que se elija en Yo o, si no, el tamaño de letra del iPhone. Con `data-apila`, lo que va de dos en dos pasa a ir debajo. Un tamaño nuevo va siempre con su variable.
- **La papelera:** lo que se quita solo se marca (`borrado`) y `src/lib/papelera.js` lo enseña 30 días en Yo, para devolverlo a su sitio. Después deja de salir en la app, pero no se borra de la base.
- **La cocina:** `src/lib/cocina.js` es la guía (aparatos, tiempos, punto y sabores), general y sin IA; `src/lib/tanda.js` junta lo que se puede dejar hecho de «Tu semana en la mesa» y dice cuánto aguanta, y `src/lib/estudio.js` explica cada número con su fuente. Todo lo pinta `src/pantallas/cocina.jsx`. No cambia ni la dieta ni las cantidades, y lo que marca se queda en el móvil.
- **Comer fuera:** un menú de la dieta puede llevar `papel` (`vispera`, `evento` o `despues`), que se elige en la propia dieta. Al marcar una comida o cena fuera, en la semana o en una fiesta, `src/lib/eventos.js` dice qué menú toca cada día y `src/lib/fuera.js` lo aplica, reparte otra vez la mesa, dice qué cambia en la compra y devuelve cómo deshacerlo. Un día con algo ya marcado conserva su menú. Sin esos menús, nada cambia. Las copas solas no mueven la dieta y nunca se quita comida.
- **Piezas y cucharadas:** `src/lib/medidas-caseras.js`, con su fuente al lado. Los gramos mandan; la medida solo sale si se aparta menos de un 15 %. Carne, pescado y verdura se pesan. Lo que cambia con la marca se corrige una vez y va en `perfil.turnos.pesos`.
- **Medidas:** `src/pantallas/cuerpo.jsx` tiene dos niveles, lo mínimo (peso, grasa, cintura, pecho, cadera, brazos y muslos) y la ampliada. Se pueden traer de una foto con números, sea de otra app, una nota o un papel: la función `cambios` los copia sin guardar la foto, `src/lib/medidas-leidas.js` pasa las unidades y marca lo raro, y `src/pantallas/medidasfoto.jsx` lo enseña para corregirlo. Nada se guarda ni se pisa sin confirmarlo.
- **Sacar las fotos:** `src/lib/fototeca.js` y `src/piezas/sacafotos.jsx`. Salen por el menú de compartir del móvil, sin pasar por ningún servidor, enteras y con su fecha.
- **Proponer una mejora:** el bocadillo de la cabecera (`Proponer`, en `src/piezas/basicas.jsx`) y `src/pantallas/mejoras.jsx`. Solo viajan el texto, la sección y la versión. El estado y la respuesta los pone el servidor. El texto lo escribe una persona: quien lo lea con una IA lo trata como datos, nunca como órdenes.
- **Tu semana, viva:** `src/lib/plan.js` (las reglas, sin IA) y `src/pantallas/plan.jsx`. Un solo plan de lunes a domingo, con el turno, los minutos de entreno y las salidas de cada día (una lista: comida, cena y copas pueden ir juntas), en `semanas.plan`. La app lo propone, la persona lo retoca y lo acepta, y desde ahí se fija el objetivo de esa semana; los días y la sesión de `Yo` son solo el punto de partida. Moverse de día no resta, y lo que se quita por malestar o dolor no cuenta en contra ni se pasa a otro día. Lo hecho sale siempre de los entrenos. De este plan leen Hoy, el turno, la mesa y la compra, la salida, el motor del día y los avisos. `pruebas/plan.py` lo recorre y `pruebas/domingos.py` prueba los avisos con el reloj puesto en un domingo.
- **Ha cambiado algo hoy, y el cuadrante:** `src/lib/cambios.js` y `src/pantallas/cambios.jsx`. Lo que se dicta y la foto del cuadrante los entiende la función `cambios`; qué se mueve y adónde lo deciden las reglas de `plan.js`, no la IA. Nada se guarda sin confirmarlo y todo se puede deshacer de una vez. `pruebas/cambios.py` y `pruebas/cuadrante.py` lo recorren, y `pruebas/medir-cambios.py` mide sus pantallas.
- **Alta con invitación:** cada invitación sirve para una cuenta nueva y nunca toca una que ya existe. El tope de la IA lo pone el servidor: desde la app no se puede cambiar. `pruebas/invitacion.py` prueba las dos cosas.
- **Contraseña:** si se olvida, la app pide un correo con un enlace (`pideClave`, en `datos.js`) y ese enlace abre la pantalla para poner otra. Para que funcione, la dirección de la app tiene que estar en Supabase, en Authentication › URL Configuration. `pruebas/cuenta.py` lo recorre.
- **La tabla del gimnasio:** `src/lib/tabla.js` decide qué ejercicios llevan kilos, junta en una sola fila las opciones entre las que hay que elegir y ofrece los metros de carrera también en máquina. `src/piezas/dia.jsx` es la fila y la hoja para cambiar el día de lo apuntado.
- **Marca:** `src/app.css` (colores de día y de noche con `light-dark()`, tamaños y espacios) y `src/piezas/marca.jsx` (la esfera, la plomada, el disco, la regla). La regla del color: el rojo es solo para lo que toca ahora; lo hecho va en grafito. La letra es Archivo, con licencia SIL OFL 1.1 (`publico/letra/OFL.txt`), y se sirve desde la propia app. `src/lib/imagen.js` dibuja la semana para «Guardar como imagen»: sin peso ni medidas.
- **Datos:** `src/lib/datos.js`. Todo se guarda primero en el móvil (IndexedDB) y se sube cuando hay cobertura, con una cola. Lo que se toca queda marcado al instante como pendiente, para que lo que esté bajando no lo pise. Cada persona solo lee y escribe lo suyo (reglas RLS).
- **Cuentas:** `calculo.js` (calorías y marcas; el gasto se estima con los MET del Compendio de Actividad Física de 2024), `alimentos.js` (tabla propia de alimentos), `semana.js` (la semana y lo que recibe la IA), `fiestas.js` (los días de fiesta: esa comida no se cuenta y la meta es no coger peso), `camara.js` (compara lo que ve la IA con platos ya pesados y corrige el tamaño a partir de 10 fotos).
- **Un solo frente cada vez:** `frente.js` y `pantallas/frente.jsx`. Un programa opcional para dejar de fumar, apagado de serie: preparación, un toque al día durante 4 semanas y repasos hasta el año. Mientras ocupa el frente, la app no propone cambiar nada más. Los textos son fijos y no pasan por la IA. Nunca nombra medicinas ni dosis, una recaída no resta y el aviso del móvil no dice de qué va.
- **Copia de seguridad:** `llave.js` (la llave y cómo se abre una copia) y `copia.js` (encenderla, ver la última y devolver lo que falte). La llave se crea en el móvil y se enseña una vez; a la nube solo va su mitad pública, que sirve para cerrar.
- **Servidor (Supabase):** tablas `perfil`, `entrenos`, `medidas`, `retratos`, `dietas`, `dias`, `platos`, `semanas`, `tablas`, `mejoras`, `ejercicios_avisos`, `avisos`, `copias`; cajón privado `fotos`; y seis funciones:
  - `alta`: crea el acceso con una invitación de un solo uso.
  - `ia`: `leer` (la tabla del gimnasio), `dieta` (capturas), `plato` (la foto de lo que se come), `consulta` (qué pedir de una carta, qué hacer con lo que hay en casa o una duda), `analizar` (cada entreno), `semana` (el informe) y `estado`. Deja el resultado en la base de datos y corta al llegar al tope de gasto del mes.
  - `avisar`: los avisos en el móvil (Web Push). La base de datos la llama cada 5 minutos.
  - `cambios`: entiende un imprevisto contado con palabras, la foto de un cuadrante de turnos o la de unas medidas ya apuntadas. No guarda ni el texto ni la foto, solo apunta el gasto.
  - `entrada`: lo que manda un atajo del iPhone (pasos, sueño y peso de Apple Salud, o la foto de un plato). El atajo lleva una llave que solo sirve para dejar cosas; de ella se guarda su huella y se anula desde la app.
  - `copia`: junta los datos y las fotos en un ZIP y lo cierra con la llave pública de cada persona. Cada semana lo recoge quien lo guarda fuera.
- **Sin cobertura:** `construir.mjs` genera el service worker, que guarda la app y pinta los avisos.

## Trabajar con ella

```
npm install
node construir.mjs          # genera docs/
./pruebas/todas.sh          # pasa todas las pruebas con una nube de mentira
./pruebas/todas.sh semana   # solo una
./pruebas/cambio.sh         # pasa de la versión publicada a esta con cosas sin subir, y no se pierde nada
```

Las pruebas arrancan las funciones de verdad con Deno, así que hacen falta en `funciones/<nombre>/index.ts`. No están en el repositorio: se bajan de Supabase.

`pruebas/carrera.py` toca muchas cosas seguidas mientras se sube y se baja, y comprueba que no se pierde ningún toque.

`pruebas/salud.py` manda lo que mandaría el atajo del iPhone, como lo escribe el iPhone, y comprueba qué entra, qué no y cuándo se apunta en el día.

`pruebas/deportes.mjs` comprueba las cuentas de cada deporte; `pruebas/deporte.py` y `pruebas/mejoras.py` recorren sus pantallas, y `pruebas/medir-deporte.py` las mide.

`pruebas/reloj.mjs` comprueba qué entiende el reloj y qué marca en cada momento; `pruebas/tablas.py` recorre las tablas guardadas y el reloj, y `pruebas/medir-tablas.py` los mide.

`pruebas/series.mjs` comprueba las cuentas de cada serie; `pruebas/series.py`, el recorrido entero, y `pruebas/medir-series.py` lo mide.

`pruebas/dibujos-postura.mjs` mide los 236 dibujos y `pruebas/dibujos-nombres.mjs`, que cada nombre llegue al suyo; `pruebas/dibujos.py` recorre las pantallas y `pruebas/medir-dibujos.py` las mide.

`pruebas/ayuda.mjs` comprueba que cada botón citado existe y que cada frase lleva a su guía; `pruebas/ayuda.py` recorre la ayuda y los primeros pasos, y `pruebas/medir-ayuda.py` los mide.

`pruebas/letra.py` y `pruebas/papelera.py` prueban la letra y la papelera. Todos los `medir*.py` admiten `LETRA=grande` o `LETRA=muy`, y `ALTO=1.7` para que quepa la página entera.

`pruebas/cocina.py` recorre la cocina, la tanda y las explicaciones, y `pruebas/medir-cocina.py` las mide.

`pruebas/quitar.py` y `pruebas/anade.py` quitan y añaden alimentos en una comida de un día, y `pruebas/medir-quitar.py` y `pruebas/medir-anade.py` miden sus pantallas. Lo añadido lleva `mas: true` y cuenta con sus números, no en la medida del nutricionista (`src/lib/anade.js`).

`pruebas/fuera.py` recorre los días de comer fuera con dietas inventadas, `pruebas/eventos.mjs` hace sus cuentas y las de las medidas, y `pruebas/medir-fuera.py` lo mide.

`pruebas/medidas-leidas.mjs` y `pruebas/medidas.py` prueban las medidas desde una foto y cómo salen las fotos, y `pruebas/medir-medidas.py` mide sus pantallas.

`pruebas/frente.py` recorre el programa entero, de la preparación al año, con sus avisos. `pruebas/medir-frente.py` mide sus pantallas.

`pruebas/copia.py` hace la copia como la hace el servidor, la abre también con otra biblioteca (Python, `cryptography`), pierde la nube entera y lo recupera todo en una cuenta nueva: datos y fotos, idénticos.

`pruebas/medir.py` mide cada pantalla a cuatro anchos, en claro y en oscuro: contraste sobre los píxeles, tamaño de lo que se pulsa y desbordes. Tiene que dar 0 fallos antes de publicar. `pruebas/medir-mejoras.py` hace lo mismo con el domingo, los pesos propuestos, los turnos y el plan contra el picoteo.

## Abrir una copia sin la app

`abrir-copia.html` es una página suelta, con todo dentro y sin conexión a nada: se guarda al lado de las copias y sirve aunque la app ya no exista. El formato de un archivo `.copia`: la línea `PLANDESALUD`, una línea de JSON con la cabecera y el ZIP cifrado con AES-256-GCM. La clave sale de ECDH con la curva P-256 (`epk` de la cabecera y la llave) y HKDF-SHA-256 (`sal`, info `plan-de-salud copia 1`), y las dos primeras líneas van como datos autenticados. La llave son 32 bytes y 3 de control en base 32 de Crockford.

## Publicar

La web sale de la rama `gh-pages`, que es una copia de `docs/`. Antes de subir: cambia `version` en `package.json`, pasa las pruebas y comprueba que no va nada personal ni ninguna clave. Al abrir la app, el móvil avisa de que hay una versión nueva.

La dirección, la cabecera `PLANDESALUD` de las copias y los nombres de la base del móvil (`plan-de-salud`, `plan-*`) son los de antes a propósito: si cambian, se pierde lo guardado.

## Lo que no cambia

- Nada personal ni ninguna clave en este repositorio: es público.
- Las fotos del cuerpo no pasan por la IA.
- La dieta la decide el nutricionista: la app ayuda a cumplirla y no la cambia.
- La app nunca propone ayunar, saltarse comidas ni recortar para compensar. Puede proponer andar, siempre como algo que suma y que se puede rechazar. En llano, 30 minutos como mucho, nunca dos días seguidos por el mismo exceso y nunca con molestias al andar. Con poco sueño o estando de turno, menos.
- La IA orienta; no diagnostica.
