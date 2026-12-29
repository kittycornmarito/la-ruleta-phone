// «Solo picante»: en cada turno escoges verdad, reto o carta, y todo es subido de tono. Va subiendo con la partida.
// Pasar siempre es gratis. Si alguien está «sin picante» no se le pregunta ni se le propone a nadie

// {} es la otra persona. Las que no lo llevan se hacen a solas
const RETOS_FUEGO = [
  "*Baila pegado con {} hasta que acabe el coro de una canción", "*Dile a {} al oído qué fue lo primero que te gustó", "*Dale a {} un masaje de hombros de 30 segundos, muy lento", "*Mira a {} a los ojos 20 segundos. Quien se ría, manda un beso volado", "*Haz una pasarela como si la sala fuera tuya", "*Lee el último mensaje que mandaste, con voz de telenovela caliente",
  "*Dale a {} un beso en la mano y sube hasta el codo", "*Enséñale a {} a mover la cadera, desde atrás", "*Di un piropo atrevido a cada persona de la sala", "*Susúrrale a {} tu canción más sensual, a capela", "*Dale de tomar a {} de tu propia mano, sin dejar de mirarse",
  "**Besa a {} en el cuello durante 10 segundos", "**Siéntate en las piernas de {} hasta tu próximo turno", "**Quítate una prenda despacio y dásela a guardar a {}", "**Pásale un hielo por la espalda a {}, sin afán", "**Dale a {} un beso de 10 segundos", "**Hazle a {} un baile de 30 segundos, sin tocar", "**Deja que {} te muerda el labio, suave",
  "**Finge tu mejor final, con sonido, mirando a {}", "**Dile a {} tres cosas que le harías si estuvieran solos", "**Con los ojos vendados, adivina por el olor del cuello quién es quién", "**Deja que {} te escriba una palabra con el dedo en la espalda. Si no la adivinas, le debes un beso", "**Muéstrale al grupo cómo besas, con el dorso de tu mano",
  "***Besa a {} contra la pared durante 20 segundos", "***Quítale una prenda a {}, sin usar las manos", "***Deja que {} te bese donde quiera, menos en la boca", "***Hazle a {} un baile en las piernas de una canción completa", "***Recorre a besos el camino que {} te dibuje con el dedo", "***Vete con {} a otro cuarto 3 minutos. Lo que pase allá no se cuenta",
  "***Quítate dos prendas mientras {} te mira", "***Bésate con {} hasta que el grupo cuente 30", "***Susúrrale a {} tu fantasía completa, con detalles", "***Quédate en ropa interior, o como te sientas bien, hasta tu próximo turno", "***Métete con {} debajo de una cobija durante 2 minutos", "***Deja que {} te vende los ojos y te sorprenda durante 30 segundos"];
const VERDADES_FUEGO = [
  "*¿A quién de aquí le darías un beso si nadie se enterara?", "*¿Qué es lo más atrevido que has hecho en una fiesta?", "*¿Qué te pones cuando quieres que pase algo?", "*¿Has fingido que algo te gustaba en un beso?", "*¿Qué parte del cuerpo de {} te distrae?", "*¿Cuál fue tu coqueteo más vergonzoso?",
  "**¿Qué es lo que más te prende y poca gente adivina?", "**¿Has pensado en alguien de aquí con las luces apagadas?", "**¿Cuál es el lugar más raro donde lo has hecho?", "**¿Qué palabra te gusta oír en la cama?", "**¿Qué fue lo último que buscaste a escondidas?", "**¿Mandas o te gusta que te manden?", "**¿Qué le harías a {} en un ascensor detenido?",
  "***¿Cuál es la fantasía que cumplirías hoy mismo?", "***¿Con quiénes de aquí armarías un trío?", "***Cuenta tu mejor vez, sin nombres y con detalles", "***¿Qué es lo más intenso que te han pedido y sí hiciste?", "***¿Qué te gustaría que {} te hiciera esta noche?", "***¿Qué no te has atrevido a pedir en la cama?", "***¿Dónde y cómo te gusta que te toquen?"];
JUEGOS.fuego = { nombre: "Solo picante", ajustes: ["modo", "meta"], picante: true, puntos: true, fuego: true,
  como: "En tu turno escoges verdad, reto o carta. Todo es subido de tono y va subiendo. Si cumples ganas 1 punto; pasar es gratis." };
{ const { ruleta, fuego, ...otros } = JUEGOS; Object.keys(JUEGOS).forEach((k) => delete JUEGOS[k]); Object.assign(JUEGOS, { ruleta, fuego }, otros); }

