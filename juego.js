const $ = (id) => document.getElementById(id);
const CLAVE = "la-ruleta-v2";
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

let estado = { jugadores: [], turno: 0, modo: "completo", meta: 10, mesa: [], vistas: { si: [], no: [] }, historial: [], sonido: true, jugando: false, baraja: null, solo: false, juego: null, manos: null, mazoReyes: null, camino: null, bus: null, torneo: null, tablero: "normal", propias: [] };
try { estado = { ...estado, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch {}
// Partidas guardadas con la versión anterior, cuando las cartas eran imágenes
estado.mesa.forEach((c) => { c.mazo ||= c.src.startsWith("No") ? "no" : "si"; });
estado.juego ||= estado.solo ? "minis" : "ruleta"; // antes solo había esas dos
const guardar = () => { if (tele) return guardarTele(); if (mando) return; try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch {} };

let actual = null;        // { letra, categoria, tiempo }
let cambioUsado = false;
let girando = false;
let reloj = null;
let cartaActual = null;
let evento = null;        // null | "doble" | "duelo" | "papa"
let rival = null;
let castigado = null;     // de quién es la carta que se ve
let deudas = [];          // [jugador, palabras que le faltaron]: un trago por cada una

const jugador = () => estado.jugadores[estado.turno % estado.jugadores.length];

function crear(tag, texto, clase) {
  const el = document.createElement(tag);
  if (texto != null) el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}

/* ---------- Sonido (generado, sin archivos externos) ---------- */
let audio = null;
function pitar(frecuencia, duracion = 0.05, cuando = 0, volumen = 0.12, onda = "square") {
  if (!estado.sonido) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime + cuando;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = onda; o.frequency.value = frecuencia;
    g.gain.setValueAtTime(volumen, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + duracion);
  } catch {}
}
const melodia = (notas) => notas.forEach((n, i) => pitar(n, 0.22, i * 0.11, 0.14, "triangle"));
const vibrar = (p) => { if (estado.sonido) navigator.vibrate?.(p); };

/* ---------- Ruedas ---------- */
const TINTA = "#2a0d12", PAPEL = "#fff3dc";
const contraste = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 125 ? TINTA : "#ffffff";
};
const RUEDAS = {
  letra: { r: 196, r0: 156, letra: 29, dura: 3600, sentido: 1, textos: ALFABETO },
  categoria: { r: 152, r0: 62, letra: 16, alto: 121, dura: 3000, sentido: -1, textos: FAMILIAS.map((f) => f.nombre) },
  tiempo: { r: 62, r0: 12, letra: 23, alto: 42, dura: 2400, sentido: 1, textos: TIEMPOS.map(String) },
};
const punto = (radio, grados) => {
  const a = ((grados - 90) * Math.PI) / 180;
  return `${(radio * Math.cos(a)).toFixed(1)} ${(radio * Math.sin(a)).toFixed(1)}`;
};
const petalo = (g, r0, r, a) =>
  `M${punto(r0, g - a * 0.5)}C${punto(r0 + (r - r0) * 0.3, g - a)} ${punto(r * 0.8, g - a * 1.08)} ${punto(r * 0.93, g - a * 0.8)}` +
  `Q${punto(r * 1.02, g - a * 0.45)} ${punto(r, g)}Q${punto(r * 1.02, g + a * 0.45)} ${punto(r * 0.93, g + a * 0.8)}` +
  `C${punto(r * 0.8, g + a * 1.08)} ${punto(r0 + (r - r0) * 0.3, g + a)} ${punto(r0, g + a * 0.5)}Z`;

function dibujarRuedas() {
  // Tapa de cerveza: un pico por letra
  const paso = 360 / 26;
  let tapa = `M${punto(188, -paso / 2)}`;
  for (let i = 0; i < 26; i++) tapa += `Q${punto(208, i * paso)} ${punto(188, (i + 0.5) * paso)}`;
  const fondos = {
    letra: `<path d="${tapa}Z" fill="${PAPEL}"/><circle r="157" fill="${TINTA}"/>`,
    categoria: FAMILIAS.map((f, i) => `<path d="${petalo(i * 36, 50, 152, 17.4)}" fill="${f.color}"/>`).join(""),
    tiempo: `<circle r="62" fill="#ffd23f" stroke="${TINTA}" stroke-width="5"/><circle r="9" fill="${TINTA}"/>` +
      TIEMPOS.map((_, i) => `<path d="M${punto(16, i * 72 + 36)}L${punto(56, i * 72 + 36)}" stroke="${TINTA}" stroke-width="2.5" stroke-linecap="round"/>`).join(""),
  };
  for (const [nombre, rueda] of Object.entries(RUEDAS)) {
    const { r, r0, textos } = rueda;
    const letras = textos.map((texto, i) =>
      `<text transform="rotate(${(i * 360) / textos.length}) translate(0 ${-(rueda.alto || (r + r0) / 2)})" font-size="${rueda.letra}" fill="${nombre === "categoria" ? contraste(FAMILIAS[i].color) : TINTA}">${texto}</text>`);
    const caja = document.createElement("div");
    caja.innerHTML = `<svg class="rueda" viewBox="-200 -200 400 400" aria-hidden="true">${fondos[nombre]}${letras.join("")}</svg>`;
    rueda.el = caja.firstElementChild;
    rueda.giro = 0;
    $("ruedas").append(rueda.el);
  }
  $("florFondo").innerHTML = SOL;
}

const indiceDe = (nombre, t) =>
  nombre === "letra" ? ALFABETO.indexOf(t.letra) : nombre === "categoria" ? t.categoria.familia : TIEMPOS.indexOf(t.tiempo);

// Lleva la rueda exactamente al resultado ya sorteado
function girarRueda(nombre, resultado) {
  const rueda = RUEDAS[nombre];
  const paso = 360 / rueda.textos.length;
  const destino = -indiceDe(nombre, resultado) * paso + (Math.random() - 0.5) * paso * 0.6;
  const vueltas = 5 * 360 * rueda.sentido;
  const resto = (((destino - rueda.giro) % 360) + 360) % 360;
  rueda.giro += vueltas + (rueda.sentido > 0 ? resto : resto - 360);
  const dura = quieto ? 0 : rueda.dura;
  rueda.el.style.transition = `transform ${dura}ms cubic-bezier(.12,.7,.12,1)`;
  rueda.el.style.transform = `rotate(${rueda.giro}deg)`;
  // Se espera a que la rueda pare de verdad: en un celular lento la animación puede empezar tarde
  const parada = Promise.all(rueda.el.getAnimations().map((a) => a.finished)).catch(() => {});
  const tope = new Promise((ok) => setTimeout(ok, dura + 2500));
  return Promise.race([parada, tope]).then(() => { pitar(520, 0.12, 0, 0.14, "triangle"); vibrar(25); pintarCasilla(nombre); });
}

function tictac(dura) {
  if (quieto) return;
  const n = 30;
  for (let i = 0; i < n; i++) pitar(1100, 0.025, (dura / 1000) * (1 - Math.cbrt(1 - i / n)), 0.05);
}

function pintarCasilla(nombre) {
  const valor = !actual ? "?" : nombre === "categoria" ? actual.categoria.nombre : nombre === "tiempo" ? `${actual.tiempo} s` : actual.letra;
  const casilla = document.querySelector(`[data-rueda="${nombre}"] span`);
  casilla.textContent = valor;
  if (actual) repetir(casilla, "t-cae");
}

