// Lo que preguntan los juegos de la pantalla grande. Una frase que empieza por * es picante:
// solo sale si subieron el tono y nadie en la sala pidió jugar sin picante

// Pique: dos personas responden lo mismo y los demás votan
const REMATES = [
  "El peor momento para que te entre un ataque de risa", "Lo que de verdad piensa el perro cuando lo bañas", "Un nombre pésimo para una discoteca",
  "Lo primero que haría un extraterrestre al llegar a una fiesta de pueblo", "La peor excusa para llegar tarde a tu propio matrimonio", "Algo que nunca quieres oír de tu piloto",
  "El superpoder más inútil del mundo", "Lo que tu mamá encontraría si revisara tu celular", "Un sabor de empanada que nadie pidió", "Lo que dice tu cama cuando te levantas",
  "El título de tu autobiografía", "La peor canción para poner en un entierro", "Un invento que solo le sirve a gente con guayabo", "Lo que grita una tía en karaoke",
  "Algo que no se debe hacer en un ascensor lleno", "El peor regalo de amigo secreto", "La verdadera razón por la que se extinguieron los dinosaurios", "Lo que hay de verdad al fondo de la nevera",
  "El eslogan honesto de tu trabajo", "Una regla nueva para que el fútbol sea más interesante", "Lo peor que te puede decir tu suegra en la primera visita", "Un mal nombre para un perro muy grande",
  "Lo que tu yo de 80 años te diría hoy", "La forma más rara de terminar una llamada", "El peor tatuaje para hacerse borracho", "Algo que no deberías pedir por domicilio",
  "Lo que se robaría un ladrón con muy mal gusto", "La nueva penitencia por no lavar los platos", "Lo que piensa el conductor del bus cuando frena en seco", "Un deporte olímpico para gente perezosa",
  "Una frase para arruinar una cena familiar", "El mensaje de voz de diez minutos que nadie quiere recibir", "El peor consejo de un médico", "Lo que hacen los santos del pesebre cuando nadie mira",
  "Un concurso en el que ganarías seguro", "La peor manera de pedir un aumento", "El verdadero ingrediente secreto de la abuela", "Algo que sería raro ver en el bolso de un profesor",
  "Lo que dice el cajero automático cuando ve tu saldo", "Una película famosa arruinada con una sola palabra", "El peor lugar para quedarse dormido", "Lo que nunca dice alguien sobrio",
  "La razón por la que te echaron del grupo de la familia", "Un servicio de lujo que nadie necesita", "Lo que le dirías a tu ex si te lo encuentras en la fila del baño", "El apodo que te pondrían en la cárcel",
  "Cómo se llama la enfermedad de no contestar mensajes", "Lo que está pensando ahora mismo quien va perdiendo", "La peor frase para empezar un brindis", "El trago con el nombre más sospechoso",
  "*La peor frase para ligar en una fila del banco", "*Lo que no se debe decir justo después del primer beso", "*Un mal nombre para un motel", "*La señal clara de que la cita va para largo",
  "*Lo que piensa el vecino cuando oye la cama", "*El peor apodo cariñoso en la cama", "*Algo que mata la pasión en un segundo", "*La reseña de una estrella que te dejaría tu ex",
  "*El mensaje que no deberías mandar a las tres de la mañana", "*Lo que encontró la señora del aseo en el motel", "*Una excusa para explicar un chupón", "*El título de una película para adultos hecha en tu oficina",
  "*Lo más raro que alguien podría gritar en ese momento", "*Una regla de la casa para las visitas que se quedan a dormir", "*El peor regalo para un aniversario apasionado", "*Lo que dice tu ropa interior de ti",
];
const REMATES_FINAL = [
  "Termina la frase: esta noche va a acabar con…", "Inventa una ley que tenga que cumplir todo este grupo", "Ponle nombre a la película de esta fiesta", "¿Qué va a decir la noticia de mañana sobre esta noche?",
  "Escribe el letrero que debería tener la puerta de esta casa", "Inventa un refrán que suene sabio y no signifique nada", "¿Cuál es el verdadero secreto de la felicidad?", "Inventa el brindis más corto y más raro",
  "*Termina la frase: lo que pasa en esta casa…", "*Escribe la frase de ligue que nunca falla (pero debería)",
];

