// La pantalla grande: abre la sala, lleva el juego y le dice a cada celular qué mostrar. Los celulares solo son controles (mando.js).
// Lo que ve cada celular es una «vista» con número. Si un mensaje se pierde, el celular avisa en qué número va y se le manda otra vez.
let tele = null;    // la sala, si este aparato es la pantalla
let mando = null;   // o el control, si es un celular (mando.js)
let secreto = null; // en «Mano secreta»: lo que se muestra en la pantalla en vez de las cartas
const GUARDA_TELE = "severa-flor-tele", MAX_GENTE = 10, FIN = Symbol("fin"), GRACIA = 6000;
const FUERZAS = { suave: ["Suave", "suave"], normal: ["Normal", "completo"], picante: ["Picante", "caliente"], muy: ["Muy picante", "muycaliente"] };
// En el navegador la sala vive lo que viva la pestaña. La app no tiene pestañas y el celular la puede cerrar: ahí se guarda unas horas
const EN_APP = navigator.userAgent.includes("SeveraFlorApp"), cajon = () => (EN_APP ? localStorage : sessionStorage);
const leerTele = () => { try { const t = JSON.parse(cajon().getItem(GUARDA_TELE)); return t && (!EN_APP || Date.now() - t.cuando < 3 * 3600e3) ? t : null; } catch { return null; } };
const TIEMPO = { corto: ["Con afán", 0.7], normal: ["Normal", 1], largo: ["Sin afán", 1.7] };

const conectados = () => tele.gente.filter((j) => j.en);
const presente = (j) => j.en || Date.now() - j.seFue < GRACIA; // una caída corta no lo deja por fuera
const buscar = (nombre) => tele.gente.find((j) => j.nombre === nombre);
const noche = () => Math.min(4, tele?.calientes || 0); // cuántos juegos con picante van hoy: con eso arranca más arriba el siguiente
const sePuede = (id) => conectados().length >= FIESTA[id].min && (!FIESTA[id].picante || conPicante());
const conPicante = () => ["picante", "muy"].includes(tele.fuerza) && !conectados().some((j) => j.tranqui);
const LLEGAN_TARDE = ["ruleta", "fuego", "mazo", "tres", "reyes"]; // juegos de cartas donde se puede llegar tarde
const poniendo = (frases, nombre) => azar(frases).replaceAll("{}", nombre);

/* ---------- Abrir, guardar y cerrar la sala ---------- */
async function abrirTele(guardada) {
  if (!redSirve()) return avisar("Este navegador es muy viejo para jugar en varios celulares");
  tele = { codigo: codigoNuevo(), llave: aTexto(crypto.getRandomValues(new Uint8Array(32))), id: idNuevo(), gente: [], fuerza: "normal", tiempo: "normal", voz: false, musica: true, jefe: null, usadas: {}, calientes: 0, ...guardada, partida: null, en: "sala", propio: null };
  tele.abrio = Date.now();
  tele.gente.forEach((j) => Object.assign(j, { en: false, seFue: 0, n: Date.now() % 1e9, al: null, v: null }));
  document.body.className = "en-tele";
  $("tele").hidden = false;
  history.replaceState(null, "", location.pathname + location.search);
  medirTele();
  guardarTele();
  pintarCodigo();
  if (guardada?.motor && guardada.estado) { Object.assign(estado, guardada.estado); empezarMotor(guardada.motor, true); } else if (guardada && tele.gente.length > 1) irAlMenu(); else irALaSala();
  despierta();
  const red = await abrirRed({
    codigo: tele.codigo, id: tele.id, pantalla: true, llave: tele.llave,
    alRecibir: recibirTele,
    alCambiar: (si) => { $("tele").classList.toggle("sin-red", !si); if (si) tele?.gente.forEach((j) => j.v && mandarVista(j)); },
    // Si ese servicio no contesta y todavía no ha entrado nadie, se cambia de código para usar el otro
    alFallar: () => {
      if (!tele || tele.gente.length) return false;
      const antes = servicioDe(tele.codigo);
      do tele.codigo = codigoNuevo(); while (servicioDe(tele.codigo) === antes);
      const { codigo, llave, id } = tele;
      tele.red?.cerrar();
      guardarTele();
      abrirTele({ codigo, llave, id });
      return true;
    },
  });
  if (tele) tele.red = red; else red.cerrar();
}
function guardarTele() {
  if (!tele) return;
  const { codigo, llave, id, gente, fuerza, tiempo, voz, musica, jefe, usadas, calientes } = tele, motor = tele.motor || tele.pausado;
  const suya = gente.map(({ id: i, nombre, muneco: m, tranqui, coronas, tragos, cartas }) => ({ id: i, nombre, muneco: m, tranqui, coronas, tragos, cartas }));
  try { cajon().setItem(GUARDA_TELE, JSON.stringify({ cuando: Date.now(), codigo, llave, id, gente: suya, fuerza, tiempo, voz, musica, jefe, usadas, calientes, motor, ...(motor ? { estado } : {}) })); } catch { /* sin espacio: la sala sigue, pero no aguanta una recarga */ }
}
async function cerrarTele() {
  const { red, partida } = tele;
  if (partida) partida.viva = false;
  try { cajon().removeItem(GUARDA_TELE); } catch {}
  await red?.cerrar();
  location.reload();
}
async function despierta() { try { await navigator.wakeLock?.request("screen"); } catch { /* algunos no dejan */ } }
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !(tele || mando)) return;
  despierta();
  (tele || mando).red?.despertar();
});
addEventListener("online", () => (tele || mando)?.red?.despertar());

/* ---------- Mensajes ---------- */
function mandarVista(j) {
  if (!j.v) return;
  tele.red?.enviar({ t: "vista", para: j.id, n: j.n, v: j.v.k === "texto" && typeof j.borrador === "string" ? { ...j.v, lleva: j.borrador } : j.v, yo: { nombre: j.nombre, muneco: j.muneco, jefe: j.id === tele.jefe, tranqui: !!j.tranqui, tragos: j.tragos || 0 }, tinte: $("tele").dataset.tinte || "", jugando: !!tele.partida || !!tele.motor, pausa: !!tele.partida?.pausa });
}
// Le pone otra pantalla a un celular. al(respuesta) se llama cuando conteste
function poner(j, v, al = null) {
  j.v = v; j.al = al; j.desde = ++j.n; j.borrador = null;
  mandarVista(j);
  if (j.id === tele.propio) mostrarPropio(!["mira", "toma"].includes(v.k));
}
// Lo mismo que ya ve, con otro número: así llega seguro. Lo que estaba contestando todavía vale
const reavisar = (j) => { j.n++; mandarVista(j); };
const aTodos = (v, menos = []) => tele.gente.forEach((j) => { if (!menos.includes(j)) poner(j, typeof v === "function" ? v(j) : v); });
const mirar = (titulo, texto = "", cara = "feliz") => ({ k: "mira", titulo, texto, cara });