const enGrupo = () => estado.jugadores.length > 1;
const cuantas = () => MODOS[estado.modo].palabras[actual.categoria.nivel];
const valor = () => actual.categoria.nivel * (evento === "doble" ? 2 : 1);

function actualizarRuleta() {
  document.querySelectorAll("[data-rueda]").forEach((b) => { b.disabled = girando || !actual || cambioUsado || (evento === "papa" && b.dataset.rueda !== "categoria"); });
  $("btnGirar").disabled = $("btnPartida").disabled = girando;
  rotular("btnGirar", girando ? "Girando…" : actual ? "¡Ya!" : "Girar");
  $("ayuda").textContent = girando ? "" : !actual
    ? (jugador().fallos >= 2 && !evento ? "Llevas dos fallos: tendrás al menos 30 segundos." : tele ? "La ruleta se gira desde el celular." : "Desliza la rueda o toca Girar.")
    : (evento === "papa" ? "La letra y el tiempo no cuentan. " : `Di ${plural(cuantas(), "palabra")}. Vale ${plural(valor())}. `) + (cambioUsado ? "" : evento === "papa" ? "Cambia la categoría si quieres." : "Puedes cambiar una.");
}
const rotular = (id, texto) => { $(id).firstElementChild.textContent = texto; encoger($(id).firstElementChild, 18); };
// Achica la letra hasta que el texto quepa en una sola línea; si ni así cabe, usa dos
function encoger(el, minimo) {
  el.style.fontSize = ""; el.style.whiteSpace = "nowrap";
  let t = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth && t > minimo) el.style.fontSize = `${--t}px`;
  if (el.scrollWidth > el.clientWidth) el.style.whiteSpace = "";
}

async function girarTodo() {
  girando = true;
  const nueva = tirada(jugador().fallos >= 2, estado.modo);
  // En la papa caliente todos dicen varias palabras: hace falta una categoría fácil
  while (evento === "papa" && nueva.categoria.nivel > 1) Object.assign(nueva, tirada(false, estado.modo));
  actual = null;
  Object.keys(RUEDAS).forEach(pintarCasilla);
  actualizarRuleta();
  actual = nueva;
  tictac(RUEDAS.letra.dura);
  await Promise.all(Object.keys(RUEDAS).map((n) => girarRueda(n, nueva)));
  girando = false;
  actualizarRuleta();
}

async function cambiarUna(nombre) {
  if (girando || !actual || cambioUsado) return;
  girando = cambioUsado = true;
  const ayuda = jugador().fallos >= 2;
  const cambian = [nombre];
  if (nombre === "letra") actual.letra = elegirLetra(actual.categoria, actual.letra);
  if (nombre === "tiempo") actual.tiempo = elegirTiempo(actual.categoria, ayuda, actual.tiempo, estado.modo);
  if (nombre === "categoria") {
    const antes = actual.categoria;
    do actual.categoria = elegirCategoria(evento === "papa" ? null : actual.letra, antes);
    while (evento === "papa" && actual.categoria.nivel > 1);
    if (evento === "papa") { actual.letra = elegirLetra(actual.categoria); cambian.push("letra"); }
    // Si la nueva es más difícil, el tiempo sube hasta su mínimo
    const minimo = MODOS[estado.modo].minimo[actual.categoria.nivel];
    if (actual.tiempo < minimo) {
      actual.tiempo = minimo;
      cambian.push("tiempo");
    }
  }
  actualizarRuleta();
  tictac(RUEDAS[nombre].dura);
  await Promise.all(cambian.map((n) => girarRueda(n, actual)));
  girando = false;
  actualizarRuleta();
}

/* ---------- Pantallas ---------- */
const fase = (nombre) => {
  document.body.dataset.fase = nombre;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue("--fondo").trim();
};
function ver(vista, nombreFase) {
  secreto = null;
  ["inicio", "ruleta", "reto", "escoger", "reyes", "carta", "final"].forEach((v) => { $(v).hidden = v !== vista; });
  $("pie").hidden = !["ruleta", "escoger", "reyes", "carta"].includes(vista);
  // Sin puntos, esa hoja solo sirve para cambiar quién juega con picante
  $("btnVerMesa").hidden = ["reyes", "bus", "torneo"].includes(estado.juego);
  $("btnPuntos").hidden = !juego().puntos && (!juego().picante || !!TODOS());
  $("btnPuntos").textContent = $("t2").textContent = juego().puntos ? "Puntos" : "Picante";
  fase(nombreFase);
  scrollTo(0, 0);
}

// Una de cada cuatro rondas es especial, nunca dos seguidas ni en el primer turno
function sortearEvento() {
  if (evento || !estado.turno || Math.random() > 0.33) return null;
  return azar(enGrupo() ? ["doble", "duelo", "papa"] : ["doble"]);
}

function nuevoTurno() {
  $("btnNo").hidden = true;
  if (estado.juego !== "ruleta") {
    evento = rival = actual = null; deudas = [];
    pintarMesa();
    return TURNOS[estado.juego]();
  }
  evento = sortearEvento();
  rival = evento === "duelo" ? azar(estado.jugadores.filter((j) => j !== jugador())) : null;
  actual = null; cambioUsado = false; cartaActual = null; deudas = [];
  Object.keys(RUEDAS).forEach(pintarCasilla);
  $("turno").textContent = jugador().nombre;
  ponerCara("turno", jugador().nombre);
  $("marcador").textContent = estado.meta ? `${jugador().puntos} de ${estado.meta} puntos` : plural(jugador().puntos);
  $("evento").hidden = !evento;
  $("evento").textContent = { doble: "Esta vale doble", duelo: `Duelo contra ${rival?.nombre}`, papa: "Papa caliente: juegan todos" }[evento] || "";
  ver("ruleta", "mesa");
  actualizarRuleta();
  pintarMesa();
}

// Cuenta atrás. Si es secreta no se ve cuánto falta, solo se oye cada vez más rápido
function contar(segundos, alFinal, secreto = false) {
  const total = segundos * 1000, fin = Date.now() + total;
  let ultimo = null, proximoTic = 0;
  $("segundos").className = "segundos";
  $("mecha").hidden = $("segundos").hidden = secreto;
  const tic = () => {
    const falta = Math.max(0, fin - Date.now()), s = Math.ceil(falta / 1000);
    if (secreto && falta && Date.now() >= proximoTic) {
      pitar(700, 0.05);
      proximoTic = Date.now() + 200 + 800 * (falta / total);
    }
    $("barra").style.transform = `scaleX(${falta / total})`;
    if (s === ultimo) return;
    ultimo = s;
    // Los últimos segundos saltan; antes el número cambia sin distraer
    if (s <= 5 && !secreto) ponerNumero($("segundos"), s); else { $("segundos").textContent = s; $("segundos").dataset.valor = s; }
    if (s === 5 && !secreto) fase("urgente");
    if (s > 0 && s <= 5 && !secreto) { pitar(880, 0.08); vibrar(40); }
    if (s === 0) {
      clearInterval(reloj);
      melodia([330, 262, 196]); vibrar([120, 80, 200]);
      alFinal();
    }
  };
  clearInterval(reloj);
  reloj = setInterval(tic, 100);
  tic();
  ajustarLetra();
}
function frase(texto) {
  $("segundos").hidden = false;
  $("segundos").className = "segundos frase";
  $("segundos").textContent = texto;
  ajustarLetra();
}