// Puro cuento: [frase con ___, la verdad, otras formas de decirla, mentiras de la casa]
const CUENTOS = [
  ["El animal nacional de Escocia es el ___.", "unicornio", ["unicornios"], ["tejón", "pato salvaje"]],
  ["Los wómbats hacen popó en forma de ___.", "cubos", ["cubo", "cuadrados", "cuadros", "dados"], ["estrella", "espiral"]],
  ["El Bluetooth se llama así por ___.", "un rey vikingo", ["rey vikingo", "un rey", "un vikingo", "un rey danés"], ["un pez de dientes azules", "el perro del inventor"]],
  ["El primer producto que se vendió con código de barras, en 1974, fue un paquete de ___.", "chicles", ["chicle", "goma de mascar"], ["pilas", "galletas para perro"]],
  ["En 1932 el ejército de Australia salió a pelear contra unos ___. Y perdió.", "emús", ["emú", "emus", "emu"], ["canguros", "conejos"]],
  ["El inventor de la lata de Pringles pidió que guardaran parte de sus cenizas en ___.", "una lata de Pringles", ["una lata", "lata de pringles", "la lata", "una lata de papas"], ["una bolsa de papas", "la bóveda de la fábrica"]],
  ["En Suiza es ilegal tener un solo ___, porque se siente solo.", "cuy", ["conejillo de indias", "cobaya", "cobayo", "curí", "cuyo"], ["reloj cucú", "yerno"]],
  ["Cuentan que a Napoleón lo hizo correr una manada de ___.", "conejos", ["conejo"], ["gansos", "cerdos"]],
  ["En los años 1830 la salsa de tomate se vendía como ___.", "medicina", ["remedio", "medicamento", "un remedio", "una medicina"], ["pintura para labios", "abono"]],
  ["Al volver de la Luna, los astronautas del Apolo 11 tuvieron que llenar un papel de ___.", "aduana", ["la aduana", "aduanas"], ["divorcio", "objetos perdidos"]],
  ["Nintendo empezó en 1889 vendiendo ___.", "barajas", ["cartas", "naipes", "baraja", "juegos de cartas"], ["sombrillas", "sopa de fideos"]],
  ["Los koalas tienen ___ casi iguales a las de las personas.", "huellas digitales", ["huellas", "huellas dactilares"], ["pestañas", "resacas"]],
  ["Las mariposas sienten el sabor con ___.", "las patas", ["patas", "los pies", "pies"], ["las alas", "los ojos"]],
  ["La primera cámara web del mundo se instaló para vigilar una ___.", "cafetera", ["cafetera de oficina", "greca"], ["tortuga", "suegra"]],
  ["En 1923 un jinete ganó una carrera de caballos estando ___.", "muerto", ["muertos", "difunto"], ["dormido", "sobre una vaca"]],
  ["Durante casi 20 años, el alcalde honorario de un pueblo de Alaska fue un ___.", "gato", ["gatico", "gatito"], ["alce", "espantapájaros"]],
  ["En Japón hay una isla que antes fabricaba gas venenoso y hoy está llena de ___.", "conejos", ["conejo"], ["muñecas", "karaokes"]],
  ["Las abejas pueden aprender a reconocer ___.", "caras humanas", ["caras", "rostros", "las caras", "personas"], ["canciones", "mentirosos"]],
  ["En la antigua Roma lavaban la ropa con ___.", "orina", ["orines", "pipí", "chichí", "pis"], ["vino blanco", "leche de burra"]],
  ["Cuando murió Einstein, el médico de la autopsia se quedó sin permiso con su ___.", "cerebro", ["el cerebro"], ["bigote", "bata"]],
  ["En la Segunda Guerra Mundial, el ejército polaco tuvo como soldado a un ___.", "oso", ["osito", "oso pardo"], ["mago", "burro"]],
  ["Hay pingüinos que enamoran a su pareja regalándole ___.", "una piedra", ["piedras", "piedra", "una piedrita", "piedritas"], ["un pescado podrido", "una pluma"]],
  ["En 1919 una ola gigante de ___ inundó un barrio de Boston.", "melaza", ["miel", "miel de purga", "melado"], ["sopa de almejas", "pintura"]],
  ["En 1814 se rompió un tanque en Londres y las calles se inundaron de ___.", "cerveza", ["pola", "birra"], ["té", "tinta"]],
  ["En 1518, en la ciudad de Estrasburgo, hubo una epidemia de ___.", "baile", ["bailar", "bailes", "gente bailando"], ["risa", "hipo"]],
  ["Hacia 1914, en Estados Unidos hubo familias que mandaron por correo a sus ___.", "hijos", ["niños", "bebés", "bebes", "hijitos"], ["suegras", "vacas"]],
  ["Un cocodrilo no puede sacar ___.", "la lengua", ["lengua", "su lengua"], ["las uñas", "la cola del agua"]],
  ["El sonido de los velocirraptores de «Jurassic Park» es en parte de unas ___ apareándose.", "tortugas", ["tortuga"], ["focas", "gallinas"]],
  ["El logo de los bombones Chupa Chups lo diseñó ___.", "Salvador Dalí", ["dalí", "dali", "salvador dali"], ["una niña de seis años", "Walt Disney"]],
  ["El Viagra se descubrió buscando una pastilla para ___.", "el corazón", ["corazón", "corazon", "la presión", "la tensión"], ["la calvicie", "el mareo en barco"]],
  ["Los pulpos tienen tres ___.", "corazones", ["corazón", "corazon"], ["lenguas", "novias al año"]],
  ["Para el amor, el pez payaso puede cambiar de ___.", "sexo", ["género", "genero"], ["color", "océano"]],
  ["Unos científicos descubrieron que las vacas tienen ___.", "mejores amigas", ["amigas", "mejor amiga", "amigos", "mejores amigos"], ["acento", "pesadillas con toros"]],
  ["Las nutrias de mar duermen cogidas de ___ para no separarse.", "la mano", ["las manos", "manos", "la pata", "las patas"], ["la cola", "un alga con nudo"]],
];

