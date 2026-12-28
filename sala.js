// Varios celulares en la misma partida, con un código.
// Es como pasar el celular, pero sin pasarlo: un solo celular «manda» a la vez (el de quien tiene el turno) y corre el juego
// completo. Los demás son un espejo: reciben fotos de la pantalla y las calcan. Al cambiar el turno, cambia quién manda.
// Los mensajes van cifrados con el código por un servicio público de mensajes (MQTT), porque la página no tiene servidor.
let sala = null; // { codigo, id, sesion, nombre, creador, epoca, mando, gente, canal, ... }. epoca sube cada vez que cambia el mando
const CLAVE_SALA = "severa-flor-sala", LETRAS_SALA = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // sin I ni O, que se confunden con números
// La primera letra del código dice cuál servicio se usa, para que todos caigan en el mismo
const SERVICIOS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
const servicioDe = (codigo) => SERVICIOS[LETRAS_SALA.indexOf(codigo[0]) % SERVICIOS.length];
const ENTRAN_TARDE = ["ruleta", "mazo", "tres", "reyes", "minis"]; // en los demás hay fichas, manos o duelos ya repartidos
const SECRETOS = ["infiltrado", "dibuja", "frente"]; // minijuegos en los que los demás no pueden ver la pantalla
const codigoNuevo = () => alAzar(6).map((b) => LETRAS_SALA[b % LETRAS_SALA.length]).join("");
const alAzar = (n) => [...crypto.getRandomValues(new Uint8Array(n))];
const idNuevo = () => alAzar(6).map((b) => b.toString(16).padStart(2, "0")).join("");

/* ---------- Mensajes: MQTT 3.1.1, lo justo para publicar y escuchar un canal ---------- */
const ESCRIBE = new TextEncoder(), LEE = new TextDecoder();
const pegar = (...partes) => { const t = new Uint8Array(partes.reduce((s, p) => s + p.length, 0)); let i = 0; partes.forEach((p) => { t.set(p, i); i += p.length; }); return t; };
const conLargo = (b) => pegar([b.length >> 8, b.length & 255], b);
function paquete(tipo, ...partes) {
  const cuerpo = pegar(...partes), largo = [];
  let n = cuerpo.length;
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; largo.push(b); } while (n);
  return pegar([tipo], largo, cuerpo);
}
function abrirCanal(url, tema, despedida, { listo, llega, cae }) {
  const ws = new WebSocket(url, "mqtt"), TEMA = ESCRIBE.encode(tema);
  let cola = new Uint8Array(0), pulso, muerto = false, visto = Date.now();
  ws.binaryType = "arraybuffer";
  const morir = () => { if (muerto) return; muerto = true; clearInterval(pulso); clearTimeout(tope); try { ws.close(); } catch {} cae(); };
  const tope = setTimeout(morir, 9000); // si no conecta en ese tiempo, se intenta otra vez
  ws.onopen = () => ws.send(paquete(0x10, conLargo(ESCRIBE.encode("MQTT")), [4, 0x06, 0, 40], conLargo(ESCRIBE.encode(`sf${idNuevo()}`)), conLargo(TEMA), conLargo(despedida)));
  ws.onclose = ws.onerror = morir;
  ws.onmessage = ({ data }) => {
    visto = Date.now();
    cola = pegar(cola, new Uint8Array(data));
    for (;;) {
      let largo = 0, i = 1, m = 1, b;
      do { if (i >= cola.length) return; b = cola[i++]; largo += (b & 127) * m; m *= 128; } while (b & 128);
      if (largo > 600000) return morir();
      if (cola.length < i + largo) return;
      const tipo = cola[0] >> 4, cuerpo = cola.slice(i, i + largo);
      cola = cola.slice(i + largo);
      if (tipo === 2) { if (cuerpo[1]) return morir(); ws.send(paquete(0x82, [0, 1], conLargo(TEMA), [0])); }
      if (tipo === 9) { clearTimeout(tope); listo(); }
      if (tipo === 3) llega(cuerpo.slice(2 + (cuerpo[0] << 8) + cuerpo[1]));
    }
  };
  pulso = setInterval(() => { if (Date.now() - visto > 45000) return morir(); if (ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0])); }, 15000);
  return { publicar: (b) => { if (ws.readyState === 1) ws.send(paquete(0x30, conLargo(TEMA), b)); }, cerrar: () => { muerto = true; clearInterval(pulso); clearTimeout(tope); try { ws.send(new Uint8Array([0xe0, 0])); ws.close(); } catch {} } };
}