// Encoge la letra gigante hasta que quepa todo encima de los botones
function ajustarLetra() {
  const letra = $("retoLetra"), arriba = $("retoArriba");
  const titulo = $("retoCategoria");
  letra.style.fontSize = titulo.style.fontSize = "";
  const sobra = arriba.scrollHeight - arriba.clientHeight;
  if (sobra > 0) letra.style.fontSize = `${Math.max(44, parseFloat(getComputedStyle(letra).fontSize) - (sobra + 2) / 0.82)}px`;
  // Si la letra ya no puede bajar más, se achica también la categoría
  for (let t = parseFloat(getComputedStyle(titulo).fontSize); arriba.scrollHeight > arriba.clientHeight && t > 22;) titulo.style.fontSize = `${t -= 2}px`;
}
addEventListener("resize", () => { if (!$("reto").hidden) ajustarLetra(); });

// opciones: [texto, acción, clase], o solo un texto para poner una pregunta entre los botones
function responder(opciones) {
  $("respuestas").replaceChildren(...opciones.map((opcion) => {
    if (typeof opcion === "string") return crear("p", opcion, "ancho");
    const [texto, accion, clase] = opcion;
    const b = crear("button", texto, clase);
    b.type = "button";
    b.onclick = accion;
    return b;
  }));
  $("respuestas").classList.remove("cuenta");
  $("respuestas").classList.toggle("muchas", opciones.length > 5);
  ajustarLetra();
}

// Pregunta cuántas palabras se dijeron: de 0 a n - 1, y "todas" si se pide
function preguntarCuantas(n, accion, todas) {
  if (n === 1 && todas) return responder([["No la dijo", () => accion(0), "no"], ["¡La dijo!", todas, "si"]]);
  if (n === 1) return accion(0);
  responder([...(todas ? [[`¡Dijo las ${n}!`, todas, "si ancho"], "¿No? ¿Cuántas dijo?"] : []),
    ...Array.from({ length: n }, (_, i) => [String(i), () => accion(i), "no num"])]);
  $("respuestas").classList.remove("muchas");
  $("respuestas").style.setProperty("--n", n);
  $("respuestas").classList.add("cuenta");
  ajustarLetra();
}
const nombreY = (p, uno, varios) => p === TODOS() ? varios : `${p.nombre} ${uno}`;
const textoDeuda = ([p, n]) => `${n === 1 ? "Faltó" : "Faltaron"} ${n}: ${nombreY(p, "toma", "tomen")} ${plural(n, "trago")}`;

function empezarReto() {
  const { categoria, letra, tiempo } = actual;
  const papa = evento === "papa", j = jugador(), n = cuantas();
  $("reto").classList.toggle("papa", papa);
  $("retoCategoria").textContent = categoria.nombre;
  $("retoLetra").hidden = papa;
  $("retoLetra").textContent = letra;
  ver("reto", "reto");
  if (papa) {
    $("retoQuien").textContent = `Empieza ${j.nombre}`;
    $("retoModo").textContent = `Di una y ${tele ? "sigue el de al lado" : "pasa el celular"}. No se puede repetir. Cuando explote, ${tele ? "toquen a quien le tocaba" : "toca quién lo tenía"}.`;
    responder([]);
    contar(20 + Math.random() * 25, () => {
      fase("urgente");
      frase("¡Explotó! ¿Quién lo tenía?");
      responder(estado.jugadores.map((p) => [p.nombre, () => {
        estado.jugadores.forEach((o) => { if (o !== p) o.puntos++; });
        deudas = [[p, 1]];
        anotar(`A ${p.nombre} le explotó la papa caliente`);
        irACarta(p, false);
      }]));
    }, true);
    return;
  }
  const conLetra = categoria.contiene ? `lleva la ${letra}` : `empieza por ${letra}`;
  $("retoModo").textContent = (n === 1 ? `Di 1 palabra que ${categoria.contiene ? `lleve la ${letra}` : `empiece por ${letra}`}.`
    : `Di ${n} palabras. La primera ${conLetra}; las demás, por la que quieras.`) +
    (evento === "duelo" ? " Gana quien las diga primero; el otro toma las que le falten." : " Cada una que falte es un trago.");
  if (evento === "duelo") {
    $("retoQuien").textContent = `${j.nombre} contra ${rival.nombre}`;
    const gana = (p, otro) => () => {
      preguntarA(otro, () => {
        p.puntos += valor();
        anotar(`${p.nombre} le ganó el duelo a ${otro.nombre}, +${valor()}`);
        irACarta(otro, false);
      });
    };
    // El que no terminó toma por las palabras que le faltaron
    const preguntarA = (p, luego) => {
      clearInterval(reloj);
      fase("reto");
      frase(`¿Cuántas dijo ${p.nombre}?`);
      preguntarCuantas(n, (dichas) => { deudas.push([p, n - dichas]); luego(); });
    };
    responder([[`Ganó ${j.nombre}`, gana(j, rival)], [`Ganó ${rival.nombre}`, gana(rival, j)],
      ["Ninguno", () => preguntarA(j, () => preguntarA(rival, () => {
        anotar(`${j.nombre} y ${rival.nombre} empataron el duelo`);
        irACarta(j, false);
      })), "no ancho"]]);
  } else {
    $("retoQuien").textContent = `Te toca, ${j.nombre}`;
    preguntarCuantas(n, fallo, acierto);
  }
  contar(tiempo, () => frase("¡Se acabó el tiempo!"));
}

function acierto() {
  const j = jugador();
  j.puntos += valor(); j.fallos = 0;
  anotar(`${j.nombre} acertó ${actual.categoria.nombre} con ${actual.letra}, +${valor()}`);
  irACarta(j, true);
}
function fallo(dichas) {
  const j = jugador(), n = cuantas();
  j.fallos++;
  deudas = [[j, n - dichas]];
  anotar(`${j.nombre} dijo ${dichas} de ${n} en ${actual.categoria.nombre}: ${plural(n - dichas, "trago")}`);
  if (!enGrupo()) return irACarta(j, false);
  // Robo: los demás tienen 8 segundos
  fase("reto");
  $("retoQuien").textContent = "¿Quién se la roba?";
  $("retoModo").textContent = `${textoDeuda(deudas[0])} El primero que diga una de las que faltaron gana 1 punto.`;
  responder([...estado.jugadores.filter((p) => p !== j).map((p) => [p.nombre, () => {
    p.puntos++;
    anotar(`${p.nombre} se robó el punto`);
    irACarta(j, false);
  }]), ["Nadie", () => irACarta(j, false), "no ancho"]]);
  contar(8, () => frase("Nadie más llega"));
}

function anotar(texto) {
  estado.historial.unshift(texto);
  estado.historial.length = Math.min(estado.historial.length, 20);
}

