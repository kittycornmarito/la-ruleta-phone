// Tres formas más de jugar: El camino, El bus y Torneo. Usan la misma pantalla de «escoger» de modalidades.js
Object.assign(JUEGOS, {
  camino: { nombre: "El camino", ajustes: ["tablero", "modo", "baraja"], picante: true,
    como: "Escojan el tamaño del tablero, tiren el dado y avancen por el tablero. Cada casilla trae una carta, un minijuego o una sorpresa. Gana quien llegue primero a la meta." },
  bus: { nombre: "El bus", ajustes: [],
    como: "Son cuatro paradas y en cada una adivinas cómo es la carta que sigue. Si aciertas, avanzas; si fallas, tomas y le toca a otro. El último en bajarse pierde." },
  torneo: { nombre: "Torneo", ajustes: [],
    como: "Duelos de a dos con minijuegos del celular. El celular dice quién ganó: quien pierde toma 2 tragos y sale. El siguiente duelo empieza solo, hasta que quede uno. Si son dos, gana quien llegue primero a 3." },
});
{ const { minis, ...otros } = JUEGOS; delete JUEGOS.minis; Object.assign(JUEGOS, otros, { minis }); } // «Solo minijuegos» va de último

function cerrarJuego(titulo, premio) {
  estado.jugando = false;
  guardar();
  $("ganador").textContent = titulo;
  $("premio").textContent = premio;
  despedirTragos();
  $("podio").replaceChildren();
  ver("final", "bien");
  petalos(); melodia([523, 659, 784, 1047]);
}

/* ---------- El camino ---------- */
const CASILLAS = {
  salida: ["Salida"], meta: ["Meta", "", "corona"],
  buena: ["Buena", "Saca una carta de las buenas.", "corazon"], mala: ["Mala", "Saca una carta de las malas.", "corazonroto"],
  juego: ["Juego", "Minijuego en el celular.", "telefono"], agua: ["Agua", "Toma agua y descansa.", "gota"],
  atras: ["Atrás", "Retrocede 3 casillas.", "rebote"], todos: ["Todos", "Toman todos 1 trago.", "vasos"], doble: ["Otra vez", "Tira otra vez.", "dado"],
};
// Tamaños del tablero: nombre, columnas y filas
const TABLEROS = { corto: ["Corto", 5, 3], normal: ["Normal", 5, 5], largo: ["Largo", 6, 6], enorme: ["Enorme", 7, 7] };
// De ida y vuelta: las filas impares van al revés
const lugarDe = (i, cols) => { const f = Math.floor(i / cols), c = i % cols; return [f % 2 ? cols - 1 - c : c, f]; };
const pintarTableros = () => $("tableros").append(...Object.entries(TABLEROS).map(([clave, [nombre, cols, filas]]) => {
  const l = crear("label"), entrada = crear("input"), s = crear("span");
  Object.assign(entrada, { type: "radio", name: "tablero", value: clave });
  s.innerHTML = `<svg viewBox="0 0 70 70" aria-hidden="true">${rango(0, cols * filas - 1).map((i) => { const [c, f] = lugarDe(i, cols); return `<rect x="${35 + (c - cols / 2) * 10 + 1}" y="${35 + (f - filas / 2) * 10 + 1}" width="8" height="8" rx="1.5" style="--n:${i}"/>`; }).join("")}</svg><b>${nombre}</b>${cols * filas}<i class="oculto"> casillas</i>`;
  l.append(entrada, s);
  return l;
}));

function armarCamino() {
  const [, cols, filas] = TABLEROS[estado.tablero] || TABLEROS.normal, cuantas = cols * filas - 2;
  const receta = Object.entries({ buena: 6, mala: 6, juego: 4, agua: 2, atras: 2, todos: 2, doble: 1 });
  const monton = receta.flatMap(([t, n]) => Array(Math.floor((n * cuantas) / 23)).fill(t));
  for (let i = 0; monton.length < cuantas; i++) monton.push(["juego", "buena", "mala", "doble"][i % 4]);
  let medio;
  do medio = revolver(monton); while (medio.slice(0, 3).includes("atras"));
  estado.camino = { cols, casillas: ["salida", ...medio, "meta"], van: Object.fromEntries(estado.jugadores.map((j) => [j.nombre, 0])) };
}
const dibujitos = {}; // cada dibujo se entinta una sola vez
const dibujito = (nombre) => (dibujitos[nombre] ||= ficha(nombre)).cloneNode(true);

