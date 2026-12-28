// Formas de jugar. La ruleta y los minijuegos viven en juego.js; aquí están las que se juegan solo con cartas.
// ajustes: qué se pregunta al empezar. picante: si salen cartas picantes. minimo: cuántos nombres hacen falta
const JUEGOS = {
  ruleta: { nombre: "Con la ruleta", ajustes: ["modo", "meta", "baraja"], picante: true, puntos: true,
    como: "Gira, di las palabras antes de que se acabe el tiempo y saca una carta." },
  mazo: { nombre: "Al mazo", ajustes: ["modo", "baraja"], picante: true,
    como: "Cada uno saca una carta, hace lo que dice y pasa el celular. Sin palabras ni puntos." },
  tres: { nombre: "Tres tapadas", ajustes: ["modo", "meta"], picante: true, puntos: true,
    como: "Hay tres cartas y solo se ve de qué tipo son. Escoge una: si la cumples, ganas 1 punto." },
  mano: { nombre: "Mano secreta", ajustes: ["modo"], picante: true, puntos: true, minimo: 2,
    como: "Cada uno tiene cuatro cartas que nadie más ve. En tu turno te quedas una o se la mandas a alguien. Quien la cumple gana 1 punto; si no la cumple, el punto es de quien la mandó." },
  reyes: { nombre: "La copa del rey", ajustes: [],
    como: "El celular es la baraja: cada número tiene su regla. Pongan un vaso vacío en el centro; quien saque el cuarto rey se lo toma." },
  minis: { nombre: "Solo minijuegos", ajustes: ["baraja"],
    como: "Escojan un minijuego de la lista o jueguen al azar." },
};
const juego = () => JUEGOS[estado.juego];
const EN_MANO = 4;

const siguiente = () => estado.jugadores[(estado.turno + 1) % estado.jugadores.length];
const textoSigue = () => (enGrupo() ? `Sigue ${siguiente().nombre}` : "Otra carta");

// Muestra una carta. no: texto del segundo botón, para quien no la cumplió
function entregar(quien, mazo, titulo, si, no) {
  castigado = quien;
  $("deuda").hidden = true;
  $("carta").dataset.mazo = mazo;
  $("cartaQuien").textContent = titulo;
  $("btnNo").hidden = !no;
  ver("carta", mazo === "si" ? "bien" : "mal");
  rotular("btnSiguiente", si);
  if (no) rotular("btnNo", no);
  mostrarCarta();
}

/* ---------- Al mazo ---------- */
function turnoDeMazo() {
  const j = jugador();
  entregar(j, azar(["si", "no"]), j === TODOS() ? "Saquen carta" : `Carta para ${j.nombre}`, textoSigue());
}

/* ---------- Pantalla para escoger, la usan «Tres tapadas» y «Mano secreta» ---------- */
function pantallaEscoger(titulo, nota, contenido) {
  $("escTitulo").textContent = titulo;
  $("escNota").textContent = nota;
  $("escCartas").replaceChildren(...contenido);
  ver("escoger", "mesa");
  encoger($("escTitulo"), 22);
}
// Tira con los colores del tipo de carta. Sin título es una carta tapada
function tira({ mazo, tipo, n }, tapada, alTocar) {
  const t = TIPOS[tipo], b = crear("button", null, tapada ? "tira tapada" : "tira");
  b.type = "button";
  t.colores.split(" ").forEach((color, i) => b.style.setProperty(`--c${i + 1}`, color));
  b.innerHTML = `<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FONDOS[tipo]}</svg>`;
  const letrero = crear("span");
  if (!tapada) letrero.append(crear("small", t.nombre));
  letrero.append(crear("b", tapada ? t.nombre : CARTAS[mazo + n].titulo));
  b.append(letrero);
  b.onclick = alTocar;
  return b;
}

/* ---------- Tres tapadas ---------- */
function turnoDeTres() {
  const j = castigado = jugador(), c = { ...condiciones(), sinMinis: true };
  const vistas = { si: [...estado.vistas.si], no: [...estado.vistas.no] }, tres = [];
  // Una buena, una mala y otra cualquiera, de tipos distintos para que haya qué escoger
  for (const mazo of ["si", "no", azar(["si", "no"])]) {
    let carta, intentos = 20;
    do {
      if (carta) vistas[mazo].splice(vistas[mazo].indexOf(carta.n), 1);
      if (intentos === 10) vistas[mazo] = []; // quedan muy pocas y son del mismo tipo: se baraja otra vez
      carta = sacarCarta(mazo, c, vistas[mazo]);
    } while (tres.some((o) => o.tipo === carta.tipo) && --intentos);
    tres.push(carta);
  }
  const escoger = (carta) => () => {
    // Las dos que no escogió vuelven al mazo
    tres.forEach((o) => { if (o !== carta) vistas[o.mazo] = vistas[o.mazo].filter((n) => n !== o.n); });
    estado.vistas = vistas;
    pedida = carta;
    pitar(520, 0.08, 0, 0.12, "triangle");
    entregar(j, carta.mazo, j === TODOS() ? "La que escogieron" : `Carta para ${j.nombre}`, "La hice: +1", NEGARSE_GRATIS.includes(carta.tipo) ? "Paso" : "No la hice");
  };
  const puntos = estado.meta ? `${j.puntos} de ${estado.meta} puntos` : plural(j.puntos);
  pantallaEscoger(j === TODOS() ? "Escojan una" : `${j.nombre}, escoge una`, [estado.historial[0], `Tienes ${puntos}.`].filter(Boolean).join(". "),
    revolver(tres).map((carta) => tira(carta, true, escoger(carta))));
}

