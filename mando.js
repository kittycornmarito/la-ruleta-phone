// El control: lo que ve cada persona en su celular. La pantalla manda qué mostrar (una «vista») y aquí se dibuja y se contesta.
const AQUI = new URLSearchParams(location.search).has("mando"); // dentro del mismo celular que hace de pantalla
const GUARDA_MANDO = `severa-flor-mando${AQUI ? "-aqui" : ""}`;
const leerMando = () => { try { const m = JSON.parse(localStorage.getItem(GUARDA_MANDO)); return m && Date.now() - m.cuando < 8 * 3600e3 ? m : null; } catch { return null; } };
const guardarMando = () => { try { localStorage.setItem(GUARDA_MANDO, JSON.stringify({ codigo: mando.codigo, id: mando.id, nombre: mando.nombre, cuando: Date.now() })); } catch {} };

/* ---------- Entrar y salir ---------- */
async function entrarMando(codigo, nombre) {
  if (!redSirve()) return errorEntrada("Este navegador es muy viejo. Prueba con Chrome o Safari al día.");
  mando?.red?.cerrar();
  const antes = leerMando(), este = mando = { codigo, nombre, id: antes?.codigo === codigo ? antes.id : idNuevo(), n: null, v: null, dentro: false };
  $("btnUnirse").disabled = true; rotular("btnUnirse", "Entrando…");
  errorEntrada("");
  const entrar = () => este.red?.enviar({ t: "entrar", nombre: este.nombre, pinta: miPinta(), cartas: mias.slice(0, 60) });
  const red = await abrirRed({
    codigo, id: este.id, pantalla: false,
    alRecibir: (m) => { if (mando === este) recibirMando(m); },
    alCambiar: (si) => { if (mando !== este) return; $("mando").classList.toggle("sin-red", !si); if (si) { entrar(); if (este.n != null) este.red.enviar({ t: "aqui", n: este.n }); } },
    alFallar: (por) => { if (mando !== este) return; if (!este.dentro && por === "nadie") salirMando("No hay ninguna sala abierta con ese código. Míralo otra vez en la pantalla."); },
  });
  if (mando !== este) return red.cerrar();
  este.red = red;
  este.entrar = entrar;
  let vueltas = 0;
  este.latido = setInterval(() => {
    if (!red.conectada) return;
    if (este.dentro) red.enviar({ t: "aqui", n: este.n }); else if (red.larga && ++vueltas % 2) entrar();
  }, 2500);
}
function salirMando(por) {
  const era = mando;
  mando = null;
  if (era) { clearInterval(era.latido); clearInterval(era.insiste); clearInterval(era.barra); era.red?.cerrar(); }
  if (AQUI) return;
  apagar();
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  document.body.className = "";
  document.body.style.cssText = "";
  $("mando").hidden = true;
  history.replaceState(null, "", location.pathname);
  $("btnUnirse").disabled = false; rotular("btnUnirse", "Entrar");
  abrirEntrada(era?.codigo, true);
  errorEntrada(por || "");
}
const errorEntrada = (t) => { $("errorEntrada").textContent = t; $("errorEntrada").hidden = !t; if (t) sacudir($("errorEntrada")); };
function abrirEntrada(codigo = "", control = !!codigo) {
  mostrarInicio("entrada");
  $("queEs").hidden = control;
  $("formEntrada").hidden = !control;
  if (!control) return;
  $("codigo").value = codigo || (EN_APP && leerMando()?.codigo) || ""; // si el celular cerró la app, no hay que volver a pedir el código
  $("miNombre").value ||= leerMando()?.nombre || "";
  contarNombre();
  if (matchMedia("(pointer: fine)").matches) (codigo ? $("miNombre") : $("codigo")).focus();
}
const contarNombre = () => { $("vanLetras").textContent = 12 - $("miNombre").value.length; };

