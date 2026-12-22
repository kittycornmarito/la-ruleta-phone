// Reglas del juego, sin tocar la pantalla.
const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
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
function elegirTiempo(categoria, ayuda, evitar) {
  const minimo = ayuda ? 30 : TIEMPO_MINIMO[categoria.nivel];
  return azar(TIEMPOS.filter((t) => t >= minimo && t !== evitar));
}

function tirada(ayuda) {
  const categoria = elegirCategoria();
  return { categoria, letra: elegirLetra(categoria), tiempo: elegirTiempo(categoria, ayuda) };
}

// Saca una carta sin repetir. `vistas` es la lista de números ya usados de ese mazo.
function sacarCarta(mazo, suave, vistas) {
  const m = MAZOS[mazo];
  const todas = [];
  m.tipos.forEach(([tipo, a, b]) => {
    for (let n = a; n <= b; n++) if (!suave || m.suaves.includes(n)) todas.push({ tipo, n });
  });
  let libres = todas.filter((c) => !vistas.includes(c.n));
  if (!libres.length) { vistas.length = 0; libres = todas; }
  const tipos = [...new Set(libres.map((c) => c.tipo))];
  let r = Math.random() * tipos.reduce((s, t) => s + m.pesos[t], 0);
  const tipo = tipos.find((t) => (r -= m.pesos[t]) < 0) || tipos[0];
  const carta = azar(libres.filter((c) => c.tipo === tipo));
  vistas.push(carta.n);
  return { ...carta, src: encodeURI(`${m.carpeta}/${carta.n}.png`) };
}