// Pinta el tablero una vez por turno. Las fichas van en una capa encima, para que caminen sin repintarlo
function pintarCamino(nuevo) {
  const { casillas, van, cols = 5 } = estado.camino, mesa = crear("div", null, `camino${nuevo ? " nace" : ""}`), turno = jugador().nombre;
  const filas = casillas.length / cols, capa = crear("div", null, "fichas");
  mesa.style.setProperty("--cols", cols);
  mesa.style.setProperty("--filas", filas);
  const cuadros = casillas.map((t, i) => {
    const c = crear("div", null, `casilla k-${t}`), [x, y] = lugarDe(i, cols), [nx, ny] = lugarDe(i + 1, cols);
    c.style.gridArea = `${y + 1} / ${x + 1}`;
    c.style.setProperty("--n", i);
    if (i < casillas.length - 1) c.classList.add(ny > y ? "va-abajo" : nx > x ? "va-derecha" : "va-izquierda");
    c.append(crear("small", t === "doble" && cols > 5 ? "Otra" : CASILLAS[t][0])); // en casillas chiquitas no cabe «Otra vez»
    if (CASILLAS[t][2]) c.append(dibujito(CASILLAS[t][2]));
    mesa.append(c);
    return c;
  });
  const fichas = estado.jugadores.map((j, k) => {
    const p = crear("b", null, j.nombre === turno ? "suyo" : ""), cara = caraDe(j.nombre, j.nombre === turno ? "risa" : "feliz");
    p.append(cara || j.nombre.slice(0, 2));
    if (cara) p.classList.add("con-cara"); else p.style.background = FAMILIAS[k % FAMILIAS.length].color;
    capa.append(p);
    return p;
  });
  mesa.append(capa);
  mesa.setAttribute("role", "img");
  // Pone cada ficha en su casilla. Las que cambian de sitio se deslizan, y la que camina salta
  const acomodar = (animar) => {
    const antes = fichas.map((f) => [f.offsetLeft, f.offsetTop]);
    estado.jugadores.forEach((j, k) => {
      const juntas = estado.jugadores.filter((o) => van[o.nombre] === van[j.nombre]), n = juntas.length, q = Math.ceil(Math.sqrt(n)), i = juntas.indexOf(j);
      const [x, y] = lugarDe(van[j.nombre], cols), paso = q > 1 ? Math.min(0.42, 0.56 / (q - 1)) : 0, renglones = Math.ceil(n / q);
      fichas[k].style.left = `${((x + 0.5 + ((i % q) - (Math.min(q, n) - 1) / 2) * paso) / cols) * 100}%`;
      fichas[k].style.top = `${((y + 0.58 + (Math.floor(i / q) - (renglones - 1) / 2) * Math.min(paso, 0.34)) / filas) * 100}%`;
    });
    mesa.setAttribute("aria-label", estado.jugadores.map((j) => `${j.nombre} en la casilla ${van[j.nombre]} de ${casillas.length - 1}`).join(". "));
    if (!animar || quieto) return;
    fichas.forEach((f, k) => {
      const dx = antes[k][0] - f.offsetLeft, dy = antes[k][1] - f.offsetTop;
      if (!dx && !dy) return;
      const salto = f.matches(".suyo") ? -f.offsetHeight * 0.8 : 0;
      f.animate([
        { transform: `translate(${dx}px, ${dy}px)`, easing: "cubic-bezier(.3,.7,.6,1)" },
        { transform: `translate(${dx / 2}px, ${dy / 2 + salto}px) scale(${salto ? 1.18 : 1})`, easing: "cubic-bezier(.4,0,.7,.4)" },
        { transform: "none" },
      ], { duration: 250 });
    });
  };
  return { mesa, cuadros, acomodar };
}