/* ---------- Cifrado y compresión ---------- */
async function llavesDe(codigo) {
  const base = await crypto.subtle.importKey("raw", ESCRIBE.encode(codigo), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: ESCRIBE.encode("severa flor, sala"), iterations: 150000, hash: "SHA-256" }, base, 384));
  return { llave: await crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["encrypt", "decrypt"]), tema: `severaflor/${[...bits.slice(32)].map((b) => b.toString(16).padStart(2, "0")).join("")}` };
}
const porTubo = async (bytes, tubo) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(tubo)).arrayBuffer());
async function cerrarCaja(llave, dato) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return pegar(iv, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, llave, await porTubo(ESCRIBE.encode(JSON.stringify(dato)), new CompressionStream("gzip")))));
}
async function abrirCaja(llave, caja) {
  return JSON.parse(LEE.decode(await porTubo(await crypto.subtle.decrypt({ name: "AES-GCM", iv: caja.slice(0, 12) }, llave, caja.slice(12)), new DecompressionStream("gzip"))));
}

/* ---------- Entrar, salir y volver a conectarse ---------- */
const mando = () => !sala || sala.mando === sala.id;
const vivos = () => Object.entries(sala.gente).filter(([, g]) => g.vivo);
const telefonoDe = (nombre) => vivos().find(([, g]) => g.nombre === nombre)?.[0];
const nombreDe = (id) => sala.gente[id]?.nombre || "Otra persona";
const recordarSala = () => { try { const { codigo, id, nombre, tranqui, creador, epoca, mando: m } = sala; sessionStorage.setItem(CLAVE_SALA, JSON.stringify({ codigo, id, nombre, tranqui, creador, epoca, mando: m, estado })); } catch {} };

async function entrarSala(datos) {
  sala = { epoca: 0, mando: null, gente: {}, intentos: 0, ...datos, sesion: idNuevo(), salida: Promise.resolve(), entrada: Promise.resolve() };
  const esta = sala;
  sala.gente[sala.id] = { nombre: sala.nombre, tranqui: sala.tranqui, sesion: sala.sesion, vivo: true, creador: sala.creador };
  Object.assign(sala, await llavesDe(sala.codigo));
  if (sala !== esta) return;
  conectarSala();
  pedirPantallaPrendida();
  recordarSala();
}
async function conectarSala() {
  const esta = sala;
  esta.conectada = false;
  const adios = await cerrarCaja(esta.llave, { t: "chao", de: esta.id, sesion: esta.sesion });
  if (sala !== esta) return;
  esta.canal = abrirCanal(servicioDe(esta.codigo), esta.tema, adios, {
    listo: () => {
      esta.conectada = true; esta.intentos = 0; esta.nueva = false;
      saludar();
      if (mando()) difundir(true);
      pintarSala();
    },
    // En orden: cada mensaje espera a que el anterior esté descifrado
    llega: (caja) => { esta.entrada = esta.entrada.then(() => abrirCaja(esta.llave, caja)).then((m) => { if (sala === esta) recibir(m); }).catch(() => {}); },
    cae: async () => {
      if (sala !== esta) return;
      esta.conectada = false;
      // Nadie ha visto el código todavía: si ese servicio está caído, se cambia a un código del otro
      if (esta.nueva) {
        const malo = servicioDe(esta.codigo);
        while (servicioDe(esta.codigo) === malo) esta.codigo = codigoNuevo();
        Object.assign(esta, await llavesDe(esta.codigo));
        if (sala !== esta) return;
        recordarSala();
      }
      pintarSala();
      esta.reintento = setTimeout(conectarSala, Math.min(8000, 700 * 2 ** esta.intentos++));
    },
  });
}
// El saludo se repite hasta que el celular que manda contesta
function saludar() {
  clearInterval(sala.saludo);
  const hola = () => enviar("hola", { nombre: sala.nombre, tranqui: sala.tranqui, creador: sala.creador, sesion: sala.sesion, cartas: mias });
  let van = 0;
  hola();
  if (mando()) return;
  const esta = sala;
  sala.saludo = setInterval(() => {
    if (sala !== esta || sala.admitido) return clearInterval(esta.saludo);
    if (++van < 5) return hola();
    clearInterval(esta.saludo);
    if (sala.mando) return;
    olvidarSala();
    abrirSala();
    avisar("No encontré esa sala. Revisen el código");
  }, 1800);
}
function enviar(t, datos = {}) {
  const esta = sala, m = { t, de: sala.id, epoca: sala.epoca, mando: sala.mando, ...datos };
  esta.salida = esta.salida.then(() => cerrarCaja(esta.llave, m)).then((caja) => esta.canal?.publicar(caja)).catch(() => {});
}
function olvidarSala() {
  if (!sala) return;
  ["saludo", "relevo"].forEach((k) => clearInterval(sala[k]));
  ["reintento", "fotoT", "estadoT"].forEach((k) => clearTimeout(sala[k]));
  sala.canal?.cerrar();
  sala.pantalla?.release?.().catch(() => {});
  sala = null;
  try { sessionStorage.removeItem(CLAVE_SALA); } catch {}
  document.body.classList.remove("espejo", "en-sala");
  pintarSala();
}
async function salirSala() {
  const eraMio = sala.creador, tenia = mando(), otro = vivos().find(([id]) => id !== sala.id)?.[0];
  // Si tiene el turno, se lo deja a otro antes de irse
  if (tenia && otro) ceder(otro, true);
  enviar("chao", { sesion: sala.sesion });
  await sala.salida;
  await pausa(150);
  olvidarSala();
  if (eraMio) return tenia ? undefined : volverAlMenu();
  location.replace(location.pathname + location.search); // vuelve a lo que tenía guardado antes de entrar
}
async function pedirPantallaPrendida() {
  try { sala.pantalla = await navigator.wakeLock.request("screen"); } catch { /* algunos celulares no dejan */ }
}
document.addEventListener("visibilitychange", () => {
  if (!sala || document.visibilityState !== "visible") return;
  pedirPantallaPrendida();
  if (!sala.conectada && sala.llave) { clearTimeout(sala.reintento); sala.intentos = 0; sala.reintento = setTimeout(conectarSala, 50); }
});