// Garabato: lo que toca dibujar
const GARABATOS = [
  "un vampiro en el dentista", "una vaca en ascensor", "un pulpo peinándose", "la abuela en motocicleta", "un fantasma con guayabo", "un pollo escapando del asador", "un cactus dando abrazos",
  "una jirafa con dolor de garganta", "el papa bailando salsa", "un caracol con afán", "un gato jefe de oficina", "un pez con miedo al agua", "una pizza triste", "un dinosaurio tendiendo la cama",
  "una sirena en la piscina de niños", "un aguacate levantando pesas", "un policía persiguiendo una dona", "un burro en patines", "la Luna en pijama", "un robot llorando con una novela",
  "un perro paseando a su dueño", "un ladrón de medias", "una oveja contando personas", "un pirata sin barco", "el diablo con frío", "un elefante escondido", "un mimo en karaoke", "un taco enamorado",
  "un zombi vegetariano", "una selfi en un entierro", "un mosquito en dieta", "una bruja en el aeropuerto", "un oso pidiendo domicilio", "Papá Noel en la playa", "una gallina en el espacio",
  "un matrimonio de papas fritas", "un esqueleto en el gimnasio", "un extraterrestre haciendo fila", "un sapo besando un espejo", "una hormiga cargando la nevera", "un payaso en una entrevista de trabajo",
  "la suegra saliendo de una torta", "un caballo jugando ajedrez", "un vaso que toma personas", "una empanada en ataúd", "un tiburón en la tina", "el novio perdido en la boda", "un unicornio en el taller",
  "*una cita que salió mal", "*dos cactus enamorados", "*el amante en el clóset", "*una noche en el motel", "*un beso con ajo", "*una sirena en su luna de miel", "*un estriptis de verduras", "*Cupido borracho",
];

