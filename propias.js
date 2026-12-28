// Cartas que inventa la gente. Se guardan en este celular (MIAS) y, al empezar una partida, se copian a estado.propias,
// así que editarlas o borrarlas no daña la partida que está en curso
const CLAVE_MIAS = "severa-flor-cartas", MAX_MIAS = 60;
let mias = [];
try { mias = JSON.parse(localStorage.getItem(CLAVE_MIAS)) || []; } catch {}

const MOTIVOS = ["vaso", "beso", "fuego", "corona", "nota", "dado", "corazon", "camiseta", "telefono", "pregunta", "limon", "ojo"];
const GESTOS = [["risa", "feliz"], ["picaro", "feliz"], ["grita", "risa"], ["feliz", "picaro"]];
MOTIVOS.forEach((m, i) => {
  const [a, b] = GESTOS[i % GESTOS.length];
  ESCENAS[`p-${m}`] = () => O(m, 120, 56, 0.78) + V(50, a, [-36, -60], [38, -58]) + L(192, b, [-38, -58], [34, -66]);
});
const DE_LA_CASA = "#f3d79a #dcb566 #fff1cc #4a1530";
Object.assign(TIPOS, { propia: { nombre: "De la casa", colores: DE_LA_CASA }, atrevida: { nombre: "De la casa", colores: "#f0a08c #d4705f #ffd2b8 #43101f" } });
FONDOS.propia = FONDOS.grupo; FONDOS.atrevida = FONDOS.besitos;
NEGARSE_GRATIS.push("atrevida"); // a una picante siempre se le puede decir que no, sin tomar

const texto = (t, largo) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, largo);
// Deja una carta con la forma correcta, venga de este celular o de otro
function limpiarCarta(c) {
  const pasos = (Array.isArray(c?.pasos) ? c.pasos : []).map((p) => texto(p, 140)).filter(Boolean).slice(0, 3), titulo = texto(c?.titulo, 28);
  if (!titulo || !pasos.length) return null;
  return {
    titulo, pasos, mazo: c.mazo === "no" ? "no" : "si", picante: !!c.picante, motivo: MOTIVOS.includes(c.motivo) ? c.motivo : "vaso",
    quien: texto(c.quien, 30) || "Quien pierda", cuanto: c.cuanto === "dado" ? "dado" : Math.max(0, Math.min(5, Math.round(+c.cuanto) || 0)),
  };
}
// En los pasos, cada @ se cambia por el nombre de alguien al azar
const conNombres = (pasos) => (n, o) => { let i = 0; return pasos.map((p) => p.replace(/@/g, () => (o.length > 1 ? o[1 + (i++ % (o.length - 1))] : "alguien"))); };
const fichaPropia = (c) => ({ escena: `p-${c.motivo}`, dibujo: c.motivo, titulo: c.titulo, pasos: conNombres(c.pasos), propia: true, picante: c.picante, ...(c.cuanto ? { pena: [c.quien, c.cuanto] } : {}) });

// Mete en el mazo las de la partida. Sus números empiezan en 1001
function registrarPropias(lista_ = []) {
  propias.forEach((p) => { delete CARTAS[p.mazo + p.n]; });
  propias = lista_.map(limpiarCarta).filter(Boolean).map((c, i) => {
    const n = 1001 + i;
    CARTAS[c.mazo + n] = fichaPropia(c);
    return { mazo: c.mazo, n, tipo: c.picante ? "atrevida" : "propia" };
  });
}