/* ---------- Lo que llega ---------- */
function recibir(m) {
  if (!m || m.de === sala.id) return;
  if (m.t === "chao") {
    const g = sala.gente[m.de];
    if (!g || g.sesion !== m.sesion) return; // era una conexión vieja de alguien que ya volvió
    g.vivo = false;
    if (m.de === sala.mando) avisar(`Se desconectó ${nombreDe(m.de)}. Abran «Sala» para seguir aquí`); else if (g.nombre) avisar(`Se desconectó ${g.nombre}`);
    if (m.de === sala.mando && !$("enVivo").hidden) $("enVivo").textContent = `Se desconectó ${nombreDe(m.de)}. Toca «Sala»`;
    return pintarSala();
  }
  if (m.t === "hola") return llegaAlguien(m);
  if (m.epoca < sala.epoca) { if (mando()) difundir(true); return; } // venía atrasado: se le recuerda quién manda
  if (m.epoca > sala.epoca || (m.mando && m.mando !== sala.mando && (!sala.mando || m.mando < sala.mando))) {
    const mandaba = sala.mando === sala.id;
    sala.epoca = m.epoca; sala.mando = m.mando;
    if (mandaba && !mando()) hacerEspejo();
    recordarSala();
    pintarSala();
  }
  if (m.de === sala.mando) { clearInterval(sala.relevo); if (sala.gente[m.de]) sala.gente[m.de].vivo = true; }
  if (m.t === "sala") {
    const mio = m.gente[sala.id];
    sala.gente = m.gente;
    if (!mio) return saludar();
    mio.vivo = true;
    if (!sala.admitido) {
      sala.admitido = true;
      if ($("hojaSala").open) $("hojaSala").close();
      avisar(mio.nombre ? `Entraste como ${mio.nombre}` : "Ya empezaron: miras hasta la próxima");
    }
    pintarSala();
    if (!mando() && document.body.dataset.fase && $("inicio").hidden === false) mostrarEspera();
  }
  if (m.t === "estado" && !mando()) ponerEstado(m.estado);
  if (m.t === "foto" && !mando()) calcarFoto(m.foto);
  if (m.t === "toma" && m.mando === sala.id && sala.tomada !== m.epoca) tomarMando(m.estado);
}
function ponerEstado(nuevo) {
  if (!nuevo || !Array.isArray(nuevo.jugadores) || !JUEGOS[nuevo.juego] || !MODOS[nuevo.modo]) return;
  Object.assign(estado, nuevo, { sonido: estado.sonido });
  registrarPropias(estado.propias);
  recordarSala();
  if (sala.creador) guardar(); // la partida es suya: queda en su celular aunque juegue en otro
  pintarMesa(); pintarPuntos();
}