function recibirTele(m) {
  if (!tele) return;
  if (m.t === "entrar") return entra(m);
  const j = tele.gente.find((o) => o.id === m.de);
  if (m.t === "chao") return j?.en && seVa(j);
  if (!j) return m.t === "aqui" && tele.red.enviar({ t: "quien", para: m.de });
  j.visto = Date.now();
  if (!j.en) vuelve(j);
  if (m.t === "aqui") return m.n !== j.n && mandarVista(j);
  if (m.t === "b") { if (m.n >= j.desde && m.n <= j.n) j.borrador = m.x; return; }
  if (m.t === "r") {
    // En la sala y el menú la vista cambia cada vez que alguien entra: un toque hecho un instante antes también vale
    const tarde = !(m.n >= j.desde && m.n <= j.n) && !(["sala", "menu"].includes(m.k) && j.v?.k === m.k);
    if (tarde || !j.al) return tarde && mandarVista(j);
    const n = j.n;
    j.al(m.x, j);
    if (j.n === n) { j.desde = ++j.n; mandarVista(j); } // recibida: el celular deja de insistir
  }
  if (m.t === "op") {
    tele.red.enviar({ t: "ok", para: j.id, k: m.k });
    if (j.op === m.k) return;
    j.op = m.k;
    if (m.que === "tranqui") cambiarTono(j, !!m.x); else if (m.que === "pinta") vestir(j, m.x); else if (m.que === "tragos") tomar(j.nombre, m.x > 0 ? 1 : -1); else if (j.id === tele.jefe) opcion(m.que, m.x); else if (m.que === "sacar" && m.x === j.nombre) sacar(j);
  }
}
const limpiarNombre = (t) => String(t ?? "").normalize("NFC").replace(/[^\p{L}\p{N} .'!?-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12).trim();
function entra(m) {
  const nombre = limpiarNombre(m.nombre), no = (por) => tele.red.enviar({ t: "no", para: m.de, por });
  let j = tele.gente.find((o) => o.id === m.de);
  const igual = tele.gente.find((o) => o.nombre.toLowerCase() === nombre.toLowerCase());
  if (!j) {
    if (!nombre || nombre.toLowerCase() === "todos") return no("nombre");
    if (igual?.en) return no("repetido");
    if (igual) { j = igual; j.id = m.de; if (tele.jefe === igual.id) tele.jefe = j.id; } // volvió con el mismo nombre
  }
  const cartas = Array.isArray(m.cartas) ? m.cartas.slice(0, 60).map(limpiarCarta).filter(Boolean) : [];
  if (j) { j.visto = Date.now(); j.cartas = cartas; j.en ? mandarVista(j) : vuelve(j); return; }
  if (tele.gente.length >= MAX_GENTE) {
    const ido = tele.gente.find((o) => !presente(o) && !tele.partida && !tele.motor); // cede el puesto quien ya se fue
    if (!ido) return no("lleno");
    tele.gente.splice(tele.gente.indexOf(ido), 1);
  }
  const suyas = tele.gente.map((o) => o.muneco), trae = limpiarPinta(m.pinta);
  j = { id: m.de, nombre, muneco: trae ? pintaLibre(trae, suyas) : pintaAlAzar(suyas), tranqui: false, coronas: 0, tragos: 0, cartas, en: true, visto: Date.now(), seFue: 0, n: Date.now() % 1e9, op: null };
  tele.gente.push(j);
  tele.jefe ||= j.id;
  guardarTele();
  efecto("entra"); decir(poniendo(LLEGADAS, nombre));
  if (tele.motor && LLEGAN_TARDE.includes(tele.motor)) { estado.jugadores.push({ nombre, puntos: 0, fallos: 0, tranqui: false }); guardar(); }
  acomodarVista(j);
  pintarGente(j); contarMenu();
}
// El mando no cambia por una caída corta, ni al recargar la pantalla
function sinJefe() {
  const manda = tele.gente.find((j) => j.id === tele.jefe);
  return !manda || (!manda.en && Date.now() - Math.max(manda.seFue, tele.abrio || 0) > 15000);
}
function vuelve(j) {
  j.en = true;
  if (sinJefe()) tele.jefe = j.id;
  j.v ? mandarVista(j) : acomodarVista(j);
  pintarGente(); contarMenu();
  if (tele.motor) pasarMando();
}
function seVa(j) { j.en = false; j.seFue = Date.now(); pintarGente(); contarMenu(); }
// Cuántos hay decide qué juegos se pueden escoger
function contarMenu() { clearTimeout(contarMenu.t); contarMenu.t = setTimeout(() => { if (tele?.en === "menu") { pintarMenu(); repartirJefe(); } }, 400); }
// Qué debe ver alguien que acaba de llegar
function acomodarVista(j) {
  if (tele.en === "sala" || (tele.paraJefe && j.id === tele.jefe)) return repartirJefe();
  if (tele.motor) return pasarMando(true);
  poner(j, tele.partida && !tele.partida.fin ? mirar("Ya casi entras", "Están terminando un juego. Entras en el siguiente.", "duda") : tele.vistaOtros?.(j) || mirar("Mira la pantalla"));
}

// Cada segundo: quién se cayó y quién manda
setInterval(() => {
  if (!tele) return;
  const ahora = Date.now();
  tele.gente.forEach((j) => { if (j.en && ahora - j.visto > 9000) seVa(j); });
  if (sinJefe()) {
    const otro = conectados()[0];
    if (otro && otro.id !== tele.jefe) {
      tele.jefe = otro.id;
      guardarTele();
      pintarGente();
      tele.paraJefe ? repartirJefe() : reavisar(otro);
    }
  }
  if (tele.motor) pasarMando();
}, 1000);

function sacar(j) {
  tele.gente.splice(tele.gente.indexOf(j), 1);
  tele.red.enviar({ t: "no", para: j.id, por: "fuera" });
  if (tele.motor) {
    const i = estado.jugadores.findIndex((o) => o.nombre === j.nombre);
    // En los juegos con tablero o llaves sigue figurando, y juega por esa persona quien manda
    if (i >= 0 && LLEGAN_TARDE.includes(tele.motor) && estado.jugadores.length > 2) {
      const n = estado.jugadores.length, va = estado.turno % n, suyo = va === i;
      estado.jugadores.splice(i, 1);
      estado.turno = va > i ? va - 1 : va % (n - 1);
      guardar();
      if (suyo) { tele.app = null; cerrarHojas(); nuevoTurno(); }
    }
  }
  if (tele.jefe === j.id) tele.jefe = conectados()[0]?.id || null;
  guardarTele();
  pintarGente();
  if (tele.paraJefe) repartirJefe();
}

/* ---------- Quien manda: el primero en entrar ---------- */
// Pantallas que espera una respuesta de quien manda: { hacer(j) → vista, al(respuesta), otros(j) → vista }
function preguntarJefe(p) { tele.paraJefe = p; tele.vistaOtros = p.otros; repartirJefe(); }
function repartirJefe() {
  const { hacer, al, otros } = tele.paraJefe || {};
  if (!hacer) return;
  tele.gente.forEach((j) => (j.id === tele.jefe ? poner(j, hacer(j), al) : poner(j, otros(j), tele.paraJefe.alOtros)));
}
// Cualquiera puede pasarse a «sin picante» cuando quiera, también a mitad de un juego
function cambiarTono(j, si) {
  j.tranqui = si;
  const suyo = tele.motor && estado.jugadores.find((o) => o.nombre === j.nombre);
  if (suyo) suyo.tranqui = si;
  if (si && tele.motor === "fuego") { tele.app = null; cerrarHojas(); nuevoTurno(); }
  guardarTele();
  if (si && tele.partida && !tele.partida.fin) {
    if (FIESTA[tele.partida.id].picante) { tele.pausado ? volverAlMotor() : irAlMenu(); return avisar("Alguien sigue sin picante: cambiamos de juego"); }
    enfriar();
  }
  if (tele.en === "menu") pintarMenu();
  ["sala", "menu"].includes(tele.en) && tele.paraJefe ? repartirJefe() : reavisar(j);
}
const nombreJefe = () => tele.gente.find((j) => j.id === tele.jefe)?.nombre || "quien entre primero";
function opcion(que, x) {
  const p = tele.partida;
  if (que === "saltar") { if (p) p.saltar = true; else if (tele.motor) saltarMotor(); }
  if (que === "pausa" && p) { p.pausa = !p.pausa; $("tele").classList.toggle("en-pausa", p.pausa); tele.gente.forEach(reavisar); }
  if (que === "terminar" && (p || tele.motor)) irAlMenu();
  if (que === "sacar") { const j = buscar(x); if (j) sacar(j); }
  if (que === "gente") tele.gente.forEach((j) => j.id === tele.jefe && tele.red.enviar({ t: "gente", para: j.id, lista: tele.gente.map((o) => o.nombre) }));
}

/* ---------- Lo que se ve ---------- */
const TINTES = { sala: "#a51d2d", menu: "#23307d" };
function tinte(color) {
  const caja = $("tele"), fondo = TINTES[color] || color;
  caja.dataset.tinte = fondo;
  document.body.style.setProperty("--fondo", fondo);
  document.body.style.setProperty("--sombra", `color-mix(in srgb, ${fondo} 90%, #000)`);
  document.body.style.setProperty("--texto", contraste(fondo) === TINTA ? TINTA : PAPEL);
  document.body.style.setProperty("--resalta", contraste(fondo) === TINTA ? "#a51d2d" : "#ffd23f");
  document.querySelector('meta[name="theme-color"]').content = fondo;
}
function escena(clase, ...hijos) {
  const e = crear("section", null, `esc ${clase}`);
  e.append(...hijos.flat().filter(Boolean));
  quitarBrindis();
  $("escena").replaceChildren(e);
  caber(e);
  return e;
}
// Achica los textos marcados hasta que quepan en su caja
function caber(e) {
  e.style.fontSize = "";
  achicar(e);
  // Y si la escena completa no cabe, se achica toda por igual
  for (let k = 0.96; k > 0.5 && seSale(e); k -= 0.04) { e.style.fontSize = `${k}em`; achicar(e); }
}
// Mide por posición y no por desborde, porque el desborde cuenta los movimientos de las animaciones
function seSale(e) {
  const donde = new Map([[e, [0, 0]]]), esquina = (x) => { if (!donde.has(x)) { const [a, b] = x.offsetParent ? esquina(x.offsetParent) : [0, 0]; donde.set(x, [a + x.offsetLeft, b + x.offsetTop]); } return donde.get(x); };
  return [...e.querySelectorAll("*")].some((x) => { if (!(x instanceof HTMLElement) || !x.offsetParent) return false; const [a, b] = esquina(x); return a < -2 || b < -2 || a + x.offsetWidth > e.clientWidth + 2 || b + x.offsetHeight > e.clientHeight + 2; });
}
function achicar(e) {
  e.querySelectorAll("[data-cabe]").forEach((t) => {
    t.style.fontSize = "";
    let tam = parseFloat(getComputedStyle(t).fontSize);
    const min = Math.max(9, tam * 0.3);
    while ((t.scrollHeight > t.clientHeight + 2 || t.scrollWidth > t.clientWidth + 2) && tam > min) t.style.fontSize = `${(tam *= 0.94)}px`;
  });
}
const cabe = (tag, texto, clase) => { const el = crear(tag, texto, clase); el.dataset.cabe = ""; return el; };
// Personaje con su nombre debajo
function persona(j, cara = "feliz", nota) {
  const p = crear("div", null, "persona"), m = muneco(j.muneco, cara);
  p.style.setProperty("--suyo", placa(j.muneco));
  p.append(m, crear("b", j.nombre));
  if (nota != null) p.append(crear("small", nota));
  return p;
}
function pintarCodigo() {
  $("teleCodigo").textContent = tele.codigo;
  $("teleQR").innerHTML = qrSvg(enlaceSala());
}
// Dentro de la app de iPhone la dirección es interna: el QR debe llevar a la página, que abre en cualquier celular
const SITIO = location.protocol.startsWith("http") ? `${location.origin}${location.pathname}` : "https://kittycornmarito.github.io/la-ruleta-phone/";
const enlaceSala = () => `${SITIO}#${tele.codigo}`;
const direccion = () => SITIO.replace(/^https?:\/\//, "").replace(/\/(index\.html)?$/, "").replace(/^www\./, "");

// La fila de abajo: todos los personajes con lo que están haciendo
function pintarGente(nuevo, estrena) {
  if (!tele) return;
  const turno = tele.motor && (estado.juego === "torneo" ? null : jugador()?.nombre), duelo = tele.motor && estado.juego === "torneo" && estado.torneo ? estado.torneo.vivos.slice(0, 2) : [], suma = tele.motor && !!juego()?.puntos;
  $("teleGente").replaceChildren(...tele.gente.map((j) => {
    const li = crear("li", null, [!j.en && "ido", j.estado === "listo" && "listo", j.estado === "piensa" && "piensa", (j.nombre === turno || duelo.includes(j.nombre)) && "suyo", j === nuevo && "nuevo"].filter(Boolean).join(" "));
    li.style.setProperty("--suyo", placa(j.muneco));
    const puntos = tele.partida ? tele.partida.puntos.get(j.id) : suma ? estado.jugadores.find((o) => o.nombre === j.nombre)?.puntos : null, nota = !j.en ? "se cayó" : puntos != null ? String(puntos) : j.coronas ? plural(j.coronas, "corona") : "";
    li.append(muneco(j.muneco, !j.en ? "mareado" : j.estado === "listo" ? "risa" : j.estado === "piensa" ? "duda" : "feliz"), crear("b", j.nombre), crear("small", nota));
    if (j.tragos) { const t = crear("span", j.tragos, "lleva-tragos"); t.setAttribute("aria-label", plural(j.tragos, "trago")); t.prepend(dibujito("vaso")); li.append(t); }
    return li;
  }));
  if (tele.en === "sala") pintarSala(nuevo, estrena);
}

/* ---------- La sala ---------- */
function irALaSala() {
  Object.assign(tele, { en: "sala", partida: null, motor: null });
  tinte("sala");
  musica("sala");
  const letras = crear("div", null, "letras");
  letras.setAttribute("aria-label", `Código ${[...tele.codigo].join(" ")}`);
  letras.append(...[...tele.codigo].map((l, i) => { const b = crear("b", l); b.style.setProperty("--i", i); return b; }));
  const qr = crear("div", null, "qr"), izq = crear("div", null, "entrada"), pasos = crear("p", null, "como-entrar"), plan = crear("div", null, "tarima");
  qr.innerHTML = qrSvg(enlaceSala());
  pasos.append("Apunten con la cámara o entren a ", crear("b", direccion()), " y escriban el código");
  izq.append(crear("h1", "Severa Flor", "marca"), pasos, letras);
  plan.id = "tarima";
  escena("e-sala", crear("div", null, "sala-arriba"), plan, Object.assign(crear("p", null, "aviso-sala"), { id: "avisoSala" }));
  $("escena").querySelector(".sala-arriba").append(izq, qr);
  $("tele").dataset.en = "sala";
  pintarGente();
  preguntarJefe({
    hacer: (j) => vistaSala(j, true), otros: (j) => vistaSala(j, false),
    al: (x, j) => (x?.que === "empezar" ? conectados().length > 1 && irAlMenu() : ajustarPersona(j, x)),
    alOtros: (x, j) => ajustarPersona(j, x),
  });
}
const vistaSala = (j, manda) => ({ k: "sala", muneco: j.muneco, tranqui: !!j.tranqui, ocupados: tele.gente.filter((o) => o !== j).map((o) => o.muneco), manda, van: conectados().length, jefe: nombreJefe() });
function ajustarPersona(j, x) {
  if (typeof x?.tranqui === "boolean") j.tranqui = x.tranqui;
  guardarTele();
  pintarGente();
  repartirJefe();
}
// Alguien cambió su personaje: se ve de una en la pantalla, y a los demás se les avisa qué queda libre
function vestir(j, x) {
  const p = limpiarPinta(x);
  if (!p) return;
  j.muneco = pintaLibre(p, tele.gente.filter((o) => o !== j).map((o) => o.muneco));
  guardarTele(); efecto("pop");
  pintarGente(null, j);
  if (tele.en === "sala" && tele.paraJefe) repartirJefe(); else mandarVista(j);
}
let vistosSala = "";
function pintarSala(nuevo, estrena) {
  const plan = $("tarima");
  if (!plan) return;
  const hay = conectados();
  plan.replaceChildren(...tele.gente.map((j) => { const p = persona(j, j === nuevo || j === estrena ? "risa" : "feliz"); p.classList.toggle("ido", !j.en); p.classList.toggle("estrena", j === estrena); p.classList.toggle("cae", j === nuevo); return p; }));
  plan.classList.toggle("vacia", !tele.gente.length);
  plan.style.setProperty("--n", Math.max(4, tele.gente.length));
  $("avisoSala").textContent = !hay.length ? "Esperando al primero. Esa persona será quien mande." : hay.length === 1 ? `${nombreJefe()} manda. Falta al menos una persona más.` : `Cuando estén todos, ${nombreJefe()} le da a empezar en su celular.`;
  // El botón de quien manda aparece cuando ya hay dos
  const van = hay.map((j) => j.id).join();
  if (van !== vistosSala) { vistosSala = van; if (tele.paraJefe) repartirJefe(); }
}

/* ---------- Escoger a qué jugar ---------- */
function irAlMenu() {
  if (tele.partida) tele.partida.viva = false;
  cerrarHojas(); ponerReloj(null); apunte("");
  Object.assign(tele, { en: "menu", partida: null, motor: null, pausado: null, app: null });
  document.body.classList.remove("con-motor");
  $("tele").classList.remove("en-pausa");
  tele.gente.forEach((j) => { j.estado = null; });
  tinte("menu"); musica("sala");
  $("tele").dataset.en = "menu";
  guardarTele();
  // Se propone uno que no hayan jugado hoy
  const sirven = Object.keys(FIESTA).filter(sePuede), nuevos = sirven.filter((id) => !tele.jugados?.includes(id));
  escogerDelMenu(nuevos.find((id) => FIESTA[id].picante) || nuevos[0] || sirven[0] || Object.keys(FIESTA)[0]);
  pintarMenu(); pintarGente();
  preguntarJefe({
    hacer: () => ({ k: "menu", sel: tele.sel, grupo: tele.grupo, pica: conPicante(), fuerza: tele.fuerza, tiempo: tele.tiempo, voz: tele.voz, tranquis: conectados().filter((j) => j.tranqui).length, van: conectados().length }),
    otros: () => mirar("Mira la pantalla", `${nombreJefe()} está escogiendo a qué jugar.`),
    al: (x) => {
      if (x?.que === "ver" && FIESTA[x.id]) { escogerDelMenu(x.id); efecto("pop"); }
      if (GRUPOS[x?.grupo] && x.grupo !== tele.grupo) abrirGrupo(x.grupo);
      if (FUERZAS[x?.fuerza]) {
        tele.fuerza = x.fuerza;
        // Los subidos de tono aparecen o se van con el tono
        const primero = Object.keys(FIESTA).find((id) => FIESTA[id].picante && sePuede(id) && !tele.jugados?.includes(id));
        if (primero && conPicante()) escogerDelMenu(primero); else if (tele.grupo === "picante" && !conPicante()) abrirGrupo("risa");
      }
      if (TIEMPO[x?.tiempo]) tele.tiempo = x.tiempo;
      if (typeof x?.voz === "boolean") { tele.voz = x.voz; decir("Listo, ahora leo en voz alta."); }
      if (x?.que === "sala") return irALaSala();
      if (x?.que === "azar") return jugarAlAzar();
      if (x?.que === "jugar" && FIESTA[x.id] && sePuede(x.id)) return jugarFiesta(x.id);
      guardarTele(); pintarMenu(); repartirJefe();
    },
  });
}
function jugarAlAzar() {
  const hay = Object.keys(FIESTA).filter((id) => sePuede(id) && !FIESTA[id].motor), nuevos = hay.filter((id) => !tele.jugados?.includes(id));
  // Con todos jugando picante, primero salen los subidos de tono
  const deTono = nuevos.filter((id) => FIESTA[id].picante);
  if (hay.length) jugarFiesta(azar(deTono.length ? deTono : nuevos.length ? nuevos : hay));
}
function pintarMenu() {
  if (tele.grupo === "picante" && !conPicante()) abrirGrupo("risa");
  const hay = conectados().length, g = FIESTA[tele.sel];
  const tocar = (el, fn) => { el.type = "button"; el.onclick = fn; return el; }, refresca = () => { pintarMenu(); repartirJefe(); };
  const ficha_ = crear("div", null, "detalle"), datos = crear("div"), pasos = crear("ol");
  ficha_.style.setProperty("--c", g.color); ficha_.style.setProperty("--l", contraste(g.color));
  pasos.append(...(g.pasos || []).map((t) => crear("li", t)));
  datos.append(crear("h2", g.nombre), crear("p", g.que), ...(g.pasos ? [pasos] : []), crear("small", hay < g.min ? `Desde ${g.min} personas. Son ${hay}.` : `${nombreJefe()} le da a jugar en su celular`));
  ficha_.append(dibujito(g.dibujo), datos);
  const grupos = crear("div", null, "grupos-tele"), carteles = crear("div", null, "afiches");
  grupos.append(...Object.entries(GRUPOS).filter(([k]) => k !== "picante" || conPicante()).map(([k, t]) => tocar(crear("button", t, k === tele.grupo ? "sel" : ""), () => { abrirGrupo(k); refresca(); })));
  carteles.append(...Object.entries(FIESTA).filter(([, o]) => o.grupo === tele.grupo).map(([id, o]) => {
    const b = crear("button", null, `afiche${id === tele.sel ? " sel" : ""}${hay < o.min ? " no-da" : ""}`);
    b.style.setProperty("--c", o.color); b.style.setProperty("--l", contraste(o.color));
    b.append(dibujito(o.dibujo), crear("b", o.nombre));
    if (hay < o.min) b.append(crear("small", `Desde ${o.min}`));
    return tocar(b, () => (tele.sel === id && hay >= o.min ? jugarFiesta(id) : (escogerDelMenu(id), refresca())));
  }));
  const pie = crear("p", null, "pie-menu");
  pie.append(`Tono: ${FUERZAS[tele.fuerza][0].toLowerCase()}. `, tocar(crear("button", "Que escoja la suerte", "plano"), jugarAlAzar));
  const ya = !!document.querySelector("#escena > .e-menu");
  escena(`e-menu${ya ? " sin-entrar" : ""}`, ficha_, grupos, carteles, pie); // al tocar otro juego no parpadea todo
}
function escogerDelMenu(id) { tele.sel = id; tele.grupo = FIESTA[id].grupo; }
// Al abrir un grupo queda señalado el primero que puedan jugar, ojalá uno que no haya salido hoy
function abrirGrupo(k) {
  const suyos = Object.keys(FIESTA).filter((id) => FIESTA[id].grupo === k), sirven = suyos.filter(sePuede);
  tele.grupo = k;
  tele.sel = sirven.find((id) => !tele.jugados?.includes(id)) || sirven[0] || suyos[0];
}

/* ---------- Tiempo y respuestas ---------- */
// Deja pasar un rato. Se corta si quien manda le da a seguir, y se cancela si terminan el juego
function andar(ms, { listo, tic } = {}) {
  const p = tele.partida;
  p.saltar = false;
  return new Promise((ok, no) => {
    let quedan = ms, antes = Date.now();
    const t = setInterval(() => {
      if (!p.viva) { clearInterval(t); return no(FIN); }
      const ahora = Date.now(), d = Math.min(1200, ahora - antes) * (window.PRISA || 1);
      antes = ahora;
      if (p.pausa || !tele.gente.some(presente)) return; // si se cayeron todos, se espera
      quedan -= d;
      tic?.(Math.max(0, quedan), ms);
      if (quedan > 0 && !p.saltar && !listo?.()) return;
      clearInterval(t);
      p.saltar = false;
      ok();
    }, 100);
  });
}
function ponerReloj(falta, total) {
  const r = $("teleReloj"), s = Math.ceil(falta / 1000);
  r.hidden = falta == null;
  if (falta == null) return;
  r.style.setProperty("--va", falta / total);
  if (r.dataset.s === String(s)) return;
  r.dataset.s = s;
  r.firstElementChild.textContent = s;
  r.classList.toggle("poco", s <= 5);
  if (s <= 5 && s > 0) pitar(740, 0.07, 0, 0.1, "triangle");
}
// Le pregunta lo mismo a varios celulares y espera a que contesten.
// hacer(j) → vista. valida(x, j) → lo que se guarda; undefined si no sirve; { error } para explicar por qué
async function pedir(quienes, hacer, { seg = 45, valida = (x) => x, alLlegar, espera: texto = "Listo. Mira la pantalla." } = {}) {
  const r = new Map(), total = seg * 1000 * TIEMPO[tele.tiempo][1];
  let pasado = 0;
  const faltan = () => quienes.filter((j) => !r.has(j.id) && tele.gente.includes(j) && presente(j));
  const preguntar = (j, error) => poner(j, { ...hacer(j), clave: tele.partida.clave, seg: Math.max(1, Math.round((total - pasado) / 1000)), ...(error ? { error } : {}) }, (x) => {
    const v = valida(x, j);
    if (v === undefined || v?.error) return preguntar(j, v?.error || "Eso no sirve, prueba otra vez.");
    r.set(j.id, v);
    j.estado = "listo";
    poner(j, mirar("Listo", texto, "risa"));
    efecto("pop"); pintarGente(); alLlegar?.(j, v, r);
  });
  tele.partida.clave = idNuevo();
  quienes.forEach((j) => { j.estado = "piensa"; preguntar(j); });
  tele.gente.forEach((j) => { if (!quienes.includes(j)) poner(j, mirar("Mira la pantalla", tele.partida.gente.includes(j) ? "Esta ronda no te toca contestar." : "Entras en el siguiente juego.")); });
  pintarGente();
  let dicho = false;
  await andar(total, {
    listo: () => !faltan().length,
    tic: (falta) => {
      pasado = total - falta;
      ponerReloj(falta, total);
      const f = faltan();
      if (!dicho && f.length === 1 && quienes.length > 2 && falta < total * 0.6) { dicho = true; apunte(poniendo(APURES, f[0].nombre)); }
    },
  });
  ponerReloj(null); apunte("");
  // A quien no alcanzó a enviar se le recibe lo que llevaba
  quienes.forEach((j) => {
    if (!r.has(j.id) && j.borrador != null) { const v = valida(j.borrador, j); if (v !== undefined && !v?.error) r.set(j.id, v); }
    j.estado = null;
  });
  pintarGente();
  aTodos(mirar("Mira la pantalla"));
  return r;
}
function apunte(texto) { const a = $("teleApunte"); a.textContent = texto; a.hidden = !texto; if (texto) { repetir(a, "t-asoma"); decir(texto); } }

/* ---------- Un juego completo ---------- */
async function jugarFiesta(id) {
  const g = FIESTA[id];
  tele.jugados = [...(tele.jugados || []).filter((x) => x !== id), id].slice(-Object.keys(FIESTA).length + 4);
  tele.paraJefe = null; tele.vistaOtros = null;
  if (conPicante() && (g.picante || g.motor || CON_TONO.includes(id))) tele.calientes = (tele.calientes || 0) + 1;
  if (g.motor) return empezarMotor(id);
  if (tele.partida) tele.partida.viva = false;
  const gente = conectados(), p = tele.partida = { id, viva: true, gente, puntos: new Map(gente.map((j) => [j.id, 0])) };
  tele.en = $("tele").dataset.en = "juego";
  tinte(g.color); musica("piensa");
  try {
    await presentar(g);
    await g.jugar(p);
    await podio(p, g);
  } catch (e) {
    if (e === FIN) return;
    console.error(e);
    avisar("Algo falló en este juego. Escojan otro.");
    if (tele?.partida === p) irAlMenu();
  }
}
async function presentar(g) {
  const pasos = crear("ol", null, "pasos-tele");
  pasos.append(...g.pasos.map((t, i) => { const li = crear("li", t); li.style.setProperty("--i", i); return li; }));
  escena("e-presenta", dibujito(g.dibujo), crear("h1", g.nombre), pasos);
  melodia([392, 523, 659]);
  aTodos(mirar(g.nombre, g.pasos[0], "risa"));
  decir(`${g.nombre}. ${g.pasos.join(" ")}`);
  pintarGente();
  await andar(11000);
}
const sumar = (p, j, n) => { if (p.puntos.has(j.id)) p.puntos.set(j.id, p.puntos.get(j.id) + n); };
// Quién toma, encima de lo que se está viendo. lista_: [persona, tragos, por qué]. Cada celular dice lo suyo
async function brindis(p, lista_, ms = 5500) {
  const suma = new Map(), franja = crear("div", null, "brindis");
  lista_.filter(([j]) => tele.gente.includes(j)).forEach(([j, n, por]) => { const a = suma.get(j) || { n: 0, por }; a.n = Math.min(3, a.n + n); suma.set(j, a); });
  const quienes = [...suma.keys()], libres = tele.gente.filter((j) => !suma.has(j)), casi = suma.size > 4 && libres.length < 4 && quienes.every((j) => suma.get(j).n === 1), texto = libres.length && casi ? `Toman todos menos ${lista(libres.map((j) => j.nombre))}` : suma.size === tele.gente.length && suma.size > 2 ? "¡Toman todos!" : suma.size ? `${suma.size > 1 ? "Toman" : "Toma"} ${lista(quienes.map((j) => `${j.nombre}${suma.get(j).n > 1 ? ` (${suma.get(j).n})` : ""}`))}` : "Nadie toma";
  franja.append(...quienes.slice(0, 5).map((j) => muneco(j.muneco, "mareado")), cabe("b", texto));
  quitarBrindis();
  $("tele").append(franja); // tapa la fila de la gente mientras toman
  achicar(franja);
  suma.forEach(({ n }, j) => tomar(j.nombre, n, true));
  tele.gente.forEach((j) => (suma.has(j) ? poner(j, { k: "toma", n: suma.get(j).n, texto: suma.get(j).por }) : poner(j, mirar("Te salvaste", suma.size ? "Brinda por los que toman." : "Esta vez nadie toma.", "risa"))));
  if (suma.size) { efecto("toma"); decir(`${texto}.`); }
  await andar(ms);
  quitarBrindis();
}
const quitarBrindis = () => $("tele").querySelectorAll(".brindis").forEach((b) => b.remove());
async function marcadorFiesta(p) {
  const orden = [...p.gente].sort((a, b) => p.puntos.get(b.id) - p.puntos.get(a.id)), alto = Math.max(1, p.puntos.get(orden[0].id));
  const barras = crear("div", null, "barras");
  barras.append(...orden.map((j, i) => {
    const f = persona(j, i ? "feliz" : "risa"), b = crear("i");
    b.style.width = `${(p.puntos.get(j.id) / alto) * 100}%`;
    f.style.setProperty("--i", i);
    f.append(b, crear("strong", p.puntos.get(j.id)));
    return f;
  }));
  escena("e-barras", crear("h1", "Así van"), barras);
  efecto("pop");
  aTodos((j) => mirar(p.puntos.has(j.id) ? `Vas de ${orden.indexOf(j) + 1}` : "Mira la pantalla", p.puntos.has(j.id) ? `Tienes ${plural(p.puntos.get(j.id))}.` : ""));
  await andar(5500);
}
async function podio(p, g) {
  const orden = [...p.gente].sort((a, b) => p.puntos.get(b.id) - p.puntos.get(a.id)), pts = (j) => p.puntos.get(j.id);
  const ganan = orden.filter((j) => pts(j) === pts(orden[0])), pierden = pts(orden[0]) === pts(orden.at(-1)) ? [] : orden.filter((j) => pts(j) === pts(orden.at(-1)));
  const puesto = (j) => 1 + orden.filter((o) => pts(o) > pts(j)).length;
  ganan.forEach((j) => { j.coronas = (j.coronas || 0) + 1; });
  guardarTele();
  musica(null);
  const caja = crear("div", null, "podio"), resto = crear("ul", null, "resto");
  caja.append(...orden.slice(0, 3).map((j, i) => { const f = persona(j, ganan.includes(j) ? "rey" : i === 1 ? "risa" : "feliz", plural(pts(j))); f.classList.add(`p${i + 1}`); if (ganan.includes(j)) f.prepend(dibujito("corona")); return f; }));
  resto.append(...orden.slice(3).map((j, i) => { const li = crear("li"); li.append(crear("b", `${puesto(j)}. ${j.nombre}`), crear("span", String(pts(j)))); return li; }));
  const orden_ = [pierden.length ? `${lista(pierden.map((j) => j.nombre))} ${pierden.length > 1 ? "toman" : "toma"} 2.` : "Empate total: brindan todos.", pierden.length ? `${lista(ganan.map((j) => j.nombre))} ${ganan.length > 1 ? "reparten" : "reparte"} 3 tragos.` : ""].join(" ");
  const e = escena("e-podio", crear("h1", ganan.length > 1 ? "Empate" : `Ganó ${ganan[0].nombre}`), caja, orden.length > 3 && resto, crear("p", orden_, "orden"), crear("p", "Tomen agua antes del próximo.", "agua"));
  melodia([523, 659, 784, 1047]); petalos($("tele"));
  decir(`${ganan.length > 1 ? "Empate entre " : "Ganó "}${lista(ganan.map((j) => j.nombre))}. ${orden_}`);
  pintarGente();
  // Quienes ganaron escogen en su celular a quién le mandan los suyos
  const mandados = pierden.length ? await mandan(p, ganan.filter((j) => tele.gente.includes(j) && j.en), ganan.length > 1 ? 1 : 3) : [];
  await brindis(p, pierden.length ? [...pierden.map((j) => [j, 2, `Quedaste al final con ${plural(pts(j))}.`]), ...mandados] : p.gente.map((j) => [j, 1, "Empate total: brindan todos."]), 5000);
  const llevan = [...tele.gente].filter((j) => j.tragos).map((j) => `${j.nombre} ${j.tragos}`).join(", ");
  if (llevan) { e.querySelector(".orden").textContent = `Tragos de la noche: ${llevan}.`; caber(e); }
  p.fin = true;
  const suya = (j) => (ganan.includes(j) && pierden.length ? mirar("¡Ganaste!", `Con ${plural(pts(j))}.`, "rey") : !p.puntos.has(j.id) ? mirar("Mira la pantalla") : !pierden.length ? mirar("Empate total", "Brinden todos.", "risa") : mirar(`Puesto ${puesto(j)}`, "Te salvaste. Tómate un vaso de agua."));
  preguntarJefe({
    hacer: (j) => ({ k: "botones", titulo: suya(j).titulo, lineas: [suya(j).texto], botones: [{ i: "menu", t: "Escoger otro juego", c: "principal" }, { i: "otra", t: `Otra vez ${g.nombre}` }] }),
    otros: suya,
    al: (x) => (x === "otra" && sePuede(p.id) ? jugarFiesta(p.id) : x === "menu" || x === "otra" ? irAlMenu() : undefined),
  });
}

/* ---------- Los juegos de cartas, manejados desde el celular de quien tiene el turno ---------- */
function cerrarHojas() { document.querySelectorAll("dialog[open]").forEach((d) => d.close()); }
function ponerMotor(id) {
  Object.assign(tele, { en: "motor", motor: id, partida: null, paraJefe: null, app: null, ultimo: "" });
  $("tele").dataset.en = "motor";
  $("escena").replaceChildren(); quitarBrindis(); ponerReloj(null); apunte("");
  document.body.classList.add("con-motor");
  document.body.style.cssText = ""; // los colores los pone cada fase del juego
  delete $("tele").dataset.tinte;
  medirTele();
  musica(null);
}
function empezarMotor(id, sigue) {
  const g = FIESTA[id];
  if (tele.partida) tele.partida.viva = false;
  ponerMotor(id);
  if (!sigue) {
    const gente = conectados(), n = gente.length;
    Object.assign(estado, { juego: id, modo: FUERZAS[tele.fuerza][1], meta: n > 6 ? 5 : 10, tablero: n > 7 ? "corto" : n > 3 ? "normal" : "largo", baraja: false, solo: false,
      jugadores: gente.map((j) => ({ nombre: j.nombre, muneco: j.muneco, puntos: 0, fallos: 0, tranqui: !!j.tranqui })), propias: JUEGOS[id].picante ? cartasDeTodos() : [] });
    registrarPropias(estado.propias);
    reiniciar();
    estado.jugando = true;
    avisar(`${g.nombre}: se maneja desde el celular de quien tiene el turno`);
  } else registrarPropias(estado.propias || []);
  guardarTele();
  nuevoTurno();
  pintarGente();
  pasarMando(true);
}
// Las cartas propias de todos los que están en la sala, sin repetir
const cartasDeTodos = () => { const vistas = new Set(); return [...mias, ...(tele ? tele.gente.flatMap((j) => j.cartas || []) : [])].filter((c) => !vistas.has(c.titulo + c.pasos) && vistas.add(c.titulo + c.pasos)).slice(0, 150); };

function duenoDelTurno() {
  const aqui = (n) => { const j = n && buscar(n); return j && presente(j) ? j : null; }, manda = tele.gente.find((j) => j.id === tele.jefe);
  if (!$("final").hidden) return manda;
  if (estado.juego === "torneo" && estado.torneo) return aqui(estado.torneo.vivos[0]) || aqui(estado.torneo.vivos[1]) || manda;
  const j = jugador()?.nombre;
  // Mientras alguien dice las palabras, otra persona marca si las dijo
  if (!$("reto").hidden) return estado.jugadores.map((_, k) => estado.jugadores[(estado.turno + 1 + k) % estado.jugadores.length].nombre).filter((n) => n !== j && n !== rival?.nombre).map(aqui).find(Boolean) || manda;
  return aqui(j) || manda;
}
const seVeEl = (el) => el.getClientRects().length > 0;
const contenedor = () => document.querySelector("dialog[open]") || [...document.querySelectorAll(".app > main")].find((m) => !m.hidden);
const botonesDe = (caja) => [...caja.querySelectorAll("button")].filter((b) => !b.disabled && seVeEl(b) && !b.closest("[inert]"));
function datosBoton(b, i) {
  const rueda = b.dataset.rueda && { letra: "Cambiar la letra", categoria: "Cambiar la categoría", tiempo: "Cambiar el tiempo" }[b.dataset.rueda];
  const chico = b.querySelector("small")?.textContent, texto = (b.querySelector("small") ? (b.querySelector("b") || b.querySelector("span:last-child"))?.textContent : b.getAttribute("aria-label") || b.textContent) || "";
  return { i, a: rueda || (b.matches(".tira") ? chico : ""), t: texto.trim().slice(0, 90), c: b.matches(".principal:not(.segundo), .pide") ? "principal" : b.matches(".si") ? "si" : b.matches(".no, .segundo") ? "no" : b.matches(".roja") ? "roja" : b.matches(".tira") ? "tira" : b.matches(".plano, .cerrar") ? "plano" : "" };
}
// Mira qué se puede tocar en la pantalla y se lo pone como botones a quien le toca
function pasarMando(todos) {
  if (!tele?.motor) return;
  $("escoger").classList.toggle("tapado", !!secreto);
  $("escoger").dataset.secreto = secreto || "";
  if (tele.app) { if (!presente(tele.app)) { tele.app = null; cerrarHojas(); } else return; }
  const caja = contenedor(), j = duenoDelTurno();
  if (!caja || !j) return;
  const final = caja.id === "final", lineas = [];
  let titulo = (caja.querySelector("h1, h2")?.textContent || "").trim();
  if (caja.id === "carta" && cartaActual) { const c = CARTAS[cartaActual.mazo + cartaActual.n]; titulo = `${$("cartaQuien").textContent}: ${c.titulo}`; lineas.push(...pasosDe(c, cartaActual.orden)); }
  else if (caja.id === "reto") { titulo = "Tú marcas si las dijo"; lineas.push(`${$("retoQuien").textContent}. ${$("retoCategoria").textContent}${$("retoLetra").hidden ? "" : `, con ${$("retoLetra").textContent}`}.`); }
  else if (caja.id === "escoger") lineas.push(...[$("escNota").textContent, ...[...caja.querySelectorAll(".leer p, .grito")].map((p) => p.textContent)].filter(Boolean));
  else if (caja.id === "reyes") lineas.push($("reyNombre").textContent, $("reyRegla").textContent);
  else if (final) lineas.push($("premio").textContent);
  // En el celular de quien juega se le habla de tú
  const yo = j.nombre, turno_ = jugador()?.nombre === yo;
  if (turno_ && [yo, `Le toca a ${yo}`, `Turno de ${yo}`].includes(titulo)) titulo = "Te toca";
  else if (turno_ && titulo.startsWith(`${yo}, `)) titulo = titulo.slice(yo.length + 2).replace(/^[¿¡]?./, (l) => l.toUpperCase());
  else if (turno_ && titulo.startsWith(`Carta para ${yo}: `)) titulo = titulo.slice(yo.length + 13);
  const v = { k: "botones", titulo, lineas: lineas.filter(Boolean).slice(0, 8), botones: final ? [{ i: "menu", t: "Escoger otro juego", c: "principal" }] : botonesDe(caja).map(datosBoton) };
  const clave = JSON.stringify([j.id, v]);
  if (clave === tele.ultimo && !todos) return;
  const cambia = tele.dueno !== j.id || todos;
  tele.ultimo = clave; tele.dueno = j.id;
  poner(j, v, (x) => {
    if (x === "menu") return irAlMenu();
    const c = contenedor(), b = c && botonesDe(c)[x], era = v.botones.find((o) => o.i === x);
    tele.ultimo = "";
    if (b && era && datosBoton(b, x).t === era.t) { b.click(); efecto("pop"); }
    setTimeout(pasarMando, 60);
  });
  const turno = jugador()?.nombre, texto = (o) => (o.nombre === turno && !$("reto").hidden ? mirar("¡Te toca!", $("retoModo").textContent, "grita") : final ? mirar("Se acabó", $("ganador").textContent, "risa") : estado.juego === "torneo" && estado.torneo ? (estado.torneo.vivos.slice(0, 2).includes(o.nombre) ? mirar("¡Vas tú!", `El duelo se juega en el celular de ${j.nombre}.`, "bravo") : mirar("Duelo", `${estado.torneo.vivos.slice(0, 2).join(" contra ")}.`)) : mirar(`Turno de ${turno}`, "Mira la pantalla."));
  tele.gente.forEach((o) => { if (o === j) return; const w = texto(o), igual = !cambia && JSON.stringify(w) === JSON.stringify(o.v); if (!igual) poner(o, w); });
  if (cambia) pintarGente();
}
let mandoT;
new MutationObserver(() => {
  if (!tele?.motor) return;
  $("escoger").classList.toggle("tapado", !!secreto); // antes de que se alcance a ver
  clearTimeout(mandoT);
  mandoT = setTimeout(pasarMando, 90);
}).observe(document.querySelector(".app"), { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "disabled"] });
document.querySelectorAll("dialog").forEach((d) => new MutationObserver(() => { if (tele?.motor) { clearTimeout(mandoT); mandoT = setTimeout(pasarMando, 90); } }).observe(d, { subtree: true, childList: true, attributes: true, attributeFilter: ["open", "disabled", "hidden"] }));

// Los minijuegos de tocar se abren en el celular de quien tiene el turno
function appEnCelular(nombre, titulo, orden, alDecidir) {
  const j = duenoDelTurno();
  if (!j) return;
  if (!alDecidir && enTodos(nombre)) return relampago(A_FIESTA[nombre]);
  tele.app = j;
  if (alDecidir) {
    const caja = $("tablero"), par = crear("div", null, "en-celular");
    apagar();
    par.append(...orden.map((n) => (buscar(n) ? persona(buscar(n), "bravo") : crear("b", n))));
    caja.replaceChildren(par, aviso2(`Jueguen en el celular de ${j.nombre}`));
    $("t7").textContent = titulo;
    $("hojaJuego").dataset.app = "";
    if (!$("hojaJuego").open) $("hojaJuego").showModal();
  } else avisar(`${titulo}: en el celular de ${j.nombre}`);
  tele.gente.forEach((o) => { if (o !== j) poner(o, mirar(titulo, `Se juega en el celular de ${j.nombre}.`)); });
  tele.ultimo = "";
  poner(j, { k: "app", nombre, titulo, orden, decide: !!alDecidir }, (x) => {
    if (Array.isArray(x?.tomaron)) x.tomaron.slice(0, 20).forEach(([n, k]) => { if (orden.includes(n) && Number.isInteger(k) && k > 0 && k < 6) tomar(n, k, true); });
    tele.app = null; tele.dueno = null;
    const gana = orden.includes(x?.gana) ? x.gana : null;
    if (alDecidir && x?.decidio) {
      const textos = Object.fromEntries(orden.map((n) => [n, String(x.textos?.[n] ?? "").slice(0, 60)]));
      return alDecidir(gana, textos, 0);
    }
    if (alDecidir) $("hojaJuego").close();
    pasarMando(true);
  });
}
function saltarMotor() {
  tele.app = null; tele.dueno = null; tele.ultimo = "";
  cerrarHojas();
  if (!$("final").hidden) return;
  clearInterval(reloj);
  girando = false;
  if (["torneo", "mano"].includes(estado.juego)) { avisar("Esto no se puede saltar"); return pasarMando(true); }
  siguienteTurno();
}

/* ---------- Tamaño ---------- */
// Los juegos de cartas se hicieron para un celular: en la tele se agrandan hasta llenar el alto
function medirTele() {
  if (!tele) return;
  const barras = $("teleBarra").offsetHeight + $("teleGente").offsetHeight, alto = innerHeight - barras;
  // En un televisor los juegos de cartas usan todo el ancho; en vertical quedan como en un celular
  const ancho = innerWidth > alto * 1.35, zoom = ancho ? Math.max(0.6, Math.min(innerWidth / 900, alto / 430, 3.4)) : Math.max(0.6, Math.min(innerWidth / 440, alto / 700, 2.4));
  document.body.classList.toggle("tele-ancha", ancho);
  document.body.style.setProperty("--zoom", zoom.toFixed(3));
  document.body.style.setProperty("--alto", `${Math.floor(alto / zoom)}px`);
  document.body.style.setProperty("--barras", `${barras}px`);
  document.body.style.setProperty("--arriba", `${$("teleBarra").offsetHeight}px`);
  $("escena").querySelectorAll(".esc").forEach(caber);
}
const alCambiarTamano = () => { clearTimeout(medirTele.t); medirTele.t = setTimeout(() => { medirTele(); acomodarCarta(); }, 120); };
addEventListener("resize", alCambiarTamano);
if (window.ResizeObserver) { const mira = new ResizeObserver(alCambiarTamano); ["teleGente", "teleBarra"].forEach((id) => mira.observe(document.getElementById(id))); }

/* ---------- Sin tele: quien pone la pantalla también juega, en este mismo celular ---------- */
function jugarAqui() {
  const marco = crear("iframe");
  marco.id = "propio"; marco.title = "Mi control";
  marco.src = `${location.pathname}?mando#${tele.codigo}`;
  $("tele").append(marco);
  $("btnAqui").hidden = true;
  $("btnVoltear").hidden = false;
  mostrarPropio(true);
}
function mostrarPropio(si) {
  $("tele").classList.toggle("ve-propio", si);
  $("btnVoltear").textContent = si ? "Ver la pantalla" : "Ver mi control";
}
addEventListener("message", (e) => { if (e.origin === location.origin && tele && e.data?.propio) tele.propio = e.data.propio; });

/* ---------- Sonido de fondo, efectos y voz ---------- */
// Un compás de cumbia: bajo, guacharaca y una melodía corta. Todo se genera, no hay archivos
const TEMAS = {
  sala: { paso: 0.19, bajo: [110, 0, 0, 165, 0, 0, 131, 0, 98, 0, 0, 147, 0, 0, 123, 0], canto: [440, 0, 523, 0, 659, 0, 523, 0, 0, 0, 494, 0, 587, 0, 494, 0] },
  piensa: { paso: 0.23, bajo: [110, 0, 0, 0, 110, 0, 131, 0, 98, 0, 0, 0, 98, 0, 123, 0], canto: [] },
};
let tema = null, compas = 0, sigueEn = 0;
const musica = (cual) => { tema = cual; };
setInterval(() => {
  if (!tele || !tema || !tele.musica || !estado.sonido || !audio || audio.state !== "running" || document.hidden || tele.partida?.pausa) { sigueEn = 0; return; }
  const { paso, bajo, canto } = TEMAS[tema];
  if (sigueEn < audio.currentTime) sigueEn = audio.currentTime + 0.05;
  while (sigueEn < audio.currentTime + 0.6) {
    const i = compas++ % 16, en = sigueEn - audio.currentTime;
    if (bajo[i]) pitar(bajo[i], paso * 1.6, en, 0.075, "triangle");
    if (canto[i] && Math.floor(compas / 32) % 2) pitar(canto[i], paso * 0.9, en, 0.022, "triangle");
    if (i % 4 !== 0) pitar(5200 + (i % 2) * 900, 0.025, en, 0.006);
    sigueEn += paso;
  }
}, 250);
const efecto = (cual) => ({
  entra: () => { melodia([392, 523, 659]); }, pop: () => pitar(560, 0.07, 0, 0.1, "triangle"),
  toma: () => [220, 262, 330, 262].forEach((n, i) => pitar(n, 0.12, i * 0.09, 0.1, "triangle")),
  tambor: () => Array.from({ length: 14 }, (_, i) => pitar(140 + i * 5, 0.05, i * 0.075, 0.07, "triangle")),
  si: () => melodia([523, 784]), no: () => melodia([262, 196]),
})[cual]?.();
function decir(texto) {
  if (!tele?.voz || !estado.sonido) return;
  if (window.VozApp) return VozApp.decir(texto.replace(/_+/g, " mmm ")); // en la app de Android lee el celular
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const v = new SpeechSynthesisUtterance(texto.replace(/_+/g, " mmm "));
  const voces = speechSynthesis.getVoices().filter((o) => /^es/i.test(o.lang));
  v.voice = voces.find((o) => /CO|MX|US|419/.test(o.lang)) || voces[0] || null;
  v.lang = v.voice?.lang || "es-CO"; v.rate = 1.05;
  speechSynthesis.speak(v);
}