// Empieza tibio y acaba hirviendo. En «Muy caliente» arranca más arriba
function calorFuego() { const [de, a] = estado.modo === "muycaliente" ? [1.7, 3] : [1, 2.5]; return de + (a - de) * Math.min(1, avance() * 1.15); }
function fraseFuego(todas) {
  const quiere = calorFuego(), usadas = (estado.fuego ||= []), hay = todas.filter((t) => !usadas.includes(t)), de = hay.length ? hay : todas;
  if (!hay.length) estado.fuego = usadas.filter((t) => !todas.includes(t));
  const lejos = new Map(de.map((t) => [t, Math.abs(grado(t) - quiere) + Math.random() * 0.75])), va = de.reduce((a, b) => (lejos.get(b) < lejos.get(a) ? b : a));
  estado.fuego.push(va);
  return va;
}
const quienesFuego = () => estado.jugadores.filter((j) => !j.tranqui);

TURNOS.fuego = function turnoDeFuego() {
  const juegan = quienesFuego();
  if (juegan.length < MINIMO) return cerrarJuego("Hasta aquí llegó", "Queda muy poca gente jugando picante. Escojan otro modo y siguen.");
  while (jugador().tranqui) estado.turno++;
  guardar();
  const j = castigado = jugador(), va = calorFuego(), termo = crear("div", null, "termo"), tapas = crear("div", null, "puertas");
  termo.append(crear("i"), ...["Tibio", "Caliente", "Hirviendo"].map((t, i) => crear("span", t, va >= i + 0.6 ? "ya" : "")));
  termo.style.setProperty("--va", `${Math.round(((va - 0.4) / 2.6) * 100)}%`);
  const tapa = (dibujo, titulo, texto, clase, fn) => { const b = crear("button", null, `puerta ${clase}`); b.type = "button"; b.append(dibujito(dibujo), crear("b", titulo), crear("small", texto)); b.onclick = () => { pitar(520, 0.1, 0, 0.12, "triangle"); vibrar(20); fn(); }; return b; };
  tapas.append(
    tapa("pregunta", "Verdad", "Una pregunta", "t-verdad", () => prueba(j, "Verdad", [...VERDADES, ...VERDADES_FUEGO])),
    tapa("fuego", "Reto", "Hazlo, si quieres", "t-reto", () => prueba(j, "Reto", [...CANDELAS, ...RETOS_FUEGO])),
    tapa("naipes", "Carta", "La que salga", "t-carta", () => entregar(j, azar(["si", "no"]), `Carta para ${j.nombre}`, "La hice: +1", "Paso")));
  const puntos = estado.meta ? `${j.puntos} de ${estado.meta} puntos` : plural(j.puntos);
  pantallaEscoger(`${j.nombre}, ¿qué escoges?`, [estado.historial[0], `Tienes ${puntos}.`].filter(Boolean).join(". "), [termo, tapas]);
};

// Una verdad o un reto. Se puede cambiar la persona o la prueba cuantas veces quiera
function prueba(j, que, todas) {
  const otros = quienesFuego().filter((o) => o !== j);
  if (!otros.length || j.tranqui) return TURNOS.fuego(); // alguien pidió «sin picante» justo mientras se escogía
  let texto = fraseFuego(todas), con = azar(otros);
  const pinta = () => {
    const lleva = texto.includes("{}"), hoja = crear("div", null, "prueba leer"), caras = crear("div", null, "caras"), dos = crear("div", null, "respuestas");
    caras.append(...[j, lleva && con].filter(Boolean).map((o) => caraDe(o.nombre, que === "Verdad" ? "duda" : "picaro")).filter(Boolean));
    hoja.append(caras, crear("p", sinMarca(texto).replaceAll("{}", con.nombre)));
    dos.append(boton("Paso", "no", () => acabar(false)), boton(que === "Verdad" ? "La dije: +1" : "Lo hice: +1", "si", () => acabar(true)));
    const mas = crear("div", null, "cambios");
    mas.append(enlace(que === "Verdad" ? "Otra pregunta" : "Otro reto", () => { texto = fraseFuego(todas); con = azar(otros); pinta(); }));
    if (lleva && otros.length > 1) mas.append(enlace("Otra persona", () => { con = azar(otros.filter((o) => o !== con)); pinta(); }));
    pantallaEscoger(`${que} para ${j.nombre}`, lleva && que === "Reto" ? `Solo si ${con.nombre} también quiere. Nadie toma por pasar.` : "Si no quieres, pasa. Nadie toma por eso.", [hoja, dos, mas]);
    guardar();
  };
  const acabar = (hecho) => {
    if (hecho) j.puntos++;
    anotar(hecho ? `${j.nombre} ${que === "Verdad" ? "dijo la verdad" : "cumplió el reto"}: +1` : `${j.nombre} pasó`);
    siguienteTurno();
  };
  pinta();
}
