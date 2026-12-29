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
// Minijuegos de tocar que son subidos de tono
const JUEGOS_CALIENTES = [["brasa", 150], ["brasa", 183], ["brasa", 203], ["infierno", 184]].map(([tipo, n]) => ({ mazo: "si", tipo, n }));
const esTranquila = (mazo, n) => (n > 1000 ? !CARTAS[mazo + n].picante : TRANQUILAS[mazo].includes(n));

// Qué tan caliente es cada tipo. calor va de 0 (recién empezaron) a 1 (ya para acabar): la noche sube de a poco
const GRADO = { siosi: 1, besitos: 1, atrevida: 2, candela: 2, brasa: 3, infierno: 4 };
const TOPES = { caliente: [1, 3], muycaliente: [1.6, 4] };
// Con todos jugando picante, casi todo lo que sale es caliente; lo demás es un respiro
function pesoCaliente(tipo, normal, modo, calor, todos) {
  const [desde, hasta] = TOPES[modo], quiere = desde + (hasta - desde) * calor, g = GRADO[tipo];
  if (g) return 100 * Math.exp(-1.6 * (g - quiere) ** 2) + 1;
  return todos ? normal * 0.1 : normal;
}

// Saca una carta sin repetir. `vistas` es la lista de números ya usados de ese mazo.
// picantes: cuántos juegan esas cartas (0 = solo salen tranquilas). n: cuántos juegan. baraja: si tienen una a la mano. solo: nada más minijuegos, cada uno una vez. sinMinis: ninguno. calor: de 0 a 1, cuánto va de partida. evita: tipos que ya salieron en esta mano
function sacarCarta(mazo, { modo, n, baraja, solo, soloPicante, sinMinis, picantes = Infinity, calor, evita = [] }, vistas) {
  const m = MAZOS[mazo], { extra = {} } = MODOS[modo], base = (t) => extra[t] ?? m.pesos[t] ?? Math.min(60, 12 * propias.length);  // entre más inventen, más salen
  const sube = calor != null && TOPES[modo] && !solo && picantes, peso = (t) => (sube ? pesoCaliente(t, base(t), modo, calor, picantes === Infinity) : base(t));
  const todas = [];
  m.tipos.forEach(([tipo, a, b]) => {
    if (EXTRAS.includes(tipo) && !extra[tipo]) return;
    if (tipo === "baraja" && !baraja) return;
    if (soloPicante && !GRADO[tipo]) return;
    if (solo && !MINIJUEGOS.includes(tipo)) return;
    if (sinMinis && MINIJUEGOS.includes(tipo)) return;
    for (let i = a; i <= b; i++) {
      if (solo && CARTAS[mazo + i].escena !== mazo + i) continue;
      if (!TRANQUILAS[mazo].includes(i) && (!picantes || picantes < (CARTAS[mazo + i].min || 0))) continue;
      if ((modo !== "suave" || m.suaves.includes(i)) && n >= (CARTAS[mazo + i].min || 0)) todas.push({ tipo, n: i });
    }
  });
  const nuestras = solo ? [] : propias.filter((p) => p.mazo === mazo && (!soloPicante || CARTAS[mazo + p.n].picante) && (p.tipo === "propia" || (modo !== "suave" && picantes)));
  todas.push(...nuestras.map(({ tipo, n: i }) => ({ tipo, n: i })));
  let libres = todas.filter((c) => !vistas.includes(c.n));
  if (!libres.length) { vistas.splice(0, Infinity, ...vistas.filter((v) => !todas.some((c) => c.n === v))); libres = todas; }
  let tipos = [...new Set(libres.map((c) => c.tipo))];
  if (tipos.some((t) => !evita.includes(t))) tipos = tipos.filter((t) => !evita.includes(t));
  let r = Math.random() * tipos.reduce((s, t) => s + peso(t), 0);
  const tipo = tipos.find((t) => (r -= peso(t)) < 0) || tipos[0];
  const carta = azar(libres.filter((c) => c.tipo === tipo));
  vistas.push(carta.n);
  return { ...carta, mazo };
}