function recibirMando(m) {
  if (m.t === "chao") return $("mando").classList.add("sin-tele");
  $("mando").classList.remove("sin-tele");
  if (m.t === "quien") return mando.entrar();
  if (m.t === "no") return salirMando({ nombre: "Escribe otro nombre, ese no sirve.", repetido: "Ya hay alguien con ese nombre. Ponle un apellido o un apodo.", lleno: `La sala está llena: caben ${10}.`, fuera: "Te sacaron de la sala. Puedes volver a entrar." }[m.por] || "No se pudo entrar.");
  if (m.t === "ok") { Object.entries(mando.ops || {}).forEach(([que, op]) => { if (op.k === m.k) { clearInterval(op.insiste); delete mando.ops[que]; } }); return; }
  if (m.t === "gente") return pintarSacar(m.lista);
  if (m.t !== "vista" || !m.v) return;
  if (!mando.dentro) {
    mando.dentro = true;
    guardarMando();
    $("inicio").hidden = true;
    document.body.className = "en-mando";
    $("mando").hidden = false;
    if (!AQUI) history.replaceState(null, "", `${location.pathname}#${mando.codigo}`);
    else parent.postMessage({ propio: mando.id }, location.origin);
    despierta();
  }
  const yo = JSON.stringify([m.yo, m.jugando, m.pausa, m.tinte]);
  if (yo !== mando.visto) { const antes = mando.yo?.tragos; mando.visto = yo; Object.assign(mando, { yo: m.yo, jugando: m.jugando, pausa: m.pausa, nombre: m.yo.nombre }); pintarCabeza(m.tinte); if (antes !== m.yo.tragos && antes != null) repetir($("mandoTragos").lastElementChild, "t-cae"); if ($("hojaMando").open && $("opcionesMando").querySelector(".mis-tragos")) abrirMisTragos(); }
  if (m.n === mando.n) return;
  clearInterval(mando.insiste);
  const antes = mando.v;
  mando.n = m.n;
  if (JSON.stringify(antes) === JSON.stringify(m.v) && m.v.k !== "botones") return desbloquear();
  mando.v = m.v;
  // El mismo encargo con un error: no se borra lo escrito
  if (antes && antes.clave && antes.clave === m.v.clave && m.v.error) return mostrarError(m.v.error);
  dibujarVista(m.v, antes);
}
// La respuesta se repite hasta que la pantalla la reciba
function contestar(x) {
  if (!mando) return;
  const n = mando.n, k = mando.v?.k, manda = () => mando?.red?.enviar({ t: "r", n, k, x });
  clearInterval(mando.insiste); clearTimeout(mando.borra);
  manda();
  mando.insiste = setInterval(() => { if (mando?.n !== n) return clearInterval(mando?.insiste); manda(); }, 1300);
  $("mandoCuerpo").classList.add("enviando");
  vibrar(20);
}
const desbloquear = () => $("mandoCuerpo").classList.remove("enviando");
// Lo que lleva escrito o dibujado, por si se acaba el tiempo
function borrador(x) {
  if (!mando) return; // con un solo celular no hay a quién mandárselo
  clearTimeout(mando.borra);
  const n = mando.n;
  mando.borra = setTimeout(() => { if (mando?.n === n) mando.red?.enviar({ t: "b", n, x: typeof x === "function" ? x() : x }); }, 700);
}
function ordenar(que, x) {
  const op = { k: idNuevo() }, manda = () => mando?.red?.enviar({ t: "op", k: op.k, que, x });
  mando.ops ||= {};
  clearInterval(mando.ops[que]?.insiste); // de cada cosa vale la última orden
  mando.ops[que] = op;
  manda();
  let van = 0;
  op.insiste = setInterval(() => (++van > 8 ? clearInterval(op.insiste) : manda()), 1200);
}

/* ---------- Lo que se ve ---------- */
function pintarCabeza(color) {
  const { yo, pausa } = mando, fondo = /^#[0-9a-f]{6}$/i.test(color) ? color : "#a51d2d", oscuro = contraste(fondo) === TINTA;
  const c = document.body.style;
  c.setProperty("--fondo", fondo); c.setProperty("--sombra", `color-mix(in srgb, ${fondo} 90%, #000)`); c.setProperty("--texto", oscuro ? TINTA : PAPEL);
  c.setProperty("--boton", oscuro ? TINTA : "#ffd23f"); c.setProperty("--enboton", oscuro ? PAPEL : TINTA); c.setProperty("--resalta", oscuro ? TINTA : "#ffd23f");
  document.querySelector('meta[name="theme-color"]').content = fondo;
  $("mandoYo").style.setProperty("--suyo", placa(yo.muneco));
  $("mandoYo").replaceChildren(muneco(yo.muneco, "feliz"), crear("b", yo.nombre), ...(yo.jefe ? [crear("small", "Tú mandas")] : []));
  $("mandoTragos").replaceChildren(dibujito("vaso"), crear("b", yo.tragos || 0));
  $("mandoTragos").setAttribute("aria-label", `Llevas ${plural(yo.tragos || 0, "trago")}. Tocar para corregir`);
  $("mando").classList.toggle("en-pausa", !!pausa);
}
function mostrarError(t) {
  desbloquear();
  const e = $("mandoCuerpo").querySelector(".error-mando");
  if (!e) return;
  e.textContent = t; e.hidden = false;
  sacudir(e); vibrar([60, 40, 60]);
}
const bEnviar = (texto, fn) => { const b = amarillo(texto, fn); b.classList.add("enviar"); return b; };
const pregunta = (t) => crear("h1", t, t.length > 60 ? "larga" : "");
function dibujarVista(v, antes) {
  const caja = $("mandoCuerpo"), igual = antes?.k === v.k && ["sala", "menu"].includes(v.k), y = igual ? caja.scrollTop : 0;
  // En la sala solo se cambia lo que cambió: nadie pierde lo que está haciendo porque entró otra persona
  if (igual && v.k === "sala" && mando.sala?.caja.isConnected) { desbloquear(); return mando.sala.pon(v); }
  apagarMando();
  if (antes?.k === "app" && v.k !== "app" && $("hojaJuego").open) { mando.cerrando = true; $("hojaJuego").close(); }
  desbloquear();
  const dentro = crear("div", null, `vm vm-${v.k}${igual ? " quieta" : ""}`);
  caja.replaceChildren(dentro);
  document.activeElement?.blur?.();
  (VISTAS[v.k] || VISTAS.mira)(dentro, v, contestar);
  if (v.seg && !["mira"].includes(v.k)) ponerBarra(dentro, v);
  caja.scrollTop = y;
  if (!igual && !["mira"].includes(v.k)) { vibrar(v.k === "toma" ? [120, 60, 120] : 35); pitar(620, 0.07, 0, 0.08, "triangle"); }
}
let alApagar = [];
const apagarMando = () => { alApagar.forEach((f) => f()); alApagar = []; clearInterval(mando?.barra); };
const luego = (fn, ms) => { const t = setTimeout(fn, ms); alApagar.push(() => clearTimeout(t)); return t; };
const repite = (fn, ms) => { const t = setInterval(fn, ms); alApagar.push(() => clearInterval(t)); return t; };
function ponerBarra(caja, v) {
  if (mando.plazo?.clave !== v.clave) mando.plazo = { clave: v.clave, total: v.seg * 1000, queda: v.seg * 1000 };
  const p = mando.plazo, b = crear("div", null, "plazo"), i = crear("i");
  b.append(i); caja.prepend(b);
  let antes = Date.now();
  const tic = () => { const a = Date.now(); if (!mando?.pausa) p.queda -= a - antes; antes = a; i.style.transform = `scaleX(${Math.max(0, p.queda / p.total)})`; b.classList.toggle("poco", p.queda < 8000); };
  tic();
  mando.barra = setInterval(tic, 250);
}

