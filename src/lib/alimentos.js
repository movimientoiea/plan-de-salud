// Valores medios por 100 g (kcal, proteína, hidratos, grasa) de BEDCA, USDA y etiquetas de supermercado. En crudo, salvo que diga cocido.
import { mismo } from './calculo.js'
const T = `
hidrato|Arroz blanco (crudo)|354|7|78|.6|arroz blanco,arroz
hidrato|Arroz cocido|131|2.7|28|.3|arroz blanco cocido,vasito de arroz
hidrato|Arroz integral (crudo)|357|7.6|74|2.8|arroz integral
hidrato|Arroz integral cocido|125|2.7|25.8|1|
hidrato|Pasta (cruda)|356|12.5|71|1.5|pasta,macarrones,espaguetis
hidrato|Pasta cocida|150|5.5|30|.9|
hidrato|Pasta integral (cruda)|345|13|64|2.5|pasta integral
hidrato|Patata|79|2|17|.1|patata cocida,patatas
hidrato|Boniato|86|1.6|18|.1|batata
hidrato|Ñoquis de patata|165|4|35|.6|noquis
hidrato|Pan blanco|265|8.5|52|1.6|pan,pan de barra,pan blanco barra
hidrato|Pan integral|245|9.5|43|2.8|pan de molde integral,tostada integral
hidrato|Tortas de arroz integral|385|8|80|3|tortitas de arroz,tortas de arroz
hidrato|Tortas de maíz|385|7.5|82|2|tortitas de maiz
hidrato|Copos de avena|372|13.5|59|7|avena
hidrato|Muesli crujiente|445|9|63|16|muesli,granola
hidrato|Cereales de maíz|378|7.5|84|.9|corn flakes
hidrato|Cuscús (crudo)|360|12.5|72|1.2|cuscus
hidrato|Quinoa (cruda)|368|14|57|6|quinoa
hidrato|Garbanzos cocidos|140|7.5|19|2.6|garbanzos
hidrato|Lentejas cocidas|105|8|16|.5|lentejas
hidrato|Alubias cocidas|105|7|15.5|.5|alubias,judias blancas
hidrato|Guiso de lentejas|126|7.5|14.5|3.6|lentejas guisadas
hidrato|Maíz dulce|86|3|16|1.2|maiz
hidrato|Tortilla de trigo|300|8|50|7|wrap,fajita de trigo
proteina|Pechuga de pollo|110|23|0|1.6|pollo,pechuga de pollo cruda,pechuga de pollo a la plancha,solomillo de pollo,solomillos de pollo,carne picada de pollo,carne picada de pavo y pollo,carne picada de pollo y pavo,pinchitos de pollo
proteina|Muslo de pollo sin piel|125|19.5|0|5|contramuslo de pollo
proteina|Filete de pavo|107|24|0|1.1|pavo,pechuga de pavo fresca,solomillo de pavo,carne picada de pavo,pinchitos de pavo,solomillos de pavo
proteina|Fiambre de pavo|95|18|2|1.5|pechuga de pavo en lonchas,fiambre de pavo cocido,pechuga de pavo 90% carne,pechuga de pavo
proteina|Ternera magra|135|21.5|0|5.3|ternera,solomillo de ternera
proteina|Filete de ternera|155|21|0|8|entrecot magro
proteina|Carne picada de ternera 5 %|130|21|0|5|carne picada
proteina|Lomo de cerdo|130|21.5|0|4.7|lomo
proteina|Solomillo de cerdo|115|21.5|0|3|solomillo
proteina|Conejo|133|21.5|0|5.3|
proteina|Jamón serrano|235|31|0|12|jamon iberico
proteina|Jamón cocido|105|19|1|2.7|jamon york
proteina|Huevo|143|12.5|.7|9.7|huevos,huevo duro,huevo cocido
proteina|Claras de huevo|50|11|.7|.1|claras,claras de huevo pasteurizadas
proteina|Tortilla francesa|155|11.5|.6|11.8|tortilla de huevos,huevos revueltos,tortilla de huevos o huevos revueltos
proteina|Merluza|72|16|0|.8|
proteina|Bacalao fresco|78|18|0|.6|bacalao
proteina|Lubina|95|19|0|2|
proteina|Dorada|105|19.5|0|2.9|
proteina|Salmón|200|20.5|0|13|
proteina|Pez espada|121|19.5|0|4.5|emperador
proteina|Atún al natural|103|24|0|.7|atun claro al natural,atun
proteina|Atún fresco|140|23.5|0|5|lomo de atun,lomos de atun
proteina|Sardinas|150|19|0|8|sardina
proteina|Calamar|84|16|1.5|1.3|calamares
proteina|Sepia|78|16.5|.7|.9|
proteina|Gambas|82|18|.5|.8|langostinos
proteina|Mejillones|75|11.5|3|1.8|
proteina|Tofu|125|13.5|1.5|7|
proteina|Proteína en polvo|380|78|7|5|proteina whey en polvo,whey,batido de proteinas
lacteo|Queso fresco batido 0 %|47|8|3.6|.1|queso batido,queso fresco batido 0%
lacteo|Yogur +proteínas natural|58|10|4|.2|yogur proteinas natural,yogur +proteinas natural,yogur de proteinas,+ proteinas,proteinas
lacteo|Yogur +proteínas de sabor|66|10|6|.3|yogur proteinas vainilla,yogur +proteinas de vainilla,yogur +proteinas de coco,yogur +proteinas de fresa,+ proteinas sabor coco,yogur proteinas coco
lacteo|Skyr natural|62|11|4|.2|skyr
lacteo|Yogur griego 0 %|55|10|3.6|0|yogur griego 0%
lacteo|Yogur griego|125|4|5|10|
lacteo|Yogur natural desnatado|40|4.5|5.3|.1|yogur natural,yogur desnatado
lacteo|Yogur de coco|70|3.2|10.3|1.8|yogur sabor coco,yogur sabor a coco,yogur con coco,yogur coco
lacteo|Leche desnatada|35|3.4|4.8|.1|
lacteo|Leche semidesnatada|46|3.3|4.8|1.6|leche
lacteo|Bebida de almendra sin azúcar|14|.5|.2|1.1|leche de almendras
lacteo|Queso fresco|175|12|4|12.5|queso de burgos
lacteo|Queso curado|400|25|1|33|queso
grasa|Aceite de oliva|884|0|0|100|aceite,aceite de oliva virgen,aceite de oliva extra virgen,aove
grasa|Aguacate|160|2|2|15|
grasa|Nueces|670|15|7|65|
grasa|Almendras|600|21|7|52|frutos secos
grasa|Crema de cacahuete|610|26|13|50|mantequilla de cacahuete,crema de cacahuate
grasa|Cacahuetes|580|26|10|49|
grasa|Anacardos|575|18|27|44|
grasa|Aceitunas|150|1|1|15|
grasa|Chocolate negro 85 %|590|10|19|48|chocolate negro
verdura|Verdura variada|28|1.8|4|.3|verdura cruda,verduras variadas,verdura,verduras,ensalada
verdura|Calabacín|17|1.2|2.2|.3|
verdura|Lechuga|15|1.3|1.6|.2|
verdura|Cogollos|15|1.3|1.6|.2|
verdura|Tomate|19|.9|3.5|.2|
verdura|Pimiento rojo|29|1|5|.3|pimiento rojo crudo
verdura|Pimiento verde|20|.9|3.2|.2|pimientos verdes
verdura|Pimiento amarillo|27|1|5.3|.2|pimientos amarillos dulces,pimiento amarillo dulce
verdura|Champiñones|24|2.6|1.5|.3|setas
verdura|Brócoli|34|2.8|4|.4|
verdura|Judías verdes|31|1.9|4.2|.2|
verdura|Espinacas|23|2.6|1.2|.4|
verdura|Cebolla|37|1.1|7.5|.2|
verdura|Zanahoria|38|.9|7.3|.2|
verdura|Berenjena|24|1|3.5|.2|
verdura|Pepino|14|.7|2.2|.1|
verdura|Espárragos|20|2.2|2|.2|
verdura|Coliflor|25|1.9|3|.3|
verdura|Calabaza|24|1|5|.1|
verdura|Fideos de konjac|10|.2|.5|.1|konjac,konjac noodles
fruta|Fresas|34|.7|6|.4|
fruta|Arándanos|50|.7|11|.4|arandanos congelados
fruta|Frutos rojos|45|.9|8|.4|frambuesas,moras
fruta|Plátano|90|1.1|20.5|.3|banana
fruta|Manzana|53|.3|12|.2|
fruta|Pera|55|.4|12.5|.2|
fruta|Naranja|45|.9|9|.1|
fruta|Mandarina|45|.8|9.5|.2|
fruta|Kiwi|57|1.1|11.5|.6|
fruta|Piña|50|.5|11.5|.1|
fruta|Melón|32|.7|7|.1|
fruta|Sandía|30|.6|7|.1|
fruta|Uvas|68|.7|16|.2|
fruta|Melocotón|40|.9|8.5|.2|
proteina|Caballa|150|15|0|10|
proteina|Boquerones|127|17.6|0|6.3|boqueron,anchoas frescas
proteina|Jurel|124|15.7|0|6.8|chicharro
proteina|Bonito fresco|138|21|0|6|bonito,bonito del norte
proteina|Trucha|90|15.7|0|3|
proteina|Lomo embuchado|386|50|0|20.7|cana de lomo
proteina|Atún en aceite escurrido|198|29|0|8.2|atun en aceite,atun claro en aceite,atun en aceite de oliva,atun en aceite de girasol
lacteo|Bebida de avena|45|1|7.5|1.3|leche de avena
otro|Café|2|.1|.3|0|cafe solo
otro|Infusión|1|0|.2|0|te verde,cola de caballo,te
otro|Edulcorante|0|0|0|0|eritritol & sucralosa,eritritol,sucralosa,stevia
otro|Vinagre de manzana|20|0|.9|0|vinagre
otro|Ketchup zero|40|1.3|6|.2|ketchup
otro|Mostaza|70|4|4|4|
otro|Salsa de soja|60|8|6|0|
otro|Fajitas de pollo y verduras|75|10|4|2|fajitas pollo y verduras`
export const ALIMENTOS = T.trim().split('\n').map((l) => { const [c, n, k, p, h, g, s] = l.split('|'); return { c, n, k: +k, p: +p, h: +h, g: +g, claves: [n, ...(s ? s.split(',') : [])].map(limpia) } })
function limpia(t) { return mismo(t).replace(/\s+-\s+.*$/, '').replace(/\((en )?crudo\)|\(cruda\)|, crudo/g, (m) => m.includes('cr') ? '' : m).replace(/[^a-z0-9%+& ]/g, ' ').replace(/\s+/g, ' ').trim() }
const memo = new Map()
export function busca(nombre) {
  const q = limpia(nombre || ''); if (!q) return null
  if (memo.has(q)) return memo.get(q)
  let r = ALIMENTOS.find((a) => a.claves.includes(q)), mejor = 0
  if (!r) for (const a of ALIMENTOS) for (const c of a.claves) { const v = c.length > 3 && (q.includes(c) ? c.length + 1 : c.includes(q) && q.length > 4 ? q.length : 0); if (v > mejor) { mejor = v; r = a } }
  memo.set(q, r ?? null); return r ?? null
}
export const encuentra = (t, n = 12) => { const q = limpia(t); if (q.length < 2) return []; return ALIMENTOS.map((a) => [a, Math.max(...a.claves.map((c) => c === q ? 3 : c.startsWith(q) ? 2 : c.includes(q) ? 1 : 0))]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]) }

