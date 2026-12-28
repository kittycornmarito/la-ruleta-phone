// Tres formas más de jugar: El camino, El bus y Torneo. Usan la misma pantalla de «escoger» de modalidades.js
Object.assign(JUEGOS, {
  camino: { nombre: "El camino", ajustes: ["modo", "baraja"], picante: true,
    como: "Tiren el dado y avancen por el tablero. Cada casilla trae una carta, un minijuego o una sorpresa. Gana quien llegue primero a la meta." },
  bus: { nombre: "El bus", ajustes: [],
    como: "Son cuatro paradas y en cada una adivinas cómo es la carta que sigue. Si aciertas, avanzas; si fallas, tomas y le toca a otro. El último en bajarse pierde." },
  torneo: { nombre: "Torneo", ajustes: [], minimo: 2,
    como: "Duelos de a dos con minijuegos del celular. Quien pierde toma 2 tragos y sale. Quien gana pasa a la siguiente ronda, hasta que quede uno." },
});
{ const { minis, ...otros } = JUEGOS; delete JUEGOS.minis; Object.assign(JUEGOS, otros, { minis }); } // «Solo minijuegos» va de último

function cerrarJuego(titulo, premio) {
  estado.jugando = false;
  guardar();
  $("ganador").textContent = titulo;
  $("premio").textContent = premio;
  $("podio").replaceChildren();
  ver("final", "bien");
  petalos(); melodia([523, 659, 784, 1047]);
}

