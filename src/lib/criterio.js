// El criterio de la app: qué se mira en una dieta, en una semana y en un entreno, con qué margen, qué se dice y en qué fuente se apoya.
// Reglas fijas, sin IA y sin importar nada: con los mismos datos da siempre la misma respuesta, en el móvil y en el servidor.
// La dieta es del nutricionista: aquí se avisa y se propone qué preguntarle, nunca se cambia. Si falta un dato, la regla se calla.

// Los estudios y guías, abiertos y leídos el 25/12/2026 (de algunos, solo el resumen público)
export const FUENTES = {
  acsm: ['Colegio Americano de Medicina del Deporte, 2026: 137 revisiones', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823'],
  volumen: ['Pelland y otros, 67 estudios de series por semana (sin revisar por pares en la versión leída)', 'https://sportrxiv.org/index.php/server/preprint/download/460/967/908'],
  margen: ['Robinson y otros, 2024: 55 estudios de cercanía al fallo (nota de su universidad)', 'https://www.eurekalert.org/news-releases/1053119'],
  casi: ['Refalo y otros, 2024: al fallo o guardando 1 o 2, en 18 personas entrenadas', 'https://pubmed.ncbi.nlm.nih.gov/38393985/'],
  progresa: ['Plotkin y otros, 2022: subir kilos o repeticiones', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9528903'],
  descanso: ['Singer y otros, 2024: descanso entre series', 'https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full'],
  descarga: ['Bell y otros, 2023: consenso sobre semanas suaves', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/'],
  semanaLibre: ['Coleman y otros, 2024: una semana sin entrenar', 'https://peerj.com/articles/16777'],
  paron: ['Halonen y otros, 2024: diez semanas de parón', 'https://pubmed.ncbi.nlm.nih.gov/39364857/'],
  junto: ['Schumann y otros, 2022: fuerza y cardio juntos, 43 estudios', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8891239/'],
  suenoFuerza: ['Craven y otros, 2022: dormir poco y rendir, 77 estudios', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/'],
  sueno: ['Academia Americana de Medicina del Sueño, 2015', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/'],
  noches: ['Revisión sobre recuperarse de los turnos', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10651732/'],
  oms: ['OMS, 2020: actividad física', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/'],
  pasos: ['Ding y otros, The Lancet Public Health, 2025: 57 estudios de pasos', 'https://www.sciencedaily.com/releases/2025/07/250726234359.htm'],
  estira: ['Chaabene y otros, 2019: estirar antes de la fuerza', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6895680/'],
  dolor: ['Ensayo piloto con el modelo de vigilar el dolor', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7905015'],
  rabdo: ['CDC: señales de rabdomiólisis', 'https://cdc.gov/niosh/rhabdo/signs-symptoms'],
  seca: ['Roth y otros, 2022: volumen de entreno al bajar de peso', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9012799'],
  deficit: ['Murphy y Koehler, 2022: déficit y masa magra', 'https://www.pubmed.gov/34623696/'],
  ritmo: ['Helms y otros, 2014: bajar conservando músculo', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4033492'],
  proteina: ['Morton y otros, 2018: 49 estudios de proteína y fuerza', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/'],
  toma: ['Schoenfeld y Aragon, 2018: proteína por comida', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5828430'],
  efsa: ['EFSA: valores de referencia', 'https://www.efsa.europa.eu/sites/default/files/2017_09_DRVs_summary_report.pdf'],
  muyBaja: ['Institutos de Salud de EE. UU., 1993: dietas de 800 kcal o menos', 'https://pubmed.ncbi.nlm.nih.gov/8345648/'],
  aesan: ['Consumo y AESAN, 2022: raciones recomendadas', 'https://www.dsca.gob.es/es/comunicacion/notas-prensa/consumo-actualiza-recomendaciones-dieta-saludable-e-incluye-primera-vez-impacto-medio'],
  raciones: ['Tamaño de las raciones de la AESAN, en Consumer', 'https://www.consumer.es/alimentacion/recomendaciones-dieteticas-cesta-basica-alimentos-saludables'],
  medas: ['Cuestionario de 14 puntos del estudio PREDIMED', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4013190/table/tbl2'],
  sana: ['OMS: alimentación sana', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
  reserva: ['Sharif y Shu: metas con comodines, 273 personas', 'https://marketing.wharton.upenn.edu/wp-content/uploads/2016/10/Designing-More-Effective-Goals-by-Using-Emergency-Reserves-A-Field-Experiment.pdf'],
  finde: ['Universidad de Washington en San Luis, 2008: el fin de semana frena la bajada', 'https://source.washu.edu/2008/06/weekends-slow-weight-loss-researchers-find/'],
  libre: ['Revisión de 2025 sobre comidas libres: 8 estudios', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12512235/'],
  practica: ['Práctica habitual: es prudencia nuestra, no un estudio', null],
}

// ---------- Los números, en un solo sitio ----------
export const N = {
  tabla: .1, // lo que pueden bailar las tablas de alimentos
  muyBaja: 800, baja: 1200, deficitMax: .25, deficitMusculo: 500, reposoError: .1,
  proteina: { fuerza: 1.6, sin: .83, alta: 3 }, toma: .25, tomas: 3,
  grasa: [.2, .4], grasaMed: .45, hidratos: 100, fibra: 25,
  verdura: 3, fruta: 2, legumbre: 4, legumbreMin: 3, pescado: 3, azul: 1, roja: 3, procesada: 3, huevos: 4, secos: 3,
  cambioKcal: .15, cambioP: .15, repite: .6,
  ritmo: .01, quieto: .0015, semanasQuieto: 4, cumple: .8, sabe: 5, sueno: 7, suenoPoco: 6, pasos: 7000,
  seriesMin: 4, series: 10, seriesMucho: 20, seriesTope: 30, porSesion: 10, salto: 1.5, saltoMas: 6,
  dias: 2, facil: 5, limite: 9.5, estanca: 28, cae: .05, paron: 21, descarga: 8, descanso: 60, aerobico: 150, dolor: 3, dolorPara: 5,
  suelo: .75, picar: 100, picarMin: 50, picarMax: 200, libre: 700, ritmoMin: .08, // presupuesto semanal de un cliente nuevo. Antes de usarlo, lo valida el nutricionista
}
// Raciones de la AESAN, en gramos y en crudo. La legumbre se cuenta cocida, que es como la lleva la tabla de la app
const RACION = { verdura: 150, fruta: 120, legumbre: 150, pescado: 125, azul: 125, roja: 100, blanca: 100, procesada: 40, huevo: 60, secos: 20 }
const GRUPOS = [
  ['legumbre', /^(Garbanzos|Lentejas|Alubias|Guiso de lentejas)/], ['azul', /^(Salmón|Sardinas|Atún fresco|Pez espada|Caballa|Boquerones|Jurel|Bonito)/], ['pescado', /^(Merluza|Bacalao|Lubina|Dorada|Salmón|Sardinas|Atún|Pez espada|Caballa|Boquerones|Jurel|Bonito|Trucha|Calamar|Sepia|Gambas|Mejillones)/],
  ['roja', /^(Ternera|Filete de ternera|Carne picada de ternera|Lomo de cerdo|Solomillo de cerdo)/], ['blanca', /^(Pechuga de pollo|Muslo de pollo|Filete de pavo|Conejo)/], ['procesada', /^(Fiambre|Jamón|Lomo embuchado)/],
  ['huevo', /^(Huevo|Tortilla francesa)/], ['secos', /^(Nueces|Almendras|Cacahuetes|Anacardos|Crema de cacahuete)/], ['aceite', /^Aceite de oliva/], ['integral', /(integral|Copos de avena|Quinoa)/i],
]
// Fibra por 100 g, valores medios redondeados. Es una estimación: por eso su regla lleva un margen ancho
const FIBRA = Object.fromEntries(`Arroz blanco (crudo):1|Arroz cocido:.4|Arroz integral (crudo):3.5|Arroz integral cocido:1.6|Pasta (cruda):3|Pasta cocida:1.5|Pasta integral (cruda):8|Patata:2|Boniato:3|Ñoquis de patata:2|Pan blanco:3|Pan integral:7|Tortas de arroz integral:4|Tortas de maíz:4|Copos de avena:10|Muesli crujiente:7|Cereales de maíz:3|Cuscús (crudo):5|Quinoa (cruda):7|Garbanzos cocidos:7|Lentejas cocidas:7|Alubias cocidas:7|Guiso de lentejas:5|Maíz dulce:2.5|Tortilla de trigo:3|Aguacate:6|Nueces:6|Almendras:12|Crema de cacahuete:6|Cacahuetes:8|Anacardos:3.5|Aceitunas:3|Chocolate negro 85 %:11|Tofu:1|Fresas:2|Arándanos:2.5|Frutos rojos:5|Plátano:2.5|Manzana:2|Pera:3|Naranja:2|Mandarina:2|Kiwi:2.5|Piña:1.3|Melón:.8|Sandía:.4|Uvas:.9|Melocotón:1.5`.split('|').map((x) => { const i = x.lastIndexOf(':'); return [x.slice(0, i), +x.slice(i + 1)] }))

// ---------- Las reglas ----------
// que: qué se mira · falta: qué dato necesita · margen: cuándo salta y cuándo se calla · conf: alta, media o baja · f: fuentes
// ya: la app ya mira algo así hoy; se unifica, no se duplica
const r = (id, t, que, falta, margen, conf, f, ya) => ({ id, t, que, falta, margen, conf, f, ya })
export const REGLAS = [
  // Antes de nada
  r('A1', 'La lectura no es fiable', 'Alimentos sin gramos o sin reconocer, y calorías que no cuadran con sus alimentos', 'La dieta leída', 'Salta si falla más de 1 alimento de cada 10. Mientras no se aclare, no se juzga nada más', 'alta', ['practica'], 'Aviso de que faltan calorías'),
  r('A2', 'Esto lo lleva tu médico', 'Embarazo, lactancia, menos de 18 años, riñón, diabetes con medicación o un trastorno de la alimentación', 'Lo que marque la persona', 'Salta siempre. La app no opina de la dieta', 'alta', ['practica']),
  r('A3', 'Señales para parar', 'Dolor en el pecho, desmayo, orina oscura con dolor muscular muy fuerte', 'Lo que apunte la persona', 'Salta siempre, por delante de todo', 'alta', ['rabdo', 'practica']),
  // La dieta, al subirla
  r('D1', 'Muy pocas calorías', 'Calorías medias del día', 'La dieta', '800 o menos: con un médico delante. Menos de 1.200: se pregunta', 'alta', ['muyBaja', 'practica']),
  r('D2', 'Déficit muy grande', 'Calorías frente a lo que gastas', 'Gasto medido o, si no, peso, altura, edad y sexo', 'Más de un 25 % por debajo, contando el error del cálculo', 'media', ['deficit', 'practica']),
  r('D3', 'Déficit que frena el músculo', 'Las mismas calorías, si entrenas fuerza y quieres ganar músculo a la vez', 'Lo mismo y el objetivo', 'Más de 500 kcal por debajo, contando el error', 'media', ['deficit']),
  r('D4', 'No va hacia tu objetivo', 'Calorías frente a tu gasto y a lo que buscas', 'Gasto medido u objetivo', 'Quieres bajar y come lo que gastas o más, o al revés, fuera del error', 'media', ['practica']),
  r('D5', 'Proteína corta', 'Gramos por kilo al día, en el menú que menos lleva', 'Peso. Con mucha grasa de más se usa un peso ajustado', 'Entrenas fuerza: menos de 1,6 con un 10 % de margen. Si no: menos de 0,83', 'alta', ['proteina', 'efsa']),
  r('D6', 'Proteína muy alta', 'Gramos por kilo al día', 'Peso', 'Más de 3: solo se cuenta, y se pregunta si hay algo de riñón', 'media', ['proteina', 'practica']),
  r('D7', 'Proteína mal repartida', 'Comidas del día con al menos 0,25 g por kilo', 'Peso', 'Menos de 3 comidas. Nunca salta si el total del día va corto: eso va antes', 'media', ['toma']),
  r('D8', 'Grasa fuera de sitio', 'Parte de la energía que viene de la grasa', 'La dieta', 'Menos del 20 %, o más del 40 %. Con aceite de oliva, frutos secos y pescado azul, el techo sube al 45 %', 'media', ['efsa']),
  r('D9', 'Pocos hidratos los días de fuerza', 'Gramos de hidratos del menú que cae en días de entreno', 'Días de entreno', 'Menos de 100 g. Solo se cuenta, nunca se dice que esté mal', 'baja', ['practica']),
  r('D10', 'Poca fibra', 'Fibra estimada al día', 'La dieta', 'Menos de 20 g: el objetivo es 25 y la estimación lleva un 20 % de margen', 'media', ['efsa', 'sana']),
  r('D11', 'Poca verdura', 'Raciones de 150 g al día', 'La dieta', 'Menos de 2 redondeando (por debajo de 1,85), cuando lo recomendado es 3', 'alta', ['aesan', 'raciones']),
  r('D12', 'Poca fruta', 'Raciones de 120 g al día', 'La dieta', 'Menos de 1, cuando lo recomendado es de 2 a 3', 'alta', ['aesan', 'raciones']),
  r('D13', 'Pocas legumbres', 'Raciones a la semana, contando qué opciones se pueden elegir', 'La dieta', 'No llega a 3 ni eligiendo la opción que las lleva. Lo recomendado son 4', 'alta', ['aesan', 'medas']),
  r('D14', 'Poco pescado', 'Raciones a la semana, y cuántas de azul', 'La dieta', 'No llega a 3, o ninguna de azul, ni eligiendo bien', 'alta', ['aesan', 'medas']),
  r('D15', 'Mucha carne roja o embutido', 'Raciones a la semana si se elige lo que más lleva', 'La dieta', 'Más de 3 de roja o de embutido y fiambre, sin otra opción', 'media', ['aesan']),
  r('D16', 'Sin aceite de oliva', 'Si aparece a diario', 'La dieta', 'Hay menús sin él y sin otra grasa vegetal', 'media', ['aesan', 'medas']),
  r('D17', 'Siempre lo mismo', 'Cuánto pesa la proteína que más se repite, y cuántos alimentos distintos hay', 'La dieta', 'Un solo alimento da más del 60 % de la proteína de las comidas principales', 'baja', ['practica']),
  r('D18', 'Tu punto mediterráneo', 'Diez costumbres de la dieta mediterránea', 'La dieta', 'Es una nota informativa, de 0 a 10. El vino no cuenta ni suma', 'media', ['medas', 'aesan']),
  r('D19', '¿Crudo o cocido?', 'Arroz, pasta, legumbre y carne sin decir cómo se pesan', 'El texto de la dieta', 'Salta si hay arroz, pasta o legumbre sin decirlo: cambia el plato casi el triple', 'alta', ['practica']),
  r('D20', 'Ha cambiado respecto a la anterior', 'Calorías, proteína y grupos de alimentos de la dieta nueva y la de antes', 'Dos dietas', 'Más de un 15 % en calorías o proteína, o un grupo entero que desaparece', 'media', ['practica']),
  // La semana, al seguirla
  r('S1', 'Bajas demasiado deprisa', 'Peso medio de cada semana', '3 semanas con peso', 'Más de un 1 % de tu peso a la semana, 3 semanas seguidas', 'alta', ['ritmo'], 'Semáforo del domingo'),
  r('S2', 'Todo quieto, cumpliendo', 'Peso y cintura en 4 semanas', '4 semanas y 5 días de comida apuntados en cada una', 'Ni peso ni cintura se mueven y has cumplido un 80 % o más', 'media', ['practica']),
  r('S3', 'Todo quieto, sin cumplir', 'Lo mismo, con menos cumplimiento', 'Lo mismo', 'Has cumplido menos del 80 %: el plan no es el problema', 'media', ['practica']),
  r('S4', 'El peso no baja y la cintura sí', 'Peso y cintura en 4 semanas', '4 semanas con las dos medidas', 'Cintura 1 cm menos o más, con el peso quieto. Se felicita', 'media', ['deficit', 'practica'], 'Semáforo del domingo'),
  r('S5', 'No llegas a la proteína del plan', 'Proteína comida frente a la del plan', '5 días apuntados', 'Menos del 80 % de media en la semana', 'alta', ['proteina']),
  r('S6', 'Hambre y poca energía', 'Hambre y energía apuntadas', '2 semanas', 'Hambre 4 o más y energía 2 o menos, de media, 2 semanas seguidas', 'media', ['practica']),
  r('S7', 'Duermes poco', 'Media de sueño', '4 noches', 'Menos de 6 horas de media. Entre 6 y 7 solo se cuenta', 'alta', ['sueno'], 'Banco de sueño'),
  r('S8', 'Pocos pasos', 'Media de pasos', '4 días', 'Menos de 7.000. Se propone subir 1.000, no llegar de golpe', 'alta', ['pasos'], 'El siguiente paso'),
  r('P1', 'Pica más de lo previsto', 'Lo de fuera del plan, de media al día, frente a su margen', '2 semanas con 5 días apuntados', 'Más del margen y medio, 2 semanas seguidas. No se recorta más: se cambia el momento', 'media', ['reserva', 'practica']),
  r('P2', 'Le sobra margen y baja deprisa', 'Lo mismo, con el ritmo de peso', '2 semanas con peso', 'Usa menos de la mitad del margen y baja más de un 1 % a la semana', 'media', ['ritmo', 'practica']),
  r('P3', 'Más comidas libres de las previstas', 'Comidas libres de la semana', 'La semana', 'Más de las que tiene su plan. Se dice lo que cuesta, sin compensar', 'media', ['finde', 'libre']),
  // El entreno
  r('E1', 'Un músculo se queda corto', 'Series por músculo en 7 días: 1 el principal y media el que ayuda', '2 semanas apuntadas', 'Menos de 4: se avisa. De 4 a 9: se cuenta. Con 10 o más, bien', 'alta', ['acsm', 'volumen'], 'Series por músculo (cuenta solo el principal)'),
  r('E2', 'Demasiadas series', 'Las mismas series', '1 semana', 'Más de 30: se propone quitar. De 21 a 30: se cuenta que rinden poco', 'media', ['volumen']),
  r('E3', 'Salto brusco de trabajo', 'Series totales frente a tu media de 4 semanas', '4 semanas', 'La mitad más y al menos 6 series más en un músculo', 'baja', ['practica']),
  r('E4', 'Todo en un solo día', 'Días a la semana en que trabajas cada músculo', '2 semanas', 'Más de 10 series de un músculo en una sesión y en ninguna otra', 'media', ['acsm', 'volumen']),
  r('E5', 'Pocos días de fuerza', 'Días con fuerza en la semana', '2 semanas', 'Menos de 2', 'alta', ['oms', 'acsm'], 'Tus días por semana'),
  r('E6', 'Vas demasiado cómodo', 'Esfuerzo de tus sesiones de fuerza', '4 sesiones', 'Media de 5 o menos sobre 10', 'media', ['margen']),
  r('E7', 'Siempre al límite', 'Esfuerzo de tus sesiones de fuerza', '4 sesiones', 'Media de 9,5 o más. No hace falta llegar al fallo', 'alta', ['acsm', 'casi']),
  r('E8', 'Un ejercicio no avanza', 'Kilos y repeticiones juntos, en 4 semanas', '4 sesiones del ejercicio en 28 días', 'No mejora. Bajando peso, mantener ya es ganar y se dice así', 'media', ['progresa', 'deficit'], 'Con qué kilos probar hoy'),
  r('E9', 'La fuerza cae', 'Lo mismo en todos tus ejercicios', '2 ejercicios comparables', 'Dos o más bajan un 5 % en las 2 últimas semanas', 'media', ['suenoFuerza', 'deficit'], 'Semáforo del domingo'),
  r('E10', 'Toca una semana suave', 'Semanas seguidas de trabajo y señales de cansancio', '8 semanas', '8 semanas sin aflojar y además cae la fuerza, el sueño o la energía. Sin señales, no se propone', 'baja', ['descarga', 'semanaLibre']),
  r('E11', 'Vuelves de un parón', 'Días desde tu último entreno de fuerza', 'Tu historial', 'Más de 21 días', 'media', ['paron'], 'Kilos iguales tras tres semanas'),
  r('E12', 'Descansas muy poco entre series', 'Descanso apuntado en la tabla', 'Descanso por ejercicio', 'Menos de 60 segundos en ejercicios con kilos, salvo circuitos', 'media', ['descanso']),
  r('E13', 'Poco cardio o andar', 'Minutos suaves, más el doble de los fuertes', '1 semana', 'Menos de 150, si no llegas ya a 7.000 pasos. Lo que hagas cuenta igual', 'alta', ['oms'], 'Paseos'),
  r('E14', 'Bajando peso, no quites series', 'Series de esta semana frente a tu media, si estás en déficit', '4 semanas', 'Un tercio menos sin que lo hayas elegido', 'baja', ['seca']),
  r('E15', 'Un dolor que manda', 'Dolor de 0 a 10 al entrenar y si sigue al día siguiente', 'Lo que apuntes', 'Más de 3, o sigue mañana: se cambia el ejercicio. 5 o más: ese día se deja esa zona', 'media', ['dolor', 'practica'], 'Aviso antes de entrenar'),
  r('E16', 'Has dormido muy poco', 'Horas de anoche', 'Sueño de hoy', 'Menos de 6: mismos kilos y una serie menos', 'alta', ['suenoFuerza'], 'Entreno a tu medida'),
  r('E17', 'Sales de noche', 'Turno de anoche', 'El cuadrante', 'Primero dormir. Lo duro, tras dos noches de sueño', 'media', ['noches'], 'Entreno a tu medida'),
]
const R = Object.fromEntries(REGLAS.map((x) => [x.id, x]))

// ---------- Decirlo ----------
// Niveles, de más a menos: «para» (médico o parar), «pregunta» (a tu nutricionista), «mira» (está en tu mano), «dato» (solo se cuenta) y «bien»
export const NIVEL = { para: 0, pregunta: 1, mira: 2, dato: 3, bien: 4 }
const n1 = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace(/[.,]0+$/, '').replace('.', ',')
const mil = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
const di = (id, nivel, dice, porque, haz = null, valor = null) => ({ id, t: R[id].t, nivel, dice, porque, haz, valor, conf: R[id].conf, fuentes: R[id].f.map((k) => FUENTES[k]) })
// Orden: lo grave primero y, a igual nivel, el de esta lista, que va de lo que más pesa a lo que menos. Como mucho, tres a la vista; el resto queda en «Ver todo»
export const ORDEN = 'A3 A2 A1 E15 E17 E16 E11 D1 D2 D4 D3 D5 D20 D8 S1 S2 S6 E9 D14 D13 D15 D11 D19 D12 D10 D16 S5 S7 S3 S8 D7 E10 E3 E5 E1 E7 E2 E8 E6 E4 E12 E14 E13 D9 D6 D17 D18 S4'.replace('S5 ', 'P2 P1 P3 S5 ').split(' ')
export function elige(l, max = 3) {
  const o = [...l].sort((a, b) => NIVEL[a.nivel] - NIVEL[b.nivel] || ORDEN.indexOf(a.id) - ORDEN.indexOf(b.id)), para = o.filter((x) => x.nivel === 'para')
  if (para.length) return { ver: para, resto: [], bien: [] }
  const avisa = o.filter((x) => x.nivel === 'pregunta' || x.nivel === 'mira')
  return { ver: avisa.slice(0, max), resto: [...avisa.slice(max), ...o.filter((x) => x.nivel === 'dato')], bien: o.filter((x) => x.nivel === 'bien') }
}

// ---------- Lo que no lleva la app ----------
const MEDICO = { embarazo: 'el embarazo', lactancia: 'la lactancia', menor: 'tu edad', rinon: 'lo de tu riñón', diabetes: 'tu diabetes', tca: 'lo que has vivido con la comida' }
const CON = { embarazo: 'el embarazo', lactancia: 'la lactancia', menor: 'menos de 18 años', rinon: 'algo de riñón', diabetes: 'diabetes con medicación', tca: 'un trastorno de la alimentación' }
export function deMedico(p = {}) {
  const k = Object.keys(MEDICO).find((x) => p[x] || (x === 'menor' && p.edad != null && p.edad < 18))
  return k ? [di('A2', 'para', `Con ${CON[k]}, tu dieta la lleva tu médico.`, 'Los números generales no están hechos para tu caso.', 'Enséñasela antes de empezarla.')] : []
}
export function alarma(s = {}) {
  if (s.pecho || s.desmayo) return [di('A3', 'para', 'Para ahora y llama al 112.', 'Un dolor en el pecho o un desmayo no se esperan.')]
  if (s.orinaOscura) return [di('A3', 'para', 'Ve hoy a urgencias.', 'Orina oscura tras un entreno puede ser daño muscular serio. A veces aparece días después.')]
  return []
}

// ---------- Leer la dieta ----------
const media = (l) => { const x = l.filter((n) => n != null && Number.isFinite(n)); return x.length ? x.reduce((s, n) => s + n, 0) / x.length : null }
const SUMA = ['kcal', 'p', 'h', 'g', 'fibra', 'verdura', 'fruta', 'legumbre', 'pescado', 'azul', 'roja', 'blanca', 'procesada', 'huevo', 'secos', 'aceite', 'integral', 'grano']
const vacio = () => Object.fromEntries(SUMA.map((k) => [k, 0]))
function deOpcion(o, { busca, nutre }) {
  const s = vacio(), t = nutre(o), prot = {}; Object.assign(s, { kcal: t.kcal, p: t.p, h: t.h, g: t.g }); let sinLeer = 0, n = 0
  for (const x of o.alimentos ?? []) {
    n++; const a = busca(x.n); if (!a || !(x.gr > 0)) { sinLeer++; continue }
    s.fibra += (FIBRA[a.n] ?? (a.c === 'verdura' ? 2.2 : 0)) * x.gr / 100
    if (a.c === 'verdura' && !/konjac/i.test(a.n)) s.verdura += x.gr / RACION.verdura
    if (a.c === 'fruta') s.fruta += x.gr / RACION.fruta
    if (a.c === 'hidrato' && !/Patata|Boniato|Ñoquis|Garbanzos|Lentejas|Alubias|Guiso|Maíz dulce/.test(a.n)) s.grano += 1
    for (const [g, re] of GRUPOS) if (re.test(a.n)) s[g] += g === 'aceite' ? x.gr : g === 'integral' ? 1 : x.gr / RACION[g]
    if (a.c === 'proteina') prot[a.n] = (prot[a.n] ?? 0) + a.p * x.gr / 100
  }
  return { s, prot, sinLeer, n, noCuadra: !!t.falta }
}
// Cada comida tiene varias opciones: se guarda la media, lo mínimo y lo máximo que se puede elegir
export function lee(dieta, lib) {
  // Los menús de un evento (víspera, el día y después) no son la dieta de diario: no se pesan, y el del día no cuenta lo que se come fuera
  const todos = (dieta?.menus ?? []).filter((m) => m.comidas?.length), diario = todos.filter((m) => !['vispera', 'evento', 'despues'].includes(m.papel)), ms = diario.length ? diario : todos; if (!ms.length) return null
  const con = ms.filter((m) => m.dias?.length), peso = (m) => con.length ? (m.dias?.length ?? 0) : 7 / ms.length
  let sin = 0, n = 0, raras = 0, crudo = false; const alimentos = new Set(), prot = {}
  const menus = ms.map((m) => {
    const t = { med: vacio(), min: vacio(), max: vacio() }, tomas = []
    for (const c of m.comidas) {
      const os = (c.opciones ?? []).filter((o) => o.alimentos?.length || o.kcal).map((o) => deOpcion(o, lib)); if (!os.length) continue
      for (const o of c.opciones) for (const x of o.alimentos ?? []) { const a = lib.busca(x.n); if (a) alimentos.add(a.n); if (/arroz|pasta|macarr|espagu|garbanz|lentej|alubia/i.test(x.n) && !/crud|cocid|seco|bote|hervid|vasito|guis|tort/i.test(x.n + ' ' + (o.nota ?? c.nota ?? ''))) crudo = true }
      for (const o of os) { sin += o.sinLeer; n += o.n; raras += o.noCuadra ? 1 : 0; for (const [k, v] of Object.entries(o.prot)) prot[k] = (prot[k] ?? 0) + v / os.length * peso(m) }
      for (const k of SUMA) { const v = os.map((o) => o.s[k]); t.med[k] += media(v); t.min[k] += Math.min(...v); t.max[k] += Math.max(...v) }
      tomas.push(Math.max(...os.map((o) => o.s.p)))
    }
    return { nombre: m.nombre, dias: m.dias ?? [], n: peso(m), tomas, ...t }
  })
  const total = menus.reduce((s, m) => s + m.n, 0) || 1, sem = (que) => Object.fromEntries(SUMA.map((k) => [k, menus.reduce((s, m) => s + m[que][k] * m.n, 0) / total]))
  return { menus, dia: sem('med'), min: sem('min'), max: sem('max'), sin, n, raras, crudo, alimentos, prot, opciones: menus.length }
}

// ---------- La persona ----------
// Con un índice de masa corporal de 30 o más, la proteína se cuenta sobre un peso ajustado: el de índice 25 y una cuarta parte de lo que sobra
export function pesoRef(p) { if (!p?.kg) return null; const h = p.altura ? p.altura / 100 : null, top = h ? 25 * h * h : null; return top && p.kg / (h * h) >= 30 ? top + .25 * (p.kg - top) : p.kg }
// Lo que gastas: lo medido por la app o, si no hay, Mifflin-St Jeor con actividad de 1,4 a 1,6. Siempre con su horquilla
export function gasto(p) {
  if (p?.gasto?.kcal) return { kcal: p.gasto.kcal, min: p.gasto.min ?? p.gasto.kcal * .93, max: p.gasto.max ?? p.gasto.kcal * 1.07, medido: true }
  if (!p?.kg || !p.altura || !p.edad || !['h', 'm'].includes(p.sexo)) return null
  const b = 10 * p.kg + 6.25 * p.altura - 5 * p.edad + (p.sexo === 'h' ? 5 : -161)
  return { kcal: b * 1.5, min: b * 1.4 * (1 - N.reposoError), max: b * 1.6 * (1 + N.reposoError), medido: false }
}

// ---------- La dieta, al subirla ----------
// p: { kg, altura, edad, sexo: 'h' | 'm', objetivo: 'bajar' | 'ganar' | 'las dos' | 'mantener', fuerza: días de fuerza a la semana, diasEntreno: [1..7], gasto: { kcal, min, max } }
export function revisaDieta(dieta, p = {}, lib, antes = null) {
  const med = deMedico(p); if (med.length) return med
  const d = lee(dieta, lib); if (!d || !d.n) return []
  const l = [], pon = (...a) => l.push(di(...a)), v = d.dia
  if (d.sin / d.n > .1 || d.raras > d.opciones) { const k = d.sin; return [di('A1', 'mira', k ? `Hay ${k === 1 ? 'un alimento que no tengo claro' : `${k} alimentos que no tengo claros`}.` : 'Las calorías no cuadran con los alimentos.', 'Hasta que estén bien, cualquier consejo sería a ciegas.', 'Repásalos y te digo cómo la veo.', k)] }
  const g = gasto(p), baja = p.objetivo === 'bajar' || p.objetivo === 'las dos', entrena = (p.fuerza ?? 0) >= 1, kg = pesoRef(p)

  if (v.kcal <= N.muyBaja) return [di('D1', 'para', `Son unas ${mil(v.kcal)} kcal al día. Así, solo con un médico delante.`, 'Las dietas de 800 kcal o menos se hacen con supervisión médica.', 'No la empieces sin hablarlo.', v.kcal)]
  if (v.kcal < N.baja) pon('D1', 'pregunta', `Son unas ${mil(v.kcal)} kcal al día: muy pocas.`, 'Con tan poco cuesta cubrir proteína, vitaminas y minerales.', '¿Es a propósito y durante cuánto tiempo?', v.kcal)
  if (g && !l.length) {
    const falta = g.min - v.kcal, sobra = v.kcal - g.max, aprox = g.medido ? '' : ' Es un cálculo aproximado: si tu gasto real es menor, el recorte también lo es.'
    if (falta > g.min * N.deficitMax) pon('D2', 'pregunta', 'Son bastantes menos calorías de las que gastas.', `Aun tirando por lo bajo, el recorte es de un ${Math.round(falta / g.min * 100)}\u00a0%. Así se va también músculo y se aguanta peor.${aprox}`, '¿Qué ritmo buscamos y cuándo frenamos?', falta)
    else if ((p.objetivo === 'las dos' || p.objetivo === 'ganar') && entrena && falta > N.deficitMusculo) pon('D3', 'pregunta', 'Con este recorte, lo normal es mantener el músculo, no ganarlo.', `A partir de unas 500 kcal menos al día se deja de ganar masa magra, aunque la fuerza suba.${aprox}`, '¿Primero grasa y después músculo, o recortamos menos?', falta)
    if (baja && sobra >= 0 && p.objetivo === 'bajar') pon('D4', 'pregunta', 'Quieres bajar y esta dieta trae lo que gastas o más.', g.medido ? 'Lo comparo con tu gasto medido.' : 'Es un cálculo aproximado: tu gasto real puede ser otro.', '¿Es una fase de mantenimiento?', sobra)
    if (p.objetivo === 'ganar' && falta > 0) pon('D4', 'pregunta', 'Quieres ganar y esta dieta se queda por debajo de lo que gastas.', g.medido ? 'Lo comparo con tu gasto medido.' : 'Es un cálculo aproximado: tu gasto real puede ser otro.', '¿Empezamos a subir ya?', falta)
  }
  let corta = false
  if (kg) {
    const suelo = entrena ? N.proteina.fuerza : N.proteina.sin, peor = d.menus.reduce((a, m) => m.med.p < a.med.p ? m : a), gk = peor.med.p / kg, uno = d.menus.length < 2 || d.menus.every((m) => m.med.p / kg < suelo * (1 - N.tabla))
    if (gk < suelo * (1 - N.tabla)) { corta = true; pon('D5', 'pregunta', `${uno ? 'La proteína se queda' : `«${peor.nombre}» se queda`} en ${n1(gk)} g por kilo.`, entrena ? 'Entrenando fuerza, lo que mejor funciona ronda 1,6 o más.' : 'La referencia europea es 0,83.', '¿Cuál es el mínimo de proteína que no debo perder?', gk) }
    else if (v.p / kg > N.proteina.alta) pon('D6', 'dato', `Lleva mucha proteína: ${n1(v.p / kg)} g por kilo.`, 'Por encima de 1,6 a 2,2 no se ha visto que sume más músculo. No es malo con el riñón sano.', '¿Podría ir parte a hidratos o a legumbre?', v.p / kg)
    else pon('D5', 'bien', `Proteína en su sitio: ${n1(v.p / kg)} g por kilo.`, 'Es lo que protege tu músculo.', null, v.p / kg)
    const tomas = Math.min(...d.menus.map((m) => m.tomas.filter((x) => x >= N.toma * kg).length))
    if (!corta && tomas < N.tomas) pon('D7', 'mira', `Solo ${tomas === 1 ? 'una comida lleva' : `${tomas} comidas llevan`} buena proteína.`, 'El total del día manda. Repartirla en tres o cuatro tomas ayuda un poco.', '¿Puedo pasar parte a otra comida?', tomas)
  }
  const pg = v.g * 9 / v.kcal, buena = v.aceite >= 5 && (v.secos > 0 || v.azul > 0), techo = buena ? N.grasaMed : N.grasa[1]
  if (pg < N.grasa[0]) pon('D8', 'pregunta', `La grasa se queda en un ${Math.round(pg * 100)} % de la energía.`, 'La referencia europea va del 20 al 35 %. Hace falta para hormonas y vitaminas.', '¿Subimos algo el aceite, el pescado azul o los frutos secos?', pg)
  else if (pg > techo) pon('D8', 'dato', `La grasa pone un ${Math.round(pg * 100)} % de la energía.`, 'Va por encima de la referencia europea. Si es a propósito, no es un problema.', '¿Es una dieta baja en hidratos a propósito?', pg)
  if (entrena) {
    const m = d.menus.filter((x) => !p.diasEntreno?.length || !x.dias.length || x.dias.some((y) => p.diasEntreno.includes(y))), h = m.length ? Math.min(...m.map((x) => x.med.h)) : null
    if (h != null && h < N.hidratos) pon('D9', 'dato', `Hay días de entreno con ${Math.round(h)} g de hidratos.`, 'Son la gasolina de las series duras. Puedes notar menos fuerza al final.', '¿Cambia algo entre un día de fuerza y uno de descanso?', h)
  }
  if (v.fibra < N.fibra * .8) pon('D10', 'mira', `Poca fibra: calculo unos ${Math.round(v.fibra)} g al día.`, 'Lo recomendado son 25. Llena y cuida el intestino.', '¿Cambio parte del pan o el arroz por integral, o meto legumbre?', v.fibra)
  if (v.verdura < 1.85) pon('D11', 'mira', v.verdura < .5 ? 'Casi no hay verdura.' : `Sale a ${n1(v.verdura)} raciones de verdura al día.`, 'Lo recomendado son 3 de 150 g. Es lo que más llena por menos calorías.', '¿Puedo añadir verdura sin contarla?', v.verdura)
  if (v.fruta < 1) pon('D12', 'mira', v.fruta < .15 ? 'No hay fruta.' : 'Hay menos de una fruta al día.', 'Lo recomendado son 2 o 3 piezas, enteras y no en zumo.', '¿Dónde metemos la fruta?', v.fruta)
  // Lo semanal: lo que te toca de media y a lo que puedes llegar eligiendo bien
  const sem = (k, q = 'dia') => (q === 'dia' ? v : d[q])[k] * 7
  const elegir = (id, k, minimo, no, si, porque, haz) => { if (sem(k, 'max') < minimo - .25) pon(id, 'pregunta', no, porque, haz, sem(k, 'max')); else if (sem(k) < minimo - .25) pon(id, 'mira', si, porque, null, sem(k)) }
  elegir('D13', 'legumbre', N.legumbreMin, sem('legumbre', 'max') < .5 ? 'No hay legumbres en toda la semana.' : 'Pocas legumbres, elijas lo que elijas.', 'Para llegar a las legumbres, elige la opción que las lleva 3 o 4 días.', 'Lo recomendado son al menos 4 raciones a la semana. Dan proteína, fibra e hidratos, y salen baratas.', '¿Puedo cambiar algún arroz por lentejas o garbanzos?')
  const azulNo = sem('azul', 'max') < N.azul - .25, pescaNo = sem('pescado', 'max') < N.pescado - .25
  if (pescaNo || azulNo) pon('D14', 'pregunta', pescaNo ? sem('pescado', 'max') < .5 ? 'No hay pescado en toda la semana.' : 'Poco pescado, elijas lo que elijas.' : 'Hay pescado, pero nada de azul.', 'Lo recomendado son al menos 3 raciones a la semana, mejor azul: sardina, salmón, caballa.', azulNo && !pescaNo ? '¿Cambio un pescado blanco por sardinas o salmón?' : '¿Qué comida puede ser de pescado?', sem('pescado', 'max'))
  else if (sem('pescado') < N.pescado - .25 || sem('azul') < N.azul - .25) pon('D14', 'mira', 'Para llegar al pescado, elígelo 3 días, y uno que sea azul.', 'Lo recomendado son al menos 3 raciones a la semana.', null, sem('pescado'))
  for (const [k, t] of [['roja', 'carne roja'], ['procesada', 'embutido o fiambre']]) if (sem(k, 'min') > N[k] + .5) pon('D15', 'pregunta', `Sale mucha ${t}, sin otra opción.`.replace('mucha embutido', 'mucho embutido'), 'La recomendación española es 3 raciones de carne como mucho, y que casi todas sean de ave o conejo.', '¿Puedo alternarla con ave, pescado, huevo o legumbre?', sem(k, 'min')); else if (sem(k) > N[k] + .5) pon('D15', 'mira', k === 'roja' ? 'Si alternas opciones, sale bastante carne roja.' : 'Si alternas opciones, sale bastante embutido.', 'Mejor 3 raciones a la semana como mucho.', null, sem(k))
  if (d.menus.some((m) => m.max.aceite < 3 && m.max.secos < .5 && m.max.g < 40)) pon('D16', 'mira', 'Hay días sin aceite de oliva.', 'Es la grasa principal de la dieta mediterránea, y se toma a diario.', '¿Cuánto aceite puedo usar para cocinar?')
  const tot = Object.values(d.prot).reduce((s, x) => s + x, 0), [cual, mas] = Object.entries(d.prot).sort((a, b) => b[1] - a[1])[0] ?? []
  if (tot && mas / tot > N.repite) pon('D17', 'dato', `Casi toda la proteína viene de lo mismo: ${cual.toLowerCase()}.`, 'Cambiar de fuente da otros nutrientes, y cansa menos.', '¿Con qué lo puedo alternar?', mas / tot)
  const m = mediterranea(d); pon('D18', m.n >= 7 ? 'bien' : 'dato', `Punto mediterráneo: ${m.n} de 10.`, m.falta.length ? `Le falta ${lista(m.falta)}.` : 'Lo tiene todo.', null, m.n)
  if (d.crudo) pon('D19', 'mira', 'Tu dieta no dice si se pesa en crudo o cocido.', 'Un arroz pesa casi el triple ya cocido: cambia mucho el plato.', '¿Los gramos son en crudo o ya cocinado?')
  if (antes) l.push(...cambia(d, lee(antes, lib)))
  return l
}
const lista = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`
// Inspirado en el cuestionario de PREDIMED, sin el vino y con las raciones españolas. No es el cuestionario: es una nota propia
export function mediterranea(d) {
  const v = d.dia, s = (k, q = 'dia') => d[q][k] * 7
  const l = [['aceite de oliva a diario', v.aceite >= 5], ['verdura', v.verdura >= N.verdura - .5], ['fruta', v.fruta >= N.fruta - .25], ['legumbres', s('legumbre', 'max') >= N.legumbreMin - .25], ['pescado', s('pescado', 'max') >= N.pescado - .25], ['pescado azul', s('azul', 'max') >= N.azul - .25],
    ['frutos secos', s('secos', 'max') >= N.secos - .25], ['cereal integral', v.grano === 0 || v.integral / v.grano >= .5], ['menos carne roja', s('roja') <= N.roja + .5], ['menos embutido', s('procesada') <= N.procesada + .5]]
  return { n: l.filter((x) => x[1]).length, falta: l.filter((x) => !x[1]).map((x) => x[0]), l }
}
function cambia(a, b) {
  if (!b) return []
  const l = [], k = a.dia.kcal / b.dia.kcal - 1, p = a.dia.p / b.dia.p - 1, pc = (x) => `${Math.round(Math.abs(x) * 100)} %`
  if (Math.abs(k) > N.cambioKcal) l.push(di('D20', 'pregunta', `Trae un ${pc(k)} ${k < 0 ? 'menos' : 'más'} de calorías que la anterior.`, 'Es un cambio grande. Suele haber un motivo, y conviene saberlo.', `¿Qué buscamos con ${k < 0 ? 'la bajada' : 'la subida'} y hasta cuándo?`, k))
  if (p < -N.cambioP) l.push(di('D20', 'pregunta', `Baja la proteína un ${pc(p)} respecto a la anterior.`, 'Si bajas de peso, es lo último que se recorta.', '¿Es a propósito?', p))
  const G = { legumbre: 'las legumbres', pescado: 'el pescado', fruta: 'la fruta', secos: 'los frutos secos', huevo: 'los huevos' }, van = Object.keys(G).filter((x) => b.max[x] * 7 >= 1 && a.max[x] * 7 < .25)
  if (van.length) l.push(di('D20', 'mira', `Desaparecen ${lista(van.map((x) => G[x]))}.`.replace(/^Desaparecen (el|la) ([^,]+)$/, (t, x, y) => / y /.test(y) ? t : `Desaparece ${x} ${y}`), van.length > 1 || /s$/.test(G[van[0]]) ? 'Estaban en tu dieta anterior.' : 'Estaba en tu dieta anterior.', '¿Lo quitamos por algo?', van.length))
  return l
}

// ---------- La semana, al seguirla ----------
// s: semanas de la más vieja a la última: { kg, cintura, dias (de comida enteros), come, plan (kcal), p, planP, hambre, energia, sueno, nSueno, pasos, nPasos }
export function revisaSemana(s = [], p = {}) {
  if (deMedico(p).length) return []
  const l = [], pon = (...a) => l.push(di(...a)), u = s.at(-1); if (!u) return l
  const kg = s.slice(-4).map((x) => x.kg), baja = p.objetivo === 'bajar' || p.objetivo === 'las dos'
  if (kg.length === 4 && kg.every((x) => x > 0) && [1, 2, 3].every((i) => (kg[i - 1] - kg[i]) / kg[i - 1] > N.ritmo)) pon('S1', 'pregunta', 'Llevas tres semanas bajando más de un 1 % de tu peso.', 'Así se va también músculo. Lo que lo conserva es ir entre el 0,5 y el 1 %.', '¿Subimos algo las calorías?', (kg[0] - kg[3]) / kg[0] / 3)
  const c = s.slice(-N.semanasQuieto - 1), a = c[0]
  if (baja && c.length === N.semanasQuieto + 1 && a.kg && u.kg && a.cintura && u.cintura) {
    const dk = (u.kg - a.kg) / a.kg / N.semanasQuieto, dc = u.cintura - a.cintura, quieto = Math.abs(dk) < N.quieto, sabe = c.slice(1).every((x) => (x.dias ?? 0) >= N.sabe && x.come && x.plan)
    if (quieto && dc <= -1) pon('S4', 'bien', 'El peso no baja y la cintura sí. Va bien.', 'Pierdes grasa y guardas músculo o agua. La báscula no lo ve.', null, dc)
    else if (quieto && Math.abs(dc) < 1 && sabe) {
      const cumple = c.slice(1).filter((x) => Math.abs(x.come - x.plan) <= x.plan * .1).length / N.semanasQuieto
      if (cumple >= N.cumple - .05) pon('S2', 'pregunta', 'Cuatro semanas cumpliendo y todo sigue igual.', 'Al pesar menos se gasta menos: el plan ya no recorta.', '¿Ajustamos la dieta o subo pasos?', cumple)
      else pon('S3', 'mira', 'Todo sigue igual, y el plan no es el problema.', 'Hay semanas por encima de lo previsto. Cumplirlo rinde más que cambiarlo.', 'Elige el momento que más se te complica y deja eso preparado.', cumple)
    }
  }
  if ((u.dias ?? 0) >= N.sabe && u.p != null && u.planP && u.p < u.planP * N.cumple) pon('S5', 'mira', `Te has quedado en el ${Math.round(u.p / u.planP * 100)} % de la proteína de tu plan.`, 'Es lo que protege el músculo mientras bajas.', 'Empieza por la proteína de cada comida y deja lo demás para después.', u.p / u.planP)
  const dos = s.slice(-2); if (dos.length === 2 && dos.every((x) => x.hambre >= 4 && x.energia != null && x.energia <= 2)) pon('S6', 'pregunta', 'Dos semanas con hambre y sin energía.', 'Puede ser cansancio de dieta. Se arregla, no se aguanta.', '¿Toca una semana a mantenimiento?')
  if ((u.nSueno ?? 0) >= 4 && u.sueno < N.sueno) pon('S7', u.sueno < N.suenoPoco ? 'mira' : 'dato', `Has dormido ${n1(u.sueno)} horas de media.`, 'Para un adulto lo recomendado son 7 o más. Dormir poco da hambre y quita fuerza.', 'Gana media hora esta semana, no dos.', u.sueno)
  if ((u.nPasos ?? 0) >= 4 && u.pasos < N.pasos) pon('S8', 'mira', `Vas por ${mil(Math.round(u.pasos / 100) * 100)} pasos al día.`, 'Hacia los 7.000 está casi todo lo bueno. No hacen falta 10.000.', `Prueba con ${mil(Math.min(N.pasos, Math.ceil((u.pasos + 1000) / 500) * 500))}: son unos 10 minutos más.`, u.pasos)
  return l
}

// ---------- El presupuesto de un cliente nuevo que quiere perder grasa ----------
// Tres partes, y las tres las ve la persona: plan fijo, margen para picar y comidas libres. Nada va escondido.
// El plan fijo nunca baja del 75 % del gasto: así, quien no toca su margen tampoco recorta de más. Devuelve null si falta el gasto
export function presupuesto(p, { recorte = .15, libres = 1, picar = N.picar } = {}) {
  const g = gasto(p); if (!g || deMedico(p).length) return null
  const a50 = (x) => Math.round(x / 50) * 50, sube50 = (x) => Math.ceil(x / 50) * 50, suelo = Math.max(N.baja, sube50(g.kcal * N.suelo))
  let l = Math.max(0, Math.min(2, libres)), pi = Math.max(N.picarMin, Math.min(N.picarMax, picar)); const de = (f, a = l, b = pi) => f + b + a * N.libre / 7
  let fijo = Math.max(suelo, a50(g.kcal * (1 - recorte) - pi - l * N.libre / 7))
  // Si no cabe todo dejando al menos un 8 % de recorte, primero se encoge lo de picar y después sale la segunda libre, nunca la comida del plan
  while (de(fijo) > g.kcal * (1 - N.ritmoMin) && (pi > N.picarMin || l > 1)) { if (pi > N.picarMin) pi -= 50; else l-- }
  const cabe = de(fijo) <= g.kcal * (1 - N.ritmoMin), kilos = (dia) => Math.max(0, (g.kcal - dia) * 7 / 7700)
  return { gasto: Math.round(g.kcal), fijo, picar: pi, libres: l, libre: N.libre, semana: Math.round(de(fijo) * 7), cabe, recorte: 1 - de(fijo) / g.kcal, recorteMax: 1 - fijo / g.kcal, kgSemana: kilos(de(fijo)), kgSinTocar: kilos(fijo), otraLibre: l < 2 ? kilos(de(fijo, l + 1)) : null }
}
// w: semanas { dias, fuera (kcal de fuera del plan al día, sin las libres), libres, kg }; b: su presupuesto
export function revisaPresupuesto(w = [], b, p = {}) {
  if (!b || deMedico(p).length) return []
  const l = [], dos = w.slice(-2), u = w.at(-1), sabe = dos.length === 2 && dos.every((x) => (x.dias ?? 0) >= N.sabe && x.fuera != null)
  if (sabe && dos.every((x) => x.fuera > b.picar * 1.5)) l.push(di('P1', 'mira', `Picas unas ${mil(Math.round(media(dos.map((x) => x.fuera)) / 10) * 10)} kcal al día, y tu margen es de ${b.picar}.`, 'Recortar más el plan daría más hambre. Lo que funciona es cambiar el momento.', 'Mira a qué hora pasa y deja algo de tu plan preparado para entonces.', media(dos.map((x) => x.fuera))))
  const c = w.slice(-3); if (sabe && c.length === 3 && c.every((x) => x.kg) && dos.every((x) => x.fuera < b.picar / 2) && [1, 2].every((i) => (c[i - 1].kg - c[i].kg) / c[i - 1].kg > N.ritmo)) l.push(di('P2', 'pregunta', 'Te sobra margen y bajas muy deprisa.', 'Así se va también músculo. Esas calorías están mejor dentro del plan.', '¿Pasamos el margen a las comidas?'))
  if (u && u.libres > b.libres) l.push(di('P3', 'dato', `${u.libres === 2 ? 'Dos comidas libres' : `${u.libres} comidas libres`} esta semana, y contabas con ${b.libres === 1 ? 'una' : b.libres || 'ninguna'}.`, 'Vas algo más despacio, y ya está. Mañana, tu plan normal.', null, u.libres))
  return l
}

// ---------- El entreno ----------
const dia = (f) => Math.round(Date.parse(f + 'T12:00:00Z') / 864e5), llano = (t) => (t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const reps = (r) => { const m = String(r ?? '').match(/\d+/g); return m ? Math.max(...m.map(Number)) : null }
// Fuerza estimada, para comparar kilos y repeticiones juntos. Por encima de 15 repeticiones deja de valer
const rm = (x) => { const n = reps(x.reps); return x.kg > 0 && n && n <= 15 ? x.kg * (1 + n / 30) : null }
const GRANDES = ['pecho', 'espalda', 'hombros', 'cuádriceps', 'femoral', 'glúteo']
const DE = { pecho: 'El pecho', espalda: 'La espalda', hombros: 'Los hombros', 'cuádriceps': 'El cuádriceps', femoral: 'El femoral', 'glúteo': 'El glúteo' }, nom = (g) => DE[g] ?? g[0].toUpperCase() + g.slice(1)
const FZA = ['fuerza', 'mixto', 'circuito']
export function series(ses) { const m = {}; for (const e of ses) for (const x of e.ejercicios ?? []) (x.musculos ?? []).forEach((g, i) => { if (g !== 'cardio') m[g] = (m[g] ?? 0) + (x.series || 1) * (i ? .5 : 1) }); return m }
// ses: sesiones hechas { fecha, tipo, min, esfuerzo, ejercicios: [{ nombre, series, reps, kg, musculos, descanso }] }
// p: { objetivo, deficit, cuida: [músculos que se cuidan], anoche: { horas, turno }, energia, sueno (media), elige (ha pedido semana suave) }
export function revisaEntreno(ses = [], p = {}, hoy) {
  const l = [], pon = (...a) => l.push(di(...a)), h = dia(hoy), hace = (e) => h - dia(e.fecha), s = ses.filter((e) => hace(e) >= 0).sort((a, b) => dia(a.fecha) - dia(b.fecha)), entre = (a, b) => s.filter((e) => hace(e) >= a && hace(e) < b), fz = s.filter((e) => FZA.includes(e.tipo)), cuida = new Set((p.cuida ?? []).map(llano)), libre = (x) => !(x.musculos ?? []).some((g) => cuida.has(llano(g)))
  const baja = p.deficit || p.objetivo === 'bajar'
  if (p.anoche?.turno === 'noche') pon('E17', 'mira', 'Sales de noche: primero, dormir.', 'La recuperación suele pedir dos noches de sueño.', 'Si vas, que sea suave. Lo duro, dentro de dos días.')
  else if (p.anoche?.horas != null && p.anoche.horas < N.suenoPoco) pon('E16', 'mira', `Has dormido ${n1(p.anoche.horas)} horas: hoy, sin marcas.`, 'Con 6 horas o menos la fuerza baja algo, y lo que más cae es aguantar series.', 'Mismos kilos y una serie menos.', p.anoche.horas)
  if (!fz.length) return l
  const ult = hace(fz.at(-1)), primera = hace(s[0])
  if (ult > N.paron) { pon('E11', 'mira', `Han pasado ${ult} días desde tu último entreno de fuerza.`, 'Lo perdido vuelve mucho antes que la primera vez.', 'Empieza con la mitad de series y los kilos cómodos, dos semanas.', ult); return l }
  const sem = entre(0, 7), ahora = series(sem), sabe = primera >= 13, previas = [1, 2, 3, 4].map((i) => entre(7 * i, 7 * i + 7)), sabe4 = primera >= 34 && previas.every((x) => x.length), antes = Object.fromEntries(GRANDES.map((g) => [g, media(previas.map((x) => series(x)[g] ?? 0))]))
  // Series por músculo: solo los que se entrenan, y nunca se pide más donde se cuida algo
  if (sabe) for (const g of GRANDES) {
    const n = ahora[g] ?? 0, usa = entre(0, 28).some((e) => (e.ejercicios ?? []).some((x) => x.musculos?.includes(g)))
    if (n > N.seriesTope) pon('E2', 'mira', `${nom(g)}: ${n1(n)} series en 7 días. Es mucho.`, 'A partir de unas 20 cada serie más aporta muy poco, y cansa igual.', 'Quita las que peor hagas.', n)
    else if (n > N.seriesMucho) pon('E2', 'dato', `${nom(g)}: ${n1(n)} series en 7 días.`, 'Sigue sumando, pero ya poco por cada serie.', null, n)
    else if (n < N.seriesMin && usa && !cuida.has(llano(g))) pon('E1', 'mira', `${nom(g)} se queda en ${n1(n)} series esta semana.`, 'Por debajo de unas 4 casi no se nota. Lo mejor empieza en 10.', baja ? 'Con 2 o 3 más mantienes lo que tienes.' : 'Añade 2 o 3 en tu próximo entreno.', n)
    else if (n < N.series && usa && !cuida.has(llano(g))) pon('E1', 'dato', `${nom(g)}: ${n1(n)} series esta semana.`, 'Ya cuenta. Con 10 o más se gana algo más de músculo.', null, n)
    if (sabe4 && antes[g] > 0 && n >= antes[g] * N.salto && n - antes[g] >= N.saltoMas) pon('E3', 'mira', `${nom(g)}: de ${n1(antes[g])} a ${n1(n)} series de golpe.`, 'El músculo se adapta pronto; los tendones, más despacio.', 'Sube 2 o 3 series por semana.', n - antes[g])
    const dd = sem.filter((e) => (e.ejercicios ?? []).some((x) => x.musculos?.[0] === g)); if (dd.length === 1 && (series(dd)[g] ?? 0) > N.porSesion) pon('E4', 'mira', `${nom(g)}, todo en un día.`, 'Con las mismas series, repartirlas en dos días da más fuerza y cada serie sale mejor.', 'Pasa la mitad a otro entreno.', series(dd)[g])
  }
  const df = (l) => new Set(l.filter((e) => FZA.includes(e.tipo)).map((e) => e.fecha)).size, d7 = df(sem), d14 = df(entre(7, 14))
  if (sabe && d7 < N.dias && d14 < N.dias) pon('E5', 'mira', 'Llevas dos semanas con menos de dos días de fuerza.', 'Dos es el mínimo que recomienda la OMS, y donde la fuerza empieza a subir bien.', 'Fija ya el segundo día, aunque sea corto.', d7)
  else if (sabe && d7 >= N.dias && d14 >= N.dias) pon('E5', 'bien', `${d7} días de fuerza esta semana.`, 'Dos o más, semana tras semana: esa es la base.', null, d7)
  const es = fz.slice(-4).map((e) => e.esfuerzo).filter((x) => x), me = es.length === 4 ? media(es) : null
  if (me != null && me <= N.facil && !cuida.size) pon('E6', 'mira', 'Tus últimos entrenos te han costado poco.', 'Para ganar músculo conviene acabar la serie con 5 repeticiones de margen o menos.', 'En la última serie, quédate a 2 o 3 del final.', me)
  if (me != null && me >= N.limite) pon('E7', 'mira', 'Vas siempre al límite.', 'No hace falta: guardarte 1 o 2 repeticiones da casi lo mismo y cansa menos.', 'Deja el límite para la última serie de un ejercicio.', me)
  // Ejercicio a ejercicio: lo mejor de estas dos semanas frente a lo mejor de hace cuatro a seis
  const e1 = {}; for (const e of fz) for (const x of e.ejercicios ?? []) { const v = rm(x); if (v) (e1[llano(x.nombre)] ??= { n: x.nombre, x, l: [] }).l.push({ h: hace(e), v, es: e.esfuerzo }) }
  const mejor = (l, a, b) => { const v = l.filter((y) => y.h >= a && y.h < b).map((y) => y.v); return v.length ? Math.max(...v) : null }, caen = [], quietos = []
  for (const y of Object.values(e1)) {
    const u = mejor(y.l, 0, 14), v = mejor(y.l, 14, 28), w = mejor(y.l, N.estanca, 43)
    if (u && v && u < v * (1 - N.cae)) caen.push(y.n)
    if (y.l.length >= 4 && u && w && u <= w * 1.005 && u >= w * (1 - N.cae) && libre(y.x)) quietos.push(y)
  }
  if (caen.length >= 2) pon('E9', baja ? 'pregunta' : 'mira', `Has bajado de fuerza en ${lista(caen.slice(0, 2).map((x) => x.toLowerCase()))}.`, baja ? 'Bajando de peso, la fuerza debería aguantar. Suele ser poco sueño o demasiado recorte.' : 'Suele ser sueño, cansancio o comer poco.', baja ? '¿Recortamos demasiado?' : 'Duerme bien dos noches y repite los kilos.', caen.length)
  else if (quietos.length) {
    const y = quietos[0], m = media(y.l.filter((z) => z.h < 14).map((z) => z.es))
    if (baja) pon('E8', 'bien', `Mantienes la fuerza en ${y.n.toLowerCase()} mientras bajas.`, 'Es la mejor señal de que lo que se va es grasa.')
    else pon('E8', 'mira', `${y.n}: un mes en el mismo sitio.`, 'Subir repeticiones vale igual que subir kilos para ganar músculo.', m != null && m >= 9 ? 'Vas muy justo: añade una serie, no más kilos.' : 'Prueba una repetición más por serie. Al llegar arriba, sube los kilos.')
  }
  const seguidas = Array.from({ length: N.descarga }, (_, i) => entre(7 * i, 7 * i + 7).reduce((t, e) => t + (e.ejercicios ?? []).reduce((a, x) => a + (x.series || 1), 0), 0)), md = media(seguidas), senal = caen.length >= 2 || (p.sueno != null && p.sueno < N.suenoPoco) || (p.energia != null && p.energia <= 2)
  if (primera >= 7 * N.descarga - 1 && seguidas.every((x) => x > md * .6) && senal && !p.elige) pon('E10', 'mira', 'Llevas ocho semanas sin aflojar, y se nota.', 'Los entrenadores suelen poner una semana suave cada 4 a 8. Parar del todo no ayuda más.', 'Esta semana, los mismos kilos y la mitad de series.')
  if (baja && sabe4 && !p.elige) { const t = (o) => Object.values(o).reduce((a, x) => a + x, 0), a = media(previas.map((x) => t(series(x)))); if (d7 && a > 0 && t(ahora) < a * .67 && t(ahora) > 0) pon('E14', 'dato', 'Esta semana llevas bastantes menos series.', 'Bajando de peso, mantener el trabajo de fuerza ayuda a no perder músculo.', null, t(ahora) / a) }
  const corto = sem.flatMap((e) => e.tipo === 'circuito' ? [] : e.ejercicios ?? []).find((x) => x.kg && x.descanso != null && x.descanso < N.descanso); if (corto) pon('E12', 'mira', `En ${corto.nombre.toLowerCase()} descansas ${corto.descanso} segundos.`, 'Por encima de un minuto se gana algo más: mueves más kilos.', 'Prueba con 90 segundos, o 2 o 3 minutos en lo más pesado.', corto.descanso)
  const aer = sem.filter((e) => ['andar', 'cardio', 'circuito'].includes(e.tipo)).reduce((t, e) => t + (e.min || 0) * (e.tipo !== 'andar' && e.esfuerzo >= 7 ? 2 : 1), 0)
  if (sabe && aer < N.aerobico && !(p.pasos >= N.pasos)) pon('E13', 'dato', aer < 1 ? 'No tienes apuntado andar ni cardio en 7 días.' : `Llevas ${Math.round(aer)} minutos de andar o cardio en 7 días.`, 'La OMS pone la meta en 150, y todo lo que hagas por debajo también cuenta.', 'Un paseo de 20 minutos ya suma.', aer)
  return l
}
// Dolor de 0 a 10. El modelo del estudio admite hasta 5 con un fisio delante. La app, que no lo tiene, corta antes
export function revisaDolor({ zona = 'esa zona', ahora = null, manana = null, hinchado = false } = {}) {
  if (hinchado || (manana ?? 0) >= N.dolorPara) return [di('E15', 'para', `Con ${zona} así, no entrenes esa parte y que te la vean.`, 'Un dolor fuerte al día siguiente, o hinchazón, no son agujetas.', 'Pide cita con tu médico o tu fisio.', manana ?? ahora)]
  if ((ahora ?? 0) >= N.dolorPara) return [di('E15', 'para', `Deja ${zona} por hoy.`, 'Con 5 o más de 10, seguir no suma.', 'Si mañana sigue, que lo vea tu médico o tu fisio.', ahora)]
  if ((ahora ?? 0) > N.dolor || (manana ?? 0) > N.dolor) return [di('E15', 'mira', `Cambia de ejercicio: a ${zona} hoy no le va este.`, 'Más de 3 de 10, o que siga al día siguiente, es demasiado para esa zona.', 'Busca otro que trabaje lo mismo sin molestar.', ahora ?? manana)]
  return []
}