// Dado de verdad: un cubo que cae rodando sobre el tablero y muestra la cara que salió
const GIROS = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
function lanzarDado(mesa, n) {
  const capa = crear("div", null, "tiro"), brinco = crear("div", null, "brinco"), cubo = crear("div", null, "cubo"), sombra = crear("i", null, "sombra-dado");
  for (let k = 1; k <= 6; k++) {
    const cara = crear("div", null, `cara c${k}`);
    for (let p = 0; p < 9; p++) cara.append(crear("i", null, PINTAS[k].includes(p) ? "pinta" : ""));
    cubo.append(cara);
  }
  brinco.append(cubo);
  capa.append(sombra, brinco);
  mesa.append(capa);
  const [x, y] = GIROS[n], fin = `rotateX(${x}deg) rotateY(${y}deg)`, dura = quieto ? 0 : 1150;
  cubo.style.transform = fin;
  if (dura) {
    const lado = Math.random() < 0.5 ? -1 : 1;
    capa.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
    cubo.animate([{ transform: `rotateX(${x + 900}deg) rotateY(${y + lado * 720}deg)` }, { transform: fin }], { duration: dura, easing: "cubic-bezier(.16,.72,.3,1)" });
    const cae = "cubic-bezier(.5,0,.9,.6)", sube = "cubic-bezier(.1,.5,.5,1)";
    brinco.animate([
      { transform: `translate(${lado * 130}px, -210px)`, easing: cae }, { transform: `translate(${lado * 62}px, 0)`, offset: 0.32, easing: sube },
      { transform: `translate(${lado * 34}px, -74px)`, offset: 0.5, easing: cae }, { transform: `translate(${lado * 13}px, 0)`, offset: 0.68, easing: sube },
      { transform: `translate(${lado * 5}px, -20px)`, offset: 0.78, easing: cae }, { transform: "none", offset: 0.88 }, { transform: "none" },
    ], { duration: dura });
    sombra.animate([
      { transform: `translate(${lado * 130}px) scale(.4)`, opacity: 0 }, { transform: `translate(${lado * 62}px)`, opacity: 1, offset: 0.32 },
      { transform: `translate(${lado * 34}px) scale(.62)`, opacity: 0.5, offset: 0.5 }, { transform: `translate(${lado * 13}px)`, opacity: 1, offset: 0.68 }, { transform: "none" },
    ], { duration: dura });
    [0.32, 0.68, 0.88].forEach((p, i) => { pitar(190 - i * 25, 0.05, (dura * p) / 1000, 0.16 - i * 0.04, "triangle"); });
  }
  return pausa(dura + (quieto ? 500 : 420)).then(() => {
    if (quieto) return capa.remove();
    capa.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.7)" }], { duration: 170, easing: "ease-in", fill: "forwards" });
    return pausa(150).then(() => { setTimeout(() => capa.remove(), 60); });
  });
}
const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));