// ¿Quién es más…?: todos votan por alguien
const QUIENES = [
  "se quedaría dormido en su propia fiesta", "se perdería en un centro comercial", "le escribiría a su ex esta noche", "se comería algo caído al piso", "lloraría con un comercial", "sobreviviría menos en una isla desierta",
  "se gastaría la plata del arriendo en una fiesta", "llegaría tarde a su propio matrimonio", "terminaría en las noticias", "se haría famoso por una bobada", "convencería a un policía de no ponerle una multa",
  "contaría un secreto sin darse cuenta", "se metería a la casa equivocada", "adoptaría diez gatos", "hablaría con una planta", "terminaría cantando sin que se lo pidan", "se reiría en un entierro",
  "ganaría un concurso de comer", "olvidaría el cumpleaños de su mejor amigo", "se casaría en Las Vegas", "robaría un vaso de un bar", "creería cualquier noticia falsa", "se pelearía con una máquina de dulces",
  "se tatuaría el nombre de su pareja", "diría «el último y nos vamos» diez veces", "empezaría una secta sin querer", "se tomaría el trago equivocado", "se inventaría una enfermedad para no trabajar",
  "stalkearía hasta 2014", "mandaría un audio de siete minutos", "bailaría encima de una mesa", "sería el peor compañero de cuarto", "saldría a buscar comida a las cuatro de la mañana", "se enamoraría en un bus",
  "perdería el celular antes de medianoche", "se haría amigo del vigilante", "daría el mejor discurso borracho", "gritaría con una cucaracha", "apostaría y perdería el carro", "pondría apodos a todos",
  "*le daría un beso a alguien de esta sala", "*mandaría una foto que no debía", "*tendría una cita con dos personas el mismo día", "*volvería con su ex por una noche", "*ha dado el mejor beso", "*coquetearía para no pagar",
  "*se desnudaría por una apuesta", "*tiene el historial más sospechoso", "*se iría de aquí con el teléfono de un desconocido", "*ha besado a más gente", "*se metería con el jefe", "*haría el mejor baile sensual",
  "*guarda el secreto más picante", "*mentiría sobre con quién estuvo anoche", "*terminaría en un jacuzzi con extraños", "*ligaría en un velorio",
];