const VISTAS = {
  mira(caja, v) {
    caja.append(muneco(mando.yo.muneco, v.cara || "feliz"), pregunta(v.titulo), crear("p", v.texto));
    if (mando.yo.jefe && mando.jugando) caja.append(seguir());
  },
  toma(caja, v) {
    const vasos = crear("div", null, "vasos");
    vasos.append(...Array.from({ length: v.n }, () => dibujito("vaso")));
    caja.append(muneco(mando.yo.muneco, "mareado"), crear("h1", `Toma ${plural(v.n, "trago")}`), vasos, crear("p", v.texto), crear("small", "Del tamaño que quieras. El agua también cuenta."));
    if (mando.yo.jefe && mando.jugando) caja.append(seguir());
  },
  sala(caja, v, al) {
    const mandar = (x) => { guardarPinta(x); clearTimeout(mando.vistiendo); mando.vistiendo = setTimeout(() => { mando.vistiendo = null; ordenar("pinta", x); }, 220); };
    const ropa = vestuario({ pinta: v.muneco, ocupadas: v.ocupados, alCambiar: mandar }), pico = crear("button", null, "casilla-mando"), nota = crear("p", null, "nota-mando"), pie = crear("div", null, "pie-mando");
    if (miPinta() !== v.muneco) guardarPinta(v.muneco);
    pico.type = "button"; pico.setAttribute("role", "switch");
    pico.append(crear("i"), crear("span", "Jugar sin picante"));
    const empezar = bEnviar("", () => al({ que: "empezar" })), espera_ = crear("p", null, "nota-mando");
    pie.append(empezar, espera_);
    caja.append(crear("h1", "Arma tu personaje"), ropa.el, pico, nota, pie);
    const pon = (w) => {
      ropa.ocupar(w.ocupados);
      if (!mando.vistiendo && !mando.ops?.pinta) ropa.poner(w.muneco);
      pico.setAttribute("aria-checked", w.tranqui);
      pico.onclick = () => al({ tranqui: !w.tranqui });
      nota.textContent = w.tranqui ? "No te van a salir cartas ni preguntas provocativas." : "Puedes negarte a lo que sea, cuando sea, sin castigo.";
      empezar.hidden = !w.manda; empezar.disabled = w.van < 2;
      empezar.firstElementChild.textContent = w.van > 1 ? `Empezar con ${w.van}` : "Falta más gente";
      espera_.hidden = w.manda;
      espera_.textContent = `Van ${w.van}. Cuando estén todos, ${w.jefe} empieza.`;
    };
    mando.sala = { caja, pon };
    pon(v);
  },
  menu(caja, v, al) {
    const grupos = crear("div", null, "grupos-mando"), carteles = crear("div", null, "juegos-mando"), tranca = v.grupo === "picante" && !v.pica;
    grupos.setAttribute("role", "group"); grupos.setAttribute("aria-label", "Tipos de juego");
    grupos.append(...Object.entries(GRUPOS).map(([k, t]) => { const b = boton(t, `g-${k}`, () => (k === "picante" && !v.pica ? prender() : al({ grupo: k }))); b.setAttribute("aria-pressed", k === v.grupo); return b; }));
    // Los picantes piden permiso: se explica qué cambia y se prende con un toque
    const prender = () => {
      const aviso_ = crear("div", null, "juego-mando prender");
      aviso_.append(crear("h2", "Juegos picantes"), crear("p", v.tranquis ? "Alguien pidió jugar sin picante, así que hoy no salen." : "Las preguntas y los retos se vuelven subidos de tono. Cualquiera puede decir que no, siempre, sin tomar."));
      if (!v.tranquis) aviso_.append(bEnviar("Prender picante", () => al({ fuerza: "picante" })));
      grupos.nextElementSibling?.matches(".prender") ? repetir(grupos.nextElementSibling, "t-asoma") : grupos.after(aviso_);
    };
    carteles.append(...Object.entries(FIESTA).filter(([, f]) => f.grupo === v.grupo && !tranca).map(([id, f]) => {
      const sel = id === v.sel, falta = v.van < f.min, d = crear("div", null, `juego-mando${sel ? " sel" : ""}${falta ? " no-da" : ""}`), b = crear("button");
      b.type = "button"; b.setAttribute("aria-expanded", sel);
      d.style.setProperty("--c", f.color); d.style.setProperty("--l", contraste(f.color));
      b.append(dibujito(f.dibujo), crear("b", f.nombre));
      if (falta) b.append(crear("small", `Desde ${f.min}`));
      b.onclick = () => al({ que: "ver", id });
      d.append(b);
      if (sel) d.append(crear("p", f.que), falta ? crear("p", `Necesita ${f.min} personas o más. Son ${v.van}.`) : bEnviar("Jugar", () => al({ que: "jugar", id })));
      return d;
    }));
    const opciones = (titulo, clave, de, val) => {
      const f = crear("fieldset", null, "fichas-mando");
      f.append(crear("legend", titulo), ...Object.entries(de).map(([k, [t]]) => { const b = crear("button", t, k === val ? "sel" : ""); b.type = "button"; b.setAttribute("aria-pressed", k === val); b.onclick = () => al({ [clave]: k }); return b; }));
      return f;
    };
    const voz = crear("button", null, "casilla-mando");
    voz.type = "button"; voz.setAttribute("role", "switch"); voz.setAttribute("aria-checked", v.voz);
    voz.append(crear("i"), crear("span", "Que la pantalla lea en voz alta"));
    voz.onclick = () => al({ voz: !v.voz });
    const azar_ = boton("Que escoja la suerte", "ancho-mando", () => al({ que: "azar" }));
    azar_.prepend(dibujito("dado"));
    caja.append(crear("h1", "¿A qué jugamos?"), grupos, carteles, azar_, crear("h2", "Ajustes"), opciones("Tono", "fuerza", FUERZAS, v.fuerza));
    if (v.tranquis && ["picante", "muy"].includes(v.fuerza)) caja.append(crear("p", "Hay alguien jugando sin picante: no salen los juegos subidos de tono ni preguntas provocativas.", "nota-mando"));
    caja.append(opciones("Tiempo para contestar", "tiempo", TIEMPO, v.tiempo), voz, enlace("Volver a la sala, para que entre más gente", () => al({ que: "sala" })));
  },
  texto(caja, v, al) {
    const campo = crear(v.numero ? "input" : "textarea"), cuenta = crear("small", null, "cuenta-letras"), id = `c${v.n || 0}`;
    Object.assign(campo, { id, maxLength: v.max, autocomplete: "off", value: v.lleva || "" });
    if (v.numero) { campo.inputMode = "numeric"; campo.pattern = "[0-9]*"; } else { campo.rows = v.max > 40 ? 3 : 2; campo.enterKeyHint = "send"; }
    campo.setAttribute("aria-label", v.pregunta);
    const quedan = () => { cuenta.textContent = v.max - campo.value.length; }, enviar = () => { if (campo.value.trim()) al(campo.value.trim()); else { sacudir(campo); campo.focus(); } };
    campo.oninput = () => { if (/\n/.test(campo.value)) campo.value = campo.value.replace(/\n/g, " "); quedan(); caja.querySelector(".error-mando").hidden = true; (v.alEscribir || borrador)(campo.value); };
    campo.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); enviar(); } };
    quedan();
    const marco = crear("div", null, `campo-mando${v.numero ? " numero" : ""}`);
    marco.append(campo, ...(v.numero ? [] : [cuenta]));
    caja.append(pregunta(v.pregunta), marco, Object.assign(crear("p", "", "error-mando"), { hidden: true }), bEnviar(v.boton || "Enviar", enviar));
    if (v.nota) caja.append(crear("p", v.nota, "nota-mando"));
  },
  elige(caja, v, al) {
    const grupo = crear("div", null, `opciones-mando${v.ops[0]?.m ? " gente-mando" : ""}${v.ops[0]?.d ? " con-dibujos" : ""}${v.colores ? " colores" : ""}${v.ops.length === 2 && v.ops[0].c ? " dos" : ""}`), desde = performance.now(), cuantas = v.cuantas || 1, van = [];
    grupo.append(...v.ops.map((o) => {
      const b = crear("button", null, o.c || "");
      b.type = "button";
      if (o.m) { b.style.setProperty("--suyo", placa(o.m)); b.append(muneco(o.m)); }
      if (o.d) { b.append(cuadro(o.d)); b.setAttribute("aria-label", o.t); } else b.append(crear("span", o.t));
      b.onclick = () => {
        if (cuantas > 1) {
          const k = van.indexOf(o.i);
          if (k >= 0) van.splice(k, 1); else if (van.length < cuantas) van.push(o.i);
          b.classList.toggle("sel", van.includes(o.i)); b.setAttribute("aria-pressed", van.includes(o.i));
          borrador([...van]);
          listo.disabled = !van.length;
          return;
        }
        b.classList.add("sel");
        al(v.mide ? { x: o.i, ms: Math.round(performance.now() - desde) } : o.i);
      };
      return b;
    }));
    caja.append(pregunta(v.pregunta));
    if (v.nota) caja.append(crear("p", v.nota, "nota-mando"));
    caja.append(grupo);
    const listo = bEnviar(v.boton || "Votar", () => van.length && al([...van]));
    listo.disabled = true;
    if (cuantas > 1) caja.append(listo);
  },
  // Armar una frase tocando palabras. Las primeras «propias» son de los demás; el resto, para unirlas
  arma(caja, v, al) {
    const frase_ = crear("div", null, "frase-armada"), grupos = [crear("div", null, "palabras"), crear("div", null, "palabras chicas")], van = [];
    const fichas = v.palabras.map((t, i) => { const b = crear("button", t); b.type = "button"; b.onclick = () => { if (van.length >= v.max) return sacudir(frase_); van.push(i); pitar(520 + van.length * 20, 0.05); pintar(); }; grupos[i < v.propias ? 0 : 1].append(b); return b; });
    const enviar = bEnviar("Enviar", () => van.length && al([...van])), borra = crear("button", "Borrar la última", "ancho-mando");
    borra.type = "button"; borra.onclick = () => { van.pop(); pintar(); };
    frase_.setAttribute("aria-live", "polite");
    const pintar = () => {
      frase_.replaceChildren(...(van.length ? van.map((i, k) => { const b = crear("button", v.palabras[i]); b.type = "button"; b.setAttribute("aria-label", `Quitar ${v.palabras[i]}`); b.onclick = () => { van.splice(k, 1); pintar(); }; return b; }) : [crear("span", "Toca las palabras para armar tu respuesta")]));
      fichas.forEach((b, i) => { b.disabled = i < v.propias && van.includes(i); });
      enviar.disabled = borra.disabled = !van.length;
      borrador([...van]);
    };
    const pie = crear("div", null, "pie-mando arma-pie");
    pie.append(borra, enviar);
    caja.append(pregunta(v.pregunta), frase_, ...grupos, pie);
    pintar();
  },
  cuantos(caja, v, al) {
    const g = crear("div", null, "numeros-mando");
    g.append(...rango(0, v.max).map((n) => { const b = crear("button", n); b.type = "button"; b.onclick = () => { b.classList.add("sel"); al(n); }; return b; }));
    caja.append(pregunta(v.pregunta), g);
  },
  // Varios encargos seguidos: se mandan juntos al terminar el último
  serie(caja, v, al) {
    const dadas = [], una = (i) => {
      const dentro = crear("div", null, `vm vm-${v.partes[i].k}`), parte = { ...v.partes[i], alEscribir: (t) => borrador([...dadas, t]) };
      if (v.unico) parte.ops = parte.ops.filter((o) => !dadas.includes(o.i)); // cada opción se usa una sola vez
      caja.replaceChildren(...(caja.querySelector(".plazo") ? [caja.querySelector(".plazo")] : []), dentro);
      VISTAS[parte.k](dentro, parte, (x) => { dadas.push(x); if (i + 1 < v.partes.length) { borrador([...dadas]); vibrar(20); una(i + 1); } else al(dadas); });
      $("mandoCuerpo").scrollTop = 0;
    };
    una(0);
  },
  dibuja(caja, v, al) {
    const lienzo = crear("canvas", null, "lienzo-mando"), barra = crear("div", null, "tintas"), trazos = [], g = lienzo.getContext("2d");
    lienzo.width = lienzo.height = 800;
    lienzo.setAttribute("aria-label", "Hoja para dibujar");
    let color = 0, actual_ = null;
    const pintar = () => {
      g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 800, 800);
      Object.assign(g, { lineWidth: 11, lineCap: "round", lineJoin: "round" });
      trazos.forEach(({ c, p: q }) => { g.strokeStyle = TINTAS[c]; g.beginPath(); g.moveTo(q[0] * 2, q[1] * 2); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i] * 2, q[i + 1] * 2); if (q.length === 2) g.lineTo(q[0] * 2 + 0.1, q[1] * 2); g.stroke(); });
    };
    const punto_ = (e) => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((n) => Math.round(Math.max(0, Math.min(1, n)) * 400)); };
    lienzo.onpointerdown = (e) => { if (actual_) return; e.preventDefault(); try { lienzo.setPointerCapture(e.pointerId); } catch {} actual_ = { c: color, p: punto_(e), dedo: e.pointerId }; trazos.push(actual_); pintar(); };
    lienzo.onpointermove = (e) => {
      if (!actual_ || e.pointerId !== actual_.dedo) return;
      (e.getCoalescedEvents?.() || [e]).concat(e).forEach((k) => { const [x, y] = punto_(k), q = actual_.p; if (Math.hypot(x - q.at(-2), y - q.at(-1)) >= 4) q.push(x, y); });
      pintar();
    };
    const datos = () => trazos.map(({ c, p: q }) => ({ c, p: q }));
    lienzo.onpointerup = lienzo.onpointercancel = (e) => { if (e.pointerId !== actual_?.dedo) return; actual_ = null; borrador(datos); };
    barra.append(...TINTAS.map((t, i) => { const b = crear("button", null, i ? "" : "sel"); b.type = "button"; b.style.setProperty("--c", t); b.setAttribute("aria-label", ["Negro", "Rojo", "Azul", "Verde", "Amarillo"][i]); b.onclick = () => { color = i; [...barra.children].forEach((x) => x.classList.toggle("sel", x === b)); }; return b; }));
    const deshace = crear("button", "Deshacer", "texto-tinta");
    deshace.type = "button"; deshace.onclick = () => { trazos.pop(); pintar(); borrador(datos); };
    barra.append(deshace);
    pintar();
    caja.append(crear("p", v.libre ? "Dibuja lo que quieras" : "Dibuja, sin letras ni números", "nota-mando"), pregunta(v.pregunta), lienzo, barra, bEnviar("Ya terminé", () => (trazos.length ? al(datos()) : sacudir(lienzo))));
  },
  reto(caja, v, al) { RETOS_MANDO[v.id](caja, v, (n) => { caja.classList.add("hecho"); al(n); }); },
  botones(caja, v, al) {
    const grupo = crear("div", null, `opciones-mando mando-motor${v.botones.filter((b) => b.c !== "plano").length > 6 ? " muchas" : ""}`);
    caja.append(pregunta(v.titulo || "Te toca"), ...(v.lineas || []).filter(Boolean).map((t) => crear("p", t)), grupo);
    grupo.append(...v.botones.map((o) => { const b = crear("button", null, o.c || ""); b.type = "button"; if (o.a) b.append(crear("small", o.a)); b.append(crear("span", o.t)); b.onclick = () => al(o.i); return b; }));
    if (!v.botones.length) grupo.append(crear("p", "Mira la pantalla…"));
  },
  app(caja, v, al) {
    caja.append(muneco(mando.yo.muneco, "grita"), pregunta(v.titulo), crear("p", v.orden.length > 1 ? `Juegan ${lista(v.orden)}, con este celular.` : "Se juega en este celular."), bEnviar("Abrir el juego", () => abrir()));
    let dicho = false;
    const abrir = () => {
      mando.cerrando = false; mando.tomaron = [];
      abrirApp(v.nombre, v.titulo, v.orden, v.decide ? (gana, textos = {}, ms = 1100) => {
        if (dicho) return;
        dicho = true;
        setTimeout(() => { mando.cerrando = true; if ($("hojaJuego").open) $("hojaJuego").close(); al({ decidio: true, gana, textos }); }, ms);
      } : null);
      mando.alCerrarApp = () => { if (!mando || mando.cerrando || dicho) return; al({ cerro: true, tomaron: mando.tomaron }); };
    };
    luego(abrir, 500);
  },
};
$("hojaJuego").addEventListener("close", () => { const f = mando?.alCerrarApp; if (mando && f && !$("hojaJuego").open) { mando.alCerrarApp = null; f(); } });
const seguir = () => enlace("Seguir sin esperar", () => ordenar("saltar"));