function irACarta(quien, buena) {
  clearInterval(reloj);
  castigado = quien;
  deudas.forEach(([p, n]) => tomar(p.nombre, n));
  if (buena) { melodia([523, 659, 784]); petalos(); } else melodia([262, 220]);
  $("carta").dataset.mazo = buena ? "si" : "no";
  $("cartaQuien").textContent = quien === TODOS() ? "Saquen carta" : `Carta para ${quien.nombre}`;
  ponerCara("cartaQuien", quien.nombre, buena ? "risa" : "triste");
  $("deuda").hidden = !deudas.length;
  $("deuda").replaceChildren(...deudas.map((d) => crear("span", textoDeuda(d))));
  rotular("btnSiguiente", ganadorSiTermina() ? "Ver quién ganó" : enGrupo() ? textoSigue() : "Otra ronda");
  ver("carta", buena ? "bien" : "mal");
  mostrarCarta();
}
const TODOS = () => estado.jugadores.find((j) => j.nombre === "Todos");

// La partida acaba al cerrar la vuelta, para que todos jueguen los mismos turnos. Si hay empate, sigue
function ganadorSiTermina() {
  if (estado.juego === "mano") {
    return Object.values(estado.manos).some((m) => m.length) ? null : [...estado.jugadores].sort((x, y) => y.puntos - x.puntos)[0];
  }
  if (!juego().puntos || !estado.meta || (estado.turno + 1) % estado.jugadores.length) return null;
  const [a, b] = [...estado.jugadores].sort((x, y) => y.puntos - x.puntos);
  return a.puntos >= estado.meta && a.puntos !== b?.puntos ? a : null;
}

function terminar(ganador) {
  estado.jugando = false;
  guardar();
  // En «Mano secreta» se juega hasta acabar las cartas y puede haber empate
  const primeros = estado.jugadores.filter((j) => j.puntos === ganador.puntos).map((j) => j.nombre), empate = primeros.length > 1;
  $("ganador").textContent = !enGrupo() ? "¡Llegaron!" : empate ? "Empate" : `Ganó ${ganador.nombre}`;
  $("premio").textContent = empate ? `${lista(primeros)} hicieron ${plural(ganador.puntos)}. Inventan juntos la última penitencia.` : enGrupo() ? `${ganador.nombre} inventa la última penitencia y elige quién la hace.` : `Hicieron ${plural(ganador.puntos)}.`;
  pintarPuntos();
  despedirTragos();
  ver("final", "bien");
  petalos(); melodia([523, 659, 784, 1047]);
}

function despedirTragos() {
  const t = cuentaTragos();
  $("finTragos").textContent = t ? `Tragos de esta noche: ${t}. Tomen agua.` : "";
}

function reiniciar() {
  Object.assign(estado, { turno: 0, mesa: [], vistas: { si: [], no: [] }, historial: [], manos: null, mazoReyes: null, camino: null, bus: null, torneo: null, clima: 0, fuego: null });
  estado.jugadores.forEach((j) => { j.puntos = j.fallos = 0; });
  evento = null;
}
function volverAlInicio() {
  reiniciar();
  estado.jugando = false;
  estado.jugadores = estado.jugadores.filter((j) => j !== TODOS());
  guardar();
  ver("inicio", "mesa");
  armar(estado.juego); // al menú, con lo que ya habían puesto
}

// Lo que cuesta la carta: vasitos, dado o una frase
function pintarPena([texto, cuanto]) {
  const p = crear("p", null, "pena");
  p.append(crear("span", texto));
  const total = crear("b");
  if (typeof cuanto === "number") {
    total.append(plural(cuanto, "trago"));
    p.append(total);
    const vasos = crear("i", null, "vasitos");
    vasos.innerHTML = '<svg viewBox="-3 -3 50 68" aria-hidden="true"><path d="M0 0h44l-7 62H7z"/><path class="a" d="M3 20h38l-4.700 42H7.700z"/></svg>'.repeat(cuanto);
    vasos.querySelectorAll("svg").forEach((v) => entintar(v, 5));
    p.append(vasos);
  } else {
    total.textContent = { dado: "Lo que diga el dado", "dado x2": MODOS[estado.modo].caras > 6 ? "El doble del dado, máximo 8" : "El doble del dado" }[cuanto] || cuanto;
    p.append(total);
    if (/dado/.test(cuanto)) {
      const dado = crear("i", null, "vasitos");
      dado.innerHTML = `<svg class="dadito" viewBox="24 14 72 72" aria-hidden="true">${DIBUJOS.dado}</svg>`;
      entintar(dado.firstElementChild, 5);
      p.append(dado);
    }
  }
  return p;
}

// Título rotulado: cada letra se mueve un poco, como escrita a mano
function tituloAMano(texto) {
  const h = crear("h2");
  h.setAttribute("aria-label", texto);
  let n = texto.length;
  texto.split(" ").forEach((palabra, i) => {
    if (i) h.append(" ");
    const p = crear("span");
    p.setAttribute("aria-hidden", "true");
    for (const letra of palabra) {
      const l = crear("i", letra);
      n = (n * 7 + 5) % 31;
      l.style.transform = `translateY(${(n % 5 - 2) * 0.018}em) rotate(${(n % 7 - 3) * 0.7}deg)`;
      p.append(l);
    }
    h.append(p);
  });
  return h;
}

function crearCarta({ mazo, tipo, n, orden = [], sin }) {
  const c = CARTAS[mazo + n], t = TIPOS[tipo], textos = pasosDe(c, orden);
  const el = crear("article", null, "lamina");
  t.colores.split(" ").forEach((color, i) => el.style.setProperty(`--c${i + 1}`, color));
  el.dataset.carta = JSON.stringify({ mazo, tipo, n, orden, sin }); // con esto otro celular la dibuja igual
  const cuadro = crear("div", null, "cuadro");
  cuadro.innerHTML = `<svg class="fondo" viewBox="0 0 240 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${FONDOS[tipo]}</svg>` +
    `<svg class="dibujo" viewBox="0 -8 240 168" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ESCENAS[c.escena]()}</svg>`;
  entintar(cuadro.lastElementChild);
  const cuerpo = crear("div", null, "cuerpo");
  const pasos = crear(textos.length > 1 ? "ol" : "div", null, "pasos");
  pasos.append(...textos.map((p) => crear(textos.length > 1 ? "li" : "p", p)));
  cuerpo.append(tituloAMano(c.titulo), pasos);
  const datos = [...(c.marcas || "").split(" ").filter(Boolean).map((m) => MARCAS[m]), c.dura && `Dura ${c.dura}`].filter(Boolean);
  if (datos.length) cuerpo.append(crear("p", datos.join(" · "), "marcas"));
  if (sin) cuerpo.append(crear("p", sin, "marcas"));
  el.append(crear("p", t.nombre, "tipo"), cuadro, cuerpo);
  // Las de besos y prendas sin castigo escrito también se pueden rechazar
  const libre = NEGARSE_GRATIS.includes(tipo);
  const pena = libre && (!c.pena || /quier/.test(c.pena[0])) ? ["Si alguien no quiere, nadie toma", ["tres", "mano", "fuego"].includes(estado.juego) ? "Toquen «Paso»" : "Cambien la carta"] : c.pena;
  if (pena) el.append(pintarPena(pena));
  return el;
}
const SOL = Array.from({ length: 10 }, (_, i) => `<path d="${petalo(i * 36, 14, 99, 16)}"/>`).join("");