// El colado: [tipo, pregunta de todos, pregunta del colado]. Tipos: n número, p persona de la sala, t palabra corta
const COLADOS = [
  ["n", "¿Cuántas horas duermes un domingo?", "¿Cuántas horas al día miras el celular?"], ["n", "¿A qué edad diste tu primer beso?", "¿A qué edad te emborrachaste por primera vez?"],
  ["n", "Del 1 al 10, ¿qué tan bien bailas?", "Del 1 al 10, ¿qué tan bien cocinas?"], ["n", "¿Cuántos tragos aguantas antes de cantar?", "¿Cuántas empanadas te comes de una sentada?"],
  ["n", "¿Cuántos minutos te demoras en la ducha?", "¿Cuántos minutos te demoras en contestar un mensaje?"], ["n", "Del 1 al 10, ¿qué tan celosa persona eres?", "Del 1 al 10, ¿qué tan desordenado está tu cuarto?"],
  ["n", "¿A qué edad te gustaría casarte?", "¿A qué edad crees que uno ya es viejo?"], ["n", "¿Cuántos pares de zapatos tienes?", "¿Cuántos grupos de WhatsApp tienes silenciados?"],
  ["n", "Del 1 al 10, ¿qué tan buena persona eres?", "Del 1 al 10, ¿qué tan bueno eres para mentir?"], ["n", "¿Cuántos días aguantas sin redes sociales?", "¿Cuántos días aguantas sin lavarte el pelo?"],
  ["p", "¿Quién sería mejor presidente?", "¿Quién sería mejor ladrón de bancos?"], ["p", "¿A quién llamarías si caes en la cárcel?", "¿Con quién te irías de viaje un mes?"],
  ["p", "¿Quién de aquí canta peor?", "¿Quién de aquí maneja peor?"], ["p", "¿Quién aguantaría más en una isla desierta?", "¿Quién ganaría una pelea de almohadas?"],
  ["p", "¿A quién le prestarías plata?", "¿A quién le dejarías cuidar tu perro?"], ["p", "¿Quién se demora más arreglándose?", "¿Quién gasta más plata en bobadas?"],
  ["p", "¿Quién daría el peor consejo de amor?", "¿Quién se perdería con el mapa en la mano?"], ["p", "¿Quién sería el primero en morir en una película de terror?", "¿Quién se dormiría en el cine?"],
  ["t", "¿Qué te llevarías a una isla desierta?", "¿Qué es lo primero que salvarías en un incendio?"], ["t", "Di algo que huela mal", "Di algo que no te comerías nunca"],
  ["t", "Di algo que llevas a la playa", "Di algo que llevas a una finca"], ["t", "¿Qué comes cuando tienes guayabo?", "¿Qué comes cuando estás triste?"],
  ["t", "Di un animal que te dé miedo", "Di un animal que no quisieras tener en la casa"], ["t", "Di algo que haces a escondidas", "Di algo que haces cuando te aburres"],
  ["t", "¿Qué comprarías si te ganas la lotería?", "¿Qué le pedirías a un genio?"], ["t", "Di algo que se hace en la cama", "Di algo que se hace en el sofá"],
  ["t", "Di algo que siempre se te pierde", "Di algo que hay en tu bolso o en tus bolsillos"], ["t", "Di un famoso con el que saldrías", "Di un famoso al que invitarías a esta fiesta"],
  ["t", "Di algo que arruina una cita", "Di algo que arruina una fiesta"], ["t", "¿Cuál es tu mayor defecto?", "¿Qué es lo que más te critican?"],
  ["n", "*¿A cuántas personas has besado en una misma noche?", "*¿Cuántas veces has vuelto con un ex?"], ["n", "*Del 1 al 10, ¿qué tan bien besas?", "*Del 1 al 10, ¿qué tanto coqueteas cuando tomas?"],
  ["p", "*¿Quién de aquí besa mejor?", "*¿Quién de aquí coquetea más?"], ["p", "*¿Quién tiene más secretos picantes?", "*¿Quién sería el amante más dramático?"],
  ["t", "*Di una parte del cuerpo que te guste de alguien", "*Di una parte del cuerpo en la que te dé cosquillas"], ["t", "*Di algo que se dice al oído", "*Di algo que se dice borracho"],
];