// ---------- Cuentas de un plato ----------
const cero = () => ({ kcal: 0, p: 0, h: 0, g: 0 })
export const suma = (...l) => l.reduce((s, x) => ({ kcal: s.kcal + (x?.kcal || 0), p: s.p + (x?.p || 0), h: s.h + (x?.h || 0), g: s.g + (x?.g || 0) }), cero())
export const deAlimento = (x) => { if (x.kcal100 != null) { const f = x.gr / 100; return { kcal: x.kcal100 * f, p: (x.p100 || 0) * f, h: (x.h100 || 0) * f, g: (x.g100 || 0) * f } } const a = busca(x.n); if (!a) return cero(); const f = (x.gr || 0) / 100; return { kcal: a.k * f, p: a.p * f, h: a.h * f, g: a.g * f } }
// Las calorías que pone el nutricionista mandan: las macros se ajustan a ellas. Si no cuadran por mucho, falta algún alimento.
export function nutre(op) {
  const s = suma(...(op.alimentos || []).map(deAlimento)), dada = op.kcal || 0
  if (!dada) return { ...s, falta: 0 }
  const f = s.kcal ? dada / s.kcal : 0
  return { kcal: dada, p: s.p * f, h: s.h * f, g: s.g * f, falta: dada - s.kcal > Math.max(60, dada * 0.16) ? Math.round(dada - s.kcal) : 0 }
}
// ---------- Cambiar un alimento por otro que haga lo mismo ----------
const MANDA = { hidrato: 'h', proteina: 'p', grasa: 'g', lacteo: 'p', fruta: 'k', verdura: null, otro: null }
const GRUPO = [/^(Pan |Tortas|Copos|Muesli|Cereales|Tortilla de trigo)/, /^(Fiambre|Jamón|Atún al natural|Huevo|Claras|Tortilla francesa)/, /^(Merluza|Bacalao|Lubina|Dorada|Salmón|Pez|Atún fresco|Sardinas|Calamar|Sepia|Gambas|Mejillones)/, /^Proteína en polvo/, /^(Leche|Bebida)/, /^Queso (fresco$|curado)/]
// Está en la tabla para poder añadirlo, pero no hace lo mismo que uno de proteína: no se propone como cambio.
// Yogur de coco: media de dos etiquetas de marca blanca, 71 y 69 kcal (Open Food Facts, 3560070920327 y 5601227019582)
const CAPRICHO = /^Yogur de coco$/
const grupo = (n) => GRUPO.findIndex((r) => r.test(n))
export function equivalentes(x) {
  const a = busca(x.n); if (!a || !x.gr || MANDA[a.c] === undefined || a.c === 'otro') return []
  const m = MANDA[a.c], cocido = /cocid|guiso/i.test(a.n)
  return ALIMENTOS.filter((b) => b.c === a.c && b !== a && !CAPRICHO.test(b.n) && (!m || b[m] > 0)).map((b) => { const gr = m ? x.gr * a[m] / b[m] : x.gr, r = b.c === 'grasa' && gr < 40 ? (gr < 12 ? Math.max(1, Math.round(gr)) : Math.round(gr / 5) * 5) : Math.max(5, Math.round(gr / 5) * 5); return { n: b.n, gr: r, dk: Math.round(b.k * r / 100 - a.k * x.gr / 100), afin: Math.abs(b.k * r / 100 - a.k * x.gr / 100) + (/cocid|guiso/i.test(b.n) !== cocido ? 15 : 0) + (r > 450 ? 200 : 0) + (grupo(b.n) !== grupo(a.n) ? 60 : 0) } }).sort((p, q) => p.afin - q.afin)
}
export const CLASES = { proteina: 'Carne, pescado y huevos', lacteo: 'Lácteos', hidrato: 'Pan, arroz, pasta y legumbres', verdura: 'Verdura', fruta: 'Fruta', grasa: 'Aceite y frutos secos', otro: 'Lo demás' }

