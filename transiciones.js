// Lo que las transiciones de transiciones.css necesitan de JavaScript. Los tiempos se leen de allá
const tiempoDe = (nombre) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(nombre)) || 0;
// Repite una animación desde el principio
function repetir(el, clase) {
  el.classList.remove(clase);
  void el.offsetWidth;
  el.classList.add(clase);
}
// Varios elementos aparecen uno tras otro
const revelar = (lista) => lista.forEach((el, i) => { el.style.setProperty("--i", i); el.classList.add("t-revela"); });

const sacudir = (el) => {
  repetir(el, "is-shaking");
  setTimeout(() => el.classList.remove("is-shaking"), 2 * (tiempoDe("--shake-dur-a") + tiempoDe("--shake-dur-b")) + 20);
};

// Cambia un número: solo saltan las cifras que cambiaron
function ponerNumero(caja, valor) {
  const antes = caja.dataset.valor || "", texto = String(valor), grupo = document.createElement("span");
  grupo.className = "t-digit-group";
  let igual = 0;
  while (antes.length === texto.length && igual < antes.length && antes[igual] === texto[igual]) igual++;
  [...texto].forEach((cifra, i) => {
    const nueva = document.createElement("span");
    nueva.className = "t-digit";
    nueva.textContent = cifra;
    if (i < igual) { nueva.dataset.same = ""; return grupo.append(nueva); }
    const puesto = document.createElement("span"), vieja = antes[antes.length - (texto.length - i)];
    puesto.className = "t-digit-slot";
    puesto.dataset.stagger = Math.max(0, 2 - (texto.length - 1 - i));
    if (vieja) {
      const v = document.createElement("span");
      v.className = "t-digit-old";
      v.setAttribute("aria-hidden", "true");
      v.textContent = vieja;
      puesto.append(v);
    }
    puesto.append(nueva);
    grupo.append(puesto);
  });
  caja.dataset.valor = texto;
  caja.replaceChildren(grupo);
  grupo.classList.add("is-animating");
}

// Fila que se dobla antes de irse, o que se abre al llegar
function quitarFila(fila, alFinal) {
  fila.dataset.state = "closed";
  fila.inert = true;
  setTimeout(() => { fila.remove(); alFinal(); }, tiempoDe("--rows-exit") + tiempoDe("--rows-collapse") + 40);
}
function abrirFila(fila) {
  fila.dataset.state = "closed";
  fila.dataset.new = "";
  void fila.offsetHeight;
  fila.dataset.state = "open";
  setTimeout(() => fila.removeAttribute("data-new"), tiempoDe("--rows-flash-dur") + tiempoDe("--rows-enter"));
}

// Pastilla que marca lo escogido en «¿Qué tan fuerte?» y en las opciones cortas
function moverPastillas(animar) {
  document.querySelectorAll(".modos, .elegir").forEach((grupo) => {
    const texto = grupo.querySelector(":checked + span");
    if (!texto || !grupo.offsetWidth) return;
    let p = grupo.querySelector(".t-pastilla");
    const nueva = !p;
    if (nueva) { p = document.createElement("i"); p.className = "t-pastilla"; grupo.prepend(p); }
    const opcion = texto.parentElement, raya = grupo.matches(".elegir");
    const y = opcion.offsetTop + (raya ? texto.offsetTop + texto.offsetHeight - 4 : 0);
    if (nueva || !animar) p.style.transition = "none";
    p.style.transform = `translate(${opcion.offsetLeft}px, ${y}px)`;
    p.style.width = `${opcion.offsetWidth}px`;
    p.style.height = `${raya ? 4 : opcion.offsetHeight}px`;
    void p.offsetWidth;
    p.style.transition = "";
  });
}
document.addEventListener("change", (e) => { if (e.target.matches(".modos input, .elegir input")) moverPastillas(true); });
addEventListener("resize", () => moverPastillas(false));
document.fonts?.ready.then(() => moverPastillas(false));

// Si falta marcar que son mayores de edad, esa línea se sacude
document.querySelector("#mayor").addEventListener("invalid", (e) => sacudir(e.target.closest(".mayor")));

// Las hojas de abajo se cierran arrastrándolas desde su título
document.querySelectorAll("dialog:not(#hojaJuego, #hojaReglas)").forEach((hoja) => {
  const asa = hoja.querySelector(".hoja-cab");
  let dedo = null;
  hoja.classList.add("t-hoja");
  asa.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || !hoja.open) return;
    dedo = { y: e.clientY, t: performance.now(), d: 0, alto: hoja.offsetHeight };
    try { asa.setPointerCapture(e.pointerId); } catch { /* sin captura también funciona */ }
    hoja.classList.add("is-dragging");
  });
  asa.addEventListener("pointermove", (e) => {
    if (!dedo) return;
    dedo.d = Math.max(0, e.clientY - dedo.y); // hacia arriba no se despega del borde
    hoja.style.translate = `0 ${dedo.d}px`;
  });
  const soltar = (e) => {
    if (!dedo) return;
    const { d, t, alto } = dedo, rapido = d / Math.max(1, performance.now() - t) > 0.6;
    dedo = null;
    hoja.classList.remove("is-dragging");
    hoja.style.translate = "";
    if (e.type === "pointerup" && d > 12 && (rapido || d > (alto * tiempoDe("--sheet-threshold")) / 100)) hoja.close();
  };
  asa.addEventListener("pointerup", soltar);
  asa.addEventListener("pointercancel", soltar);
});

// iPhone solo hunde los botones si la página escucha los toques
document.addEventListener("touchstart", () => {}, { passive: true });