// Rapidito: [pregunta, la buena, tres malas]
const TRIVIAS = [
  ["¿Cuántas patas tiene una araña?", "8", "6", "10", "12"], ["¿Cuál es el planeta más grande del sistema solar?", "Júpiter", "Saturno", "Neptuno", "Marte"], ["¿De qué país es el tequila?", "México", "España", "Cuba", "Perú"],
  ["¿De qué se hace el vino?", "Uvas", "Cebada", "Arroz", "Caña"], ["¿Cuál es la capital de Australia?", "Canberra", "Sídney", "Melbourne", "Perth"], ["¿Cuántos jugadores tiene en la cancha un equipo de fútbol?", "11", "9", "10", "12"],
  ["¿Quién pintó la Mona Lisa?", "Leonardo da Vinci", "Miguel Ángel", "Picasso", "Van Gogh"], ["¿Cuál es el océano más grande?", "Pacífico", "Atlántico", "Índico", "Ártico"], ["¿Qué gas respiran las plantas para hacer su alimento?", "Dióxido de carbono", "Oxígeno", "Helio", "Nitrógeno"],
  ["¿En qué ciudad queda la torre inclinada?", "Pisa", "Roma", "Venecia", "Milán"], ["¿Cuántas cuerdas tiene una guitarra clásica?", "6", "4", "5", "7"], ["¿Quién escribió «Cien años de soledad»?", "Gabriel García Márquez", "Mario Vargas Llosa", "Pablo Neruda", "Julio Cortázar"],
  ["¿Qué país ha ganado más Mundiales de fútbol masculino?", "Brasil", "Alemania", "Italia", "Argentina"], ["¿Cuál es el hueso más largo del cuerpo?", "El fémur", "La tibia", "El húmero", "La columna"], ["¿De qué fruta sale el guacamole?", "Aguacate", "Mango verde", "Guayaba", "Pepino"],
  ["¿Qué licor lleva un mojito?", "Ron", "Vodka", "Ginebra", "Tequila"], ["¿Con qué se hace el sake?", "Arroz", "Trigo", "Papa", "Uvas"], ["¿Cuál es el metal que es líquido a temperatura ambiente?", "Mercurio", "Plomo", "Aluminio", "Estaño"],
  ["¿Cuántos lados tiene un hexágono?", "6", "5", "7", "8"], ["¿Cuál es el animal terrestre más rápido?", "El guepardo", "El león", "El caballo", "La gacela"], ["¿En qué país están las pirámides de Guiza?", "Egipto", "México", "Sudán", "Irak"],
  ["¿Cuál es la capital de Canadá?", "Ottawa", "Toronto", "Montreal", "Vancouver"], ["¿Qué instrumento tocaba Jimi Hendrix?", "Guitarra", "Batería", "Piano", "Saxofón"], ["¿Cuántos minutos dura un partido de fútbol, sin descuentos?", "90", "80", "100", "120"],
  ["¿Qué cóctel lleva tequila, triple sec y limón?", "Margarita", "Piña colada", "Caipiriña", "Daiquirí"], ["¿Qué licor lleva la caipiriña?", "Cachaza", "Pisco", "Ron añejo", "Ginebra"], ["¿Cuál es el idioma oficial de Brasil?", "Portugués", "Español", "Brasileño", "Francés"],
  ["¿Cuántos corazones tiene un pulpo?", "3", "1", "2", "8"], ["¿Qué país tiene forma de bota?", "Italia", "Grecia", "Chile", "Noruega"], ["¿En qué año llegó el ser humano a la Luna?", "1969", "1959", "1975", "1981"],
  ["¿Cuál es el río más caudaloso del mundo?", "Amazonas", "Nilo", "Misisipi", "Congo"], ["¿Qué comen los koalas?", "Hojas de eucalipto", "Bambú", "Insectos", "Pescado"], ["¿Quién cantaba «Thriller»?", "Michael Jackson", "Prince", "Freddie Mercury", "Elvis Presley"],
  ["¿Cuántas cartas tiene una baraja inglesa sin comodines?", "52", "48", "50", "54"], ["¿Cuánto suman las caras opuestas de un dado?", "7", "6", "8", "9"], ["¿Cuál es la moneda de Japón?", "Yen", "Yuan", "Won", "Dólar"],
  ["¿Qué vitamina ayuda a producir el sol en la piel?", "Vitamina D", "Vitamina C", "Vitamina A", "Vitamina K"], ["¿De qué país es la pizza napolitana?", "Italia", "Francia", "Estados Unidos", "Grecia"], ["¿Cuál es el país más grande del mundo?", "Rusia", "Canadá", "China", "Brasil"],
  ["¿Qué animal es Dumbo?", "Un elefante", "Un ratón", "Un oso", "Un burro"], ["¿Qué superhéroe es Bruce Wayne?", "Batman", "Superman", "Iron Man", "Flash"], ["¿Quién vive en una piña debajo del mar?", "Bob Esponja", "Patricio", "Calamardo", "Nemo"],
  ["¿Qué cereal es la base de la mayoría de cervezas?", "Cebada", "Maíz", "Avena", "Arroz"], ["¿Cuántas teclas tiene un piano completo?", "88", "72", "80", "96"], ["¿Cuál es la capital de Turquía?", "Ankara", "Estambul", "Esmirna", "Atenas"],
  ["¿Qué planeta está más cerca del Sol?", "Mercurio", "Venus", "Marte", "Tierra"], ["¿Cuántas letras tiene el abecedario español?", "27", "26", "28", "29"],
  ["¿Qué cantante es conocida como «la loba»?", "Shakira", "Karol G", "Thalía", "Rosalía"], ["¿En qué deporte se usa la palabra «birdie»?", "Golf", "Bádminton", "Tenis", "Béisbol"],
];

