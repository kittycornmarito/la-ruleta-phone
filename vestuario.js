// El vestuario: donde cada persona arma su personaje. Se usa en la sala, en las opciones del celular y en la lista de jugadores.
// Todo se ve al instante en el muñeco grande; no hay que guardar nada
const GUARDA_PINTA = "severa-flor-pinta";
const miPinta = () => { try { return limpiarPinta(localStorage.getItem(GUARDA_PINTA)); } catch { return null; } };
const guardarPinta = (x) => { try { localStorage.setItem(GUARDA_PINTA, x); } catch {} };
const SECCIONES = ["Quién", "Color", "Cara", "Cabeza", "Extra"];

// pinta: la de ahora. ocupadas: las de los demás. alCambiar(pinta) avisa cada cambio.
// Devuelve { el, ocupar(lista), poner(pinta) } para actualizarlo sin volver a dibujarlo
function vestuario({ pinta, ocupadas = [], alCambiar, nombre }) {
  let ahora = limpiarPinta(pinta) || "vaso.0.0.0.0", seccion = 0, turno = 0;
  const atras = [];
  const caja = crear("div", null, "vestuario"), tarima = crear("div", null, "vest-tarima"), quien = crear("div", null, "vest-quien"), lado = crear("div", null, "vest-lado"), pestanas = crear("div", null, "vest-pestanas"), grilla = crear("div", null, "vest-opciones"), dice = crear("p", null, "vest-dice");
  const suerte = boton("Al azar", "vest-boton", () => cambiar(pintaAlAzar(ocupadas), "risa")), deshacer = boton("Deshacer", "vest-boton", () => { if (atras.length) { ahora = pintaLibre(atras.pop(), ocupadas); pintar("feliz"); alCambiar(ahora); } });
  const quitar = boton("Sin nada", "vest-boton", () => { const [k, c] = partesDe(ahora); cambiar(`${k}.${c}.0.0.0`); });
  suerte.prepend(dibujito("dado"));
  dice.setAttribute("aria-live", "polite");
  lado.append(suerte, deshacer, quitar);
  tarima.append(quien, lado);
  pestanas.setAttribute("role", "tablist");
  pestanas.append(...SECCIONES.map((t, i) => {
    const b = boton(t, "", () => abrir(i));
    b.setAttribute("role", "tab");
    b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { abrir((i + d + SECCIONES.length) % SECCIONES.length); pestanas.children[seccion].focus(); } };
    return b;
  }));
  grilla.setAttribute("role", "tabpanel");
  caja.append(tarima, pestanas, grilla, dice);

  function abrir(i) { seccion = i; pitar(480, 0.04, 0, 0.07, "triangle"); opciones(); grilla.scrollTop = 0; }
  function cambiar(nueva, cara = "risa") {
    if (nueva === ahora) return;
    atras.push(ahora);
    if (atras.length > 30) atras.shift();
    ahora = nueva;
    pitar(620, 0.06, 0, 0.09, "triangle"); vibrar(12);
    pintar(cara);
    alCambiar(ahora);
  }
  // La pinta que quedaría con la opción i de esta sección
  const con = (i) => { const p = partesDe(ahora); p[seccion] = seccion ? i : Object.keys(MUNECOS)[i]; return p.join("."); };
  function pintar(cara) {
    const m = muneco(ahora, cara);
    quien.style.setProperty("--suyo", placa(ahora));
    quien.replaceChildren(m, ...(nombre ? [crear("b", nombre)] : []));
    if (cara === "risa") { repetir(m, "vest-salta"); clearTimeout(pintar.t); pintar.t = setTimeout(() => { if (m.isConnected) m.replaceWith(muneco(ahora)); }, 900); }
    deshacer.disabled = !atras.length;
    quitar.disabled = /\.0\.0\.0$/.test(ahora);
    opciones();
  }
  function opciones() {
    [...pestanas.children].forEach((b, i) => { b.setAttribute("aria-selected", i === seccion); b.tabIndex = i === seccion ? 0 : -1; });
    const partes = partesDe(ahora), nombres = seccion ? PINTA_PARTES[seccion - 1].map(([t]) => t) : Object.values(MUNECOS).map(([t]) => t), va = seccion ? partes[seccion] : Object.keys(MUNECOS).indexOf(partes[0]);
    const suya = ++turno, nueva = grilla.dataset.seccion !== String(seccion);
    grilla.dataset.seccion = seccion;
    grilla.setAttribute("aria-label", SECCIONES[seccion]);
    // Solo se cambian los botones que hagan falta, para que la lista no brinque
    if (nueva) grilla.replaceChildren(...nombres.map((t) => { const b = boton(null, "", null); b.append(crear("span"), crear("small", t)); return b; }));
    dice.textContent = "";
    const porHacer = [];
    [...grilla.children].forEach((b, i) => {
      const esta = con(i), tomada = seccion === 1 && i !== va && ocupadas.some((o) => mismaPinta(o, esta));
      b.disabled = tomada;
      b.setAttribute("aria-pressed", i === va);
      b.classList.toggle("sel", i === va);
      b.lastElementChild.textContent = tomada ? "Ya lo tienen" : nombres[i];
      b.onclick = () => cambiar(seccion ? esta : pintaLibre(esta, ocupadas));
      if (seccion === 1) { b.firstElementChild.className = "vest-color"; b.firstElementChild.style.background = COLORES_PINTA[i][1] || MUNECOS[partes[0]][1]; } else if (b.dataset.pinta !== esta) porHacer.push([b, esta]);
    });
    if (seccion === 1 && ocupadas.some((o) => cuerpoDe(o) === partes[0])) dice.textContent = `Hay otra persona de ${MUNECOS[partes[0]][0].toLowerCase()}. Por eso los colores no se repiten.`;
    // De a pocos por cuadro: en un celular lento la pantalla no se congela
    const sigue = () => {
      if (suya !== turno) return;
      const hasta = performance.now() + 9;
      while (porHacer.length && performance.now() < hasta) { const [b, esta] = porHacer.shift(); b.dataset.pinta = esta; b.firstElementChild.replaceChildren(muneco(esta)); }
      if (porHacer.length) requestAnimationFrame(sigue);
    };
    sigue();
  }
  pintar("feliz");
  return {
    el: caja,
    ocupar(lista_) { if (lista_.join() === ocupadas.join()) return; ocupadas = lista_; opciones(); },
    poner(x) { if (x === ahora) return; ahora = x; pintar("feliz"); },
    get pinta() { return ahora; },
  };
}

