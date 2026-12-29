// Datos del juego. Para añadir una categoría: "Nombre|nivel|LETRAS"
//   nivel  1 fácil, 2 media, 3 difícil (son también los puntos que da)
//   LETRAS solo las que tienen respuesta posible; si se omite, se usan las de LETRAS_POR_NIVEL
//   un * al final del nombre = la palabra debe CONTENER la letra, no empezar por ella
const LETRAS_POR_NIVEL = { 1: "ABCDEFGHIJLMNOPRSTV", 2: "ABCDEFGLMNOPRST" };

const FAMILIAS = [
  { nombre: "MUNDO", color: "#2846c8", categorias: [
    "País|1|ABCDEFGHIJKLMNOPQRSTUVYZ", "Ciudad|1|ABCDEFGHIJKLMNOPQRSTUVZ",
    "Capital de un país|2|ABCDHKLMNOPQRSTVW", "Departamento o estado|2|ABCGHMNPQSTV",
    "País con mar|2|ABCDEFGIJMNPRSTUV", "País sin mar|3|ABEHKLMNPRSUZ",
    "Isla|3|BCFGHIJMPST", "Montaña o volcán|3|AEFKMPTV", "Río|3|ADGMNORST",
    "Playa famosa|3|ABCIMPTV", "Monumento o lugar turístico|2|ABCEGMNPST",
    "Idioma|2|ABCDEFGHIJLMNPQRSTUV",
    "País de América|2|ABCEGHMNPRSTUV", "País de Europa|2|ABCDEFGHILMNPRSTU",
    "Ciudad de Colombia|1|ABCDFGILMNPQRSTVY", "Moneda de un país|3|BCDELPQRSY" ] },
  { nombre: "ANIMALES", color: "#6fd943", categorias: [
    "Animal|1|ABCDEFGHIJKLMNOPRSTVYZ", "Mamífero|1|ABCDEGHJLMNOPRTVZ",
    "Animal marino|2|ABCDELMOPST", "Ave|2|ABCFGHLMPQT", "Insecto|2|ACEGHLMPSTZ",
    "Reptil|3|BCILST", "Pez|3|ABCLMPST", "Felino|3|CGJLOPT", "Canino|3|CLPZ",
    "Roedor|3|ACHMR", "Dinosaurio|3|ABDETV", "Nombre de mascota|1",
    "Animal de la selva|2|ACGJLMPST", "Animal de granja|1|BCGOPV",
    "Raza de perro|2|BCDGHLPRS", "Animal que da miedo|1|ABCELMRST" ] },
  { nombre: "COMIDA", color: "#ff3b3b", categorias: [
    "Comida|1", "Fruta|1|ACDFGKLMNPSTU", "Verdura|2|ABCELPRTZ",
    "Bebida|1|ABCGJLMPRTVW", "Postre|2|ABCFGHMNPT",
    "Ingrediente de cocina|1|ABCHJLMOPSTV", "Plato típico de Colombia|2|ABCEFLMPST",
    "Plato típico mexicano|2|BCEGMPQT", "Bebida típica latinoamericana|3|ACGMPT",
    "Cóctel|2|BCDGLMPT", "Marca de licor o cerveza|2|ABCHJPST", "Dulce o mecato|1|ABCGMPT",
    "Comida rápida|2|AEHNPST", "Sabor de helado|1|ACFLMPV", "Salsa para comer|3|ABCMPRT" ] },
  { nombre: "MÚSICA", color: "#a3106f", categorias: [
    "Cantante o grupo musical|1", "Canción|1", "Género musical|2|BCDFGHJMPRSTV",
    "Instrumento musical|2|ABCFGMOPSTUV", "Instrumento de viento|3|ACFOST",
    "Instrumento de cuerda|3|ABCGLMUV", "Instrumento de percusión|3|BCMPTX",
    "Compositor clásico|3|BCHMSTV", "Grupo de rock latino|3|ACEJMS",
    "Grupo de K-Pop|3|ABEINST", "Canción viral de TikTok|2",
    "Reguetonero o reguetonera|2|ABDFJKMNOWYZ", "Cantante de vallenato|3|CDJKPRS",
    "Canción para dedicar|2", "Canción de despecho|2", "Baile|2|BCFMPRSTV" ] },
  { nombre: "PANTALLA", color: "#ffe81a", categorias: [
    "Película|1", "Serie de TV|1", "Videojuego|2|ACDFGHLMPRSTZ",
    "Superhéroe de Marvel|2|ABCDHISTVW", "Superhéroe de DC|2|ABCFLMRSW",
    "Villano de cómic|3|DGLMPTV", "Villano de Disney|3|CGHJMSU",
    "Princesa de Disney|3|ABCJMPRT", "Serie de anime|2|ABDHINOPS",
    "Dibujo animado de los 90|3|ACDPRS", "Reality show|3|DEGLMSY",
    "Aplicación o red social|2|DFIPSTUWY", "Youtuber o streamer|3|AGIJLMRW",
    "Película de terror|2|AEHIJLMPS", "Película de Disney o Pixar|1|ABCDEFHLMPRTUV",
    "Telenovela|2|ABCEMPRY", "Personaje de Los Simpson|2|ABHKLMNS",
    "Personaje de dibujos animados|1|BDGHMPST" ] },
  { nombre: "LETRAS", color: "#eef9ee", categorias: [
    "Palabra en inglés|1|ABCDEFGHIJKLMNOPQRSTUVWYZ", "Adjetivo|1", "Verbo|1",
    "Palabra inventada divertida|1|ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "Emoción o sentimiento*|1|ABCDEFGILMNOPRSTUVZ", "Libro o novela|2",
    "Personaje de libro|3|ADFHPQS", "Cuento infantil clásico|3|BCHPRT",
    "Obra de teatro|3|BEHMOR", "Poeta o escritor|3|BCGLMNSV",
    "Grosería o insulto|1|BCGIMPST", "Palabra muy colombiana|2|BCGLMPRST",
    "Palabra terminada en -ción|2|ACDEFINPRSTV" ] },
  { nombre: "CIENCIA", color: "#18b083", categorias: [
    "Parte del cuerpo*|1|ABCDEGIJLMNOPRSTUZ", "Elemento químico|2|ABCFHILMNOPSTUZ",
    "Metal|2|ACHLNOPTZ", "Planeta|2|JMNSTUV", "Signo o constelación|2|ACEGLOPSTV",
    "Invento|2|ABCILPRT", "Ciencia|2|ABEFGHMPQS", "Mineral o roca|3|CDEGMPRT",
    "Objeto tecnológico|1|ACDILMPRT", "Fenómeno natural|2|AEHLMNRSTV",
    "Enfermedad o dolencia|1|ACDFGHMNPRSTV", "Hueso o músculo|3|BCDFGHPRT",
    "Flor|2|ACGHLMORTV", "Árbol o planta|2|ABCEGHLMNPRS", "Órgano del cuerpo|3|CEHIPRV" ] },
  { nombre: "MITOS", color: "#a35f0a", categorias: [
    "Dios o diosa|2|ABDHILMNOPRSTVZ", "Mitología griega|2|ACDEHMPUZ",
    "Mitología nórdica o egipcia|3|AFHILORT", "Monstruo mitológico|2|CDEFHKMQSU",
    "Leyenda de Latinoamérica|3|CDHLMPS", "Personaje histórico|2|BCEGJLMNS",
    "Evento histórico|3|CDGHIPR",
    "Criatura fantástica|1|CDEFGHLMOSTUV", "Presidente o expresidente|2|ABCDGLMOPSTU",
    "Cosa de Halloween|1|BCDFMTV", "Cosa de Navidad|1|ABCEGLNPRV" ] },
  { nombre: "COSAS", color: "#a7abaf", categorias: [
    "Objeto|1", "Color*|1|ABCDEGIJLMNORSUVZ", "Ropa|2|ABCFJMPSTV", "Calzado|3|BCMPSTZ",
    "Accesorio de moda|2|ABCGPRS", "Medio de transporte|2|ABCGHLMPST",
    "Juguete|2|BCLMPRTY", "Juego de mesa|2|ABCDJLMPRSU",
    "Objeto de la cocina|1|CELNOPSTV", "Objeto de oficina|1|BCEGILPRST",
    "Algo que hay en el baño|1|CEIJPST", "Algo que se lleva a una fiesta|1|ABCGHPRV",
    "Algo que cabe en la boca|1|ABCDFHLPU", "Algo que hay en un motel|2|ABCEJST",
    "Cosa que siempre se pierde|1|ACDLMPT", "Herramienta|2|ACDLMPST" ] },
  { nombre: "GENTE", color: "#ff7a8f", categorias: [
    "Nombre propio|1|ABCDEFGHIJKLMNOPRSTUVWXYZ", "Apellido|1|ABCDEFGHJLMNOPQRSTUVZ",
    "Profesión|1|ABCDEFGIJLMNOPRSTV", "Famoso o famosa|1", "Apodo|1", "Marca|1",
    "Deporte|2|ABCEFGHJKLMNPRSTV", "Marca de carro|2|ABCFHJKLMNPRSTV",
    "Marca de teléfono|3|AHLMNOSX", "Actor o actriz|2",
    "Futbolista|1|BCFHJLMNPRVZ", "Equipo de fútbol|1|ABCJLMNPRS",
    "Algo que se hace en pareja|1|ABCDJPTV", "Defecto de una persona|1|ACEGIMPTV",
    "Familiar|1|AHMNPST", "Algo que hace un ex|2|BELMRS" ] },
];