/* ---------- El camino ---------- */
const CASILLAS = {
  salida: ["Salida"], meta: ["Meta"],
  buena: ["Buena", "Saca una carta de las buenas."], mala: ["Mala", "Saca una carta de las malas."],
  juego: ["Juego", "Minijuego en el celular."], agua: ["Agua", "Toma agua y descansa."],
  atras: ["Atrás", "Retrocede 3 casillas."], todos: ["Todos", "Toman todos 1 trago."], doble: ["Otra vez", "Tira otra vez."],
};
const META = 24;
function armarCamino() {
  const cuantas = { buena: 6, mala: 6, juego: 4, agua: 2, atras: 2, todos: 2, doble: 1 };
  const monton = Object.entries(cuantas).flatMap(([t, n]) => Array(n).fill(t));
  let medio;
  do medio = revolver(monton); while (medio.slice(0, 3).includes("atras"));
  estado.camino = { casillas: ["salida", ...medio, "meta"], van: Object.fromEntries(estado.jugadores.map((j) => [j.nombre, 0])) };
}
function pintarCamino() {
  const { casillas, van } = estado.camino, mesa = crear("div", null, "camino"), turno = jugador().nombre;
  casillas.forEach((t, i) => {
    const c = crear("div", null, `casilla k-${t}`), fila = Math.floor(i / 5), quienes = crear("div", null, "peones");
    // De ida y vuelta: las filas impares van al revés
    c.style.gridArea = `${fila + 1} / ${fila % 2 ? 5 - (i % 5) : (i % 5) + 1}`;
    estado.jugadores.forEach((j, k) => {
      if (van[j.nombre] !== i) return;
      const p = crear("b", j.nombre.slice(0, 2), j.nombre === turno ? "suyo" : "");
      p.style.background = FAMILIAS[k % FAMILIAS.length].color;
      p.style.color = contraste(FAMILIAS[k % FAMILIAS.length].color);
      quienes.append(p);
    });
    c.append(crear("small", CASILLAS[t][0]), quienes);
    mesa.append(c);
  });
  mesa.setAttribute("role", "img");
  mesa.setAttribute("aria-label", estado.jugadores.map((j) => `${j.nombre} en la casilla ${van[j.nombre]} de ${META}`).join(". "));
  return mesa;
}
function turnoDeCamino() {
  if (!estado.camino) armarCamino();
  guardar();
  const j = castigado = jugador(), { casillas, van } = estado.camino, juegoActual = estado.camino, faltan = META - van[j.nombre];
  const b = amarillo("Tirar el dado", () => tirar());
  const mostrar = (nota) => { $("escCartas").replaceChildren(pintarCamino(), b); $("escNota").textContent = nota; };
  pantallaEscoger(j === TODOS() ? "Tiren el dado" : `Le toca a ${j.nombre}`, "", []);
  mostrar(`${faltan === 1 ? "Falta 1 casilla" : `Faltan ${faltan} casillas`} para la meta.`);
  const sigue = (texto, fn) => { rotulo(b, texto); b.disabled = false; b.onclick = fn; };
  // Si empiezan otra partida mientras la ficha camina, se detiene
  const caminar = async (pasos) => {
    for (let k = 0; k < Math.abs(pasos); k++) {
      await new Promise((ok) => setTimeout(ok, quieto ? 0 : 230));
      if (estado.camino !== juegoActual || $("escoger").hidden) return false;
      van[j.nombre] += Math.sign(pasos);
      pitar(420 + k * 40, 0.04);
      mostrar($("escNota").textContent);
    }
    return true;
  };
  const tirar = async () => {
    const n = 1 + Math.floor(Math.random() * 6);
    b.disabled = true;
    rotulo(b, `Salió ${n}`);
    vibrar(30);
    $("escNota").textContent = `Salió ${n}.`;
    if (!await caminar(Math.min(n, META - van[j.nombre]))) return;
    const t = casillas[van[j.nombre]], [nombre, que] = CASILLAS[t];
    if (t === "meta") {
      vibrar([80, 50, 200]);
      return sigue("Ver quién ganó", () => cerrarJuego(j === TODOS() ? "¡Llegaron!" : `Ganó ${j.nombre}`, j === TODOS() ? "Terminaron el camino." : `${j.nombre} inventa la última penitencia y elige quién la hace.`));
    }
    $("escNota").textContent = `${nombre}: ${que}`;
    if (t === "atras") { if (await caminar(-3)) sigue(textoTurno(), siguienteTurno); return; }
    if (t === "doble") return sigue("Tirar otra vez", tirar);
    if (t === "buena" || t === "mala") return sigue("Sacar carta", () => entregar(j, t === "buena" ? "si" : "no", j === TODOS() ? "Saquen carta" : `Carta para ${j.nombre}`, textoTurno()));
    if (t === "juego") return sigue("Ver el minijuego", () => {
      const n = enRuedo().length, sirven = rango(139, 173).filter((k) => { const c = CARTAS[`si${k}`]; return c.app && c.app !== "calientes" && (c.min || 0) <= Math.max(1, n); });
      pedida = { mazo: "si", tipo: "celular", n: azar(sirven) };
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
const DE_A_DOS = ["reflejos", "diez", "cuerda", "memoria", "topos", "colores", "parejas", "triqui", "servir"];
const cartaDeApp = (app) => Object.values(CARTAS).find((c) => c.app === app);
function turnoDeTorneo() {
  estado.torneo ||= { vivos: revolver(estado.jugadores.map((j) => j.nombre)), pasan: [], app: null };
  const t = estado.torneo;
  if (t.vivos.length < 2) {
    // Se cerró la ronda. Quien quedó sin rival pasa derecho y abre la siguiente
    t.vivos = [...t.vivos, ...revolver(t.pasan)];
    t.pasan = [];
    if (t.vivos.length === 1) return cerrarJuego(`Ganó ${t.vivos[0]}`, `${t.vivos[0]} ganó el torneo: inventa la última penitencia y elige quién la hace.`);
  }
  t.app ||= azar(DE_A_DOS);
  guardar();
  const [a, b] = t.vivos, quedan = t.vivos.length + t.pasan.length, c = cartaDeApp(t.app);
  const gana = (quien, pierde) => () => {
    t.pasan.push(quien);
    t.vivos.splice(0, 2);
    t.app = azar(DE_A_DOS.filter((x) => x !== t.app));
    anotar(`${quien} le ganó a ${pierde}. ${pierde} toma 2 tragos`);
    turnoDeTorneo();
  };
  const hoja = crear("div", null, "leer"), quien = crear("div", null, "respuestas");
  hoja.append(crear("h2", c.titulo), ...pasosDe(c, [a, b]).map((p) => crear("p", p)));
  quien.append(crear("p", "¿Quién ganó? Si empatan, repitan.", "ancho"), boton(a, null, gana(a, b)), boton(b, null, gana(b, a)));
  pantallaEscoger(`${a} contra ${b}`, [estado.historial[0], quedan === 2 ? "Es la final." : `Quedan ${quedan} en el torneo.`].filter(Boolean).join(". "), [hoja,
    amarillo("Abrir el minijuego", () => abrirApp(t.app, c.titulo, [a, b])),
    enlace("Cambiar minijuego", () => { t.app = azar(DE_A_DOS.filter((x) => x !== t.app)); turnoDeTorneo(); }), quien]);
}

Object.assign(TURNOS, { camino: turnoDeCamino, bus: turnoDeBus, torneo: turnoDeTorneo });
