// Formas de jugar. La ruleta y los minijuegos viven en juego.js; aquí están las que se juegan solo con cartas.
// ajustes: qué se pregunta al empezar. picante: si salen cartas picantes
const JUEGOS = {
  ruleta: { nombre: "Con la ruleta", ajustes: ["modo", "meta", "baraja"], picante: true, puntos: true,
    como: "Gira, di las palabras antes de que se acabe el tiempo y saca una carta." },
  mazo: { nombre: "Al mazo", ajustes: ["modo", "baraja"], picante: true,
    como: "En tu turno ves tres cartas, lees lo que hace cada una y usas la que quieras. Sin palabras ni puntos." },
  tres: { nombre: "Tres tapadas", ajustes: ["modo", "meta"], picante: true, puntos: true,
    como: "Hay tres cartas boca abajo. Destapa una sin saber qué es: si la cumples, ganas 1 punto." },
  mano: { nombre: "Mano secreta", ajustes: ["modo"], picante: true, puntos: true,
    como: "Cada uno tiene unas cartas que nadie más ve: de seis si son pocos a tres si son muchos. En tu turno te quedas una o se la mandas a alguien. Quien la cumple gana 1 punto; si no la cumple, el punto es de quien la mandó." },
  reyes: { nombre: "La copa del rey", ajustes: [],
    como: "El celular es la baraja: cada número tiene su regla. Pongan un vaso vacío en el centro; quien saque el cuarto rey se lo toma." },
  minis: { nombre: "Solo minijuegos", ajustes: ["baraja"],
    como: "Escojan un minijuego de la lista o jueguen al azar." },
};
const juego = () => JUEGOS[estado.juego];
const enMano = () => { const n = estado.jugadores.length; return n < 3 ? 6 : n < 5 ? 5 : n < 7 ? 4 : 3; }; // a más gente, menos cartas

const siguiente = () => estado.jugadores[(estado.turno + 1) % estado.jugadores.length];
const textoSigue = () => (enGrupo() ? `Sigue ${siguiente().nombre}` : "Otra carta");

// Muestra una carta. no: texto del segundo botón, para quien no la cumplió
function entregar(quien, mazo, titulo, si, no) {
  castigado = quien;
  $("deuda").hidden = true;
  $("carta").dataset.mazo = mazo;
  $("cartaQuien").textContent = titulo;
  ponerCara("cartaQuien", quien.nombre, mazo === "si" ? "risa" : "triste");
  $("btnNo").hidden = !no;
  ver("carta", mazo === "si" ? "bien" : "mal");
  rotular("btnSiguiente", si);
  if (no) rotular("btnNo", no);
  mostrarCarta();
}

/* ---------- Pantalla para escoger, la usan «Tres tapadas» y «Mano secreta» ---------- */
function pantallaEscoger(titulo, nota, contenido) {
  const nueva = !$("escoger").hidden && $("escTitulo").textContent !== titulo;
  $("escTitulo").textContent = titulo;
  if (!tele && titulo.includes(jugador().nombre)) ponerCara("escTitulo", jugador().nombre);
  $("escNota").textContent = nota;
  $("escCartas").replaceChildren(...contenido);
  ver("escoger", "mesa");
  encoger($("escTitulo"), 22);
  // En la misma pantalla no hay cambio de página: lo nuevo aparece por partes
  if (nueva && !contenido[0]?.matches(".paradas")) revelar(contenido);
}
// Tira con los colores del tipo de carta y su título
function tira({ mazo, tipo, n }, alTocar) {
  const t = TIPOS[tipo], b = crear("button", null, "tira");
  b.type = "button";
  t.colores.split(" ").forEach((color, i) => b.style.setProperty(`--c${i + 1}`, color));
  b.innerHTML = `<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FONDOS[tipo]}</svg>`;
  const letrero = crear("span");
  letrero.append(crear("small", t.nombre), crear("b", CARTAS[mazo + n].titulo));
  b.append(letrero);
  b.onclick = alTocar;
  return b;
}
// Lo que dice una carta, para leerla antes de usarla: su tira y el texto completo
function textoDeCarta(c, orden, siPasa) {
  const carta = CARTAS[c.mazo + c.n], hoja = crear("div", null, "leer"), arriba = tira(c), [quien, cuanto] = carta.pena || [];
  arriba.disabled = true;
  hoja.append(...pasosDe(carta, orden).map((p) => crear("p", p)));
  const costo = typeof cuanto === "number" ? plural(cuanto, "trago") : { dado: "lo que diga el dado", "dado x2": "el doble del dado" }[cuanto] || cuanto;
  const pie = NEGARSE_GRATIS.includes(c.tipo) ? siPasa : quien && `${quien}: ${costo}.`;
  if (pie) hoja.append(crear("p", pie, "pie-carta"));
  return [arriba, hoja];
}
function enlace(texto, fn) {
  const b = crear("button", texto, "plano");
  b.type = "button";
  b.onclick = fn;
  return b;
}
// Tres cartas para que «castigado» escoja: una buena, una mala y otra cualquiera, de tipos distintos.
// usar(carta) la gasta; las otras dos vuelven al mazo
function sacarTres(c) {
  const vistas = { si: [...estado.vistas.si], no: [...estado.vistas.no] }, tres = [];
  for (const mazo of ["si", "no", azar(["si", "no"])]) {
    const carta = sacarCarta(mazo, { ...c, evita: tres.map((o) => o.tipo) }, vistas[mazo]);
    tres.push({ ...carta, orden: enRuedo() });
  }
  const usar = (carta) => {
    const sobran = (m) => tres.filter((o) => o !== carta && o.mazo === m).map((o) => o.n);
    estado.vistas = { si: vistas.si.filter((n) => !sobran("si").includes(n)), no: vistas.no.filter((n) => !sobran("no").includes(n)) };
    pedida = carta;
    pitar(520, 0.08, 0, 0.12, "triangle");
  };
  return { tres: revolver(tres), usar };
}

