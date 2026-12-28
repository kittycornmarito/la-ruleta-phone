// La conexión de la fiesta. La página no tiene servidor: los mensajes van por un servicio público (MQTT 3.1.1), cifrados.
// Hay dos canales: «h» lleva lo de los celulares a la pantalla y «s» lo de la pantalla a los celulares.
const LETRAS_SALA = "BCDFGHJKLMNPQRSTVWXZ"; // sin vocales: así un código nunca forma una palabra
// La primera letra del código dice cuál servicio se usa, para que todos caigan en el mismo
const SERVICIOS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
const servicioDe = (codigo) => SERVICIOS[LETRAS_SALA.indexOf(codigo[0]) % SERVICIOS.length];
const alAzar = (n) => [...crypto.getRandomValues(new Uint8Array(n))];
const codigoNuevo = () => alAzar(4).map((b) => LETRAS_SALA[b % LETRAS_SALA.length]).join("");
const idNuevo = () => alAzar(5).map((b) => b.toString(16).padStart(2, "0")).join("");
const aTexto = (b) => btoa(String.fromCharCode(...b)), aBytes = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

/* ---------- MQTT, lo justo para publicar y escuchar un canal ---------- */
const ESCRIBE = new TextEncoder(), LEE = new TextDecoder();
const pegar = (...partes) => { const t = new Uint8Array(partes.reduce((s, p) => s + p.length, 0)); let i = 0; partes.forEach((p) => { t.set(p, i); i += p.length; }); return t; };
const conLargo = (b) => pegar([b.length >> 8, b.length & 255], b);
function paquete(tipo, ...partes) {
  const cuerpo = pegar(...partes), largo = [];
  let n = cuerpo.length;
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; largo.push(b); } while (n);
  return pegar([tipo], largo, cuerpo);
}
function abrirCanal(url, oye, habla, despedida, { listo, llega, cae }) {
  const ws = new WebSocket(url, "mqtt"), OYE = ESCRIBE.encode(oye), HABLA = ESCRIBE.encode(habla);
  let cola = new Uint8Array(0), pulso, muerto = false, visto = Date.now();
  ws.binaryType = "arraybuffer";
  const morir = () => { if (muerto) return; muerto = true; clearInterval(pulso); clearTimeout(tope); try { ws.close(); } catch {} cae(); };
  const tope = setTimeout(morir, 7000); // si no conecta en ese tiempo, se intenta otra vez
  ws.onopen = () => ws.send(paquete(0x10, conLargo(ESCRIBE.encode("MQTT")), [4, 0x06, 0, 20], conLargo(ESCRIBE.encode(`sf${idNuevo()}`)), conLargo(HABLA), conLargo(despedida)));
  ws.onclose = ws.onerror = morir;
  ws.onmessage = ({ data }) => {
    if (muerto) return;
    visto = Date.now();
    cola = pegar(cola, new Uint8Array(data));
    for (;;) {
      let largo = 0, i = 1, m = 1, b;
      do { if (i >= cola.length) return; b = cola[i++]; largo += (b & 127) * m; m *= 128; } while (b & 128);
      if (largo > 900000) return morir();
      if (cola.length < i + largo) return;
      const tipo = cola[0] >> 4, cuerpo = cola.slice(i, i + largo);
      cola = cola.slice(i + largo);
      if (tipo === 2) { if (cuerpo[1]) return morir(); ws.send(paquete(0x82, [0, 1], conLargo(OYE), [0])); }
      if (tipo === 9) { clearTimeout(tope); listo(); }
      if (tipo === 3) llega(cuerpo.slice(2 + (cuerpo[0] << 8) + cuerpo[1]));
    }
  };
  pulso = setInterval(() => { if (Date.now() - visto > 22000) return morir(); if (ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0])); }, 7000);
  return {
    publicar: (b) => { if (ws.readyState === 1) ws.send(paquete(0x30, conLargo(HABLA), b)); },
    cerrar: () => { muerto = true; clearInterval(pulso); clearTimeout(tope); try { ws.send(new Uint8Array([0xe0, 0])); ws.close(); } catch {} },
  };
}

