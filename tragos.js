// Cuántos tragos lleva cada persona. Los que el juego sabe quién toma se suman solos; los demás se anotan a mano.
// En la tele la cuenta la lleva la pantalla y cada uno la corrige en su celular
const NOCHE = 8 * 3600e3, CADA_AGUA = 8; // horas sin tomar para volver a cero, y cada cuántos se recuerda el agua
const bebedor = (nombre) => (tele ? tele.gente : estado.jugadores).find((j) => j.nombre === nombre);

// callado: la pantalla ya va a mandarle otra cosa al celular
function tomar(nombre, n, callado) {
  if (mando) { mando.tomaron?.push([nombre, n]); return; } // un minijuego abierto en el celular: la pantalla lo suma
  const quienes = estado.jugadores.length && !tele && nombre === "Todos" ? estado.jugadores : [bebedor(nombre)];
  quienes.filter(Boolean).forEach((j) => {
    const antes = j.tragos || 0;
    j.tragos = Math.max(0, Math.min(99, antes + n));
    if (Math.floor(j.tragos / CADA_AGUA) > Math.floor(antes / CADA_AGUA)) avisar(`${j.nombre} va en ${j.tragos}: le toca un vaso de agua`);
    if (tele && !callado) reavisar(j);
  });
  estado.ultimoTrago = Date.now();
  guardar();
  if (tele) pintarGente();
  if ($("hojaTragos").open) pintarTragos();
}
function pintarTragos() {
  const gente = tele ? tele.gente : estado.jugadores;
  $("listaTragos").replaceChildren(...gente.map((j) => {
    const li = crear("li"), menos = crear("button", "−"), mas = crear("button", "+"), van = crear("b", j.tragos || 0);
    menos.type = mas.type = "button";
    menos.disabled = !j.tragos;
    menos.setAttribute("aria-label", `Quitarle uno a ${j.nombre}`);
    mas.setAttribute("aria-label", tele ? `${j.nombre} tomó 1 (va en ${j.tragos || 0})` : `Sumarle uno a ${j.nombre}`);
    menos.onclick = () => tomar(j.nombre, -1);
    mas.onclick = () => { pitar(560, 0.07, 0, 0.1, "triangle"); tomar(j.nombre, 1); };
    li.append(crear("span", j.nombre), ...(tele ? [] : [menos]), van, mas);
    return li;
  }));
  $("btnCeroTragos").hidden = !!tele || !gente.some((j) => j.tragos);
}
// «Ana 5, Beto 3», para la pantalla del final
const cuentaTragos = () => [...estado.jugadores].map((j) => bebedor(j.nombre) || j).filter((j) => j.tragos).map((j) => `${j.nombre} ${j.tragos}`).join(", ");
function prepararTragos() {
  if (Date.now() - (estado.ultimoTrago || 0) > NOCHE) estado.jugadores.forEach((j) => { j.tragos = 0; });
  $("btnCeroTragos").onclick = () => { estado.jugadores.forEach((j) => { j.tragos = 0; }); guardar(); pintarTragos(); };
  $("btnAnotar").onclick = () => { pintarTragos(); $("hojaTragos").showModal(); };
}
