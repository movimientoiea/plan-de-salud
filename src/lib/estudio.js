// Las explicaciones que salen al tocar un número. Cortas, con su fuente y sin decirle a nadie qué comer: la dieta la pone el nutricionista.
// Salen del estudio de SAL-08 (25/12/2026). Cada una: título, dos o tres frases y de dónde sale
const F = {
  issn: ['Sociedad Internacional de Nutrición Deportiva', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5470183/'],
  morton: ['49 estudios de proteína y fuerza', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/'],
  toma: ['Revisión de proteína por comida', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5828430'],
  efsa: ['Autoridad Europea de Seguridad Alimentaria', 'https://www.efsa.europa.eu/en/press/news/nda100326'],
  lancet: ['Modelo publicado en The Lancet', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3880593'],
  agua: ['Glucógeno y agua', 'https://pubmed.ncbi.nlm.nih.gov/1615908'],
  adapta: ['33 estudios sobre el ahorro del cuerpo', 'https://pubmed.ncbi.nlm.nih.gov/33762040/'],
  ritmo: ['Bajar conservando músculo', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4033492'],
  sacia: ['Índice de saciedad de 38 alimentos', 'https://researchers.mq.edu.au/en/publications/a-satiety-index-of-common-foods/'],
  ultra: ['Institutos de Salud de EE. UU.', 'https://www.nih.gov/news-events/news-releases/nih-study-finds-heavily-processed-foods-cause-overeating-weight-gain'],
  sueno: ['Ensayo de sueño y dieta, 10 personas', 'https://pubmed.ncbi.nlm.nih.gov/20921542/'],
  aesan: ['Agencia española de seguridad alimentaria', 'https://www.aesan.gob.es/AECOSAN/web/noticias_y_actualizaciones/noticias/2022/recomendaciones_dieteticas.htm'],
  predimed: ['Ensayo español, 7.447 personas', 'https://diposit.ub.edu/items/72559ace-51e5-443b-8eee-77e40aaa13ee'],
  apunta: ['Lo apuntado y lo comido', 'https://www.nature.com/articles/1601249.pdf'],
}
const x = (k, g, t, dice, f) => ({ k, g, t, dice, f: f ? F[f] : null })
export const GRUPOS = [['numeros', 'Los números'], ['peso', 'La báscula'], ['plato', 'En el plato'], ['mitos', 'Lo que se oye']]
export const TEXTOS = [
  x('kcal', 'numeros', 'Qué es una caloría', ['Una medida de energía: la que entra con la comida y la que gastas en vivir, moverte y digerir.', 'Si entra menos de lo que gastas, el cuerpo saca la diferencia de sus reservas. Cuenta la semana entera, no una comida.'], 'issn'),
  x('p', 'numeros', 'La proteína', ['Es lo que tu cuerpo usa para mantener y reparar músculo. Cuando comes menos de lo que gastas, junto a la fuerza, hace que pierdas grasa y no músculo.', 'También es lo que más llena: por eso suele ir en todas las comidas.'], 'morton'),
  x('h', 'numeros', 'Los hidratos', ['Son la gasolina para entrenar fuerte y para el cerebro. No engordan por sí mismos: engorda lo que sobra en la semana.', 'Suelen ser lo que más se mueve en una dieta, porque la proteína y la grasa se fijan antes.'], 'efsa'),
  x('g', 'numeros', 'La grasa', ['Hace falta para las hormonas, las vitaminas y el sabor. Por eso tiene un mínimo.', 'Cada gramo son 9 kcal, más del doble que la proteína o los hidratos. De ahí que el aceite y los frutos secos se pesen.'], 'efsa'),
  x('fibra', 'numeros', 'La fibra', ['Llena, da de comer a tu intestino y casi no suma. La referencia son 25 g al día.', 'Sale de la verdura, la legumbre, la fruta entera y lo integral.'], 'efsa'),
  x('gasto', 'numeros', 'En qué se va lo que gastas', ['Más de la mitad se va en estar vivo: corazón, cerebro, temperatura. Lo que más cambia de una persona a otra es lo que te mueves fuera del entreno.', 'Al comer menos, mucha gente se mueve menos sin darse cuenta. Por eso cuentan los pasos.'], 'issn'),
  x('sube', 'peso', '¿Por qué he subido?', ['Un día suelto no dice nada. Más sal, más hidratos, un entreno duro o dormir mal hacen que guardes agua, y la báscula la pesa.', 'Un kilo de grasa son unas 7.700 kcal de más: no caben en una cena. Lo que cuenta es la media de la semana.'], 'agua'),
  x('ritmo', 'peso', 'Cuánto es bajar bien', ['Para no perder músculo se recomienda bajar entre el 0,5 y el 1 % de tu peso a la semana. Más deprisa no es mejor.', 'Buena señal: la cintura baja y la fuerza aguanta, aunque el peso vaya despacio.'], 'ritmo'),
  x('quieto', 'peso', 'Si la báscula se para', ['Al pesar menos, gastas menos, y el cuerpo ahorra un poco. Es normal, y el metabolismo no se rompe.', 'Antes de tocar nada hacen falta tres o cuatro semanas de media. Y mirar la cintura: a veces baja ella y no el peso.'], 'adapta'),
  x('curva', 'peso', 'Por qué no baja en línea recta', ['La cuenta de «500 kcal menos, medio kilo a la semana» vale las primeras semanas y después se queda corta.', 'Un cambio que se mantiene da la mitad de su resultado en el primer año y casi todo en unos tres.'], 'lancet'),
  x('dormir', 'peso', 'Dormir también cuenta', ['Con la misma dieta, un grupo pequeño perdió más del doble de grasa durmiendo más horas.', 'Con poco sueño hay más hambre y menos ganas. Es la parte gratis del plan.'], 'sueno'),
  x('reparto', 'plato', 'Repartir la proteína', ['Tres o cuatro tomas con buena proteína es una forma sencilla de acertar.', 'El total del día importa más que el reparto. Si una comida va corta, no pasa nada.'], 'toma'),
  x('aceite', 'plato', 'Por qué se pesa el aceite', ['El de oliva es de lo mejor que puedes tomar. También es lo que más calorías mete sin que se note: una cucharada son unas 90 kcal.', 'A ojo se dobla sin querer. Una cucharilla o la báscula lo arreglan.'], 'predimed'),
  x('verdura', 'plato', 'Tanta verdura', ['Tu estómago nota volumen, no calorías. La verdura ocupa mucho y suma muy poco.', 'La recomendación son tres raciones al día o más, de unos 150 g.'], 'aesan'),
  x('legumbre', 'plato', 'Legumbre, cuatro veces', ['Hace dos trabajos: cuenta como hidrato y como proteína, y trae mucha fibra.', 'La recomendación española son al menos cuatro raciones a la semana. La de bote, enjuagada, vale igual.'], 'aesan'),
  x('llena', 'plato', 'Lo que llena y lo que no', ['Con las mismas calorías, en un estudio con 38 alimentos la patata cocida fue la que más llenó y el cruasán, el que menos.', 'Llenan la proteína, la fibra y el agua. Lo muy procesado hace lo contrario: se come más sin notarlo.'], 'sacia'),
  x('ultra', 'plato', 'Lo muy procesado', ['Con la comida igualada en azúcar, grasa y fibra, veinte personas comieron unas 500 kcal más al día con ultraprocesados.', 'No hace falta prohibir nada: basta con que no sea lo de cada día.'], 'ultra'),
  x('crudo', 'plato', '¿Crudo o cocido?', ['El arroz pesa casi tres veces más ya cocido. La carne y el pescado, al revés: pierden agua.', 'Pésalo como diga tu dieta. Si no lo dice, pregúntalo: cambia el plato entero.'], null),
  x('noche', 'mitos', 'Hidratos por la noche', ['No engorda la hora, engorda lo que sobra en el día o en la semana.', 'Si tu dieta los lleva en la cena, cómetelos sin miedo.'], null),
  x('fruta', 'mitos', '¿La fruta engorda?', ['Entera, con su fibra y su agua, llena mucho para lo que suma. La recomendación son dos o tres al día.', 'En zumo es otra cosa: el mismo azúcar sin lo que llena.'], 'aesan'),
  x('sudar', 'mitos', 'Sudar no quema grasa', ['Sudar es perder agua, y vuelve en cuanto bebes.', 'El reloj tampoco acierta del todo con las calorías del entreno: no sirven para ganarse comida.'], null),
  x('exacto', 'mitos', 'Contar nunca es exacto', ['Las etiquetas tienen su margen, y mucha gente apunta menos de lo que come.', 'No importa: si el error es parecido cada día, la tendencia sigue siendo buena.'], 'apunta'),
]
export const texto = (k) => TEXTOS.find((y) => y.k === k) ?? null