// Secreto a voces: cada quien contesta sí o no sin que nadie sepa
const SECRETOS_VOCES = [
  "Me he hecho pis en una piscina", "He fingido estar enfermo para no ir a trabajar o a estudiar", "He revisado el celular de otra persona", "He llorado en un baño público", "He dicho «ya voy llegando» sin salir de la casa",
  "He vomitado en un carro ajeno", "He robado algo de un hotel", "He regalado un regalo que me habían dado", "Me he quedado dormido en una cita", "He llamado «mamá» a una profesora", "He mentido en esta partida",
  "He comido algo que saqué de la basura", "Me he caído en público y he fingido que no pasó nada", "He hablado mal de alguien de esta sala", "He usado la misma ropa interior dos días seguidos", "He mandado un mensaje a la persona equivocada",
  "He bailado a solas frente al espejo esta semana", "He dicho que leí un libro que no leí", "Le tengo miedo a algo ridículo", "He googleado mi propio nombre", "Me he colado en una fiesta", "He cantado en la ducha hoy",
  "He roto algo y he culpado a otro", "He dejado a alguien en visto a propósito esta semana", "He usado una cuenta de Netflix ajena durante años", "He probado comida de perro", "He tomado para tener valor", "He olvidado el nombre de alguien con quien hablaba",
  "*He soñado algo picante con alguien de esta sala", "*He besado a alguien y no recuerdo su nombre", "*He tenido una aventura en un carro", "*He mandado fotos subidas de tono", "*He salido con dos personas al mismo tiempo", "*He fingido en la cama",
  "*Me ha gustado la pareja de un amigo", "*Me han pillado en pleno acto", "*He vuelto con un ex solo por una noche", "*He tenido un amigo o amiga con derechos", "*He besado a alguien de esta sala", "*He pensado en alguien de esta sala esta semana, y no como amigo",
  "*He comprado algo en una tienda para adultos", "*He dicho «te amo» sin sentirlo", "*He usado una app de citas teniendo pareja", "*Me iría de aquí con alguien de esta sala",
];