const TIEMPOS = [10, 20, 30, 45, 60];

// extra = tipos de carta que solo salen en ese modo, con su probabilidad. agua = ronda de agua más seguido
// Modos. palabras = cuántas hay que decir según el nivel; minimo y tope = segundos; caras = del dado
const MODOS = {
  suave: { palabras: { 1: 2, 2: 2, 3: 1 }, minimo: { 1: 10, 2: 20, 3: 30 }, tope: 60, caras: 3 },
  completo: { palabras: { 1: 3, 2: 2, 3: 2 }, minimo: { 1: 10, 2: 20, 3: 30 }, tope: 60, caras: 6 },
  dificil: { palabras: { 1: 4, 2: 3, 3: 3 }, minimo: { 1: 20, 2: 20, 3: 20 }, tope: 30, caras: 8,
    extra: { candela: 55, peligro: 45 }, agua: true },
  caliente: { palabras: { 1: 3, 2: 2, 3: 2 }, minimo: { 1: 10, 2: 20, 3: 30 }, tope: 60, caras: 6,
    extra: { candela: 90, brasa: 110 }, agua: true },
  muycaliente: { palabras: { 1: 4, 2: 3, 3: 3 }, minimo: { 1: 20, 2: 20, 3: 20 }, tope: 30, caras: 8,
    extra: { candela: 70, brasa: 90, infierno: 100, peligro: 50 }, agua: true },
};