// Quiénes juegan las cartas de grupo: primero el de la carta y luego los demás revueltos, hasta 8.
// Sin nombres no se sabe cuántos son, y esas cartas no salen
function enRuedo() {
  if (TODOS()) return [];
  const otros = estado.jugadores.filter((j) => j !== castigado).map((j) => [Math.random(), j.nombre]).sort((a, b) => a[0] - b[0]);
  return [castigado.nombre, ...otros.map(([, nombre]) => nombre)].slice(0, 8);
}

// Cuánto va de partida, de 0 a 1. Con eso suben de tono las cartas
function avance() {
  const { turno, jugadores, camino, meta } = estado, vueltas = turno / (jugadores.length * 6);
  const metros = camino ? Math.max(...Object.values(camino.van)) / (camino.casillas.length - 1) : 0;
  const puntos = juego().puntos && meta && estado.juego !== "mano" ? Math.max(...jugadores.map((j) => j.puntos)) / meta : 0;
  return Math.min(1, Math.max(vueltas, metros, puntos) + (tele ? noche() * 0.1 : 0));
}
const CLIMAS = ["Tibio", "Caliente", "Hirviendo"];
const clima = () => Math.min(2, Math.floor(avance() * 3));
// Avisa cuando las cartas empiezan a subir de tono
function subirClima() {
  const va = clima(), antes = estado.clima ?? 0;
  estado.clima = va;
  if (va > antes && juego().picante && TOPES[estado.modo]) avisar(`Sube la temperatura: ${CLIMAS[va].toLowerCase()}`);
}

// Qué cartas le pueden salir a «castigado».
// Quien pidió «sin picante» solo saca tranquilas. Si no queda con quién hacer las picantes, tampoco salen
function condiciones() {
  const { modo, baraja, solo, jugadores } = estado;
  const sin = jugadores.filter((j) => j.tranqui).length, quedan = jugadores.length - sin;
  return { modo, baraja, solo, soloPicante: !!juego().fuego, calor: avance(), n: enRuedo().length, picantes: !sin ? undefined : castigado.tranqui || quedan < 2 ? 0 : quedan };
}

function mostrarCarta() {
  const mazo = $("carta").dataset.mazo, sin = estado.jugadores.filter((j) => j.tranqui).map((j) => j.nombre);
  cartaActual = { ...(pedida || sacarCarta(mazo, condiciones(), estado.vistas[mazo])), orden: pedida?.orden || enRuedo() };
  pedida = null;
  if (!esTranquila(mazo, cartaActual.n) && sin.length) {
    // Se nombra al grupo más corto: los que no juegan estas cartas o los que sí
    const con = estado.jugadores.filter((j) => !j.tranqui && j !== castigado).map((j) => j.nombre);
    cartaActual.sin = sin.length <= con.length ? `No escojan a ${lista(sin, " ni a ")}: sin picante.` : `Solo con ${lista(con)}. Los demás, sin picante.`;
  }
  guardar();
  const c = CARTAS[mazo + cartaActual.n], naipe = $("naipe");
  $("cartaVista").replaceChildren(crearCarta(cartaActual));
  $("dado").toggleAttribute("hidden", true);
  // Se resalta el dado si la carta lo pide; la mesa solo aparece si la carta sigue activa
  clearInterval(dadoT);
  $("btnDado").disabled = false;
  $("btnOtra").textContent = estado.solo ? "Ver la lista" : estado.juego === "mazo" ? "Escoger otra" : !juego().fuego && NEGARSE_GRATIS.includes(cartaActual.tipo) ? "Paso, otra carta" : "Cambiar carta";
  $("btnOtra").hidden = !$("btnNo").hidden && !juego().fuego; // si la carta da puntos no se cambia: se cumple o se pasa
  $("btnDado").hidden = !!c.piramide || !!c.app;
  $("btnJugar").hidden = !c.app;
  if (c.app) $("btnJugar").textContent = enTodos(c.app) ? "Jugar todos al tiempo" : "Jugar";
  $("btnPiramide").hidden = !c.piramide;
  if (c.piramide) armarPiramide();
  $("btnDado").textContent = c.dados ? "Tirar los 2 dados" : MODOS[estado.modo].caras > 6 ? "Tirar dado de 8" : "Tirar dado";
  $("btnDado").classList.toggle("pide", !!c.dado || !!c.dados || (/dado/.test(c.pena?.[1]) && !(NEGARSE_GRATIS.includes(cartaActual.tipo) && /quier/.test(c.pena[0]))));
  $("btnMesa").hidden = !(c.mesa ?? (cartaActual.tipo === "regla" || c.dura || c.marcas?.includes("guarda")));
  $("btnMesa").textContent = "Dejar en la mesa";
  $("btnMesa").disabled = false;
  acomodarCarta();
  naipe.classList.remove("entra"); void naipe.offsetWidth; naipe.classList.add("entra");
}

// Si no cabe en la pantalla, el dibujo se achica y pasa al lado del título
function acomodarCarta() {
  if ($("carta").hidden) return;
  const naipe = $("naipe"), noCabe = () => (tele ? $("cartaVista").firstElementChild?.offsetHeight > naipe.clientHeight + 4 : document.documentElement.scrollHeight > innerHeight);
  encoger($("cartaQuien"), 20);
  encoger($("btnSiguiente").firstElementChild, 18);
  encoger($("btnNo").firstElementChild, 18);
  $("deuda").querySelectorAll("span").forEach((s) => encoger(s, 13));
  naipe.classList.remove("compacta", "mini", "minima");
  naipe.classList.toggle("compacta", noCabe());
  naipe.classList.toggle("mini", noCabe()); // y si ni así cabe, se va el dibujo
  naipe.classList.toggle("minima", noCabe());
}
// La barra del navegador aparece y desaparece, y las letras pueden cargar tarde: se vuelve a medir
addEventListener("resize", acomodarCarta);
document.fonts?.ready.then(acomodarCarta);

function siguienteTurno() {
  const ganador = ganadorSiTermina();
  if (ganador) return terminar(ganador);
  estado.turno++;
  subirClima();
  guardar();
  nuevoTurno();
  // En los modos fuertes se toma más, así que el agua llega más seguido
  const cada = MODOS[estado.modo].agua ? Math.max(5, estado.jugadores.length) : Math.max(8, estado.jugadores.length * 2);
  if (estado.turno % cada === 0) avisar("Ronda de agua para todos");
}