function turnoDeCamino() {
  const nuevo = !estado.camino;
  if (nuevo) armarCamino();
  guardar();
  const j = castigado = jugador(), { casillas, van } = estado.camino, juegoActual = estado.camino, meta = casillas.length - 1, faltan = meta - van[j.nombre];
  const b = amarillo("Tirar el dado", () => tirar()), { mesa, cuadros, acomodar } = pintarCamino(nuevo);
  pantallaEscoger(j === TODOS() ? "Tiren el dado" : `Le toca a ${j.nombre}`, `${faltan === 1 ? "Falta 1 casilla" : `Faltan ${faltan} casillas`} para la meta.`, [mesa, b]);
  mesa.classList.remove("t-revela"); // el tablero no se mueve al cambiar de turno, solo las fichas
  acomodar();
  const sigue = (texto, fn) => { rotulo(b, texto); b.disabled = false; b.onclick = fn; repetir(b, "t-asoma"); };
  // Si empiezan otra partida mientras la ficha camina, se detiene
  const sigueAqui = () => estado.camino === juegoActual && mesa.isConnected && !$("escoger").hidden;
  const caminar = async (pasos) => {
    for (let k = 0; k < Math.abs(pasos); k++) {
      if (!sigueAqui()) return false;
      van[j.nombre] += Math.sign(pasos);
      acomodar(true);
      await pausa(quieto ? 0 : 215);
      repetir(cuadros[van[j.nombre]], "pisada");
      pitar(420 + k * 40, 0.04);
      await pausa(quieto ? 0 : 55);
    }
    return sigueAqui();
  };
  const tirar = async () => {
    const n = 1 + Math.floor(Math.random() * 6);
    b.disabled = true;
    rotulo(b, "Rodando…");
    await lanzarDado(mesa, n);
    if (!sigueAqui()) return;
    vibrar(30);
    rotulo(b, `Salió ${n}`);
    $("escNota").textContent = `Salió ${n}.`;
    if (!await caminar(Math.min(n, meta - van[j.nombre]))) return;
    const t = casillas[van[j.nombre]], [nombre, que] = CASILLAS[t];
    repetir(cuadros[van[j.nombre]], "llegada");
    if (t === "meta") {
      vibrar([80, 50, 200]); petalos(); melodia([523, 659, 784]);
      $("escNota").textContent = "¡Llegó a la meta!";
      return sigue("Ver quién ganó", () => cerrarJuego(j === TODOS() ? "¡Llegaron!" : `Ganó ${j.nombre}`, j === TODOS() ? "Terminaron el camino." : `${j.nombre} inventa la última penitencia y elige quién la hace.`));
    }
    $("escNota").textContent = `${nombre}: ${que}`;
    if (t === "todos") estado.jugadores.forEach((o) => tomar(o.nombre, 1));
    if (t === "atras") { await pausa(quieto ? 0 : 450); if (await caminar(-3)) sigue(textoTurno(), siguienteTurno); return; }
    if (t === "doble") return sigue("Tirar otra vez", tirar);
    if (t === "buena" || t === "mala") return sigue("Sacar carta", () => entregar(j, t === "buena" ? "si" : "no", j === TODOS() ? "Saquen carta" : `Carta para ${j.nombre}`, textoTurno()));
    if (t === "juego") return sigue("Ver el minijuego", () => {
      const n = enRuedo().length, sirven = [...rango(139, 173), ...rango(197, 202)].filter((k) => { const c = CARTAS[`si${k}`]; return c.app && c.app !== "calientes" && (c.min || 0) <= Math.max(1, n); });
      // Si todos juegan picante, la mitad de las veces sale uno de los subidos de tono
      const pica = TOPES[estado.modo] && condiciones().picantes === undefined && Math.random() < 0.5;
      pedida = pica ? azar(JUEGOS_CALIENTES.filter((c) => GRADO[c.tipo] <= TOPES[estado.modo][1])) : { mazo: "si", tipo: "celular", n: azar(sirven) };
      entregar(j, "si", "Minijuego", textoTurno());
    });
    sigue(textoTurno(), siguienteTurno);
  };
}
const textoTurno = () => (enGrupo() ? `Sigue ${siguiente().nombre}` : "Seguir");