/* ---------- Taller ---------- */
let editando = null; // null: se ve la lista. Si no, { i, c }: cuál y cómo va
const guardarMias = () => { try { localStorage.setItem(CLAVE_MIAS, JSON.stringify(mias)); return true; } catch { avisar("No hay espacio para guardarla"); return false; } };
const vistaDe = (c) => {
  CARTAS.si1000 = fichaPropia(c);
  return crearCarta({ mazo: "si", tipo: c.picante ? "atrevida" : "propia", n: 1000, orden: ["Tú", "Ana", "Beto", "Caro"] });
};
function abrirTaller(nueva) {
  editando = null;
  pintarTaller();
  if (nueva && !mias.length) editar(-1);
  $("hojaCartas").showModal();
}
function pintarTaller() {
  $("t8").textContent = "Mis cartas";
  const ul = crear("ul", null, "mias");
  mias.forEach((c, i) => {
    const li = crear("li"), abre = boton(null, "mia", () => editar(i)), datos = crear("span");
    datos.append(crear("b", c.titulo), crear("small", `${c.mazo === "si" ? "Buena" : "Mala"}${c.picante ? ", picante" : ""}`));
    abre.append(dibujito(c.motivo), datos);
    const quita = boton("Borrar", "plano", () => {
      const [fuera] = mias.splice(i, 1);
      guardarMias();
      li.classList.add("se-va");
      setTimeout(() => { pintarTaller(); $("taller").prepend(deshacer(fuera, i)); }, quieto ? 0 : tiempoDe("--rows-exit") + 40);
    });
    quita.setAttribute("aria-label", `Borrar ${c.titulo}`);
    li.append(abre, quita);
    ul.append(li);
  });
  $("taller").replaceChildren(
    ...(mias.length ? [ul] : [crear("p", "Inventen retos, reglas o castigos con sus chistes internos. Quedan guardados en este celular y salen mezclados con las demás cartas.")]),
    ...(mias.length < MAX_MIAS ? [amarillo(mias.length ? "Crear otra carta" : "Crear la primera", () => editar(-1))] : [crear("p", `Ya tienen ${MAX_MIAS}, el máximo.`)]));
  revelar([...ul.children]);
  pintarAjustePropias();
}
function deshacer(c, i) {
  const p = crear("p", `Borraste «${c.titulo}». `, "deshacer");
  p.append(boton("Deshacer", "plano", () => { mias.splice(i, 0, c); guardarMias(); pintarTaller(); }));
  return p;
}
function editar(i) {
  const c = editando = { i, ...(i < 0 ? { titulo: "", pasos: [], mazo: "si", picante: false, motivo: "vaso", quien: "Quien pierda", cuanto: 0 } : mias[i]) };
  $("t8").textContent = i < 0 ? "Carta nueva" : "Cambiar carta";
  const f = crear("form", null, "taller"), muestra = crear("div", null, "muestra");
  const campo = (nombre, control, ayuda) => { const l = crear("label", null, "campo"); l.append(crear("b", nombre), control, ...(ayuda ? [crear("small", ayuda)] : [])); return l; };
  const opciones = (nombre, titulo, lista_, valor, alCambiar) => {
    const s = crear("fieldset"), caja = crear("div", null, "opciones");
    s.append(crear("legend", titulo), caja);
    lista_.forEach(([v, t, dibujo]) => {
      const l = crear("label"), r = crear("input"), que = crear("span", dibujo ? null : t);
      Object.assign(r, { type: "radio", name: nombre, checked: v === valor });
      r.onchange = () => { alCambiar(v); pintar(); };
      if (dibujo) { que.append(dibujito(dibujo)); r.setAttribute("aria-label", t); }
      l.append(r, que);
      caja.append(l);
    });
    return s;
  };
  const titulo = Object.assign(crear("input"), { type: "text", maxLength: 28, required: true, value: c.titulo, placeholder: "El brindis de Caro" });
  const pasos = Object.assign(crear("textarea"), { rows: 4, maxLength: 380, required: true, value: c.pasos.join("\n"), placeholder: "Cuenta un secreto.\nSi @ ya lo sabía, tomas tú." });
  titulo.oninput = () => { c.titulo = titulo.value; pintar(); };
  pasos.oninput = () => { c.pasos = pasos.value.split("\n"); pintar(); };
  const alAzar = boton("Poner a alguien al azar", "plano", () => {
    pasos.setRangeText("@", pasos.selectionStart, pasos.selectionEnd, "end");
    pasos.oninput(); pasos.focus();
  });
  const quien = opciones("quien", "¿Quién toma?", ["Quien pierda", "Si no quieres", "Cada uno", "Tomas"].map((q) => [q, q]), c.quien, (v) => { c.quien = v; });
  const pica = crear("label", null, "mayor"), marca = Object.assign(crear("input"), { type: "checkbox", checked: c.picante });
  marca.onchange = () => { c.picante = marca.checked; pintar(); };
  pica.append(marca, document.querySelector("#formInicio .t-check").cloneNode(true), crear("span", "Es picante. No le sale a quien pidió «Sin picante» y se puede rechazar sin tomar."));
  const pintar = () => {
    quien.hidden = !c.cuanto;
    const lista_ = limpiarCarta({ ...c, titulo: texto(c.titulo, 28) || "Título", pasos: c.pasos.some((p) => p.trim()) ? c.pasos : ["Aquí va lo que hay que hacer."] });
    muestra.replaceChildren(vistaDe(lista_));
  };
  f.append(campo("Título", titulo), campo("¿Qué hay que hacer?", pasos, "Un paso por renglón, máximo tres. Donde pongas @ sale el nombre de alguien."), alAzar,
    opciones("motivo", "Dibujo", MOTIVOS.map((m) => [m, m, m]), c.motivo, (v) => { c.motivo = v; }),
    opciones("mazo", "¿Es buena o mala?", [["si", "Buena"], ["no", "Mala"]], c.mazo, (v) => { c.mazo = v; }),
    opciones("cuanto", "¿Cuántos tragos?", [[0, "Ninguno"], [1, "1"], [2, "2"], [3, "3"], ["dado", "El dado"]], c.cuanto, (v) => { c.cuanto = v; }),
    quien, pica, crear("h3", "Así se ve"), muestra);
  const pie = crear("div", null, "guardar-carta"), guarda = amarillo("Guardar carta");
  guarda.type = "submit";
  pie.append(guarda, boton("Volver sin guardar", "plano", () => { editando = null; pintarTaller(); }));
  f.append(pie);
  f.onsubmit = (e) => {
    e.preventDefault();
    const lista_ = limpiarCarta(c);
    if (!lista_) { sacudir(titulo.value.trim() ? pasos : titulo); return avisar("Falta el título o lo que hay que hacer"); }
    if (c.i < 0) mias.push(lista_); else mias[c.i] = lista_;
    if (!guardarMias()) return;
    melodia([523, 659, 784]);
    editando = null;
    pintarTaller();
    $("hojaCartas").scrollTop = 0;
    avisar("Guardada");
  };
  pintar();
  $("taller").replaceChildren(f);
  revelar([...f.children].slice(0, 5));
  $("hojaCartas").scrollTop = 0;
}

// En el menú de cada juego de cartas: si meten las propias o no
function pintarAjustePropias() {
  $("usarPropias").hidden = !mias.length;
  $("btnTaller").textContent = mias.length ? "Ver o crear más" : "Crear una carta";
  $("notaPropias").textContent = mias.length ? `Tienen ${mias.length === 1 ? "1 carta guardada" : `${mias.length} cartas guardadas`} en este celular.` : "Inventen las suyas: quedan guardadas y salen mezcladas con las demás.";
  moverPastillas(false);
}