// En una ventana, para cambiarlo a mitad de la partida o antes de empezar con un solo celular
function abrirVestuario(opciones) {
  const v = vestuario(opciones);
  $("t12").textContent = opciones.nombre ? `El personaje de ${opciones.nombre}` : "Tu personaje";
  $("vestuario").replaceChildren(v.el);
  if (!$("hojaVestuario").open) $("hojaVestuario").showModal();
  return v;
}

/* ---------- Con un solo celular ---------- */
// Quien no tenga personaje recibe uno que nadie más use
function repartirPintas() {
  estado.jugadores.forEach((j) => { if (limpiarPinta(j.muneco) !== j.muneco || !j.muneco) j.muneco = pintaAlAzar(estado.jugadores.filter((o) => o !== j && o.muneco).map((o) => o.muneco)); });
}
function vestirJugador(j, alAcabar) {
  abrirVestuario({ pinta: j.muneco, nombre: j.nombre, ocupadas: estado.jugadores.filter((o) => o !== j).map((o) => o.muneco), alCambiar: (x) => { j.muneco = x; guardar(); alAcabar?.(); } });
}
// Junto a un título, el personaje de quien juega. En la pantalla grande ya están todos abajo
function ponerCara(id, nombre, cara) {
  const m = !tele && caraDe(nombre, cara);
  $(id).classList.toggle("con-cara", !!m);
  if (m) $(id).prepend(m);
}
// La cara de un jugador, por su nombre, para ponerla junto a los títulos
function caraDe(nombre, cara = "feliz") {
  const j = (tele ? tele.gente : estado.jugadores).find((o) => o.nombre === nombre);
  if (!j?.muneco) return null;
  const m = muneco(j.muneco, cara);
  m.style.setProperty("--suyo", placa(j.muneco));
  return m;
}