// Cartas: [tipo, primera, última] según su número en cartas.js.
// "pesos" = probabilidad de cada tipo. "suaves" = cartas sin besos, prendas ni tragos fuertes.
const EXTRAS = ["candela", "peligro", "brasa", "infierno"]; // solo salen en los modos que los traen en "extra"
// En estas cartas nadie toma por decir que no: se cambian y ya
const NEGARSE_GRATIS = ["siosi", "besitos", "candela", "brasa", "infierno"];
const MINIJUEGOS = ["celular", "juego", "grupo", "baraja"]; // los que salen en «Solo minijuegos»
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const MAZOS = {
  si: {
    tipos: [["jueguito",1,16],["suerte",17,19],["regla",20,32],["suerte",33,39],["regla",40,40],
      ["suerte",41,47],["cagaste",48,56],["siosi",57,61],["besitos",62,69],["buencamino",70,74],
      ["publicidad",75,75],["buencamino",76,81],["candela",82,93],["peligro",94,101],
      ["candela",102,110],["juego",111,122],["grupo",123,131],["baraja",132,138],
      ["celular",139,149],["brasa",150,158],["infierno",159,165],["celular",166,173],["brasa",174,183],["infierno",184,196],["celular",197,202],["brasa",203,203]],
    pesos: { suerte: 32, buencamino: 23, jueguito: 20, regla: 12, besitos: 5, cagaste: 4, siosi: 3, publicidad: 1, celular: 30, juego: 30, grupo: 20, baraja: 20 },
    suaves: [1,3,4,5,7,8,9,10,11,12,18,19,20,21,22,23,24,25,27,28,30,31,32,36,37,38,39,40,
      42,43,44,45,46,47,48,49,50,53,54,55,56,58,70,72,73,75, ...rango(111, 149), ...rango(166, 173), ...rango(197, 202)],
  },
  no: {
    tipos: [["jueguito",1,18],["regla",19,19],["reto",20,41],["cagaste",42,53],["siosi",54,66],
      ["besitos",67,77],["mala",78,92],["candela",93,102],["peligro",103,114],
      ["candela",115,125],["juego",126,137],["grupo",138,146],["baraja",147,153],
      ["celular",154,164],["brasa",165,173],["infierno",174,180],["celular",181,188],["brasa",189,198],["infierno",199,210],["celular",211,216],["brasa",217,217]],
    pesos: { reto: 32, jueguito: 24, siosi: 11, besitos: 11, cagaste: 10, mala: 10, regla: 2, celular: 30, juego: 30, grupo: 20, baraja: 20 },
    suaves: [7,14,16,18,20,21,27,29,30,33,39,40,41,42,43,44,57,78,82, ...rango(126, 164), ...rango(181, 188), ...rango(211, 216)],
  },
};

// Lo que le puede salir a quien pidió «sin picante»: nada de besos, prendas, sexo, ex, crush ni confesiones.
// Son las suaves menos las de ex, crush, amores y la penitencia que inventa el grupo, más las fuertes que solo son de tomar o aguantar
const TRANQUILAS = {
  si: [...MAZOS.si.suaves.filter((n) => n !== 70), 29, 51, 52, 95, 96, 97, 101],
  no: [...MAZOS.no.suaves.filter((n) => ![7, 16, 18, 27, 82].includes(n)), 1, 19, 22, 23, 32, 45, 46, 48, 49, 50, 51, 52, 53, 83, 84, 92, 103, 104, 106, 107, 110, 111],
};
