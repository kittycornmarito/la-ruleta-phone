const $ = (id) => document.getElementById(id);
const CLAVE = "la-ruleta-v2";
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

let estado = { jugadores: [], turno: 0, modo: "completo", mesa: [], vistas: { si: [], no: [] }, historial: [], sonido: true, jugando: false };
try { estado = { ...estado, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch {} };

let actual = null;        // { letra, categoria, tiempo }
let cambioUsado = false;
let girando = false;
let reloj = null;
let cartaActual = null;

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
const contraste = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 135 ? "#0b0a0c" : "#ffffff";
};
const RUEDAS = {
  letra: { r: 196, r0: 152, letra: 25, dura: 3600, sentido: 1, textos: ALFABETO, color: (i) => (i % 2 ? "#39333c" : "#1d1a1f") },
  categoria: { r: 150, r0: 88, letra: 12.5, dura: 3000, sentido: -1, textos: FAMILIAS.map((f) => f.nombre), color: (i) => FAMILIAS[i].color },
  tiempo: { r: 86, r0: 26, letra: 23, dura: 2400, sentido: 1, textos: TIEMPOS.map(String), color: (i) => ["#f7f3f1", "#cfc6c9", "#f7f3f1", "#cfc6c9", "#aaa0a6"][i] },
};

function dibujarRuedas() {
  for (const rueda of Object.values(RUEDAS)) {
    const { r, r0, textos } = rueda;
    const paso = 360 / textos.length;
    const punto = (radio, grados) => {
      const a = ((grados - 90) * Math.PI) / 180;
      return `${(radio * Math.cos(a)).toFixed(2)} ${(radio * Math.sin(a)).toFixed(2)}`;
    };
    // El sector i va centrado en i*paso, contando desde la aguja (arriba)
    const sectores = textos.map((texto, i) => {
      const a = (i - 0.5) * paso, b = (i + 0.5) * paso, color = rueda.color(i);
      return `<path d="M${punto(r, a)}A${r} ${r} 0 0 1 ${punto(r, b)}L${punto(r0, b)}A${r0} ${r0} 0 0 0 ${punto(r0, a)}Z" fill="${color}" stroke="#0b0a0c" stroke-width="1.5"/>
        <text transform="rotate(${i * paso}) translate(0 ${-(r + r0) / 2})" font-size="${rueda.letra}" fill="${contraste(color)}">${texto}</text>`;
    });
    const caja = document.createElement("div");
    caja.innerHTML = `<svg viewBox="-200 -200 400 400" aria-hidden="true">${sectores.join("")}</svg>`;
    rueda.el = caja.firstElementChild;
    rueda.giro = 0;
    $("ruedas").append(rueda.el);
  }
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
  return new Promise((ok) => setTimeout(() => { pitar(520, 0.12, 0, 0.14, "triangle"); vibrar(25); pintarCasilla(nombre); ok(); }, dura + 40));
}

function tictac(dura) {
  if (quieto) return;
  const n = 30;
  for (let i = 0; i < n; i++) pitar(1100, 0.025, (dura / 1000) * (1 - Math.cbrt(1 - i / n)), 0.05);
}

function pintarCasilla(nombre) {
  const valor = !actual ? "–" : nombre === "categoria" ? actual.categoria.nombre : nombre === "tiempo" ? `${actual.tiempo} s` : actual.letra;
  document.querySelector(`[data-rueda="${nombre}"] span`).textContent = valor;
}

function actualizarRuleta() {
  document.querySelectorAll("[data-rueda]").forEach((b) => { b.disabled = girando || !actual || cambioUsado; });
  $("btnGirar").disabled = girando;
  $("btnGirar").textContent = girando ? "Girando…" : actual ? "Empezar reto" : "Girar";
  const puntos = actual && `Vale ${actual.categoria.nivel} ${actual.categoria.nivel === 1 ? "punto" : "puntos"}. `;
  $("ayuda").textContent = girando ? "" : !actual
    ? (jugador().fallos >= 2 ? "Llevas dos fallos: tendrás al menos 30 s." : "")
    : puntos + (cambioUsado ? "" : "Puedes cambiar una casilla.");
}