/* ---------- Retos de «Manos rápidas» ---------- */
const RETOS_MANDO = {
  toques(caja, v, listo) {
    let n = 0, va = false, fin = false;
    const b = crear("button", null, "golpe"), cifra = crear("b", "3"), dice = crear("span", "Prepárate");
    b.type = "button"; b.append(cifra, dice); caja.append(b);
    [2, 1].forEach((k) => luego(() => { cifra.textContent = k; pitar(392, 0.08); }, (3 - k) * 700));
    luego(() => { va = true; cifra.textContent = 0; dice.textContent = "¡Dale!"; b.classList.add("va"); pitar(784, 0.15); luego(() => { va = false; fin = true; b.classList.remove("va"); dice.textContent = "¡Tiempo!"; pitar(260, 0.3); luego(() => listo(n), 700); }, 7000); }, 2100);
    b.onpointerdown = (e) => { e.preventDefault(); if (!va || fin) return; cifra.textContent = ++n; vibrar(8); };
  },
  siete(caja, v, listo) {
    let desde = 0;
    const b = crear("button", null, "golpe"), t = crear("b", "7"), d = crear("span", "Toca para arrancar");
    b.type = "button"; b.append(t, d); caja.append(b);
    b.onpointerdown = (e) => {
      e.preventDefault();
      if (!desde) { desde = performance.now(); t.textContent = "?"; d.textContent = "Toca cuando vayan 7 segundos"; b.classList.add("va"); pitar(600, 0.1); return; }
      const ms = performance.now() - desde;
      if (ms < 400 || b.disabled) return;
      b.disabled = true; b.classList.remove("va"); t.textContent = (ms / 1000).toFixed(2).replace(".", ","); d.textContent = "segundos";
      luego(() => listo(Math.round(Math.abs(ms - 7000))), 1100);
    };
  },
  reflejo(caja, v, listo) {
    let verde = 0, fin = false;
    const b = crear("button", null, "golpe rojo"), t = crear("b", "Espera"), d = crear("span", "Toca cuando se ponga verde");
    b.type = "button"; b.append(t, d); caja.append(b);
    luego(() => { if (fin) return; b.className = "golpe verde"; t.textContent = "¡Ya!"; d.textContent = ""; requestAnimationFrame(() => { verde = performance.now(); }); }, 2200 + Math.random() * 3800);
    b.onpointerdown = (e) => {
      e.preventDefault();
      if (fin) return;
      fin = true;
      const ms = verde ? Math.round(performance.now() - verde) : 9000;
      t.textContent = verde ? `${(ms / 1000).toFixed(2).replace(".", ",")} s` : "¡Muy pronto!"; d.textContent = "";
      luego(() => listo(ms), 1000);
    };
  },
  tinta(caja, v, listo) {
    const C = [["Rojo", "#d9352a"], ["Azul", "#2846c8"], ["Verde", "#1f8f4e"], ["Morado", "#8a3fb0"]], palabra = crear("div", null, "palabra-tinta"), g = crear("div", null, "opciones-mando dos"), van = crear("p", "", "nota-mando");
    let i = 0, buena, desde = performance.now(), multa = 0;
    const otra = () => { van.textContent = `${i} de 8`; const [t] = azar(C); let c; do c = Math.floor(Math.random() * 4); while (C[c][0] === t || c === buena); buena = c; palabra.textContent = t; palabra.style.color = C[c][1]; };
    g.append(...C.map(([t], k) => { const b = crear("button", t); b.type = "button"; b.onclick = () => { if (k !== buena) { multa += 1000; van.textContent = "¡No! Un segundo más"; sacudir(palabra); vibrar(120); return; } pitar(500 + i * 40, 0.06); if (++i === 8) return listo(Math.round(performance.now() - desde + multa)); otra(); }; return b; }));
    otra();
    caja.append(crear("h1", "¿De qué color es la tinta?"), palabra, g, van);
  },
  orden(caja, v, listo) {
    const g = crear("div", null, "doce"), desde = performance.now();
    let va = 1;
    g.append(...revolver(rango(1, 12)).map((n) => { const b = crear("button", n); b.type = "button"; b.onpointerdown = (e) => { e.preventDefault(); if (n !== va) { sacudir(b); vibrar(80); return; } b.classList.add("ya"); pitar(400 + n * 30, 0.06); if (++va > 12) listo(Math.round(performance.now() - desde)); }; return b; }));
    caja.append(crear("h1", "Del 1 al 12"), g);
  },
  contar(caja, v, listo) {
    const n = Math.max(3, Math.min(20, v.n | 0)), g = crear("div", null, "conteo-botellas"), sitios = revolver(rango(0, 24)).slice(0, n);
    sitios.forEach((s) => { const f = dibujito("botella"); f.style.left = `${(s % 5) * 20 + 2 + Math.random() * 4}%`; f.style.top = `${Math.floor(s / 5) * 20 + 1 + Math.random() * 3}%`; g.append(f); });
    const t = crear("h1", "Mira bien…");
    caja.append(t, g);
    luego(() => { g.remove(); t.textContent = "¿Cuántas botellas eran?"; const h = crear("div", null, "numeros-mando"); h.append(...rango(5, 16).map((k) => { const b = crear("button", k); b.type = "button"; b.onclick = () => { b.classList.add("sel"); listo(Math.abs(k - n)); }; return b; })); caja.append(h); }, 2600);
  },
};