/* ---------- Cifrado y compresión ---------- */
// El código de 4 letras solo sirve para saludar. Con él se acuerda (ECDH) una llave larga al azar, y con esa va todo lo demás
const AES = (bytes) => crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
async function saludoDe(codigo) {
  const base = await crypto.subtle.importKey("raw", ESCRIBE.encode(codigo), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: ESCRIBE.encode("severa flor, fiesta"), iterations: 150000, hash: "SHA-256" }, base, 384));
  return { llave: await AES(bits.slice(0, 32)), tema: `severaflor/${[...bits.slice(32)].map((b) => b.toString(16).padStart(2, "0")).join("")}` };
}
const CURVA = { name: "ECDH", namedCurve: "P-256" };
async function parNuevo() {
  const par = await crypto.subtle.generateKey(CURVA, false, ["deriveBits"]);
  return { par, publica: aTexto(new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey))) };
}
async function entreDosLlaves({ par }, otra) {
  const publica = await crypto.subtle.importKey("raw", aBytes(otra), CURVA, false, []);
  return AES(await crypto.subtle.digest("SHA-256", await crypto.subtle.deriveBits({ name: "ECDH", public: publica }, par.privateKey, 256)));
}
const porTubo = async (bytes, tubo) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(tubo)).arrayBuffer());
async function cerrarCaja(llave, dato) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return pegar(iv, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, llave, await porTubo(ESCRIBE.encode(JSON.stringify(dato)), new CompressionStream("gzip")))));
}
async function abrirCaja(llave, caja) {
  return JSON.parse(LEE.decode(await porTubo(await crypto.subtle.decrypt({ name: "AES-GCM", iv: caja.slice(0, 12) }, llave, caja.slice(12)), new DecompressionStream("gzip"))));
}
const redSirve = () => !!(window.CompressionStream && window.DecompressionStream && crypto.subtle);

/* ---------- Un extremo de la sala ---------- */
// pantalla: true en el celular o computador que lleva el juego. llave: la larga, si ya se tiene (32 bytes en texto)
// alRecibir(mensaje) y alCambiar(conectado). Se reconecta solo
async function abrirRed({ codigo, id, pantalla, llave = null, alRecibir, alCambiar, alFallar }) {
  const { llave: corta, tema } = await saludoDe(codigo), mio = await parNuevo();
  const red = { codigo, conectada: false, larga: llave && (await AES(aBytes(llave))) };
  const oye = `${tema}/${pantalla ? "h" : "s"}`, habla = `${tema}/${pantalla ? "s" : "h"}`;
  let canal, cerrada = false, intentos = 0, reintento, entrada = Promise.resolve(), salida = Promise.resolve(), saluda;
  // Cada caja lleva adelante un 0 (llave corta) o un 1 (llave larga)
  const mandar = (dato, larga) => {
    salida = salida.then(() => cerrarCaja(larga ? red.larga : corta, { ...dato, de: id })).then((caja) => canal?.publicar(pegar([larga ? 1 : 0], caja))).catch(() => {});
    return salida;
  };
  const hola = () => mandar({ t: "hola", pub: mio.publica }, false);
  async function recibir(caja) {
    const larga = caja[0] === 1;
    if (larga && !red.larga) return;
    const m = await abrirCaja(larga ? red.larga : corta, caja.slice(1));
    if (!m || m.de === id || (m.para && m.para !== id)) return;
    if (m.t === "hola") {
      if (!pantalla) return;
      const entre = await entreDosLlaves(mio, m.pub);
      return mandar({ t: "llave", para: m.de, pub: mio.publica, caja: aTexto(await cerrarCaja(entre, llave)) }, false);
    }
    if (m.t === "llave") {
      if (pantalla) return;
      red.larga = await AES(aBytes(await abrirCaja(await entreDosLlaves(mio, m.pub), aBytes(m.caja))));
      clearInterval(saluda);
      return alCambiar(true);
    }
    if (larga || m.t === "chao") alRecibir(m);
  }
  async function conectar() {
    const adios = pegar([red.larga ? 1 : 0], await cerrarCaja(red.larga || corta, { t: "chao", de: id }));
    if (cerrada) return;
    canal = abrirCanal(servicioDe(codigo), oye, habla, adios, {
      listo: () => {
        red.conectada = true; intentos = 0;
        if (pantalla || red.larga) return alCambiar(true);
        // El saludo se repite hasta que la pantalla conteste
        let van = 0;
        hola();
        clearInterval(saluda);
        saluda = setInterval(() => { if (cerrada || red.larga) return clearInterval(saluda); if (++van > 5) { clearInterval(saluda); return alFallar?.("nadie"); } hola(); }, 1500);
      },
      // En orden: cada mensaje espera a que el anterior esté descifrado
      llega: (caja) => { entrada = entrada.then(() => { if (!cerrada) return recibir(caja); }).catch(() => {}); },
      cae: () => {
        if (cerrada) return;
        const nunca = !red.conectada && !intentos;
        red.conectada = false;
        alCambiar(false);
        if (nunca && alFallar?.("servicio")) return;
        reintento = setTimeout(conectar, Math.min(6000, 500 * 2 ** intentos++));
      },
    });
  }
  Object.assign(red, {
    enviar: (dato) => (red.larga ? mandar(dato, true) : Promise.resolve()),
    despertar: () => { if (!red.conectada && !cerrada) { clearTimeout(reintento); intentos = 0; reintento = setTimeout(conectar, 30); } },
    cerrar: async () => { if (red.larga && red.conectada) { mandar({ t: "chao" }, true); await salida; await new Promise((r) => setTimeout(r, 120)); } cerrada = true; clearInterval(saluda); clearTimeout(reintento); canal?.cerrar(); },
  });
  conectar();
  return red;
}