async function girarTodo() {
  girando = true;
  const nueva = tirada(jugador().fallos >= 2);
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
  if (nombre === "tiempo") actual.tiempo = elegirTiempo(actual.categoria, ayuda, actual.tiempo);
  if (nombre === "categoria") {
    actual.categoria = elegirCategoria(actual.letra, actual.categoria);
    // Si la nueva es más difícil, el tiempo sube hasta su mínimo
    if (actual.tiempo < TIEMPO_MINIMO[actual.categoria.nivel]) {
      actual.tiempo = TIEMPO_MINIMO[actual.categoria.nivel];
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
function ver(vista, titulo, color = "#ff7a8f") {
  ["inicio", "ruleta", "reto", "carta"].forEach((v) => { $(v).hidden = v !== vista; });
  $("pie").hidden = vista === "inicio" || vista === "reto";
  $("titulo").textContent = titulo;
  document.documentElement.style.setProperty("--acento", color);
  document.querySelector('meta[name="theme-color"]').content = color;
  scrollTo(0, 0);
}

function nuevoTurno() {
  actual = null; cambioUsado = false; cartaActual = null;
  Object.keys(RUEDAS).forEach(pintarCasilla);
  $("turno").textContent = `Turno de ${jugador().nombre}`;
  ver("ruleta", "La Ruleta");
  actualizarRuleta();
  pintarMesa();
}

const CIRCULO = $("arco");
function empezarReto() {
  const { categoria, letra, tiempo } = actual;
  $("retoCategoria").textContent = categoria.nombre;
  $("retoModo").textContent = categoria.contiene ? "que contenga la letra" : "que empiece por";
  $("retoLetra").textContent = letra;
  document.querySelector(".cuenta").classList.remove("texto");
  ver("reto", jugador().nombre, "#ffe81a");
  const fin = Date.now() + tiempo * 1000;
  let ultimo = null;
  const tic = () => {
    const falta = Math.max(0, fin - Date.now());
    const s = Math.ceil(falta / 1000);
    CIRCULO.style.strokeDashoffset = 1 - falta / (tiempo * 1000);
    if (s === ultimo) return;
    ultimo = s;
    $("segundos").textContent = s;
    if (s === 5) document.documentElement.style.setProperty("--acento", "#ff3b3b");
    if (s > 0 && s <= 5) { pitar(880, 0.08); vibrar(40); }
    if (s === 0) {
      clearInterval(reloj);
      $("segundos").textContent = "Se acabó el tiempo";
      document.querySelector(".cuenta").classList.add("texto");
      melodia([330, 262, 196]); vibrar([120, 80, 200]);
    }
  };
  clearInterval(reloj);
  reloj = setInterval(tic, 100);
  tic();
}

function terminarReto(logrado) {
  clearInterval(reloj);
  const j = jugador();
  if (logrado) { j.puntos += actual.categoria.nivel; j.fallos = 0; melodia([523, 659, 784]); confeti(); }
  else { j.fallos++; melodia([262, 220]); }
  estado.historial.unshift(`${j.nombre}: ${actual.categoria.nombre} con ${actual.letra}, ${logrado ? `+${actual.categoria.nivel}` : "falló"}`);
  estado.historial.length = Math.min(estado.historial.length, 20);
  $("btnOtra").disabled = false;
  $("carta").dataset.mazo = logrado ? "si" : "no";
  ver("carta", logrado ? "¡Lo logró!" : "No lo logró", logrado ? "#6fd943" : "#ff7468");
  mostrarCarta();
}

const NOMBRE_TIPO = { jueguito: "Jueguito", suerte: "Suerte tan HP", regla: "Regla", cagaste: "Cagaste", siosi: "Sí o sí", besitos: "Besitos o más", buencamino: "Vas por buen camino", publicidad: "Espacio publicitario", reto: "Reto", mala: "Mala suerte" };

function mostrarCarta() {
  const mazo = $("carta").dataset.mazo;
  cartaActual = sacarCarta(mazo, estado.modo === "suave", estado.vistas[mazo]);
  guardar();
  const img = $("cartaImg"), naipe = $("naipe");
  naipe.classList.remove("entra");
  img.style.visibility = "hidden";
  img.onload = () => { img.style.visibility = ""; void naipe.offsetWidth; naipe.classList.add("entra"); };
  img.onerror = () => { img.style.visibility = ""; avisar("No se pudo cargar la carta. Prueba con «Otra carta»."); $("btnOtra").disabled = false; };
  img.alt = `Carta: ${NOMBRE_TIPO[cartaActual.tipo]}`;
  img.src = cartaActual.src;
  $("btnDado").textContent = "Tirar dado";
  $("btnMesa").textContent = "Dejar en mesa";
  $("btnMesa").disabled = false;
}

function siguienteTurno() {
  estado.turno++;
  guardar();
  nuevoTurno();
  if (estado.turno % Math.max(8, estado.jugadores.length * 2) === 0) avisar("Ronda de agua para todos");
}

let avisoT;
function avisar(texto) {
  $("aviso").textContent = texto;
  $("aviso").classList.add("ver");
  clearTimeout(avisoT);
  avisoT = setTimeout(() => $("aviso").classList.remove("ver"), 3500);
}

function confeti() {
  if (quieto || !document.body.animate) return;
  for (let i = 0; i < 36; i++) {
    const p = crear("i", null, "papelito");
    p.style.background = FAMILIAS[i % FAMILIAS.length].color;
    document.body.append(p);
    const x = (Math.random() - 0.5) * Math.min(innerWidth, 520), sube = -80 - Math.random() * 180;
    p.animate([
      { transform: "translate(0,0)" },
      { transform: `translate(${x * 0.7}px,${sube}px) rotate(200deg)`, offset: 0.35, easing: "ease-in" },
      { transform: `translate(${x}px,${innerHeight * 0.65}px) rotate(700deg)`, opacity: 0 },
    ], { duration: 1200 + Math.random() * 700, easing: "ease-out" }).onfinish = () => p.remove();
  }
}

/* ---------- Mesa, puntos y jugadores ---------- */
function pintarMesa() {
  $("numMesa").textContent = estado.mesa.length ? `(${estado.mesa.length})` : "";
  $("mesaVacia").hidden = estado.mesa.length > 0;
  $("btnVaciar").hidden = !estado.mesa.length;
  $("listaMesa").replaceChildren(...estado.mesa.map((c, i) => {
    const li = crear("li"), img = crear("img"), quitar = crear("button", "Quitar");
    img.src = c.src; img.alt = `Carta: ${NOMBRE_TIPO[c.tipo]}`; img.loading = "lazy";
    quitar.type = "button";
    quitar.setAttribute("aria-label", `Quitar la carta de ${c.de}`);
    quitar.onclick = () => { estado.mesa.splice(i, 1); guardar(); pintarMesa(); };
    li.append(crear("p", c.de), img, quitar);
    return li;
  }));
}

function pintarPuntos() {
  $("listaPuntos").replaceChildren(...[...estado.jugadores].sort((a, b) => b.puntos - a.puntos).map((j) => {
    const li = crear("li");
    li.append(crear("span", j.nombre), crear("span", j.puntos));
    return li;
  }));
  $("listaHistorial").replaceChildren(...(estado.historial.length ? estado.historial : ["Aún no hay rondas."]).map((t) => crear("li", t)));
}

function pintarJugadores() {
  $("jugadores").replaceChildren(...estado.jugadores.map((j, i) => {
    const li = crear("li"), b = crear("button", `${j.nombre} ×`);
    b.type = "button";
    b.setAttribute("aria-label", `Quitar a ${j.nombre}`);
    b.onclick = () => { estado.jugadores.splice(i, 1); guardar(); pintarJugadores(); };
    li.append(b);
    return li;
  }));
}

function agregarJugador() {
  const nombre = $("nombre").value.trim();
  $("nombre").value = "";
  if (!nombre) return;
  if (estado.jugadores.some((j) => j.nombre.toLowerCase() === nombre.toLowerCase())) return avisar(`${nombre} ya está en la lista`);
  estado.jugadores.push({ nombre, puntos: 0, fallos: 0 });
  guardar();
  pintarJugadores();
}

function pintarSonido() {
  $("btnSonido").setAttribute("aria-pressed", estado.sonido);
}

/* ---------- Eventos ---------- */
$("btnAgregar").onclick = () => { agregarJugador(); $("nombre").focus(); };
$("nombre").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); agregarJugador(); } };
$("formInicio").onsubmit = (e) => {
  e.preventDefault();
  agregarJugador();
  if (!estado.jugadores.length) estado.jugadores.push({ nombre: "todos", puntos: 0, fallos: 0 });
  estado.modo = new FormData(e.target).get("modo");
  estado.jugando = true;
  guardar();
  nuevoTurno();
};
$("btnGirar").onclick = () => { if (!girando) actual ? empezarReto() : girarTodo(); };
document.querySelectorAll("[data-rueda]").forEach((b) => { b.onclick = () => cambiarUna(b.dataset.rueda); });
$("btnSi").onclick = () => terminarReto(true);
$("btnNo").onclick = () => terminarReto(false);
$("btnOtra").onclick = () => { $("btnOtra").disabled = true; mostrarCarta(); };
$("btnDado").onclick = () => {
  const n = 1 + Math.floor(Math.random() * (estado.modo === "suave" ? 3 : 6));
  $("btnDado").textContent = `Dado: ${n}`;
  pitar(300 + n * 60, 0.1, 0, 0.14, "triangle"); vibrar(30);
};
$("btnMesa").onclick = () => {
  estado.mesa.push({ ...cartaActual, de: jugador().nombre });
  $("btnMesa").textContent = "En la mesa";
  $("btnMesa").disabled = true;
  guardar(); pintarMesa();
};
$("btnSiguiente").onclick = siguienteTurno;
$("btnSonido").onclick = () => { estado.sonido = !estado.sonido; guardar(); pintarSonido(); pitar(660, 0.1); };
$("btnVaciar").onclick = () => { estado.mesa = []; guardar(); pintarMesa(); };
$("btnTerminar").onclick = () => {
  if (!confirm("¿Terminar la partida? Se borran los puntos y las cartas de la mesa.")) return;
  estado = { ...estado, turno: 0, mesa: [], vistas: { si: [], no: [] }, historial: [], jugando: false,
    jugadores: estado.jugadores.filter((j) => j.nombre !== "todos").map((j) => ({ ...j, puntos: 0, fallos: 0 })) };
  guardar();
  $("hojaPuntos").close();
  pintarJugadores();
  ver("inicio", "La Ruleta");
};
document.querySelectorAll("[data-hoja]").forEach((b) => {
  b.onclick = () => { pintarMesa(); pintarPuntos(); $(b.dataset.hoja).showModal(); };
});
document.querySelectorAll("dialog").forEach((d) => {
  d.querySelector(".cerrar").onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); };
});

/* ---------- Arranque ---------- */
dibujarRuedas();
pintarSonido();
pintarJugadores();
document.querySelector(`[name="modo"][value="${estado.modo}"]`).checked = true;
if (estado.jugando && estado.jugadores.length) nuevoTurno(); // sigue la partida tras recargar