/* ---------- Opciones ---------- */
function abrirMisTragos() {
  const n = mando.yo.tragos || 0, fila = crear("div", null, "mis-tragos"), menos = crear("button", "−"), mas = crear("button", "+");
  menos.type = mas.type = "button"; menos.disabled = !n;
  menos.setAttribute("aria-label", "Quitar uno"); mas.setAttribute("aria-label", "Sumar uno");
  menos.onclick = () => ordenar("tragos", -1); mas.onclick = () => ordenar("tragos", 1);
  fila.append(menos, crear("b", n), mas);
  $("t9").textContent = "Tus tragos";
  $("opcionesMando").replaceChildren(fila, crear("p", "Los que te ponen los juegos se suman solos. Si uno lo tomaste con agua o no lo tomaste, quítalo. Los de las cartas, súmalos tú."));
  if (!$("hojaMando").open) $("hojaMando").showModal();
}
function abrirOpciones() {
  const caja = $("opcionesMando"), cierra = (fn) => () => { $("hojaMando").close(); fn(); }, fila = (t, fn, c = "") => { const b = crear("button", t, `ancho-mando ${c}`); b.type = "button"; b.onclick = fn; return b; };
  const { jefe, tranqui } = mando.yo, filas = [];
  $("t9").textContent = "Opciones";
  if (jefe && mando.jugando) filas.push(fila("Seguir sin esperar más", cierra(() => ordenar("saltar"))), fila(mando.pausa ? "Seguir jugando" : "Pausar", cierra(() => ordenar("pausa"))), fila("Terminar este juego", cierra(() => ordenar("terminar"))));
  if (jefe) filas.push(fila("Sacar a alguien", () => ordenar("gente")));
  if (mando.v?.k !== "sala") filas.push(fila("Cambiar mi personaje", cierra(cambiarPersonaje)));
  filas.push(fila(tranqui ? "Volver a jugar con picante" : "Seguir sin picante", cierra(() => ordenar("tranqui", !tranqui))));
  const s = fila(estado.sonido ? "Quitar el sonido de este celular" : "Poner el sonido de este celular", () => { estado.sonido = !estado.sonido; abrirOpciones(); });
  if (!AQUI) filas.push(s, fila("Salir de la sala", () => { try { localStorage.removeItem(GUARDA_MANDO); } catch {} salirMando(); }, "malo"));
  caja.replaceChildren(crear("p", `${mando.nombre}, en la sala ${mando.codigo}${tranqui ? ", sin picante" : ""}.`), ...filas);
  if (!$("hojaMando").open) $("hojaMando").showModal();
}
function cambiarPersonaje() {
  let t;
  abrirVestuario({ pinta: mando.yo.muneco, alCambiar: (x) => { guardarPinta(x); clearTimeout(t); t = setTimeout(() => mando && ordenar("pinta", x), 220); } });
}
function pintarSacar(gente) {
  const otros = gente.filter((n) => n !== mando.nombre);
  $("opcionesMando").replaceChildren(crear("p", otros.length ? "¿A quién sacamos? Puede volver a entrar con el código." : "No hay nadie más en la sala."), ...otros.map((n) => { const b = crear("button", n, "ancho-mando malo"); b.type = "button"; b.onclick = () => { $("hojaMando").close(); ordenar("sacar", n); }; return b; }));
}