// Llega un celular. Contesta solo el que manda; si el que manda se recargó, los demás le devuelven la partida
function llegaAlguien(m) {
  const antes = sala.gente[m.de];
  if (m.de === sala.mando && !mando()) { if (antes) Object.assign(antes, { vivo: true, sesion: m.sesion }); return; }
  if (!mando()) return;
  let nombre = antes?.nombre ?? texto(m.nombre, 12);
  const ocupado = (n) => vivos().some(([id, g]) => id !== m.de && g.nombre?.toLowerCase() === n.toLowerCase());
  for (let k = 2; ocupado(nombre); k++) nombre = `${texto(m.nombre, 10)} ${k}`;
  // Si ese nombre ya estaba en la lista, es esa persona con su propio celular
  const ya = estado.jugadores.find((j) => j.nombre.toLowerCase() === nombre.toLowerCase());
  if (ya) nombre = ya.nombre;
  // Llegó tarde: si el juego lo permite, entra al final de la ronda. Se ajusta el turno para que siga el mismo jugador
  const entra = estado.jugando && !ya && nombre && ENTRAN_TARDE.includes(estado.juego) && estado.jugadores.length < 10;
  if (entra) {
    const n = estado.jugadores.length, fijo = sala.fijo === claveTurno();
    estado.turno = Math.floor(estado.turno / n) * (n + 1) + (estado.turno % n);
    estado.jugadores.push({ nombre, puntos: 0, fallos: 0, tranqui: !!m.tranqui });
    if (fijo) sala.fijo = claveTurno();
    guardar();
  }
  const cartas = (Array.isArray(m.cartas) ? m.cartas : []).slice(0, MAX_MIAS).map(limpiarCarta).filter(Boolean);
  sala.gente[m.de] = { nombre: estado.jugando && !ya && !entra ? null : nombre, quiere: nombre, tranqui: !!m.tranqui, sesion: m.sesion, vivo: true, creador: !!m.creador };
  (sala.cartas ||= {})[m.de] = cartas;
  if (ya && m.tranqui) ya.tranqui = true;
  if (!antes?.vivo && m.de !== sala.id) { avisar(`Entró ${nombre}`); pitar(660, 0.1); }
  sumarGente();
  difundir(true);
  pintarSala();
}
// Los que entraron desde su celular aparecen solos en la lista de jugadores
function sumarGente() {
  if (!sala || !mando() || estado.jugando) return;
  let entro = false;
  vivos().forEach(([, g]) => {
    g.nombre ||= g.quiere;
    if (estado.jugadores.some((j) => j.nombre === g.nombre)) return;
    estado.jugadores.push({ nombre: g.nombre, puntos: 0, fallos: 0, tranqui: g.tranqui });
    entro = true;
  });
  if (entro && !$("formInicio").hidden) pintarJugadores(true);
}
// Las cartas propias de todos los que están en la sala, sin repetir
const cartasDeTodos = () => { const vistas = new Set(); return [...mias, ...(sala ? Object.values(sala.cartas || {}).flat() : [])].filter((c) => !vistas.has(c.titulo + c.pasos) && vistas.add(c.titulo + c.pasos)).slice(0, 150); };