/* ---------- Mano secreta ---------- */
let jugada = null; // { de, carta }: la carta que se está cumpliendo y quién la jugó
const sacarParaMano = (mazo) => sacarCarta(mazo, { ...condiciones(), sinMinis: true }, estado.vistas[mazo]);
const picante = (c) => !TRANQUILAS[c.mazo].includes(c.n);

function repartirManos() {
  estado.manos = {};
  estado.jugadores.forEach((j) => {
    castigado = j;
    estado.manos[j.nombre] = Array.from({ length: EN_MANO }, (_, i) => sacarParaMano(i % 2 ? "no" : "si"));
  });
}
function turnoDeMano() {
  if (!estado.manos) repartirManos();
  const j = castigado = jugador(), mano = estado.manos[j.nombre];
  // Si alguien pidió «sin picante» a mitad de la partida, se le cambian las que ya no van
  if (condiciones().picantes === 0) mano.forEach((c, i) => { if (picante(c)) mano[i] = sacarParaMano(c.mazo); });
  guardar();
  const ver_ = amarillo(`Soy ${j.nombre}, ver mis cartas`, () => verMano(j, mano));
  pantallaEscoger(`Turno de ${j.nombre}`, [estado.historial[0], `Pásenle el celular. Tiene ${plural(j.puntos)} y le ${mano.length === 1 ? "queda 1 carta" : `quedan ${mano.length} cartas`}.`].filter(Boolean).join(". "), [dorso(mano.length), ver_]);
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
  pantallaEscoger("Tus cartas", "Toca una para leerla. Nadie más la ve todavía.", mano.map((c) => tira(c, false, () => leerCarta(j, mano, c))));
}
function leerCarta(j, mano, c) {
  const carta = CARTAS[c.mazo + c.n], hoja = crear("div", null, "leer"), para = crear("div", null, "respuestas");
  hoja.append(...pasosDe(carta, enRuedo()).map((p) => crear("p", p)));
  const libre = NEGARSE_GRATIS.includes(c.tipo);
  hoja.append(crear("p", libre ? "Quien no quiera, pasa: nadie toma ni gana punto." : carta.pena ? `${carta.pena[0]}: ${typeof carta.pena[1] === "number" ? plural(carta.pena[1], "trago") : { dado: "lo que diga el dado", "dado x2": "el doble del dado" }[carta.pena[1]] || carta.pena[1]}.` : "Sin castigo escrito.", "pie-carta"));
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
  const volver = crear("button", "Ver las otras", "plano");
  volver.type = "button";
  volver.onclick = () => verMano(j, mano);
  const arriba = tira(c, false);
  arriba.disabled = true;
  pantallaEscoger("¿Para quién?", "", [arriba, hoja, para, volver]);
}

// Botones de abajo de la carta: ¿la cumplió o no?
function cerrarCarta(hecha) {
  if (estado.juego === "tres") {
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
  $("reyNombre").textContent = ultimo ? "¡El cuarto rey!" : REYES[n][0];
  $("reyRegla").textContent = n === 10
    ? `${azar(FAMILIAS.flatMap((f) => f.categorias).filter((c) => c.nivel === 1 && !c.contiene)).nombre}. Por turnos, digan una sin repetir. Quien falle toma 1 trago.`
    : n === 13 ? (ultimo ? "El vaso del centro es tuyo. Si es mucho, repártelo con quien quiera ayudarte." : `Echa un poco de tu bebida en el vaso del centro. ${quedan === 2 ? "Falta 1 rey" : `Faltan ${quedan - 1} reyes`}.`)
    : REYES[n][1];
  pitar(520, 0.08, 0, 0.12, "triangle"); vibrar(ultimo ? [80, 50, 200] : 20);
  rotular("btnRey", ultimo ? "Terminar" : textoSigue());
  $("btnRey").onclick = () => {
    estado.mazoReyes.pop();
    ultimo ? terminarCopa() : siguienteTurno();
  };
}
function terminarCopa() {
  const j = jugador();
  estado.jugando = false;
  guardar();
  $("ganador").textContent = "Se acabó la copa";
  $("premio").textContent = j === TODOS() ? "Salió el cuarto rey." : `${j.nombre} sacó el cuarto rey.`;
  $("podio").replaceChildren();
  ver("final", "bien");
  petalos(); melodia([523, 659, 784, 1047]);
}

const TURNOS = { mazo: turnoDeMazo, tres: turnoDeTres, mano: turnoDeMano, reyes: turnoDeReyes, minis: () => turnoDeMinijuego() };