const PINTAS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
// Uno o dos dados. El de 8 caras lleva el número escrito, como los de verdad
function pintarDado(valores, caras) {
  const uno = (n) => (caras > 6
    ? `<path d="M30 1 58 17v26L30 59 2 43V17z"/><path class="arista" d="M30 1 8 40h44zM8 40 2 17M52 40l6-23M8 40l22 19 22-19"/><text x="30" y="29">${n}</text>`
    : '<rect width="60" height="60" rx="11"/>' + PINTAS[n].map((p) => `<circle cx="${15 + (p % 3) * 15}" cy="${15 + Math.floor(p / 3) * 15}" r="5.5"/>`).join(""));
  $("dado").setAttribute("viewBox", `0 0 ${valores.length * 68 - 8} 60`);
  $("dado").classList.toggle("dos", valores.length > 1);
  $("dado").innerHTML = valores.map((n, i) => `<g transform="translate(${i * 68} 0)">${uno(n)}</g>`).join("");
  $("dado").setAttribute("aria-label", `${valores.length > 1 ? "Dados" : "Dado"}: ${valores.join(" y ")}`);
}
// Qué pasa en Threeman con cada tirada
function leerThreeman([a, b]) {
  const que = [(a === 3 || b === 3 || a + b === 3) && "toma el Threeman", a + b === 7 && "toma el de la izquierda", a + b === 11 && "toma el de la derecha",
    a + b === 9 && "toman todos", a === b && "repartes 1 trago"].filter(Boolean);
  return `${a} y ${b}: ${que.length ? que.join(", ") : "no pasa nada, sigue el otro"}`;
}
let dadoT;
function tirarDado() {
  const dobles = CARTAS[cartaActual.mazo + cartaActual.n].dados === 2;
  const caras = dobles ? 6 : MODOS[estado.modo].caras;
  let quedan = quieto ? 1 : 8;
  $("btnDado").disabled = true;
  clearInterval(dadoT);
  const cuadro = $("naipe").querySelector(".cuadro"), carta = cartaActual;
  // Con seis caras y el dibujo a la vista, rueda un cubo de verdad sobre la carta
  if (!dobles && caras === 6 && !quieto && cuadro?.clientHeight > 90 && !$("naipe").classList.contains("mini")) {
    const n = 1 + Math.floor(Math.random() * 6);
    $("dado").toggleAttribute("hidden", true);
    lanzarDado(cuadro, n).then(() => {
      if (carta !== cartaActual || $("carta").hidden) return;
      pintarDado([n], caras);
      $("dado").toggleAttribute("hidden", false);
      $("btnDado").disabled = false;
      vibrar(30);
      repetir($("dado"), "t-cae");
    });
    return;
  }
  $("dado").toggleAttribute("hidden", false);
  if (!quieto) $("dado").animate([{ translate: "-120px -90px", rotate: "-540deg" }, { translate: "-40px 0", rotate: "-200deg", offset: 0.45 }, { translate: "-18px -26px", rotate: "-90deg", offset: 0.65 }, { translate: "0 0", rotate: "0deg" }], { duration: 600, easing: "ease-out" });
  dadoT = setInterval(() => {
    const valores = Array.from({ length: dobles ? 2 : 1 }, () => 1 + Math.floor(Math.random() * caras));
    pintarDado(valores, caras);
    pitar(420, 0.03, 0, 0.08);
    if (--quedan) return;
    clearInterval(dadoT);
    $("btnDado").disabled = false;
    vibrar(30);
    repetir($("dado"), "t-cae");
    // Sin dibujo no hay dónde poner el dado: el resultado sale en el botón
    if ($("naipe").classList.contains("mini")) $("btnDado").textContent = `Salió ${valores.join(" y ")}`;
    if (dobles) avisar(leerThreeman(valores));
  }, 75);
}

/* ---------- Pirámide de «Fuck you» ---------- */
// Lleva la cuenta de una pirámide de verdad: cuántas cartas van y cuánto vale el piso
let torre = null; // { n, pisos, van }
function armarPiramide() {
  const n = Math.max(3, cartaActual.orden.length);
  torre = { n, pisos: PISOS[n], van: 0 };
  pintarPiramide();
}
function pintarPiramide() {
  const { n, pisos, van } = torre, p = piramide(n, pisos);
  $("numPisos").textContent = `${pisos} pisos`;
  $("menosPisos").disabled = van > 0 || pisos <= 3;
  $("masPisos").disabled = van > 0 || pisos >= 8;
  $("armarPiramide").textContent = `Pongan ${p.cartas} cartas boca abajo: ${pisos} en la fila de abajo, ${pisos - 1} encima, hasta llegar a 1. ` +
    `A cada uno de los ${n} le tocan ${p.mano} cartas, sin mostrarlas.${p.sobran ? ` ${p.sobran === 1 ? "Sobra 1" : `Sobran ${p.sobran}`}: aparte.` : ""}`;
  let puesta = 0, piso = 0;
  const filas = [];
  for (let f = 1; f <= pisos; f++) {
    const fila = crear("div");
    for (let i = 0; i < pisos - f + 1; i++) {
      puesta++;
      if (puesta === van) piso = f;
      fila.append(crear("i", null, puesta < van ? "abierta" : puesta === van ? "abierta ahora" : ""));
    }
    filas.unshift(fila);
  }
  $("piramide").replaceChildren(...filas);
  $("piramide").setAttribute("aria-label", `Van ${van} de ${p.cartas} cartas`);
  $("pisoActual").textContent = piso ? `Piso ${piso}: ${plural(piso, "trago")}` : "Cuando estén listos, destapen la primera";
  rotular("btnDestapar", van >= p.cartas ? "Listo, terminar" : van ? "Destapar otra" : "Destapar carta");
  $("btnTapar").hidden = !van;
  $("armado").hidden = van > 0;
}

let avisoT;
function avisar(texto) {
  $("aviso").textContent = texto;
  encoger($("aviso"), 14);
  $("aviso").classList.add("ver");
  clearTimeout(avisoT);
  avisoT = setTimeout(() => $("aviso").classList.remove("ver"), 3500);
}

function petalos(donde = document.body) {
  if (quieto || !document.body.animate) return;
  const caja = crear("div", null, "confeti");
  donde.append(caja);
  setTimeout(() => caja.remove(), 2200);
  for (let i = 0; i < 30; i++) {
    const p = crear("i", null, "petalo");
    p.style.background = FAMILIAS[i % FAMILIAS.length].color;
    caja.append(p);
    const x = (Math.random() - 0.5) * Math.min(innerWidth, 520), sube = -80 - Math.random() * 180;
    p.animate([
      { transform: "translate(0,0)" },
      { transform: `translate(${x * 0.7}px,${sube}px) rotate(200deg)`, offset: 0.35, easing: "ease-in" },
      { transform: `translate(${x}px,${innerHeight * 0.65}px) rotate(700deg)`, opacity: 0 },
    ], { duration: 1200 + Math.random() * 700, easing: "ease-out", fill: "forwards" });
  }
}

/* ---------- Solo minijuegos, sin ruleta ---------- */
let pedida = null; // carta escogida en la lista
function turnoDeMinijuego() {
  evento = null; deudas = []; actual = null;
  castigado = jugador();
  $("carta").dataset.mazo = "si";
  $("deuda").hidden = true;
  $("cartaQuien").textContent = castigado === TODOS() ? "Minijuego" : `Empieza ${castigado.nombre}`;
  rotular("btnSiguiente", "Otro minijuego");
  ver("carta", "bien");
  pintarMesa();
  mostrarCarta();
}
function abrirLista() {
  const escoger = (cual) => {
    $("hojaLista").close();
    pedida = cual;
    if (!$("inicio").hidden) $("formInicio").requestSubmit(); else mostrarCarta();
    if (CARTAS[cual.mazo + cual.n].app && !$("carta").hidden) $("btnJugar").click(); // de una vez a la ventana del juego
  };
  // Solo los que se pueden jugar con los que hay
  const cuantos = estado.jugadores.length;
  let faltan = 0;
  $("listaMini").replaceChildren(...MINIJUEGOS.flatMap((tipo) => {
    const ul = crear("ul", null, "minis");
    MAZOS.si.tipos.filter(([t]) => t === tipo).forEach(([, a, b]) => rango(a, b).forEach((n) => {
      const c = CARTAS[`si${n}`];
      if (c.escena !== `si${n}`) return;
      if ((c.min || 0) > cuantos) { faltan++; return; }
      const li = crear("li"), boton = crear("button", c.titulo);
      boton.type = "button";
      boton.onclick = () => escoger({ mazo: "si", tipo, n });
      li.append(boton);
      ul.append(li);
    }));
    return ul.children.length ? [crear("h3", TIPOS[tipo].nombre), ul] : [];
  }));
  const calientes = crear("ul", null, "minis");
  calientes.append(...JUEGOS_CALIENTES.map((c) => { const li = crear("li"), b = crear("button", CARTAS[c.mazo + c.n].titulo); b.type = "button"; b.onclick = () => escoger(c); li.append(b); return li; }));
  $("listaMini").append(crear("h3", "Subidos de tono"), crear("p", "Solo si los dos quieren. Cualquiera puede parar.", "nota-lista"), calientes);
  if (faltan) $("listaMini").append(crear("p", `Con más jugadores salen otros ${faltan}.`, "nota-lista"));
  $("hojaLista").showModal();
}

