// Las cartas. Cada fila: qué números de cada mazo son, dibujo, título, pasos y extras.
// Extras: pena [texto, cuánto] (un número de tragos, "dado", o una frase),
//         dura "4 turnos", marcas "contra guarda cuando", dado (se tira al cumplirla), mesa (se deja a la vista).
// colores: fondo, sombra, luz, tinta y, si hace falta, otro tono para lo rojo
const TIPOS = {
  jueguito: { nombre: "Jueguito", colores: "#f08a7b #d9655f #f9bfa6 #4a1530" },
  suerte: { nombre: "Suerte tan HP", colores: "#f0b434 #d98f22 #fbdc85 #4b2310" },
  regla: { nombre: "¡Reglaaa!", colores: "#8fbfa0 #639c83 #b9dab6 #12383a" },
  cagaste: { nombre: "Cagaste", colores: "#bd8f5c #946638 #dcb988 #3a1f12" },
  siosi: { nombre: "Sí o sí", colores: "#4f66a8 #34457d #9fb2dc #161b42" },
  besitos: { nombre: "Besitos o más", colores: "#c65a84 #963463 #eda3b8 #3d0f35" },
  buencamino: { nombre: "Vas por buen camino lindx", colores: "#8dbb5a #5f9646 #f5e3a3 #1e3a24" },
  publicidad: { nombre: "Espacio publicitario", colores: "#3f9e97 #2b7d7c #9bd6c6 #0f3340" },
  reto: { nombre: "Reto por puto", colores: "#a59cab #6a6379 #dcd2d4 #2a2038" },
  mala: { nombre: "Mala suerte por mk", colores: "#d64c3a #a32c2c #f29069 #3c0c1a #f6c08e" },
};
const MARCAS = { contra: "Contra otro", guarda: "Te la quedas", cuando: "Úsala cuando quieras" };

const SI_NO = "Si no quieres";
const CALLAS = ["Si no respondes", "dado"];
const verdad = (id, pregunta) => [id, "pregunta", "Verdad o trago", [pregunta], { pena: CALLAS }];
const historia = (id, tema) => [id, "libro", "Echa el cuento", [tema], { pena: CALLAS }];
const frase_ = (id, f) => [id, "globo", `«${f}»`, [`Todos terminan cada frase diciendo «${f}».`], { dura: "4 turnos", pena: ["A quien se le olvide", 1] }];