/* ---------- El bus ---------- */
const esRoja = (c) => /corazon|rombo/.test(Object.keys(PALOS)[Math.floor(c / 13)]);
function cartaBaraja(c, clase = "") {
  const el = crear("div", null, `cartica ${clase}${c != null && esRoja(c) ? " roja" : ""}`);
  el.innerHTML = c == null ? `<svg viewBox="-100 -100 200 200" aria-hidden="true">${SOL}</svg>` : `<b>${NUM[numeroDe(c)]}</b><svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="${PALOS[Object.keys(PALOS)[Math.floor(c / 13)]]}"/></svg>`;
  if (c == null) el.classList.add("tapada");
  return el;
}
const PARADAS = [
  { pregunta: "¿Roja o negra?", opciones: [["Roja", (c) => esRoja(c), "roja"], ["Negra", (c) => !esRoja(c), "no"]] },
  { pregunta: "¿Mayor o menor que la anterior?", opciones: [["Menor", (c, [a]) => numeroDe(c) < numeroDe(a), "no"], ["Mayor", (c, [a]) => numeroDe(c) > numeroDe(a), "si"]] },
  { pregunta: "¿Entre las dos o por fuera?", opciones: [["Entre las dos", (c, v) => entreDos(c, v), "si"], ["Por fuera", (c, v) => !entreDos(c, v), "no"]] },
  { pregunta: "¿De qué palo?", opciones: [["Corazones", "corazon", "roja"], ["Diamantes", "rombo", "roja"], ["Tréboles", "trebol", "no"], ["Picas", "pica", "no"]].map(([t, p, c]) => [t, (x) => Object.keys(PALOS)[Math.floor(x / 13)] === p, c]) },
];
const entreDos = (c, [a, b]) => { const [x, y, n] = [a, b, c].map(numeroDe); return n > Math.min(x, y) && n < Math.max(x, y); };
// Nunca sale un número repetido, y entre las dos primeras siempre queda espacio
const cartaDeBus = (tiene) => azar(rango(0, 51).filter((c) => !tiene.some((t) => numeroDe(t) === numeroDe(c)) && !(tiene.length === 1 && Math.abs(numeroDe(c) - numeroDe(tiene[0])) < 3)));

const enElBus = () => estado.jugadores.filter((j) => estado.bus[j.nombre].length < PARADAS.length);
function turnoDeBus() {
  estado.bus ||= Object.fromEntries(estado.jugadores.map((j) => [j.nombre, []]));
  while (estado.bus[jugador().nombre].length >= PARADAS.length) estado.turno++;
  guardar();
  const j = jugador(), tiene = estado.bus[j.nombre];
  const pintar = (nota, mala, recien) => {
    const fila = crear("div", null, "paradas"), n = tiene.length, abajo = crear("div", null, "respuestas");
    PARADAS.forEach((_, i) => fila.append(i === n && mala != null ? cartaBaraja(mala, "mala voltea") : cartaBaraja(tiene[i] ?? null, i === n ? "toca" : recien && i === n - 1 ? "voltea" : "")));
    const fin = mala != null || n === PARADAS.length;
    if (!fin) abajo.append(...PARADAS[n].opciones.map(([t, si, clase]) => boton(t, clase, () => {
      const c = cartaDeBus(tiene), bien = si(c, tiene);
      pitar(bien ? 620 : 160, 0.12); vibrar(bien ? 30 : 150);
      if (!bien) tomar(j.nombre, n < 2 ? 1 : 2);
      if (!bien) return pintar(`Fallaste: toma ${plural(n < 2 ? 1 : 2, "trago")}.`, c);
      tiene.push(c);
      guardar();
      pintar(tiene.length === PARADAS.length ? "¡Te bajaste del bus! Manda 3 tragos." : "¡Bien! Avanzas una parada.", null, true);
    })));
    const quedan = enElBus();
    const titulo = !fin ? PARADAS[n].pregunta : mala != null ? "No era" : "¡Libre!";
    pantallaEscoger(j === TODOS() ? "El bus" : fin ? j.nombre : `Le toca a ${j.nombre}`, nota, [fila, crear("p", titulo, "grito"), fin ? amarillo(
      quedan.length < (enGrupo() ? 2 : 1) ? "Terminar" : enGrupo() ? `Sigue ${proximo().nombre}` : "Otra carta", () => {
        if (enElBus().length >= (enGrupo() ? 2 : 1)) return siguienteTurno();
        const [ultimo] = enElBus();
        cerrarJuego("Se acabó el viaje", ultimo ? `${ultimo.nombre} fue la última persona en el bus: el grupo le pone la última penitencia.` : "Se bajaron todos.");
      }) : abajo,
    ...(enGrupo() ? [crear("p", `Siguen en el bus: ${lista(quedan.map((o) => o.nombre))}.`, "nota-bus")] : [])]);
  };
  const proximo = () => { for (let k = 1; ; k++) { const o = estado.jugadores[(estado.turno + k) % estado.jugadores.length]; if (estado.bus[o.nombre].length < PARADAS.length) return o; } };
  pintar(tiene.length ? `Vas en la parada ${tiene.length + 1} de ${PARADAS.length}.` : "Adivina cuatro cartas para bajarte.");
}