// ¿Me conoces?: la persona escoge y los demás adivinan
const GUSTOS = [
  ["¿Qué prefiere {}?", "Playa", "Montaña", "Ciudad", "Quedarse en casa"], ["Si {} pudiera comer una sola cosa para siempre, sería…", "Pizza", "Arroz con pollo", "Sushi", "Hamburguesa"], ["¿Qué trago pide {} primero?", "Cerveza", "Ron", "Vino", "Agua, y nadie se da cuenta"],
  ["¿Qué hace {} cuando se le va la señal?", "Se desespera", "Aprovecha para dormir", "Sale a buscar wifi", "Ni se da cuenta"], ["¿Qué tipo de borracho es {}?", "De los que lloran", "De los que bailan", "De los que duermen", "De los que llaman al ex"],
  ["¿A qué le tiene más miedo {}?", "A los bichos", "A las alturas", "A hablar en público", "Al compromiso"], ["¿Qué superpoder escogería {}?", "Volar", "Ser invisible", "Leer la mente", "Teletransportarse"], ["¿Qué hace {} primero al despertar?", "Mirar el celular", "Tomar café", "Posponer la alarma", "Ir al baño"],
  ["Si {} encuentra una billetera con plata…", "La devuelve completa", "La devuelve sin la plata", "Invita una ronda", "Se hace el loco"], ["¿Qué haría {} con un día sin consecuencias?", "Renunciar", "Robar un banco", "Decir todo lo que piensa", "Comer sin parar"],
  ["¿Qué le molesta más a {}?", "La impuntualidad", "El ruido al masticar", "Que lo dejen en visto", "La gente intensa"], ["¿Qué animal sería {}?", "Un gato", "Un perro", "Un oso perezoso", "Un loro"], ["¿Cómo sería el matrimonio de {}?", "Enorme", "En la playa", "A escondidas", "No habría matrimonio"],
  ["¿Qué canción pone {} en una fiesta?", "Salsa o merengue", "Reguetón", "Rock", "Vallenato"], ["¿Qué hace {} con un problema?", "Lo enfrenta", "Lo duerme", "Se lo cuenta a todos", "Hace como si nada"], ["¿Cuál es la mentira que más dice {}?", "«Ya voy»", "«No me pasa nada»", "«Es el último»", "«Te pago mañana»"],
  ["¿Qué se llevaría {} de una casa en llamas?", "El celular", "La mascota", "La ropa", "El trago"], ["¿Qué trabajo haría gratis {}?", "Probar comida", "Viajar", "Hacer reír", "Ninguno, jamás"], ["Un domingo ideal para {} es…", "Dormir todo el día", "Almuerzo en familia", "Hacer deporte", "Seguir la fiesta"],
  ["¿Qué tan ordenado es el cuarto de {}?", "Impecable", "Normal", "Un desorden con sistema", "Zona de desastre"], ["¿Cómo reacciona {} si le gusta alguien?", "Se lo dice", "Se pone nervioso y se va", "Lo stalkea primero", "Le dice a todos menos a esa persona"], ["¿Qué película ve {} hoy?", "Terror", "Comedia", "Romántica", "Se duerme a los diez minutos"],
  ["¿Qué hace {} al final de la fiesta?", "Ayuda a limpiar", "Se va sin despedirse", "Pide comida", "Busca otra fiesta"], ["¿Qué pediría {} a un genio?", "Plata", "Amor", "Salud", "Más deseos"],
  ["*¿Qué es lo primero que mira {} de alguien?", "Los ojos", "La sonrisa", "Las manos", "Más abajo"], ["*¿Cómo prefiere {} un beso?", "Lento", "Con ganas", "Por sorpresa", "En el cuello"], ["*¿Dónde se arriesgaría {}?", "En un carro", "En la playa", "En la oficina", "En ningún lado, qué miedo"],
  ["*¿Qué conquista más a {}?", "Que le hagan reír", "Un buen perfume", "Que le cocinen", "Que le bailen"], ["*¿Qué haría {} si su ex le escribe hoy?", "Bloquear", "Responder en dos segundos", "Mostrarle a todos el mensaje", "Ir"], ["*¿Quién da el primer paso, {} o la otra persona?", "Siempre {}", "Nunca {}", "Solo con tragos", "Espera una señal del cielo"],
];

// Cosas que dice la pantalla mientras esperan
const APURES = ["Falta {}. Mírenlo todos, sin presión.", "Solo falta {}. ¿Está escribiendo un libro?", "Esperamos a {}. Tómense algo mientras.", "{}, el celular no muerde.", "Alguien despierte a {}."];
const LLEGADAS = ["Llegó {}. Ahora sí empezó la fiesta.", "{} entró por la puerta grande.", "Ya está {}. Escondan el trago caro.", "{} trajo hielo. O eso dice.", "Abran campo, llegó {}."];