/* ---------- Arranque ---------- */
function iniciarSala() {
  const conPuntos = (n) => n.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  $("btnGrupo").onclick = () => abrirEntrada();
  $("btnTele").onclick = () => abrirTele();
  $("btnControl").onclick = () => abrirEntrada("", true);
  $("btnVolverPortada").onclick = () => { if (!$("formEntrada").hidden && !location.hash) return abrirEntrada(); portada(); history.replaceState(null, "", location.pathname); };
  $("codigo").oninput = () => { $("codigo").value = conPuntos($("codigo").value); if ($("codigo").value.length === 4) $("miNombre").focus(); };
  $("miNombre").oninput = contarNombre;
  $("formEntrada").onsubmit = (e) => {
    e.preventDefault();
    const codigo = conPuntos($("codigo").value), nombre = limpiarNombre($("miNombre").value);
    if (codigo.length < 4) { $("codigo").focus(); return errorEntrada("El código son 4 letras. Está en la pantalla grande."); }
    if ([...codigo].some((l) => !LETRAS_SALA.includes(l))) { $("codigo").focus(); return errorEntrada("Ese código no existe: los códigos no llevan vocales, ni Ñ ni Y."); }
    if (!nombre) { $("miNombre").focus(); return errorEntrada("Falta tu nombre."); }
    entrarMando(codigo, nombre);
  };
  $("mandoOpc").onclick = abrirOpciones;
  $("mandoTragos").onclick = abrirMisTragos;
  $("mandoYo").onclick = () => { if (mando?.v?.k !== "sala") cambiarPersonaje(); };
  $("btnMusica").onclick = () => { const si = !(estado.sonido && tele.musica); estado.sonido = true; tele.musica = si; if (!si) (window.VozApp ? VozApp.callar() : window.speechSynthesis?.cancel()); pitar(660, 0.1); $("btnMusica").textContent = si ? "Quitar la música" : "Poner música"; guardarTele(); };
  $("btnPantalla").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {});
  $("btnPantalla").hidden = !document.documentElement.requestFullscreen || EN_APP; // la app ya ocupa toda la pantalla
  $("btnAqui").onclick = jugarAqui;
  $("btnVoltear").onclick = () => mostrarPropio(!$("tele").classList.contains("ve-propio"));
  $("btnCerrarSala").onclick = () => $("hojaCerrar").showModal();
  $("btnSiCerrar").onclick = cerrarTele;
  addEventListener("hashchange", () => { const c = conPuntos(location.hash); if (c.length === 4 && !tele && !mando) abrirEntrada(c); });

  const guardado = leerMando(), codigo = conPuntos(location.hash.replace(/^#(sala=)?/, ""));
  const tenia = leerTele();
  if (tenia?.codigo && !AQUI && codigo.length !== 4) { abrirTele(tenia); return true; }
  if (codigo.length !== 4) return false;
  abrirEntrada(codigo);
  if (guardado?.codigo === codigo && guardado.nombre) entrarMando(codigo, guardado.nombre); // recargó la página: vuelve sola
  return true;
}

if (!iniciarSala() && estado.jugando && estado.jugadores.length) nuevoTurno(); // sigue la partida tras recargar