/* ---------- Torneo ---------- */
// Cómo se gana cada duelo. Todos terminan con alguien ganando: si empatan, se repite solo
const DUELOS = {
  reflejos: "Por turnos, toquen la pantalla apenas se ponga verde. Gana el más rápido.",
  diez: "Por turnos, paren el reloj en 10 segundos. Gana quien quede más cerca.",
  cuerda: "Cada uno toma un lado del celular y lo toca muy rápido. Gana quien se lleve el nudo.",
  memoria: "Repitan los colores en orden, por turnos. El primero que falle pierde.",
  topos: "Por turnos, 15 segundos para tocar botellas. El agua quita puntos. Gana quien haga más.",
  colores: "Por turnos, toquen el color de la tinta y no lo que dice la palabra. Gana el más rápido.",
  parejas: "Destapen de a dos fichas. Gana quien encuentre 3 parejas primero.",
  triqui: "Tres en línea, pero cada uno tiene solo 3 fichas: al poner la cuarta se borra la más vieja.",
  servir: "Por turnos, llenen el vaso y suelten justo en la línea. Gana quien quede más cerca.",
};
const DE_A_DOS = Object.keys(DUELOS);
const AUTOMATICO = 6; // segundos que se ve el resultado antes de pasar solo al siguiente duelo
const cartaDeApp = (app) => Object.values(CARTAS).find((c) => c.app === app);
let dueloVisto = "";