const LISTA_CARTAS = [
  /* Jueguito */
  ["si1", "pregunta", "Verdad o reto", ["Elige a alguien y pregúntale: ¿verdad o reto?", "Tú le haces la pregunta o le pones el reto."], { pena: ["Si no cumple", "dado"] }],
  ["si2 no2", "puerta", "7 minutos en el paraíso", ["Elige a alguien que quiera ir contigo.", "Se van solos a otro cuarto durante 7 minutos."]],
  ["si3", "verdades", "Dos verdades y una mentira", ["Di tres cosas sobre ti: dos ciertas y una falsa.", "Gana el primero que adivine la mentira.", "Reparte 8 tragos entre los que no adivinaron."]],
  ["si4", "mentiras", "Dos mentiras y una verdad", ["Di tres cosas sobre ti: dos falsas y una cierta.", "Gana el primero que adivine la verdad.", "Reparte 8 tragos entre los que no adivinaron."]],
  ["si5", "dado", "El número más alto", ["Todos tiran el dado. Si hay empate, repiten los empatados.", "Quien saque el más alto no toma durante 1 turno."], { dado: 1 }],
  ["si6 no3", "nota", "Baile con cuenta", ["Haz un baile erótico. Tú decides qué prendas te quitas.", "Al terminar, toma 1 trago por cada prenda que te quede puesta."]],
  ["si7", "megafono", "Cultura chupística", ["Elige un tema, por ejemplo marcas de cerveza.", "Por turnos y con ritmo de palmas, cada uno dice algo del tema."], { dura: "una ronda", pena: ["Quien repita o se demore", 1] }],
  ["si8", "globo", "Yo nunca he", ["Por turnos, cada uno dice algo que nunca ha hecho: «Yo nunca he…»."], { dura: "una ronda", pena: ["Quien sí lo haya hecho", 1] }],
  ["si9", "preguntas", "Pregunta con pregunta", ["Hazle una pregunta a alguien.", "Esa persona no responde: le hace otra pregunta a alguien más."], { dura: "una ronda", pena: ["Quien responda o se demore", 1] }],
  ["si10", "dedo", "¿Quién es más probable que…?", ["Por turnos, cada uno pregunta: «¿Quién es más probable que…?».", "A la cuenta de tres, todos señalan a alguien."], { dura: "una ronda", pena: ["El más señalado", "dado"] }],
  ["si11", "fuego", "El suelo es lava", ["Nadie puede tocar el piso."], { dura: "5 turnos", pena: ["Quien lo toque", "dado"] }],
  ["si12", "espejo", "Espejito", ["Elige a una persona.", "Esa persona hace los retos que te salgan a ti."], { dura: "3 rondas", marcas: "contra" }],
  ["si13", "espaldas", "Semana inglesa", ["Ponte espalda con espalda con alguien.", "El grupo cuenta hasta tres y los dos giran la cabeza a un lado.", "¿Se miran? Beso. ¿Miran a lados distintos? Un trago cada uno."]],
  frase_("si14", "Entre mis piernas"), frase_("si15", "Encima mío"), frase_("si16", "En cuatro"),
  ["no1", "lata", "Turbopola", ["Haz un hueco abajo en una lata de cerveza.", "Pega la boca al hueco, abre la lata y tómatela de una."], { pena: ["Si no lo logras", 3] }],
  verdad("no4", "¿Con quién del grupo te acostarías?"),
  verdad("no5", "¿Con quién del grupo te irías a los trakes?"),
  verdad("no6", "¿A quién del grupo besarías?"),
  verdad("no7", "¿Quién del grupo te parece más atractivo?"),
  verdad("no8", "¿Qué te gusta que te hagan en la cama?"),
  verdad("no9", "¿Has pensado en otra persona mientras estabas con alguien?"),
  verdad("no10", "¿Has tenido fantasías con alguien del grupo?"),
  verdad("no11", "¿Has puesto los cachos? ¿Cómo fue?"),
  historia("no12", "Cuenta cómo fue tu primera vez."),
  historia("no13", "Cuenta tu fantasía sexual."),
  historia("no14", "Cuenta tu peor borrachera."),
  historia("no15", "¿Te han pillado haciendo cosas indecentes? Cuenta cómo fue."),
  historia("no16", "Cuenta tu peor tusa."),
  historia("no17", "Cuenta tu peor experiencia en el delicioso."),
  historia("no18", "Cuenta quién fue tu primer amor."),

  /* Suerte tan HP */
  ["si17", "corona", "Tú armas las parejas", ["En cada turno puedes decir quiénes se besan."], { dura: "todo el juego", marcas: "guarda", pena: ["Si alguno no quiere", "No hay beso"] }],
  ["si18 si19", "rebote", "El que lo dice lo es", ["Guárdala hasta que alguien te mande un trago o un reto.", "Muéstrala y le toca a quien te lo mandó."], { marcas: "guarda cuando" }],
  ["si33", "beso", "Lo más lindo del grupo", ["Bésate con quien te parezca más lindx."]],
  ["si34", "beso", "Trago de boca en boca", ["Elige a dos personas.", "Una le pasa un trago a la otra con la boca."], { marcas: "contra" }],
  ["si35", "corona", "Eres Dios", ["Cuando a alguien le toquen tragos o besos, puedes multiplicarlos por dos."], { dura: "todo el juego", marcas: "guarda" }],
  ["si36 si37 si38", "agua", "Un vasito de agua", ["Tómate un vaso de agua. Hoy sí tuviste suerte."]],
  ["si39", "salvavidas", "Tu cuidandero", ["Elige quién te cuida cuando estés muy tomadx.", "Desde ahora esa persona toma solo la mitad de lo que le toque."], { dura: "todo el juego", marcas: "contra" }],
  ["si41", "corazonroto", "A mí no me rechazan", ["Guárdala y ofrécele un beso a quien quieras.", "Puede decir que no, pero le cuesta."], { marcas: "guarda cuando", pena: ["Si te dice que no", "dado"] }],
  ["si42", "rebote", "Te rebotan los tragos", ["Los tragos que te toquen se los mandas a quien tú elijas."], { dura: "2 rondas", mesa: 1 }],
  ["si43 si44 si45", "escudo", "Te salvas", ["Guárdala para cuando no quieras hacer algo o no quieras tomar.", "Muéstrala y te salvas. Sirve una sola vez."], { marcas: "guarda" }],
  ["si46 si47", "repetir", "Otra vez esa carta", ["Elige una carta que ya haya salido.", "Elige quién la cumple ahora."]],

  /* Regla */
  ["si20", "duende", "El duende", ["Imagina que en cada vaso vive un duende. Inventa el gesto para quitarlo.", "Todos hacen el gesto antes de tomar y lo devuelven al terminar."], { dura: "todo el juego", pena: ["A quien se le olvide", 1] }],
  ["si21", "dedo", "El dedo", ["Cuando quieras, pon un dedo en la mesa sin avisar.", "Todos tienen 30 segundos para darse cuenta y copiarte."], { dura: "todo el juego", pena: ["Quien no lo haga", "dado"] }],
  ["si22", "groseria", "Sin groserías", ["Nadie puede decir groserías."], { dura: "todo el juego", pena: ["Quien diga una", 1] }],
  ["si23 si24", "tachado", "Se acabaron las reglas", ["Se eliminan todas las reglas que estén en juego.", "Abre «Mesa», aquí abajo, y quítalas."], { mesa: 0 }],
  ["si25", "campana", "Celular en silencio", ["Todos dejan su celular a la vista."], { dura: "2 turnos", pena: ["A quien le llegue algo", 1] }],
  ["si26", "beso", "Beso que se paga", ["Cada vez que haya un beso, toman los que se besaron."], { dura: "todo el juego", pena: ["Cada uno", "dado"] }],
  ["si27", "si", "Prohibido decir sí", ["Nadie puede decir la palabra «sí»."], { dura: "todo el juego", pena: ["Quien la diga", 1] }],
  ["si32", "no", "Prohibido decir no", ["Nadie puede decir la palabra «no»."], { dura: "todo el juego", pena: ["Quien la diga", 1] }],
  ["si28", "jarra", "Vaso para todos", ["Cada 5 rondas, todos toman del vaso del centro. Cada uno decide cuánto."], { dura: "todo el juego" }],
  ["si29 no19", "dado", "El dado te persigue", ["Cada vez que alguien tire el dado, tú también tomas lo que salga."], { dura: "todo el juego" }],
  ["si30", "pareja", "Compañero de trago", ["Elige a alguien. Cada vez que uno tome, el otro también."], { dura: "todo el juego", marcas: "contra" }],
  ["si31", "pareja", "Camarada", ["Elige a alguien. Cada vez que te salga un reto, lo hacen los dos a la vez."], { dura: "todo el juego", marcas: "contra" }],
  ["si40", "gota", "Gota que cae, se repite", ["Después de tomar, voltea el vaso y cuenta las gotas que caen."], { dura: "todo el juego", pena: ["Por cada gota", 2] }],

  /* Cagaste */
  ["si48", "chupo", "Por bebé", ["Toma la persona menor del grupo."], { pena: ["La más joven", 1] }],
  ["si49", "baston", "Por viejo", ["Toma la persona mayor del grupo."], { pena: ["La mayor", 1] }],
  ["si50", "corazon", "Por encularte", ["Toman todos los que estén enculados, en una relación o con un casi algo."], { pena: ["Cada uno", 1] }],
  ["si51 no45", "nombre", "Consonantes", ["Cuenta las consonantes de tu nombre y toma esa cantidad."], { pena: ["Por consonante", 1] }],
  ["si52 no46", "vocales", "Vocales", ["Cuenta las vocales de tu nombre y toma esa cantidad."], { pena: ["Por vocal", 1] }],
  ["si53", "cedula", "Cédula par", ["Toman todos los que tengan una cédula terminada en 0, 2, 4, 6 u 8."], { pena: ["Cada uno", "dado"] }],
  ["si54", "cedula", "Cédula impar", ["Toman todos los que tengan una cédula terminada en 1, 3, 5, 7 o 9."], { pena: ["Cada uno", "dado"] }],
  ["si55", "metro", "Por jirafa", ["Toma la persona más alta del grupo."], { pena: ["La más alta", 1] }],
  ["si56", "metro", "Por minion", ["Toma la persona más baja del grupo."], { pena: ["La más baja", 1] }],
  ["no42 no43", "vaso", "Un trago eterno", ["Tómate un solo trago en 10 sorbos o más."], { pena: ["Tomas", 1] }],
  ["no44", "cuchara", "A cucharadas", ["Tómate 9 cucharadas de trago, una por una."]],
  ["no47", "ojo", "Muestra las nalgas", ["Muéstralas durante el tiempo que diga el grupo."], { pena: [SI_NO, 3] }],
  ["no48 no49 no50", "jarra", "¡Fondo!", ["Tómate todo lo que haya en el vaso del centro."]],
  ["no51", "coctel", "El revuelto", ["Mezcla un poco de cada bebida que haya en la mesa.", "Tómatelo como un trago."], { pena: [SI_NO, 3] }],
  ["no52 no53", "fuego", "Sin miedo al éxito", ["Cuando te salga un reto con castigo, no eliges: haces el reto y también tomas."], { dura: "tus próximos 3 turnos", mesa: 1 }],

  /* Sí o sí */
  ["si57 no55", "beso", "Con quien tengas al lado", ["Bésate al menos 5 segundos con la persona de al lado.", "Tú eliges si la de la izquierda o la de la derecha."]],
  ["si58 no57", "botella", "Gasta más trago", ["Te toca poner la próxima botella."]],
  ["si59 si60 si61 no61 no62 no63", "camiseta", "Fuera una prenda", ["Quítate una prenda. El par de zapatos cuenta como una, y el de medias también."]],
  ["no54", "beso", "Beso del mismo sexo", ["Bésate con una persona de tu mismo sexo.", "El grupo elige con quién."]],
  ["no56", "venda", "Besos a ciegas", ["Cierra los ojos.", "Cada persona del grupo te da un beso en una parte del cuerpo."]],
  ["no58", "nota", "Baile erótico", ["Haz un baile erótico.", "El grupo elige a quién se lo haces."]],
  ["no59 no60", "venda", "¿Quién te besó?", ["Deja que te tapen los ojos. Alguien del grupo te da un beso.", "Adivina quién fue. Si fallas, tomas y vuelves a intentar.", "Cada fallo vale el doble que el anterior: 1, 2, 4…"], { pena: ["Primer fallo", 1] }],
  ["no64", "telefono", "Foto hot", ["Muéstrale una foto hot tuya al grupo."]],
  ["no65 no66", "vaso", "Blowjob shot", ["Pon un trago en la mesa y las manos atrás.", "Levanta el vaso solo con la boca y tómatelo."]],

  /* Besitos o más */
  ["si62 no69", "camiseta", "Sin manos", ["El grupo elige a una persona.", "Quítale una prenda usando solo la boca."], { pena: [SI_NO, 2] }],
  ["si63 si64 no71 no72", "beso", "Un beso no se le niega a nadie", ["Dale un beso a cada persona del grupo."], { pena: [SI_NO, 4] }],
  ["si65 si66 no73 no74", "besotrago", "Besos por tragos", ["Cuando te toque tomar, puedes ofrecer un beso a cambio.", "Si te dicen que no, tomas lo tuyo y 1 más."], { dura: "todo el juego", mesa: 1 }],
  ["si67", "dado", "Tragos por prendas", ["Tira el dado y toma esa cantidad.", "Elige quién se quita ese mismo número de prendas.", "Si esa persona no quiere, toma el doble que tú."], { dado: 1, pena: [SI_NO, 4] }],
  ["si68", "beso", "Beso de tres", ["Elige a dos personas y se besan los tres."], { pena: ["Quien no quiera", "dado"] }],
  ["si69 no76 no77", "repetir", "El beso que vuelve", ["¿Es la primera vez que sale? Bésate con quien tengas al frente.", "¿Ya había salido? Bésate con la última persona que la sacó."], { pena: [SI_NO, 4] }],
  ["no67", "microfono", "Actuación estelar", ["Finge un orgasmo junto a otra persona.", "El grupo elige con quién."], { pena: [SI_NO, 3] }],
  ["no68", "limon", "Bodyshot", ["Elige a alguien que quiera. Pon sal en su piel y el limón en su boca.", "Pasa la lengua por la sal, toma el trago y muerde el limón."]],
  ["no70", "beso", "Beso con pose", ["Besa a la persona de tu izquierda mientras imitan, con ropa, su posición favorita."], { pena: [SI_NO, "dado x2"] }],
  ["no75", "reloj", "Beso con reloj", ["El grupo dice cuántos segundos.", "Bésate con alguien durante ese tiempo."], { pena: ["Si no cumplen", "dado"] }],

  /* Vas por buen camino */
  ["si70", "telefono", "Llama a tu crush", ["Elige a alguien.", "Esa persona llama a su crush y le dice lo que siente."], { marcas: "contra guarda cuando", pena: ["Si no quiere", 3] }],
  ["si71", "beso", "Ronda de boca en boca", ["Pásale con la boca un trago a cada persona del grupo."]],
  ["si72 si73", "vasos", "Reparte tragos", ["Tira el dado.", "Reparte esa cantidad de tragos entre quienes quieras."], { marcas: "cuando", dado: 1 }],
  ["si74", "mensaje", "Mensaje revelador", ["Elige a alguien.", "Esa persona le manda un mensaje revelador a la última persona a la que le escribió."], { marcas: "contra cuando", pena: ["Si no quiere", 3] }],
  ["si76 si77 si78", "corona", "Tú mandas", ["Elige a una persona para que tome.", "Elige también con quién se besa."], { marcas: "contra cuando" }],
  ["si79", "libro", "El peor polvo", ["Elige a alguien.", "Esa persona cuenta cuál ha sido su peor polvo."], { marcas: "contra cuando" }],
  ["si80 si81", "camiseta", "La prenda difícil", ["Elige a alguien y dile qué prenda se quita.", "Tiene que lograrlo sin quitarse otra del todo."], { marcas: "contra guarda cuando", pena: ["Si no quiere", 4] }],
  ["si75", "camara", "Pausa comercial", ["Sube una historia y etiqueta a @severa_flor_project."]],

  /* Reto */
  ["no20", "dado", "El dado manda", ["Tira el dado y toma lo que salga."], { pena: ["Tomas", "dado"] }],
  ["no21", "labial", "Salón de belleza", ["Deja que alguien del grupo te maquille."], { pena: [SI_NO, 2] }],
  ["no22 no23", "vasos", "Todo doble", ["Cada vez que te toque tomar, tomas el doble."], { dura: "todo el juego", marcas: "guarda" }],
  ["no24", "camiseta", "Ligero de ropa", ["Quédate en ropa interior."], { pena: [SI_NO, 3] }],
  ["no25 no26", "beso", "Marca de la noche", ["Deja que alguien del grupo te haga un chupón."], { pena: [SI_NO, 3] }],
  ["no27", "telefono", "Llama a tu ex", ["Llama a tu ex ahora mismo."], { pena: [SI_NO, 3] }],
  ["no28", "mensaje", "Foto por chat", ["El grupo elige a alguien del grupo.", "Si esa persona acepta, mándale una foto hot tuya."], { pena: [SI_NO, 3] }],
  ["no29", "megafono", "Grito", ["Grita lo más duro que puedas."], { pena: [SI_NO, 2] }],
  ["no30", "camara", "La última foto", ["Sube a tus historias la última foto de tu galería.", "Déjala 20 minutos."], { pena: [SI_NO, 2] }],
  ["no31", "silla", "Silla humana", ["Siéntate encima de la persona de tu izquierda."], { dura: "3 rondas" }],
  ["no32", "cabeza", "Trago de cabeza", ["Tómate un trago con la cabeza hacia abajo.", "Que alguien te ayude, y sin afán."]],
  ["no33", "dragon", "El dragón tragón", ["Dilo sin equivocarte: «El dragón tragón tragó carbón, y el carbón que tragó el dragón tragón lo hizo quedar barrigón»."], { pena: ["Por error, máximo 3", 1] }],
  ["no34", "nota", "Escríbelo con la cola", ["Dibuja un 69 en el aire moviendo la cola.", "Después bórralo, también con la cola."], { pena: [SI_NO, 3] }],
  ["no35", "media", "Media en la boca", ["Ponte en la boca la media de alguien del grupo."], { dura: "1 ronda", pena: [SI_NO, 2] }],
  ["no36", "microfono", "Con lujo de detalles", ["Cuenta una anécdota sexual lo más explícita posible.", "Con sonidos e imitaciones incluidas."], { pena: [SI_NO, 3] }],
  ["no37", "beso", "Besito esquinero", ["Elige a alguien y dale un beso en la esquina de la boca."], { pena: ["Si dice que no, tú tomas", 1] }],
  ["no38", "diente", "Mordisco", ["Elige a alguien y muérdele una nalga."], { pena: [SI_NO, 2] }],
  ["no39", "pesa", "10 lagartijas", ["Haz 10 lagartijas."], { pena: [SI_NO, 1] }],
  ["no40", "pesa", "10 sentadillas", ["Haz 10 sentadillas."], { pena: [SI_NO, 1] }],
  ["no41", "microfono", "Karaoke", ["Canta tu canción favorita."], { pena: [SI_NO, 2] }],

  /* Mala suerte */
  ["no78", "tres", "Eres el Threeman", ["Cada vez que salga un 3, en el dado o en una carta, tomas."], { dura: "3 rondas", mesa: 1, pena: ["Por cada 3", 1] }],
  ["no79", "diente", "Mordisco en el labio", ["El grupo elige a alguien.", "Muérdele el labio, suave."]],
  ["no80 no81", "camiseta", "Trago por prenda", ["Toma 1 trago por cada prenda que tengas puesta.", "Puedes quitarte prendas para tomar menos, pero no te las vuelves a poner."], { pena: ["Por prenda", 1] }],
  ["no89 no90 no91", "camiseta", "Trago por prenda", ["Toma 1 trago por cada prenda que tengas puesta.", "Puedes quitarte prendas para tomar menos, pero no te las vuelves a poner."], { pena: ["Por prenda", 1] }],
  ["no82", "martillo", "Penitencia", ["El grupo inventa una penitencia para ti."], { pena: [SI_NO, 4] }],
  ["no83 no84", "repetir", "Repite la dosis", ["Toma otra vez lo mismo que tomaste en la ronda pasada."], { pena: [SI_NO, 4] }],
  ["no85", "beso", "Todos te dan", ["Cada persona del grupo te pasa un trago con la boca."], { pena: [SI_NO, 4] }],
  ["no86 no87", "beso", "Tú les das a todos", ["Pásale con la boca un trago a cada persona del grupo."], { pena: [SI_NO, 4] }],
  ["no88", "cambio", "Cambio de ropa", ["Elige a una persona del sexo opuesto.", "Intercambien una prenda."], { pena: [SI_NO, 4] }],
  ["no92", "zapato", "Trago en zapato", ["Tómate un trago servido en un zapato."], { pena: [SI_NO, 4] }],
];

const CARTAS = {};
LISTA_CARTAS.forEach(([ids, dibujo, titulo, pasos, extra = {}]) => {
  ids.split(" ").forEach((id) => { CARTAS[id] = { escena: ids.split(" ")[0], dibujo, titulo, pasos, ...extra }; });
});
