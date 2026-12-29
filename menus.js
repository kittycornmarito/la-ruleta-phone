// Los menús: qué se ve antes de jugar, con un solo celular. Los datos de cada juego salen de FIESTA (fiesta.js y nuevos.js)
const CARTELES = { minis: { nombre: "Minijuegos", color: "#23307d", dibujo: "telefono", que: "Escojan uno de la lista, o que decida la suerte." } };
const MENU_UNO = [["Para empezar", ["ruleta", "mazo", "tres"]], ["Subido de tono", ["fuego"]], ["Con tablero o duelos", ["camino", "torneo", "minis"]], ["De baraja", ["mano", "reyes", "bus"]]];
function mostrarInicio(cual) {
  ["portada", "unoMenu", "entrada", "formInicio"].forEach((id) => { $(id).hidden = id !== cual; });
  scrollTo(0, 0);
}
function armarMenuUno() {
  $("juegosUno").replaceChildren(...MENU_UNO.flatMap(([titulo, claves]) => {
    const fila = crear("div", null, "carteles");
    fila.append(...claves.map((k) => {
      const g = FIESTA[k] || CARTELES[k], b = crear("button", null, "cartel"), textos = crear("span");
      b.type = "button"; b.dataset.juego = k;
      b.style.setProperty("--c", g.color); b.style.setProperty("--l", contraste(g.color));
      textos.append(crear("b", g.nombre), crear("small", g.que));
      b.append(dibujito(g.dibujo), textos);
      b.onclick = () => armar(k);
      return b;
    }));
    return [crear("h2", titulo), fila];
  }));
}
$("btnUno").onclick = () => { if (!$("juegosUno").childElementCount) armarMenuUno(); mostrarInicio("unoMenu"); };
$("btnAtrasUno").onclick = () => mostrarInicio("portada");
$("btnAtras").onclick = () => $("btnUno").onclick();
// Los dibujos de los botones grandes
document.querySelectorAll("[data-pone]").forEach((i) => { i.replaceWith(dibujito(i.dataset.pone)); });
// Si cerraron la página a mitad de una partida, se puede seguir
if (estado.jugando && estado.jugadores.length >= MINIMO && JUEGOS[estado.juego]) {
  $("btnSeguir").hidden = false;
  rotular("btnSeguir", `Seguir la partida de ${estado.jugadores[0].nombre}`);
  $("btnSeguir").onclick = () => { $("btnSeguir").hidden = true; repartirPintas(); nuevoTurno(); };
}