// ---------- Lo que se sale del plan ----------
export const EXTRAS = `Polvorón o mantecado|1 unidad|175|2|21|9
Turrón|1 trozo (20 g)|105|2.500|9|7
Galletas|2 unidades|140|2|19|6
Chocolate con leche|3 onzas (30 g)|160|2.500|17|9
Tarta o pastel|1 porción|380|5|45|20
Bollería|1 pieza|250|5|28|13
Helado|2 bolas|250|4|29|13
Patatas de bolsa|1 puñado (30 g)|160|2|15|10
Patatas fritas|1 plato|450|5|52|24
Frutos secos|1 puñado (30 g)|180|6|4|16
Pan|2 rebanadas (60 g)|160|5|31|1
Queso|1 cuña (30 g)|120|7.500|.300|10
Embutido|6 lonchas (30 g)|130|7|.500|11
Croquetas|3 unidades|210|7|18|12
Pizza|2 porciones|560|22|66|23
Hamburguesa|1 entera|550|28|42|30
Cerveza|1 caña|85|.800|7|0
Vino|1 copa|100|0|3|0
Copa o combinado|1 vaso|220|0|18|0
Refresco|1 lata|140|0|35|0`.split('\n').map((l) => { const [n, r, k, p, h, g] = l.split('|'); return { n, r, kcal: +k, p: +p, h: +h, g: +g } })
