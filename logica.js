// Reglas del juego, sin tocar la pantalla.
const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const plural = (n, que = "punto") => `${n} ${que}${n === 1 ? "" : "s"}`;
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];

FAMILIAS.forEach((f, i) => {
  f.categorias = f.categorias.map((linea) => {
    const [nombre, nivel, letras] = linea.split("|");
    return {
      familia: i, nombre: nombre.replace("*", ""), contiene: nombre.endsWith("*"),
      nivel: +nivel, letras: (letras || LETRAS_POR_NIVEL[nivel]).split(""),
    };
  });
});

const usadas = new Set(); // categorías ya jugadas; no se repiten hasta agotar la familia

function elegirCategoria(letra, evitar) {
  const sirve = (c) => c !== evitar && (!letra || c.letras.includes(letra));
  const familias = FAMILIAS.filter((f) => f.categorias.some(sirve));
  if (!familias.length) return evitar;
  const posibles = azar(familias).categorias.filter(sirve);
  let nuevas = posibles.filter((c) => !usadas.has(c));
  if (!nuevas.length) { posibles.forEach((c) => usadas.delete(c)); nuevas = posibles; }
  const elegida = azar(nuevas);
  usadas.add(elegida);
  return elegida;
}

function elegirLetra(categoria, evitar) {
  return azar(categoria.letras.filter((l) => l !== evitar));
}

// ayuda: quien falla dos veces seguidas recibe como mínimo 30 s
function elegirTiempo(categoria, ayuda, evitar, modo = "completo") {
  const { minimo, tope } = MODOS[modo];
  const desde = ayuda ? 30 : minimo[categoria.nivel], hasta = ayuda ? Math.max(tope, 45) : tope;
  return azar(TIEMPOS.filter((t) => t >= desde && t <= hasta && t !== evitar));
}

function tirada(ayuda, modo) {
  const categoria = elegirCategoria();
  return { categoria, letra: elegirLetra(categoria), tiempo: elegirTiempo(categoria, ayuda, null, modo) };
}

// Pirámide de «Fuck you» según cuántos juegan: a menos gente, más pisos. A cada uno le quedan 3 cartas o más
const PISOS = { 3: 8, 4: 8, 5: 7, 6: 7, 7: 6, 8: 6 };
function piramide(n, pisos = PISOS[n]) {
  const cartas = (pisos * (pisos + 1)) / 2, mano = Math.floor((52 - cartas) / n);
  return { pisos, cartas, mano, sobran: 52 - cartas - mano * n };
}

// Las cartas de grupo se escriben para los que estén jugando: de 3 a 8.
function pasosDe(carta, orden) {
  if (orden.length === 2 && DE_DOS[carta.escena]) return DE_DOS[carta.escena](orden[1]);
  const pasos = typeof carta.pasos === "function" ? carta.pasos(orden.length, orden) : carta.pasos;
  if (orden.length !== 2 || carta.propia) return pasos;
  // «Elige a alguien. Esa persona…» sobra: ya se sabe quién es
  return (pasos[0] === "Elige a alguien." && /^Esa persona/.test(pasos[1]) ? pasos.slice(1) : pasos).map((p) => paraDos(p, orden[1]));
}

// Las que inventó la gente para esta partida: { mazo, n, tipo }. Las pone registrarPropias()
let propias = [];
const esTranquila = (mazo, n) => (n > 1000 ? !CARTAS[mazo + n].picante : TRANQUILAS[mazo].includes(n));

// Saca una carta sin repetir. `vistas` es la lista de números ya usados de ese mazo.
// picantes: cuántos juegan esas cartas (0 = solo salen tranquilas). n: cuántos juegan. baraja: si tienen una a la mano. solo: nada más minijuegos, cada uno una vez. sinMinis: ninguno
function sacarCarta(mazo, { modo, n, baraja, solo, sinMinis, picantes = Infinity }, vistas) {
  const m = MAZOS[mazo], { extra = {} } = MODOS[modo], peso = (t) => extra[t] ?? m.pesos[t] ?? Math.min(60, 12 * propias.length); // entre más inventen, más salen
  const todas = [];
  m.tipos.forEach(([tipo, a, b]) => {
    if (EXTRAS.includes(tipo) && !extra[tipo]) return;
    if (tipo === "baraja" && !baraja) return;
    if (solo && !MINIJUEGOS.includes(tipo)) return;
    if (sinMinis && MINIJUEGOS.includes(tipo)) return;
    for (let i = a; i <= b; i++) {
      if (solo && CARTAS[mazo + i].escena !== mazo + i) continue;
      if (!TRANQUILAS[mazo].includes(i) && (!picantes || picantes < (CARTAS[mazo + i].min || 0))) continue;
      if ((modo !== "suave" || m.suaves.includes(i)) && n >= (CARTAS[mazo + i].min || 0)) todas.push({ tipo, n: i });
    }
  });
  const nuestras = solo ? [] : propias.filter((p) => p.mazo === mazo && (p.tipo === "propia" || (modo !== "suave" && picantes)));
  todas.push(...nuestras.map(({ tipo, n: i }) => ({ tipo, n: i })));
  let libres = todas.filter((c) => !vistas.includes(c.n));
  if (!libres.length) { vistas.splice(0, Infinity, ...vistas.filter((v) => !todas.some((c) => c.n === v))); libres = todas; }
  const tipos = [...new Set(libres.map((c) => c.tipo))];
  let r = Math.random() * tipos.reduce((s, t) => s + peso(t), 0);
  const tipo = tipos.find((t) => (r -= peso(t)) < 0) || tipos[0];
  const carta = azar(libres.filter((c) => c.tipo === tipo));
  vistas.push(carta.n);
  return { ...carta, mazo };
}