/* ---------- Mesa, puntos y jugadores ---------- */
function pintarMesa() {
  $("numMesa").textContent = estado.mesa.length ? `(${estado.mesa.length})` : "";
  $("mesaVacia").hidden = estado.mesa.length > 0;
  $("btnVaciar").hidden = !estado.mesa.length;
  $("listaMesa").replaceChildren(...estado.mesa.map((c, i) => {
    const li = crear("li"), quitar = crear("button", "Quitar");
    quitar.type = "button";
    quitar.setAttribute("aria-label", `Quitar la carta de ${c.de}`);
    quitar.onclick = () => { estado.mesa.splice(i, 1); guardar(); pintarMesa(); };
    li.append(crear("p", c.de, "de"), crearCarta(c), quitar);
    return li;
  }));
}

function pintarPuntos() {
  for (const id of ["listaPuntos", "podio"]) {
    $(id).replaceChildren(...[...estado.jugadores].sort((a, b) => b.puntos - a.puntos).map((j) => {
      const li = crear("li"), quien = crear("span", j.nombre), cara = id === "podio" && caraDe(j.nombre, "risa");
      if (cara) quien.prepend(cara);
      li.append(quien, crear("span", j.puntos));
      return li;
    }));
  }
  // Se puede cambiar de opinión a mitad de la partida
  $("listaPuntos").hidden = $("loUltimo").hidden = !juego().puntos;
  $("picanteEnJuego").hidden = !juego().picante || !!TODOS();
  $("listaPicante").replaceChildren(...estado.jugadores.map((j) => { const li = crear("li"); li.append(crear("span", j.nombre), botonPicante(j)); return li; }));
  $("listaHistorial").replaceChildren(...(estado.historial.length ? estado.historial : ["Aún no han jugado ninguna ronda."]).map((t) => crear("li", t)));
}

// Botón que dice si a ese jugador le salen cartas picantes; al tocarlo cambia
let rehacer = false; // en «Solo picante», si alguien cambia, el turno vuelve a empezar al cerrar la hoja
function botonPicante(j) {
  const b = crear("button", j.tranqui ? "Sin picante" : "Con picante", "picante");
  b.type = "button";
  b.setAttribute("aria-label", `${j.nombre}: ${j.tranqui ? "sin" : "con"} cartas picantes. Tocar para cambiar`);
  b.classList.toggle("no", !!j.tranqui);
  b.onclick = () => { j.tranqui = !j.tranqui; guardar(); rehacer = estado.jugando && !!juego().fuego; b.replaceWith(botonPicante(j)); };
  return b;
}
function pintarJugadores(entra) {
  repartirPintas();
  const hay = !!JUEGOS[armando].picante; // si no salen cartas picantes, no se pregunta
  $("notaPicante").hidden = !hay || !estado.jugadores.length;
  $("jugadores").replaceChildren(...estado.jugadores.map((j) => {
    const li = crear("li", null, "t-row"), clip = crear("div", null, "t-row-clip"), fila = crear("div", null, "t-row-inner"), b = crear("button", "×", "quitar");
    b.type = "button";
    b.setAttribute("aria-label", `Quitar a ${j.nombre}`);
    b.onclick = () => {
      estado.jugadores = estado.jugadores.filter((o) => o !== j);
      guardar();
      recomendar();
      quitarFila(li, () => { $("notaPicante").hidden = !hay || !estado.jugadores.length; });
    };
    const suyo = crear("button", null, "vestirse");
    suyo.type = "button";
    suyo.setAttribute("aria-label", `Cambiar el personaje de ${j.nombre}`);
    suyo.append(muneco(j.muneco));
    suyo.onclick = () => vestirJugador(j, () => suyo.replaceChildren(muneco(j.muneco)));
    fila.append(suyo, crear("span", j.nombre), ...(hay ? [botonPicante(j)] : []), b);
    clip.append(fila); li.append(clip);
    return li;
  }));
  if (entra) abrirFila($("jugadores").lastElementChild);
  recomendar();
}

// Portada y menú para armar la partida. armando: a qué van a jugar (clave de JUEGOS)
let armando = "ruleta";
function portada() {
  mostrarInicio("portada");
  $("btnSeguir").hidden ||= !estado.jugando;
}
function armar(cual) {
  const { nombre, como, ajustes } = JUEGOS[armando = cual], minis = cual === "minis";
  mostrarInicio("formInicio");
  // En «Solo picante» no tiene sentido escoger un tono suave
  document.querySelectorAll('[name="modo"]').forEach((r) => { r.closest("label").hidden = !!JUEGOS[cual].fuego && !TOPES[r.value]; });
  if (JUEGOS[cual].fuego && !TOPES[new FormData($("formInicio")).get("modo")]) document.querySelector('[name="modo"][value="caliente"]').checked = true;
  $("formInicio").classList.toggle("a-fuego", !!JUEGOS[cual].fuego);
  document.querySelectorAll("[data-ajuste]").forEach((f) => { f.hidden = !ajustes.includes(f.dataset.ajuste); });
  $("tituloArmar").textContent = nombre;
  $("comoSeJuega").textContent = como;
  $("btnLista").hidden = !minis;
  pintarJugadores();
  $("ajustePropias").hidden = !JUEGOS[cual].picante;
  pintarAjustePropias();
}

const MINIMO = 2;
function faltaGente() {
  const sin = estado.jugadores.filter((j) => j.tranqui).map((j) => j.nombre);
  if (JUEGOS[armando].fuego && sin.length) { sacudir($("jugadores")); avisar(`Aquí todo es picante, y ${lista(sin)} ${sin.length > 1 ? "juegan" : "juega"} sin picante. Escojan otro juego.`); return true; }
  if (estado.jugadores.length >= MINIMO) return false;
  sacudir($("nombre").parentElement);
  avisar(`Agreguen al menos ${MINIMO} nombres`);
  return true;
}
// Mientras no escojan otra cosa, el tablero y la meta se acomodan a cuántos son, para que nadie espere de más
const tocados = new Set();
function recomendar() {
  const n = estado.jugadores.length, pon = (que, valor) => { if (!tocados.has(que)) document.querySelector(`[name="${que}"][value="${valor}"]`).checked = true; };
  $("notaVestir").hidden = !n;
  rotular("btnEmpezar", n < MINIMO ? (n ? "Falta otra persona" : "Agreguen quién juega") : armando === "minis" ? "Jugar al azar" : "Empezar");
  $("notaCuantos").hidden = n < 2 || n > 3;
  $("notaCuantos").textContent = `Con ${n} no salen las cartas ni los minijuegos que necesitan más gente.`;
  if (n < MINIMO) return;
  pon("tablero", n > 7 ? "corto" : n > 3 ? "normal" : "largo");
  pon("meta", n > 6 ? 5 : 10);
  moverPastillas(true);
}
document.addEventListener("change", (e) => { if (["tablero", "meta"].includes(e.target.name)) tocados.add(e.target.name); });