/* ---------- Al mazo ---------- */
let volverAlMazo = null; // muestra otra vez las tres cartas de este turno
function turnoDeMazo() {
  const j = castigado = jugador(), { tres, usar } = sacarTres(condiciones());
  const leer = (c) => () => pantallaEscoger("Esto es lo que hace", "", [...textoDeCarta(c, c.orden, "Si alguien no quiere, nadie toma: escojan otra."),
    amarillo("Usar esta carta", () => {
      usar(c);
      entregar(j, c.mazo, j === TODOS() ? "La que escogieron" : `Carta para ${j.nombre}`, textoSigue());
    }), enlace("Ver las otras", volverAlMazo)]);
  volverAlMazo = () => pantallaEscoger(j === TODOS() ? "Escojan una" : `${j.nombre}, escoge una`, "Toca una carta para leer lo que hace antes de usarla.",
    [...tres.map((c) => tira(c, leer(c))), enlace("Cambiar las tres", turnoDeMazo)]);
  volverAlMazo();
}

/* ---------- Tres tapadas ---------- */
function turnoDeTres() {
  const j = castigado = jugador(), { tres, usar } = sacarTres({ ...condiciones(), sinMinis: true });
  const mesa = crear("div", null, "tapadas");
  mesa.append(...tres.map((carta, i) => {
    const b = crear("button", null, "dorso");
    b.type = "button";
    b.setAttribute("aria-label", `Carta tapada ${i + 1}`);
    b.innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${SOL}</svg>`;
    b.onclick = () => {
      usar(carta);
      entregar(j, carta.mazo, j === TODOS() ? "La que escogieron" : `Carta para ${j.nombre}`, "La hice: +1", NEGARSE_GRATIS.includes(carta.tipo) ? "Paso" : "No la hice");
    };
    return b;
  }));
  const puntos = estado.meta ? `${j.puntos} de ${estado.meta} puntos` : plural(j.puntos);
  pantallaEscoger(j === TODOS() ? "Escojan una" : `${j.nombre}, escoge una`, [estado.historial[0], `Tienes ${puntos}.`].filter(Boolean).join(". "), [mesa]);
}

/* ---------- Mano secreta ---------- */
let jugada = null; // { de, carta }: la carta que se está cumpliendo y quién la jugó
const sacarParaMano = (mazo, calor = avance()) => sacarCarta(mazo, { ...condiciones(), sinMinis: true, calor }, estado.vistas[mazo]);
const picante = (c) => !esTranquila(c.mazo, c.n);

function repartirManos() {
  estado.manos = {};
  estado.jugadores.forEach((j) => {
    castigado = j;
    estado.manos[j.nombre] = Array.from({ length: enMano() }, (_, i) => sacarParaMano(i % 2 ? "no" : "si", i / (enMano() - 1)));
  });
}
function turnoDeMano() {
  if (!estado.manos) repartirManos();
  const j = castigado = jugador(), mano = estado.manos[j.nombre];
  // Si alguien pidió «sin picante» a mitad de la partida, se le cambian las que ya no van
  if (condiciones().picantes === 0) mano.forEach((c, i) => { if (picante(c)) mano[i] = sacarParaMano(c.mazo); });
  guardar();
  const ver_ = amarillo(`Soy ${j.nombre}, ver mis cartas`, () => verMano(j, mano));
  pantallaEscoger(`Turno de ${j.nombre}`, [estado.historial[0], `${tele ? "" : "Pásenle el celular. "}Tiene ${plural(j.puntos)} y le ${mano.length === 1 ? "queda 1 carta" : `quedan ${mano.length} cartas`}.`].filter(Boolean).join(". "), [dorso(mano.length), ver_]);
  encoger(ver_.firstElementChild, 18);
}
function dorso(cuantas) {
  const el = crear("div", null, "abanico");
  el.setAttribute("aria-hidden", "true");
  for (let i = 0; i < cuantas; i++) {
    const c = crear("i");
    c.innerHTML = `<svg viewBox="-100 -100 200 200">${SOL}</svg>`;
    c.style.transform = `rotate(${(i - (cuantas - 1) / 2) * 13}deg)`;
    el.append(c);
  }
  return el;
}
function verMano(j, mano) {
  pantallaEscoger("Tus cartas", "Toca una para leerla. Nadie más la ve todavía.", mano.map((c) => tira(c, () => leerCarta(j, mano, c))));
  secreto = `${j.nombre} mira sus cartas`;
}
function leerCarta(j, mano, c) {
  const orden = enRuedo(), para = crear("div", null, "respuestas"), libre = NEGARSE_GRATIS.includes(c.tipo);
  const boton = (texto, quien, clase) => {
    const b = crear("button", texto, clase);
    b.type = "button";
    b.onclick = () => {
      jugada = { de: j, carta: c };
      pedida = c;
      const suya = quien === j;
      entregar(quien, c.mazo, suya ? `Carta de ${j.nombre}` : `${j.nombre} se la manda a ${quien.nombre}`,
        suya ? "La hice" : "La hizo", libre ? "Paso" : suya ? "No la hice" : "No la hizo");
    };
    return b;
  };
  const otros = estado.jugadores.filter((o) => o !== j && !(picante(c) && o.tranqui));
  para.append(boton("Me la quedo", j, otros.length > 4 || otros.length % 2 === 0 ? "si ancho" : "si"), ...otros.map((o) => boton(o.nombre, o)));
  para.classList.toggle("muchas", otros.length > 4);
  pantallaEscoger("¿Para quién?", "", [...textoDeCarta(c, orden, "Quien no quiera, pasa: nadie toma ni gana punto."), para, enlace("Ver las otras", () => verMano(j, mano))]);
  secreto = `${j.nombre} mira sus cartas`;
}

// Botones de abajo de la carta: ¿la cumplió o no?
function cerrarCarta(hecha) {
  // «Si no lo haces, 2 tragos»: si dicen que no la hizo, se anotan
  const [si, cuanto] = CARTAS[cartaActual.mazo + cartaActual.n]?.pena || [];
  if (!hecha && typeof cuanto === "number" && /^Si (no|te)\b/.test(si) && !NEGARSE_GRATIS.includes(cartaActual.tipo)) tomar(castigado.nombre, cuanto);
  if (["tres", "fuego"].includes(estado.juego)) {
    if (hecha) castigado.puntos++;
    anotar(hecha ? `${castigado.nombre} cumplió su carta: +1` : `${castigado.nombre} no ganó punto`);
  }
  if (estado.juego === "mano") {
    const { de, carta } = jugada, libre = NEGARSE_GRATIS.includes(carta.tipo);
    const gana = hecha ? castigado : libre || de === castigado ? null : de;
    if (gana) gana.puntos++;
    anotar(gana ? `${castigado.nombre} ${hecha ? "la cumplió" : "no la cumplió"}: +1 para ${gana.nombre}` : `${castigado.nombre} pasó y nadie ganó punto`);
    const mano = estado.manos[de.nombre];
    mano.splice(mano.indexOf(carta), 1);
    jugada = null;
  }
  siguienteTurno();
}

/* ---------- La copa del rey ---------- */
const REYES = [null,
  ["Cascada", "Todos toman sorbitos al mismo tiempo. Tú paras cuando quieras; cada uno puede parar cuando pare el de su derecha."],
  ["Para ti", "Escoge a alguien: toma 2 tragos."],
  ["Para mí", "Toma tú 1 trago."],
  ["Al piso", "Toquen el piso. El último toma 1 trago."],
  ["Pulgar", "Guárdala. Cuando quieras, pon el pulgar en la mesa sin decir nada: el último que lo ponga toma 1 trago."],
  ["Señalen", "Di «¿quién es más probable que…?». A la cuenta de tres todos señalan. El más señalado toma 1 trago."],
  ["Al cielo", "Levanten las manos. El último toma 1 trago."],
  ["Parcero", "Escoge a alguien: cada vez que tomes, también toma. Dura hasta que salga otro 8."],
  ["Rima", "Di una palabra. Por turnos, cada uno dice otra que rime. Quien falle toma 1 trago."],
  ["Categoría", ""],
  ["Yo nunca", "Di algo que nunca hayas hecho. Quien sí lo haya hecho toma 1 trago."],
  ["Preguntas", "Hazle una pregunta a alguien. Esa persona no responde: le pregunta a otro. Quien responda o se demore toma 1 trago."],
  ["Rey", ""],
];
// Con dos no hay a quién escoger
const REYES_DE_DOS = {
  2: ["Para ti", (x) => `${x} toma 2 tragos.`],
  6: ["Piedra, papel o tijera", (x) => `Juega contra ${x}. Quien pierda toma 1 trago.`],
  8: ["Parceros", () => "Cada vez que uno tome, el otro también. Dura hasta que salga otro 8."],
  12: ["Preguntas", (x) => `Hazle una pregunta a ${x}. No la responde: te hace otra. Quien responda o se demore toma 1 trago.`],
};
const numeroDe = (c) => (c % 13) + 1;
const reyesEn = (cartas) => cartas.filter((c) => numeroDe(c) === 13).length;

function turnoDeReyes() {
  estado.mazoReyes ||= revolver(rango(0, 51));
  guardar();
  const j = jugador(), van = 4 - reyesEn(estado.mazoReyes);
  $("reyTitulo").textContent = j === TODOS() ? "Saquen carta" : `Le toca a ${j.nombre}`;
  $("reyVan").textContent = `${van === 1 ? "Ha salido 1 rey" : van ? `Han salido ${van} reyes` : "No ha salido ningún rey"}. ${estado.mazoReyes.length === 1 ? "Queda 1 carta" : `Quedan ${estado.mazoReyes.length} cartas`}.`;
  $("reyCarta").className = "cartica tapada";
  $("reyCarta").innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${SOL}</svg>`;
  $("reyNombre").textContent = $("reyRegla").textContent = "";
  ver("reyes", "mesa");
  ponerCara("reyTitulo", j.nombre);
  encoger($("reyTitulo"), 22);
  rotular("btnRey", "Sacar carta");
  $("btnRey").onclick = destaparRey;
}
function destaparRey() {
  // La carta sale del mazo al pasar el turno: si recargan la página, sigue siendo la misma
  const carta = estado.mazoReyes.at(-1), n = numeroDe(carta), quedan = reyesEn(estado.mazoReyes);
  const palo = Object.keys(PALOS)[Math.floor(carta / 13)], ultimo = n === 13 && quedan === 1;
  $("reyCarta").className = `cartica entra${/corazon|rombo/.test(palo) ? " roja" : ""}`;
  $("reyCarta").innerHTML = `<b>${NUM[n]}</b><svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="${PALOS[palo]}"/></svg>`;
  const deDos = estado.jugadores.length === 2 && REYES_DE_DOS[n];
  $("reyNombre").textContent = ultimo ? "¡El cuarto rey!" : (deDos || REYES[n])[0];
  $("reyRegla").textContent = n === 10
    ? `${azar(FAMILIAS.flatMap((f) => f.categorias).filter((c) => c.nivel === 1 && !c.contiene)).nombre}. Por turnos, digan una sin repetir. Quien falle toma 1 trago.`
    : n === 13 ? (ultimo ? "El vaso del centro es tuyo. Si es mucho, repártelo con quien quiera ayudarte." : `Echa un poco de tu bebida en el vaso del centro. ${quedan === 2 ? "Falta 1 rey" : `Faltan ${quedan - 1} reyes`}.`)
    : deDos ? deDos[1](siguiente().nombre) : REYES[n][1];
  // En estas la carta dice quién toma
  if (n === 3) tomar(jugador().nombre, 1);
  if (n === 2 && deDos) tomar(siguiente().nombre, 2);
  pitar(520, 0.08, 0, 0.12, "triangle"); vibrar(ultimo ? [80, 50, 200] : 20);
  rotular("btnRey", ultimo ? "Terminar" : textoSigue());
  $("btnRey").onclick = () => {
    estado.mazoReyes.pop();
    ultimo ? terminarCopa() : siguienteTurno();
  };
}
function terminarCopa() {
  const j = jugador();
  cerrarJuego("Se acabó la copa", j === TODOS() ? "Salió el cuarto rey." : `${j.nombre} sacó el cuarto rey.`);
}

const TURNOS = { mazo: turnoDeMazo, tres: turnoDeTres, mano: turnoDeMano, reyes: turnoDeReyes, minis: () => turnoDeMinijuego() };