// Cuando se acaba una ronda, los que ganaron arman la otra. Quien quedó sin rival pasa derecho y la abre
function armarRonda(t) {
  if (t.vivos.length < 2) { t.vivos = [...t.vivos, ...revolver(t.pasan)]; t.pasan = []; }
}
function turnoDeTorneo() {
  estado.torneo ||= { vivos: revolver(estado.jugadores.map((j) => j.nombre)), pasan: [], app: null, marca: estado.jugadores.length === 2 ? {} : null };
  const t = estado.torneo;
  armarRonda(t);
  const de = (n) => t.marca[n] || 0, tragos = t.marca ? 1 : 2; // de a dos: al mejor de cinco
  if (t.vivos.length === 1) return cerrarJuego(`Ganó ${t.vivos[0]}`, `${t.vivos[0]} ganó el torneo: inventa la última penitencia y elige quién la hace.`);
  t.app ||= azar(DE_A_DOS);
  guardar();
  const [a, b] = t.vivos, siguen = [...t.vivos, ...t.pasan], c = cartaDeApp(t.app), clave = `${a}|${b}|${siguen.length}|${t.marca ? de(a) + de(b) : ""}`, nuevo = dueloVisto !== clave;
  dueloVisto = clave;
  const versus = crear("div", null, `versus${nuevo ? " llega" : ""}`), hoja = crear("div", null, "leer t-aparece");
  const lado = (n) => { const l = crear("b"); l.append(crear("span", n)); return l; };
  versus.append(lado(a), crear("i", "contra"), lado(b));
  hoja.append(crear("h2", c.titulo), crear("p", DUELOS[t.app]), crear("p", t.marca ? "Quien pierda toma 1 trago. Gana quien llegue a 3." : "Quien pierda toma 2 tragos y sale.", "pie-carta"));
  // Todos los del torneo: los del duelo resaltados y los que ya salieron, tachados
  const llave = crear("ul", null, "llave");
  llave.setAttribute("aria-label", "Quiénes siguen");
  estado.jugadores.forEach(({ nombre: n }) => llave.append(crear("li", n, n === a || n === b ? "juega" : siguen.includes(n) ? "" : "salio")));
  pantallaEscoger(t.marca ? `Duelo ${de(a) + de(b) + 1}` : siguen.length === 2 ? "La final" : "Duelo", t.marca ? `${a} lleva ${de(a)} y ${b} lleva ${de(b)}.` : siguen.length === 2 ? "Quien gane se lleva el torneo." : `Quedan ${siguen.length} en el torneo.`, [versus, hoja,
    amarillo("Jugar", () => abrirApp(t.app, c.titulo, [a, b], (...r) => acabarDuelo(...r))),
    enlace("Cambiar minijuego", () => { t.app = azar(DE_A_DOS.filter((x) => x !== t.app)); turnoDeTorneo(); }), llave]);
  versus.querySelectorAll("span").forEach((n) => encoger(n, 18));

  // gana: nombre, o null si empataron. textos: lo que hizo cada uno. ms: cuánto se deja ver el final del juego
  const acabarDuelo = (gana, textos = {}, ms = 1100) => {
    if (!gana) {
      return espera(() => {
        $("tablero").replaceChildren(marcador([a, b], textos), crear("p", "¡Empate!", "gritote"), aviso2("Se repite ya mismo"));
        pitar(300, 0.15);
        espera(() => abrirApp(t.app, c.titulo, [a, b], (...r) => acabarDuelo(...r)), 2000);
      }, ms);
    }
    const pierde = gana === a ? b : a;
    // Se guarda de una vez: si cierran la ventana o recargan, el resultado ya cuenta
    if (t.marca) t.marca[gana] = de(gana) + 1;
    if (!t.marca || de(gana) === 3) { t.pasan.push(gana); t.vivos.splice(0, 2); }
    t.app = azar(DE_A_DOS.filter((x) => x !== t.app));
    armarRonda(t);
    tomar(pierde, tragos);
    anotar(`${gana} le ganó a ${pierde}. ${pierde} toma ${plural(tragos, "trago")}`);
    guardar();
    alCerrar.push(() => turnoDeTorneo()); // al cerrarse la ventana ya está el siguiente duelo
    espera(() => mostrarGanador(gana, pierde, textos, t.vivos, tragos, t.marca && `${a} ${de(a)}, ${b} ${de(b)}`), ms);
  };
}
function mostrarGanador(gana, pierde, textos, [a, b], tragos, van) {
  const caja = $("tablero"), arriba = crear("div", null, "gano"), abajo = crear("div", null, "perdio"), vasos = crear("div", null, "castigo");
  arriba.append(ficha("corona"), crear("small", "Ganó"), crear("b", gana), crear("span", textos[gana] || ""));
  vasos.append(...Array.from({ length: tragos }, () => ficha("vaso")));
  const quien = crear("div");
  quien.append(crear("small", "Perdió"), crear("b", pierde), crear("span", textos[pierde] || ""));
  abajo.append(quien, vasos, crear("p", `Toma ${plural(tragos, "trago")}`));
  const sigue = amarillo(b ? "Siguiente duelo" : "Ver al campeón", () => $("hojaJuego").close());
  sigue.classList.add("se-llena");
  sigue.style.setProperty("--dura", `${AUTOMATICO}s`);
  caja.replaceChildren(arriba, abajo, crear("p", b ? van ? `Van: ${van}` : `Sigue ${a} contra ${b}` : `${gana} ganó el torneo`, "sigue-duelo"), sigue);
  caja.querySelectorAll(".gano > b, .perdio b").forEach((n) => encoger(n, 18));
  $("hojaJuego").scrollTop = 0;
  melodia([523, 659, 784]); vibrar([60, 40, 160]);
  petalos($("hojaJuego"));
  espera(() => $("hojaJuego").close(), AUTOMATICO * 1000);
}

Object.assign(TURNOS, { camino: turnoDeCamino, bus: turnoDeBus, torneo: turnoDeTorneo });
