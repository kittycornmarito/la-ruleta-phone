// Las reglas como un libro. El texto fluye solo en columnas del tamaño de la pantalla: cada columna es una página
const LIBRO = { pagina: 0, total: 1, ancho: 0 };
const HUECO = 40; // espacio entre columnas

function abrirLibro() {
  if (!$("indice").children.length) {
    $("formas").append(...Object.values(JUEGOS).flatMap(({ nombre, como }) => { const d = crear("div"); d.append(crear("dt", nombre), crear("dd", como)); return d; }));
    // Los de cartas ya están en «Los juegos»
    Object.entries(GRUPOS).forEach(([clave, titulo]) => {
      const suyos = Object.values(FIESTA).filter((g) => g.grupo === clave && !g.motor), dl = crear("dl");
      if (!suyos.length) return;
      dl.append(...suyos.map(({ nombre, que }) => { const d = crear("div"); d.append(crear("dt", nombre), crear("dd", que)); return d; }));
      $("juegosPantalla").append(crear("h4", titulo), dl);
    });
    $("indice").append(...capitulos().map((s) => {
      const li = crear("li"), b = crear("button");
      b.type = "button";
      b.append(crear("span", s.querySelector("h3").textContent), crear("span"));
      b.onclick = () => pasarA(paginaDe(s));
      li.append(b);
      return li;
    }));
  }
  LIBRO.pagina = 0;
  medirLibro();
}
const capitulos = () => [...document.querySelectorAll("#hojas section:not(.portadilla)")];
const paginaDe = (el) => {
  const h = $("hojas"), titulo = el.querySelector("h3") || el;
  const marco = h.getBoundingClientRect(), escala = marco.width / h.offsetWidth || 1; // mientras la ventana se abre se ve más chica
  return Math.round(((titulo.getBoundingClientRect().left - marco.left) / escala + h.scrollLeft) / (LIBRO.ancho + HUECO));
};

document.fonts?.addEventListener?.("loadingdone", () => medirLibro()); // al llegar las letras cambia lo que cabe en cada página
function medirLibro() {
  if (!$("hojaReglas").open) return;
  const h = $("hojas");
  const forma = getComputedStyle(h);
  LIBRO.ancho = parseFloat(forma.width) - (forma.boxSizing === "border-box" ? parseFloat(forma.paddingLeft) + parseFloat(forma.paddingRight) : 0) || h.clientWidth; // con decimales: si no, cada página se corre un poco más
  h.style.columnWidth = `${LIBRO.ancho}px`;
  LIBRO.total = Math.max(1, Math.round((h.scrollWidth + HUECO) / (LIBRO.ancho + HUECO)));
  LIBRO.pagina = Math.min(LIBRO.pagina, LIBRO.total - 1);
  capitulos().forEach((s, i) => { $("indice").children[i].querySelector("span + span").textContent = paginaDe(s) + 1; });
  mostrarPagina();
}
function mostrarPagina() {
  const { pagina, total, ancho } = LIBRO;
  $("hojas").scrollLeft = pagina * (ancho + HUECO);
  $("numPagina").textContent = `${pagina + 1} de ${total}`;
  $("pagAntes").disabled = !pagina;
  $("pagSigue").textContent = pagina === total - 1 ? "Volver al índice" : "Siguiente";
}
// Una copia de la página que se va (o de la que vuelve) gira sobre el lomo, como una hoja de verdad
function pasarA(n) {
  n = Math.max(0, Math.min(LIBRO.total - 1, n));
  if (n === LIBRO.pagina) return;
  const adelante = n > LIBRO.pagina, copiar = () => {
    const hoja = crear("div", null, "hoja-gira"), h = $("hojas"), copia = h.cloneNode(true), x = h.scrollLeft;
    hoja.setAttribute("aria-hidden", "true");
    copia.removeAttribute("id");
    copia.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
    hoja.append(copia);
    $("libro").append(hoja);
    copia.scrollLeft = x;
    return hoja;
  };
  document.querySelectorAll(".hoja-gira").forEach((x) => x.remove());
  let hoja = !quieto && adelante ? copiar() : null;
  LIBRO.pagina = n;
  const antes = $("hojas").scrollLeft;
  mostrarPagina();
  if (!quieto && !adelante) { hoja = copiar(); $("hojas").scrollLeft = antes; }
  if (!hoja) return;
  // La hoja se oscurece al levantarse, como si le diera sombra
  const giro = [{ transform: "rotateY(0deg)", filter: "brightness(1)" }, { transform: "rotateY(-100deg)", filter: "brightness(.72)" }];
  const fin = () => { hoja.remove(); mostrarPagina(); };
  hoja.animate(adelante ? giro : giro.reverse(), { duration: 460, easing: "cubic-bezier(.45, .05, .35, 1)" }).onfinish = fin;
  setTimeout(() => { if (hoja.isConnected) fin(); }, 700); // por si la animación queda en pausa
}

$("pagAntes").onclick = () => pasarA(LIBRO.pagina - 1);
$("pagSigue").onclick = () => pasarA(LIBRO.pagina === LIBRO.total - 1 ? 0 : LIBRO.pagina + 1);
let dedoLibro = null, deslizo = false;
$("libro").addEventListener("click", (e) => { if (deslizo) e.stopPropagation(); }, true);
$("libro").onpointerdown = (e) => { dedoLibro = [e.clientX, e.clientY]; };
addEventListener("pointerup", (e) => {
  if (!dedoLibro) return;
  const [x, y] = [e.clientX - dedoLibro[0], e.clientY - dedoLibro[1]];
  dedoLibro = null;
  if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y)) return;
  pasarA(LIBRO.pagina + (x < 0 ? 1 : -1));
  deslizo = true; // si el dedo estaba sobre el índice, que no cuente también como toque
  setTimeout(() => { deslizo = false; }, 60);
});
addEventListener("pointercancel", () => { dedoLibro = null; });
$("hojaReglas").addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") pasarA(LIBRO.pagina + 1);
  if (e.key === "ArrowLeft") pasarA(LIBRO.pagina - 1);
});
addEventListener("resize", medirLibro);
document.fonts?.ready.then(medirLibro);