function agregarJugador() {
  const nombre = $("nombre").value.trim();
  $("nombre").value = "";
  if (!nombre) return;
  if (estado.jugadores.some((j) => j.nombre.toLowerCase() === nombre.toLowerCase())) { sacudir($("nombre").parentElement); return avisar(`${nombre} ya está en la lista`); }
  estado.jugadores.push({ nombre, puntos: 0, fallos: 0 });
  repartirPintas();
  guardar();
  pintarJugadores(true);
}

function pintarSonido() {
  $("btnSonido").classList.toggle("mudo", !estado.sonido);
  $("btnSonido").setAttribute("aria-pressed", estado.sonido);
}
/* ---------- Eventos ---------- */
$("btnAgregar").onclick = () => { agregarJugador(); $("nombre").focus(); };
$("nombre").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); agregarJugador(); } };
$("formInicio").onsubmit = (e) => {
  e.preventDefault();
  agregarJugador();
  if (faltaGente()) return;
  const datos = new FormData(e.target);
  estado.modo = datos.get("modo");
  estado.meta = +datos.get("meta");
  estado.tablero = datos.get("tablero");
  estado.baraja = datos.get("baraja") === "1";
  estado.juego = armando;
  estado.propias = JUEGOS[armando].picante && datos.get("propias") !== "0" ? cartasDeTodos() : [];
  registrarPropias(estado.propias);
  estado.solo = armando === "minis";
  reiniciar();
  estado.jugando = true;
  guardar();
  nuevoTurno();
};
$("btnGirar").onclick = () => { if (!girando) actual ? empezarReto() : girarTodo(); };
document.querySelectorAll("[data-rueda]").forEach((b) => { b.onclick = () => cambiarUna(b.dataset.rueda); });
// También se gira deslizando el dedo sobre la rueda
let toque = null;
$("ruedas").onpointerdown = (e) => { toque = [e.clientX, e.clientY]; };
window.addEventListener("pointerup", (e) => {
  if (toque && Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) > 30 && !girando && !actual && !$("ruleta").hidden) girarTodo();
  toque = null;
});
window.addEventListener("pointercancel", () => { toque = null; });
// Los nombres quedan puestos para la siguiente
const volverAlMenu = () => { volverAlInicio(); portada(); };
$("btnRevancha").onclick = volverAlMenu;
$("btnCambiar").onclick = volverAlInicio;
$("btnOtra").onclick = () => (estado.solo ? abrirLista() : estado.juego === "mazo" ? volverAlMazo() : mostrarCarta());
$("btnLista").onclick = () => { agregarJugador(); if (!faltaGente() && $("formInicio").reportValidity()) abrirLista(); };
$("btnTaller").onclick = $("btnMias").onclick = () => abrirTaller(true);
$("btnDado").onclick = tirarDado;
$("hojaPuntos").addEventListener("close", () => { if (rehacer) { rehacer = false; if ($("final").hidden) nuevoTurno(); } });
$("hojaJuego").addEventListener("close", () => {
  if ($("hojaJuego").open) return; // el aviso puede llegar tarde, con otro juego ya abierto
  apagar();
  // Se vacía cuando ya terminó de cerrarse, para que no se vea en blanco
  setTimeout(() => { if (!$("hojaJuego").open) $("tablero").replaceChildren(); }, tiempoDe("--duration-quick") + 30);
});
$("btnJugar").onclick = () => { const c = CARTAS[cartaActual.mazo + cartaActual.n]; abrirApp(c.app, c.titulo, cartaActual.orden); };
$("btnPiramide").onclick = () => $("hojaPiramide").showModal();
$("menosPisos").onclick = () => { torre.pisos--; pintarPiramide(); };
$("masPisos").onclick = () => { torre.pisos++; pintarPiramide(); };
$("btnTapar").onclick = () => { torre.van = 0; pintarPiramide(); };
$("btnDestapar").onclick = () => {
  if (torre.van >= piramide(torre.n, torre.pisos).cartas) return $("hojaPiramide").close();
  torre.van++;
  pitar(520, 0.08, 0, 0.12, "triangle"); vibrar(20);
  pintarPiramide();
};
$("btnMesa").onclick = () => {
  estado.mesa.push({ ...cartaActual, de: castigado.nombre });
  $("btnMesa").textContent = "En la mesa";
  $("btnMesa").disabled = true;
  guardar(); pintarMesa();
};
$("btnSiguiente").onclick = () => cerrarCarta(true);
$("btnNo").onclick = () => cerrarCarta(false);
$("btnSonido").onclick = () => { estado.sonido = !estado.sonido; guardar(); pintarSonido(); pitar(660, 0.1); };
$("btnVaciar").onclick = () => { estado.mesa = []; guardar(); pintarMesa(); };
$("btnReiniciar").onclick = () => { $("hojaPartida").close(); volverAlMenu(); };
$("btnAjustar").onclick = () => { $("hojaPartida").close(); volverAlInicio(); };

document.querySelectorAll("[data-hoja]").forEach((b) => {
  b.onclick = () => {
    pintarMesa(); pintarPuntos(); pintarTragos(); $(b.dataset.hoja).showModal(); if (b.dataset.hoja === "hojaReglas") abrirLibro();
  };
});
document.querySelectorAll("dialog").forEach((d) => {
  d.querySelector(".cerrar").onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); };
});

/* ---------- Arranque ---------- */
dibujarRuedas();
// El elenco de las cartas también recibe en la portada y celebra al final
const elenco = (id, marco, dibujo) => {
  $(id).innerHTML = `<svg viewBox="${marco}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${dibujo}</svg>`;
  entintar($(id).firstElementChild);
};
elenco("elencoPortada", "4 20 232 127", V(54, "risa", [-36, -72], [44, -58]) + B(122, "picaro", [-40, -50], [40, -54]) + L(190, "feliz", [-42, -58], [34, -78]));
elenco("elencoFinal", "4 12 232 135", B(48, "risa", [-38, -70], [32, -56], { s: 0.8 }) + V(120, "rey", ...ARRIBA) + `<g>${O("corona", 120, 48, 0.44)}</g>` + L(192, "risa", [-34, -56], [38, -70], { s: 0.9 }));
prepararTragos();
registrarPropias(estado.propias);
pintarSonido();
pintarTableros();
pintarAjustePropias();
document.querySelector(`[name="modo"][value="${estado.modo}"]`).checked = true;
document.querySelector(`[name="meta"][value="${estado.meta}"]`).checked = true;
(document.querySelector(`[name="tablero"][value="${estado.tablero}"]`) || document.querySelector('[name="tablero"][value="normal"]')).checked = true;
if (estado.baraja !== null) document.querySelector(`[name="baraja"][value="${+estado.baraja}"]`).checked = true;
