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
    "Idioma|2|ABCDEFGHIJLMNPQRSTUV" ] },
  { nombre: "ANIMALES", color: "#6fd943", categorias: [
    "Animal|1|ABCDEFGHIJKLMNOPRSTVYZ", "Mamífero|1|ABCDEGHJLMNOPRTVZ",
    "Animal marino|2|ABCDELMOPST", "Ave|2|ABCFGHLMPQT", "Insecto|2|ACEGHLMPSTZ",
    "Reptil|3|BCILST", "Pez|3|ABCLMPST", "Felino|3|CGJLOPT", "Canino|3|CLPZ",
    "Roedor|3|ACHMR", "Dinosaurio|3|ABDETV", "Nombre de mascota|1" ] },
  { nombre: "COMIDA", color: "#ff3b3b", categorias: [
    "Comida|1", "Fruta|1|ACDFGKLMNPSTU", "Verdura|2|ABCELPRTZ",
    "Bebida|1|ABCGJLMPRTVW", "Postre|2|ABCFGHMNPT",
    "Ingrediente de cocina|1|ABCHJLMOPSTV", "Plato típico de Colombia|2|ABCEFLMPST",
    "Plato típico mexicano|2|BCEGMPQT", "Bebida típica latinoamericana|3|ACGMPT" ] },
  { nombre: "MÚSICA", color: "#a3106f", categorias: [
    "Cantante o grupo musical|1", "Canción|1", "Género musical|2|BCDFGHJMPRSTV",
    "Instrumento musical|2|ABCFGMOPSTUV", "Instrumento de viento|3|ACFOST",
    "Instrumento de cuerda|3|ABCGLMUV", "Instrumento de percusión|3|BCMPTX",
    "Compositor clásico|3|BCHMSTV", "Grupo de rock latino|3|ACEJMS",
    "Grupo de K-Pop|3|ABEINST", "Canción viral de TikTok|2" ] },
  { nombre: "PANTALLA", color: "#ffe81a", categorias: [
    "Película|1", "Serie de TV|1", "Videojuego|2|ACDFGHLMPRSTZ",
    "Superhéroe de Marvel|2|ABCDHISTVW", "Superhéroe de DC|2|ABCFLMRSW",
    "Villano de cómic|3|DGLMPTV", "Villano de Disney|3|CGHJMSU",
    "Princesa de Disney|3|ABCJMPRT", "Serie de anime|2|ABDHINOPS",
    "Dibujo animado de los 90|3|ACDPRS", "Reality show|3|DEGLMSY",
    "Aplicación o red social|2|DFIPSTUWY", "Youtuber o streamer|3|AGIJLMRW" ] },
  { nombre: "LETRAS", color: "#eef9ee", categorias: [
    "Palabra en inglés|1|ABCDEFGHIJKLMNOPQRSTUVWYZ", "Adjetivo|1", "Verbo|1",
    "Palabra inventada divertida|1|ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "Emoción o sentimiento*|1|ABCDEFGILMNOPRSTUVZ", "Libro o novela|2",
    "Personaje de libro|3|ADFHPQS", "Cuento infantil clásico|3|BCHPRT",
    "Obra de teatro|3|BEHMOR", "Poeta o escritor|3|BCGLMNSV" ] },
  { nombre: "CIENCIA", color: "#18b083", categorias: [
    "Parte del cuerpo*|1|ABCDEGIJLMNOPRSTUZ", "Elemento químico|2|ABCFHILMNOPSTUZ",
    "Metal|2|ACHLNOPTZ", "Planeta|2|JMNSTUV", "Signo o constelación|2|ACEGLOPSTV",
    "Invento|2|ABCILPRT", "Ciencia|2|ABEFGHMPQS", "Mineral o roca|3|CDEGMPRT",
    "Objeto tecnológico|1|ACDILMPRT", "Fenómeno natural|2|AEHLMNRSTV" ] },
  { nombre: "MITOS", color: "#a35f0a", categorias: [
    "Dios o diosa|2|ABDHILMNOPRSTVZ", "Mitología griega|2|ACDEHMPUZ",
    "Mitología nórdica o egipcia|3|AFHILORT", "Monstruo mitológico|2|CDEFHKMQSU",
    "Leyenda de Latinoamérica|3|CDHLMPS", "Personaje histórico|2|BCEGJLMNS",
    "Evento histórico|3|CDGHIPR" ] },
  { nombre: "COSAS", color: "#a7abaf", categorias: [
    "Objeto|1", "Color*|1|ABCDEGIJLMNORSUVZ", "Ropa|2|ABCFJMPSTV", "Calzado|3|BCMPSTZ",
    "Accesorio de moda|2|ABCGPRS", "Medio de transporte|2|ABCGHLMPST",
    "Juguete|2|BCLMPRTY", "Juego de mesa|2|ABCDJLMPRSU",
    "Objeto de la cocina|1|CELNOPSTV", "Objeto de oficina|1|BCEGILPRST" ] },
  { nombre: "GENTE", color: "#ff7a8f", categorias: [
    "Nombre propio|1|ABCDEFGHIJKLMNOPRSTUVWXYZ", "Apellido|1|ABCDEFGHJLMNOPQRSTUVZ",
    "Profesión|1|ABCDEFGIJLMNOPRSTV", "Famoso o famosa|1", "Apodo|1", "Marca|1",
    "Deporte|2|ABCEFGHJKLMNPRSTV", "Marca de carro|2|ABCFHJKLMNPRSTV",
    "Marca de teléfono|3|AHLMNOSX", "Actor o actriz|2" ] },
];

const TIEMPOS = [10, 20, 30, 45, 60];
const TIEMPO_MINIMO = { 1: 10, 2: 20, 3: 30 };

// Cartas: [tipo, primera, última] según el número de archivo de cada carpeta.
// "pesos" = probabilidad de cada tipo. "suaves" = cartas sin besos, prendas ni tragos fuertes.
const MAZOS = {
  si: {
    carpeta: "Completado",
    tipos: [["jueguito",1,16],["suerte",17,19],["regla",20,32],["suerte",33,39],["regla",40,40],
      ["suerte",41,47],["cagaste",48,56],["siosi",57,61],["besitos",62,69],["buencamino",70,74],
      ["publicidad",75,75],["buencamino",76,81]],
    pesos: { suerte: 32, buencamino: 23, jueguito: 20, regla: 12, besitos: 5, cagaste: 4, siosi: 3, publicidad: 1 },
    suaves: [1,3,4,5,7,8,9,10,11,12,18,19,20,21,22,23,24,25,27,28,30,31,32,36,37,38,39,40,
      42,43,44,45,46,47,48,49,50,53,54,55,56,58,70,72,73,75],
  },
  no: {
    carpeta: "No Completado",
    tipos: [["jueguito",1,18],["regla",19,19],["reto",20,41],["cagaste",42,53],["siosi",54,66],
      ["besitos",67,77],["mala",78,92]],
    pesos: { reto: 32, jueguito: 24, siosi: 11, besitos: 11, cagaste: 10, mala: 10, regla: 2 },
    suaves: [7,14,16,18,20,21,27,29,30,33,39,40,41,42,43,44,57,78,82],
  },
};