/* ---------- Cambiar quién manda ---------- */
// De quién es el turno que sigue
function quienSigue() {
  if (estado.juego === "torneo" && estado.torneo) { armarRonda(estado.torneo); return estado.torneo.vivos.find(telefonoDe) || estado.torneo.vivos[0]; }
  let t = estado.turno;
  if (estado.juego === "bus" && estado.bus) for (let k = 0; k < estado.jugadores.length && estado.bus[estado.jugadores[t % estado.jugadores.length].nombre]?.length >= PARADAS.length; k++) t++;
  return estado.jugadores[t % estado.jugadores.length]?.nombre;
}
const claveTurno = () => JSON.stringify([estado.turno, estado.torneo && [estado.torneo.vivos, estado.torneo.pasan, estado.torneo.marca]]);
// Se llama al empezar cada turno. Devuelve true si el turno se fue para otro celular
function pasarTurno() {
  if (!sala || !mando()) return !!sala;
  if (sala.fijo === claveTurno()) return false; // alguien pidió seguir en este celular
  // Quien no trajo celular juega en el de quien creó la sala
  const tel = telefonoDe(quienSigue()) || vivos().find(([, g]) => g.creador)?.[0];
  if (!tel || tel === sala.id) return false;
  ceder(tel);
  return true;
}
function ceder(tel, meVoy) {
  sala.epoca++; sala.mando = tel;
  const esta = sala, epoca = sala.epoca, pasar = () => enviar("toma", { estado: paraEnviar() });
  let van = 0;
  hacerEspejo();
  pasar();
  recordarSala(); pintarSala();
  if (meVoy) return;
  // Si ese celular no contesta, la partida no se queda trabada: sigue aquí
  clearInterval(sala.relevo);
  sala.relevo = setInterval(() => {
    if (sala !== esta || sala.epoca !== epoca) return clearInterval(esta.relevo);
    if (++van < 3) return pasar();
    clearInterval(esta.relevo);
    if (!sala.conectada) return;
    avisar(`El celular de ${nombreDe(tel)} no responde. Sigan aquí`);
    if (sala.gente[tel]) sala.gente[tel].vivo = false;
    traerTurno();
  }, 2500);
}
const paraEnviar = () => { const { sonido, ...resto } = estado; return resto; };
function traerTurno() {
  sala.epoca++; sala.mando = sala.id;
  sala.fijo = claveTurno();
  tomarMando(null);
}
function tomarMando(nuevo) {
  sala.tomada = sala.epoca;
  if (nuevo) ponerEstado(nuevo);
  document.body.classList.remove("espejo");
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  // La rueda quedó donde la dejó el otro celular
  Object.values(RUEDAS).forEach((r) => { r.giro = parseFloat(/rotate\((-?[\d.]+)/.exec(r.el.style.transform)?.[1]) || 0; });
  recordarSala(); pintarSala();
  if (estado.jugando) {
    nuevoTurno();
    if (mando()) { avisar("¡Te toca!"); vibrar([80, 60, 80]); melodia([523, 784]); }
  } else { ver("inicio", "mesa"); portada(); }
  if (mando()) difundir(true);
}
function hacerEspejo() {
  clearInterval(reloj); clearInterval(dadoT); apagar();
  girando = false;
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  document.body.classList.add("espejo");
}

/* ---------- Fotos: lo que ven los demás ---------- */
let secreto = null; // si no es null, los demás ven este texto y no la pantalla
const VIVAS = ["ruleta", "reto", "escoger", "reyes", "carta", "final"];
function tomarFoto() {
  const vista = VIVAS.find((v) => !$(v).hidden);
  if (!vista || !estado.jugando && vista !== "final") return { espera: true };
  if (secreto) return { vista: "espera", secreto };
  const limpio = (el) => {
    const c = el.cloneNode(true);
    c.querySelectorAll(".confeti, canvas").forEach((x) => x.remove());
    // Los dibujos no viajan: el otro celular los hace con el mismo dato
    c.querySelectorAll("[data-carta], [data-ficha], [data-fijo], .rueda").forEach((x) => { if (x.matches(".rueda")) x.dataset.fijo = ""; x.replaceChildren(); });
    return c.innerHTML;
  };
  const main = $(vista), hoja = document.querySelector("#hojaJuego[open], #hojaPiramide[open]"), app = $("hojaJuego").dataset.app;
  let html = limpio(main);
  // En «El mentiroso» nadie puede ver el dado
  if (vista === "carta" && cartaActual && CARTAS[cartaActual.mazo + cartaActual.n]?.escena === "si119") html = html.replace(/<svg id="dado"[\s\S]*?<\/svg>/, '<svg id="dado" hidden></svg>');
  return {
    vista, html, clase: main.className, mazo: main.dataset.mazo, fase: document.body.dataset.fase,
    hoja: hoja && (hoja.id === "hojaJuego" && SECRETOS.includes(app) ? { oculta: $("t7").textContent } : { id: hoja.id, html: limpio(hoja) }),
  };
}
function mandarFoto(aFuerza) {
  if (!sala?.conectada || !mando()) return;
  const foto = tomarFoto(), firma = JSON.stringify(foto);
  if (!aFuerza && firma === sala.firma) return;
  sala.firma = firma;
  enviar("foto", { foto });
}
// Manda quién está, la partida y la pantalla
function difundir(aFuerza) {
  if (!sala?.conectada || !mando()) return;
  enviar("sala", { gente: sala.gente });
  enviar("estado", { estado: paraEnviar() });
  mandarFoto(aFuerza);
}
function guardarEnSala() {
  recordarSala();
  if (!mando()) return;
  clearTimeout(sala.estadoT);
  sala.estadoT = setTimeout(() => { if (sala && mando() && sala.conectada) enviar("estado", { estado: paraEnviar() }); }, 250);
}
// Cualquier cambio en la pantalla pide una foto, como mucho cada 280 ms
new MutationObserver(() => {
  if (!sala || !mando() || sala.fotoT) return;
  const esta = sala;
  sala.fotoT = setTimeout(() => { esta.fotoT = null; if (sala === esta) mandarFoto(); }, 280);
}).observe(document.querySelector(".app"), { subtree: true, childList: true, attributes: true, characterData: true });
new MutationObserver(() => {
  if (!sala || !mando() || sala.fotoT) return;
  const esta = sala;
  sala.fotoT = setTimeout(() => { esta.fotoT = null; if (sala === esta) mandarFoto(); }, 280);
}).observe($id("hojaJuego"), { subtree: true, childList: true, attributes: true, characterData: true });
setInterval(() => { if (sala && mando()) difundir(true); }, 20000); // por si algún mensaje se perdió
function $id(id) { return document.getElementById(id); } // juego.js, donde vive $, carga después

// Solo pasa lo que el juego usa de verdad. Nada que pueda ejecutar código o traer algo de afuera
const PASAN = new Set("div,span,p,b,i,u,s,em,small,strong,h1,h2,h3,h4,ul,ol,li,dl,dt,dd,button,article,input,svg,g,path,circle,rect,ellipse,text,clippath".split(","));
function filtrar(html) {
  const doc = new DOMParser().parseFromString(`<body>${String(html)}</body>`, "text/html");
  doc.body.querySelectorAll("*").forEach((el) => {
    if (!PASAN.has(el.localName.toLowerCase())) return el.remove();
    [...el.attributes].forEach(({ name, value }) => {
      if (/^on|href|^src|^(form)?action$|^form$|^is$|^slot$/i.test(name) || (/url\s*\(|expression|@import/i.test(value) && !/^url\(#[\w-]+\)$/.test(value))) el.removeAttribute(name);
    });
  });
  return doc.body;
}
const CON_DATO = (el) => el.nodeType === 1 && (el.dataset.carta || el.dataset.ficha);
function copiar(n) {
  if (n.nodeType !== 1) return document.createTextNode(n.data ?? "");
  if (n.dataset.carta) { try { return crearCarta(JSON.parse(n.dataset.carta)); } catch { return crear("div"); } }
  const el = document.importNode(n, false);
  if (n.dataset.ficha && DIBUJOS[n.dataset.ficha]) el.replaceChildren(...dibujito(n.dataset.ficha).children);
  else calcarHijos(el, n);
  return el;
}
// Cambia solo lo que es distinto, para que las animaciones corran igual que en el celular que manda
function calcar(viejo, nuevo) {
  if (viejo.nodeType !== 1) { if (viejo.data !== nuevo.data) viejo.data = nuevo.data; return; }
  if (CON_DATO(nuevo) && (nuevo.dataset.carta !== viejo.dataset.carta || nuevo.dataset.ficha !== viejo.dataset.ficha)) {
    viejo.replaceWith(copiar(nuevo));
    if (nuevo.dataset.carta) repetir($("naipe"), "entra");
    return;
  }
  [...viejo.attributes].forEach(({ name }) => { if (!nuevo.hasAttribute(name)) viejo.removeAttribute(name); });
  [...nuevo.attributes].forEach(({ name, value }) => { if (viejo.getAttribute(name) !== value) viejo.setAttribute(name, value); });
  if (nuevo.localName === "input") viejo.value = nuevo.getAttribute("value") ?? viejo.value;
  if (!CON_DATO(nuevo) && nuevo.dataset.fijo == null) calcarHijos(viejo, nuevo);
}
function calcarHijos(viejo, nuevo) {
  const van = [...nuevo.childNodes], hay = [...viejo.childNodes];
  van.forEach((n, i) => {
    const v = hay[i];
    if (!v) viejo.append(copiar(n));
    else if (v.nodeType === n.nodeType && v.nodeName === n.nodeName && v.id === n.id) calcar(v, n);
    else v.replaceWith(copiar(n));
  });
  hay.slice(van.length).forEach((v) => v.remove());
}
let vistaCalcada = "";
function calcarFoto(f) {
  document.body.classList.add("espejo");
  if (!f || f.espera) return mostrarEspera();
  if (f.secreto) return mostrarEspera(f.secreto);
  if (!VIVAS.includes(f.vista)) return;
  const main = $(f.vista), clave = `${f.vista}|${f.fase}`, cambia = clave !== vistaCalcada || main.hidden;
  calcarHijos(main, filtrar(f.html));
  main.className = String(f.clase);
  if (f.mazo) main.dataset.mazo = f.mazo;
  if (cambia) {
    vistaCalcada = clave;
    ver(f.vista, /^(mesa|reto|urgente|bien|mal)$/.test(f.fase) ? f.fase : "mesa");
    if (f.vista === "final") { petalos(); melodia([523, 659, 784, 1047]); }
  }
  $("enVivo").hidden = f.vista === "final" || f.vista === "reto";
  const texto_ = f.hoja?.oculta ? `${nombreDe(sala.mando)} tiene «${texto(f.hoja.oculta, 40)}»` : `Juega ${nombreDe(sala.mando)}`;
  if ($("enVivo").textContent !== texto_) $("enVivo").textContent = texto_;
  if (f.vista === "carta") acomodarCarta();
  // La ventana del minijuego. Si alguien la cierra en su celular, no se le vuelve a abrir hasta el próximo
  const h = f.hoja;
  ["hojaJuego", "hojaPiramide"].forEach((id) => {
    const d = $(id);
    if (h?.id !== id) { if (d.open) d.close(); delete d.dataset.cerrada; return; }
    calcarHijos(d, filtrar(h.html));
    if (!d.open && !d.dataset.cerrada) d.showModal();
  });
}
function mostrarEspera(que) {
  document.body.classList.add("espejo");
  vistaCalcada = "";
  ["hojaJuego", "hojaPiramide"].forEach((id) => { if ($(id).open) $(id).close(); });
  const manda = nombreDe(sala.mando);
  if ($("espera").hidden) ver("espera", "mesa");
  $("enVivo").hidden = true;
  $("espTitulo").textContent = que ? texto(que, 60) : "Ya casi";
  $("espTexto").textContent = que ? "Cuando juegue una, la ven todos." : `${manda} está escogiendo el juego. Cuando empiece, sale aquí.`;
  $("espGente").replaceChildren(...estado.jugadores.map((j) => crear("li", j.nombre)));
}
// En el espejo no se toca nada: los toques avisan de quién es el turno
["pointerdown", "click", "keydown", "input"].forEach((e) => document.addEventListener(e, (ev) => {
  if (!sala || mando() || !ev.target.closest?.("#ruleta, #reto, #escoger, #reyes, #carta, #final, #tablero, #piramide, #armado, .destapar, #btnTapar")) return;
  if (e === "keydown" && !["Enter", " "].includes(ev.key)) return;
  ev.stopPropagation(); ev.preventDefault();
  if (e === "click" && ev.target.closest("button")) avisar(`Está jugando ${nombreDe(sala.mando)} en su celular`);
}, true));

/* ---------- La hoja de la sala ---------- */
const enlaceSala = () => `${location.origin}${location.pathname}#sala=${sala.codigo}`;
function abrirSala(codigo = "") {
  pintarSala(codigo);
  if (!$("hojaSala").open) $("hojaSala").showModal();
}
function pintarSala(codigo = "") {
  document.body.classList.toggle("en-sala", !!sala);
  $("btnPartida").textContent = sala ? "Sala" : "Nueva partida";
  $("tiraSala").textContent = sala?.nueva ? "Creando la sala…" : sala ? `Sala ${sala.codigo}: ${plural(vivos().length, "celular").replace("celulars", "celulares")}` : "Jugar en varios celulares";
  $("entrarSala").hidden = !!sala; $("dentroSala").hidden = !sala;
  if (!sala) {
    $("t9").textContent = "Varios celulares";
    if (codigo) $("codigoSala").value = codigo;
    return;
  }
  $("t9").textContent = "Sala";
  $("letrasSala").hidden = $("btnCompartir").hidden = !!sala.nueva; // el código sale cuando ya sirve
  if (!sala.nueva && $("letrasSala").dataset.codigo !== sala.codigo) {
    $("letrasSala").dataset.codigo = sala.codigo;
    $("letrasSala").setAttribute("aria-label", `Código: ${[...sala.codigo].join(" ")}`);
    $("letrasSala").replaceChildren(...[...sala.codigo].map((l, i) => { const b = crear("b", l); b.style.setProperty("--i", i); return b; }));
  }
  $("estadoSala").textContent = sala.conectada ? "Los demás abren esta página, tocan «Jugar en varios celulares» y escriben el código." : "Conectando…";
  $("genteSala").replaceChildren(...Object.entries(sala.gente).map(([id, g]) => {
    const li = crear("li", null, g.vivo ? "" : "ido");
    li.append(crear("span", g.nombre || `${g.quiere || "Alguien"} (mira)`), crear("small", !g.vivo ? "Desconectado" : id === sala.mando && estado.jugando ? "Tiene el turno" : id === sala.id ? "Este celular" : "Listo"));
    return li;
  }));
  $("btnTraer").hidden = mando() || !sala.mando;
  $("notaTraer").hidden = $("btnTraer").hidden;
  $("btnOtraPartida").hidden = !mando() || !estado.jugando;
}
async function compartirSala() {
  const url = enlaceSala();
  try {
    if (navigator.share) return await navigator.share({ title: "Severa Flor", text: `Entra a la sala ${sala.codigo}`, url });
    await navigator.clipboard.writeText(url);
    avisar("Enlace copiado");
  } catch (e) { if (e.name !== "AbortError") avisar(`El código es ${sala.codigo}`); }
}
function iniciarSala() {
  const nombre = () => { const n = texto($("nombreSala").value, 12); if (!n) { sacudir($("nombreSala").parentElement); avisar("Escribe tu nombre"); } return n; };
  const puede = () => {
    if (!$("mayorSala").checked) { sacudir($("mayorSala").closest(".mayor")); avisar("Es solo para mayores de 18"); return false; }
    if (!window.CompressionStream || !crypto.subtle) { avisar("Este navegador es muy viejo para esto. Actualícenlo"); return false; }
    return true;
  };
  $("btnCrearSala").onclick = () => {
    const n = nombre();
    if (!n || !puede()) return;
    const id = idNuevo(), codigo = codigoNuevo();
    estado.jugando = false;
    entrarSala({ codigo, id, nombre: n, tranqui: $("picanteSala").checked, creador: true, epoca: 1, mando: id, admitido: true, nueva: true });
    sumarGente(); guardar();
    pintarSala();
  };
  $("formSala").onsubmit = (e) => {
    e.preventDefault();
    const codigo = $("codigoSala").value.toUpperCase().replace(/[^A-Z]/g, ""), n = nombre();
    if (!n) return;
    if (codigo.length !== 6 || [...codigo].some((l) => !LETRAS_SALA.includes(l))) { sacudir($("codigoSala").parentElement); return avisar("El código tiene 6 letras"); }
    if (!puede()) return;
    entrarSala({ codigo, id: idNuevo(), nombre: n, tranqui: $("picanteSala").checked, creador: false });
    pintarSala();
  };
  $("tiraSala").onclick = () => abrirSala();
  $("btnCompartir").onclick = compartirSala;
  $("btnTraer").onclick = () => { $("hojaSala").close(); traerTurno(); };
  $("btnOtraPartida").onclick = () => { $("hojaSala").close(); $("hojaPartida").showModal(); };
  $("btnSalirSala").onclick = () => { $("hojaSala").close(); salirSala(); };
  document.querySelectorAll("#hojaJuego .cerrar, #hojaPiramide .cerrar").forEach((b) => b.addEventListener("click", () => { if (!mando()) b.closest("dialog").dataset.cerrada = 1; }));
  const deEnlace = () => {
    const c = /^#sala=([A-Za-z]{6})$/.exec(location.hash)?.[1];
    if (!c || sala) return;
    history.replaceState(null, "", location.pathname + location.search);
    abrirSala(c.toUpperCase());
  };
  addEventListener("hashchange", deEnlace);
  let antes = null;
  try { antes = JSON.parse(sessionStorage.getItem(CLAVE_SALA)); } catch {}
  if (!antes?.codigo) { pintarSala(); deEnlace(); return false; }
  // Se recargó la página en medio de una sala: vuelve a donde estaba
  const { estado: suya, ...datos } = antes;
  if (suya) Object.assign(estado, suya);
  registrarPropias(estado.propias);
  entrarSala({ ...datos, admitido: datos.mando === datos.id, fijo: datos.mando === datos.id ? claveTurno() : null });
  pintarSala();
  if (mando()) return false;
  mostrarEspera();
  $("espTitulo").textContent = "Volviendo a la sala…";
  return true;
}
