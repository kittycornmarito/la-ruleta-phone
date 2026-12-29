// Los personajes de la fiesta: cada persona escoge uno. Mismo trazo que el elenco de escenas.js, con los pies en (0, 0)
const col = (c) => `style="fill:${c}"`;
Object.assign(CUERPOS, {
  aji: { cara: -40, hombro: 24, cuerpo: `<path class="r s" d="M-25-56Q-24-80 2-80 27-79 26-54 25-30 8-17-4-8-22-9-34-10-31-15-14-17-18-30-26-42-25-56z"/><path class="v" d="M-17-78q17-9 37 1-6 8-11 3-6 7-12 0-8 5-14-4z"/><path class="n b" d="M2-80q0-12 11-15"/>` },
  dado: { cara: -42, hombro: 29, cuerpo: `<path class="z s" d="M-26-74q26-4 53 0 5 28 1 57-27 5-55 0-4-29 1-57z"/><g class="lp"><path class="p f" d="M-20-67q3-3 6 0-3 5-6 0zM15-67q3-3 6 0-3 5-6 0zM-20-23q3-3 6 0-3 5-6 0zM15-23q3-3 6 0-3 5-6 0z"/></g>` },
  empanada: { cara: -34, hombro: 34, cuerpo: `<path class="s" ${col("#eda23a")} d="M-41-16Q-42-66 0-68 42-66 41-16 0-5-41-16z"/><path class="n f" d="M-34-19l-3 8M-22-16l-3 8M-9-14l-2 8M4-14l0 8M17-15l2 8M30-18l3 8"/><path class="lp f" d="M-26-49q7-9 15-10"/>` },
  aguacate: { cara: -52, hombro: 24, cuerpo: `<path class="v s" d="M0-95q17 0 19 24 3 15 11 27 6 34-30 36-36-2-30-36 8-12 11-27 2-24 19-24z"/><path class="lima" d="M0-87q11 1 13 20 2 15 9 26 4 25-22 26-26-1-22-26 7-11 9-26 2-19 13-20z"/><path ${col("#8a4a22")} d="M0-37q11 1 11 9-2 9-11 9t-11-9q0-8 11-9z"/>` },
  cactus: { cara: -46, hombro: 20, cuerpo: `<path ${col("#c8662f")} d="M-22-22h44l-5 19q-17 3-34 0z"/><path class="s" ${col("#2f8f5b")} d="M-19-21V-66q1-22 19-23 18 1 19 23v45q-19 4-38 0z"/><path class="r f" d="M-9-90q-3-10 4-9 2-8 8-1 8-3 6 5 5 7-4 8-10 4-14-3z"/><path class="n f" d="M-15-71l-6-3M15-68l6-4M-15-29l-6 2M15-30l6 2"/>` },
  pina: { cara: -40, hombro: 26, cuerpo: `<path class="v" d="M-4-70q-18-6-20-20 10 0 14 8-2-14 4-24 7 8 7 20 5-12 15-15 2 10-6 20 8-4 15-1-6 12-20 13z"/><path class="a s" d="M0-73q27 2 27 32 0 31-27 32-27-1-27-32 0-30 27-32z"/><path class="n f" style="opacity:.35" d="M-22-58L16-14M-8-71L26-32M22-58L-16-14M8-71L-26-32"/>` },
  corazon: { cara: -46, hombro: 31, cuerpo: `<path class="s" ${col("#ff7a8f")} d="M0-10Q-38-34-36-60-33-82-14-79-3-77 0-66 4-78 15-79 34-81 36-60 37-34 0-10z"/><path class="lp f" d="M-27-59q1-9 9-10"/>` },
  copa: { cara: -56, hombro: 25, cuerpo: `<path class="p" d="M-3-32h7v20q12 2 14 8h-35q2-6 14-8z"/><path class="p s" d="M-31-86q31 5 63 0 2 52-31 55-34-3-32-55z"/><path class="s" ${col("#b04fd0")} d="M-30-73q30 5 60 0-2 40-30 41-28-1-30-41z"/><path class="n b" d="M17-78l11-24"/>` },
  hielo: { cara: -41, hombro: 28, cuerpo: `<path class="s" ${col("#a9dcec")} d="M-28-72q4-5 11-5l36-1q9 0 9 8l1 46q0 8-8 9l-41 2q-8 0-9-8l-1-43q0-5 2-8z"/><path class="lp" d="M-20-66q6-4 14-4M19-22l1-9"/>` },
});
// clave: [nombre, color natural, tamaño para que todos midan parecido, dónde va el sombrero, tamaño del sombrero, qué parte se pinta]
const MUNECOS = {
  vaso: ["Vasito", "#ffd23f", 1.06, -80, 1, 1], pola: ["Pola", "#6fbf73", 0.72, -121, 0.95], limon: ["Limón", "#a6d24b", 1.1, -73, 0.95], aji: ["Ají", "#ff6b57", 1.02, -76, 0.95],
  dado: ["Dado", "#5b8def", 1.12, -71, 1.05], empanada: ["Empanada", "#f0a040", 1.16, -64, 1.05], aguacate: ["Aguacate", "#8fb84e", 0.9, -90, 0.85], cactus: ["Cactus", "#4fae84", 0.92, -82, 0.9],
  pina: ["Piña", "#f7c62f", 0.84, -71, 0.95], corazon: ["Corazón", "#ff8fa3", 1.05, -71, 1.05], copa: ["Copa", "#c07be0", 0.88, -83, 1.15, 1], hielo: ["Hielo", "#8fd3e8", 1.1, -69, 1.1],
};
/* ---------- La pinta de cada persona ---------- */
// Se guarda en un texto corto: «cuerpo.color.cara.sombrero.extra», con el número de cada opción. 0 es sin nada, o su color natural
const COLORES_PINTA = [["Natural"], ["Rojo", "#ff6f5e"], ["Naranja", "#f79a45"], ["Amarillo", "#ffd84d"], ["Verde", "#86c552"], ["Menta", "#54c9a6"], ["Azul", "#6c9cf5"], ["Morado", "#b18bea"], ["Rosado", "#ff93bd"], ["Café", "#c08d62"], ["Crema", "#efe3c8"]];
// Se dibujan sobre la cara: los ojos quedan en (-9, -4) y (9, -4), y la boca cerca de (0, 8)
const CARITAS_PINTA = [["Nada"],
  ["Pestañas", '<path class="n f" d="M-13-8l-5-4M-10-9l-3-6M-6-9l0-6M13-8l5-4M10-9l3-6M6-9l0-6"/>'],
  ["Cejas", '<path class="t q" d="M-19-12q6-8 15-3l-1 4q-7-3-13 2zM19-12q-6-8-15-3l1 4q7-3 13 2z"/>'],
  ["Bigote", '<path class="t q" d="M0 3Q-5-1-10 3-14 7-19 3-18 11-9 10-3 10 0 6 3 10 9 10 18 11 19 3 14 7 10 3 5-1 0 3z"/>'],
  ["Barba", '<path class="t q" d="M-19 3q3 4 8 1 5-3 11-1 6-2 11 1 5 3 8-1 1 19-19 21-20-2-19-21zM-7 8q7 7 14 0-7-4-14 0z" fill-rule="evenodd"/>'],
  ["Pecas", '<path class="t q" style="opacity:.6" d="M-19 3h2.500v2.500h-2.500zM-14 6h2.500v2.500h-2.500zM-20 8h2.500v2.500h-2.500zM17 3h2.500v2.500h-2.500zM12 6h2.500v2.500h-2.500zM18 8h2.500v2.500h-2.500z"/>'],
  ["Lunar", '<path class="t q" d="M12 11q0-3 3-3t3 3-3 3-3-3z"/>'],
  ["Labial", '<path class="r f" d="M-9 7q5-5 9-2 4-3 9 2-4 7-9 7t-9-7z"/>'],
  ["Cicatriz", '<path class="n f" d="M7-18l5 15M5-12l8-3M7-7l8-3"/>'],
];
// La base del sombrero queda en (0, 0) y crece hacia arriba
const SOMBREROS = [["Nada"],
  ["Vueltiao", `<path class="p s" d="M-38 1Q-36-8-19-6-18-25-7-24 0-20 7-24 18-25 19-6 36-8 38 1 0 12-38 1z"/><path class="t q" d="M-19-6q19 6 38 0l-1-6q-18 6-36 0zM-33 1l6-4 3 5-5 1zM-15 5l5-4 4 5zM6 6l4-5 5 4zM24 2l3-5 6 4z"/>`],
  ["Gorra", '<path class="r s" d="M-22 2Q-24-22 0-23 24-22 22 2 0-4-22 2z"/><path class="r" d="M4 0q18-7 38 2-3 7-13 5Q17 5 4 4z"/><path class="t q" d="M-3-24q3-4 6 0z"/><path class="p f" d="M-7-15q7-4 14 0-1 9-7 10-6-1-7-10z"/>'],
  ["Fiesta", `<path class="s" ${col("#ff7fb0")} d="M-18 2L1-35 18 1Q0 8-18 2z"/><path class="a f" d="M-13-8l19-7 3 6-25 9zM-6-22l9-4 2 5-10 4z"/><path class="a" d="M1-43q7 1 6 7-2 5-7 5-6-1-6-6 1-6 7-6z"/>`],
  ["Corona", '<path class="a s" d="M-24 2l-4-25 14 10L0-29l13 16 15-10-4 25Q0 8-24 2z"/><path class="r f" d="M-4-6q4-6 8 0-4 6-8 0z"/><path class="z f" d="M-18-4q3-4 6 0-3 4-6 0zM12-4q3-4 6 0-3 4-6 0z"/>'],
  ["Copa alta", '<path class="t" d="M-17 1l-3-31q20-6 40 0l-3 31z"/><path class="t" d="M-33 0q33-7 66 0-1 7-33 7T-33 0z"/><path class="r q" d="M-18-8q18 5 36 0l1-7q-19 5-38 0z"/><path class="lp f" d="M-12-27l2 11"/>'],
  ["Gorro de lana", `<path class="s" ${col("#4f8fd6")} d="M-23 0Q-25-27 0-28 25-27 23 0z"/><path class="p" d="M-26-3q26-7 52 0l-1 9Q0 0-25 6z"/><path class="p" d="M0-41q8 0 8 8-1 7-8 7t-8-7q0-8 8-8z"/><path class="n f" d="M-15-3l0 5M-5-5l0 5M5-5l0 5M15-3l0 5"/>`],
  ["Flor", `<path class="s" ${col("#ff8fa3")} d="M13-9q-11-3-7-11 5-5 10 1-1-10 8-9 7 2 4 10 9-3 10 5-1 8-10 5 3 9-5 10-8-1-5-10-6 5-5-1z"/><path class="a f" d="M18-13q1-5 5-4 5 1 4 5-2 4-5 3-5 0-4-4z"/><path class="v" d="M12-3q-13 2-17-7 13-4 17 7z"/>`],
  ["Moño", '<path class="r s" d="M0-9Q-18-25-27-15-25-1-26 5-12 6 0-3 12 6 26 5 25-1 27-15 18-25 0-9z"/><path class="r" d="M-6-12q6-4 12 0 2 7-1 12-5 3-10 0-3-6-1-12z"/>'],
  ["Cachos", '<path class="r s" d="M-24 4Q-36-13-25-29-23-14-9-3zM24 4Q36-13 25-29 23-14 9-3z"/>'],
  ["Afro", '<path class="t" d="M-29 9Q-41 0-33-11-38-25-23-28-17-41-3-36 10-43 20-32 35-31 34-17 42-6 30 9 25-7 0-6-25-7-29 9z"/><path class="lp f" d="M-22-18q4-5 8-2M-2-27q5-3 8 1M16-19q5-2 7 3"/>'],
  ["Aureola", '<path class="a" fill-rule="evenodd" d="M0-27q25 1 25 8-1 8-25 8t-25-8q0-7 25-8zM0-22q-16 0-16 3t16 3 16-3-16-3z"/>'],
  ["Bonete", `<path class="s" ${col("#8a5fd0")} d="M-24 2Q-14-7-9-30 0-47 20-38 29-31 21-24 16-31 11-24 14-8 24 2 0 9-24 2z"/><path class="a f" d="M-8-9l3-6 3 6 6 0-5 4 2 6-6-3-6 3 2-6-5-4z"/>`],
];
// En la cara (c), en el cuello (n) o detrás del cuerpo (d)
const EXTRAS_PINTA = [["Nada"],
  ["Gafas", "c", '<path class="n" d="M-9-13q9 0 9 9t-9 9-9-9 9-9zM9-13q9 0 9 9T9 5 0-4t9-9zM-18-6l-7-2M18-6l7-2"/>'],
  ["De sol", "c", '<path class="t" d="M-21-11q10-3 19 0l1 3h2l1-3q9-3 19 0-1 14-10 14Q2 3 1-5h-2q-1 8-10 8-9 0-10-14z"/><path class="lp f" d="M-16-7l4 5M7-7l4 5"/>'],
  ["Corazones", "c", '<path class="r" d="M-11 5Q-24-5-19-12-14-15-11-9-8-15-3-12 1-5-11 5zM11 5Q-1-5 3-12q5-3 8 3 3-6 8-3 5 7-8 17z"/><path class="lp f" d="M-17-8l2-1M5-8l2-1"/>'],
  ["Parche", "c", '<path class="n" d="M-24-16L25-2"/><path class="t" d="M-19-11q10-3 18 3-2 12-10 12-8-2-8-15z"/>'],
  ["Antifaz", "c", `<path ${col("#6b4fc4")} fill-rule="evenodd" d="M-26-13q14-3 26 2 12-5 26-2-1 17-13 17Q5 4 0-1q-5 5-13 5-12 0-13-17zM-9-9q-6 0-6 5t6 5 6-5-6-5zM9-9Q3-9 3-4t6 5 6-5-6-5z"/>`],
  ["Corbatín", "n", '<path class="r s" d="M0-2Q-13-11-19-7q3 9 0 17 7 3 19-6 12 9 19 6-3-8 0-17-6-4-19 5z"/><path class="r" d="M-4-4q4-2 8 0 2 5 0 9-4 2-8 0-2-5 0-9z"/>'],
  ["Cadena", "n", '<path class="a" d="M-22-5l4-3Q-10 5 0 6 10 5 18-8l4 3Q11 11 0 12-11 11-22-5z"/><path class="a" d="M0 7q7 0 7 7-1 6-7 6t-7-6q0-7 7-7z"/>'],
  ["Bufanda", "n", '<path class="v" d="M-23-5q23 9 46 0l1 9Q0 13-24 4z"/><path class="v s" d="M7 5l12-2 3 21-12 2z"/><path class="n f" d="M11 21l1 5M16 20l1 5"/>'],
  ["Capa", "d", '<path class="r s" d="M-17-50Q-31-24-37-1-18-8 0-4 18-8 37-1 31-24 17-50z"/>'],
  ["Alas", "d", '<path class="p s" d="M-14-36q-15-26-32-18 0 10 6 14-8 0-7 7 4 8 12 7-5 6 1 9 13 3 20-19zM14-36q15-26 32-18 0 10-6 14 8 0 7 7-4 8-12 7 5 6-1 9-13 3-20-19z"/>'],
];
const PINTA_PARTES = [COLORES_PINTA, CARITAS_PINTA, SOMBREROS, EXTRAS_PINTA];
const partesDe = (x) => { const [k, ...n] = String(x ?? "").split("."); return [k, ...PINTA_PARTES.map((l, i) => (l[+n[i]] ? +n[i] : 0))]; };
const cuerpoDe = (x) => partesDe(x)[0];
// Lo que llega de otro celular: solo sirve si el cuerpo existe; lo demás que no exista queda en 0
const limpiarPinta = (x) => { const p = partesDe(typeof x === "string" ? x.slice(0, 40) : ""); return Object.hasOwn(MUNECOS, p[0]) ? p.join(".") : null; };
const placa = (x) => { const [k, c] = partesDe(x); return COLORES_PINTA[c][1] || (MUNECOS[k] || MUNECOS.vaso)[1]; }; // el color de su nombre
// Dos personas pueden usar el mismo cuerpo, pero no del mismo color. Si el que quiere está ocupado, se busca otro
const mismaPinta = (a, b) => { const [p, q] = [partesDe(a), partesDe(b)]; return p[0] === q[0] && p[1] === q[1]; };
function pintaLibre(x, ocupadas) {
  const [k, c, ...resto] = partesDe(x), colores = [c, ...COLORES_PINTA.keys()];
  const libre = colores.find((n) => !ocupadas.some((o) => mismaPinta(o, `${k}.${n}`)));
  return [k, libre ?? c, ...resto].join(".");
}
function pintaAlAzar(ocupadas = []) {
  const usados = ocupadas.map(cuerpoDe), libres = Object.keys(MUNECOS).filter((k) => !usados.includes(k)), alguna = (l, si) => (Math.random() < si ? 1 + Math.floor(Math.random() * (l.length - 1)) : 0);
  return pintaLibre([azar(libres.length ? libres : Object.keys(MUNECOS)), alguna(COLORES_PINTA, 0.4), alguna(CARITAS_PINTA, 0.35), alguna(SOMBREROS, 0.75), alguna(EXTRAS_PINTA, 0.5)].join("."), ocupadas);
}

const POSES = { feliz: [[-37, -26], [37, -26]], risa: [[-38, -66], [38, -66]], picaro: [[-36, -24], [38, -58]], duda: [[-36, -24], [30, -62]], susto: [[-34, -70], [34, -70]], triste: [[-34, -20], [34, -20]], rey: [[-38, -70], [38, -70]], mareado: [[-40, -34], [38, -20]], grita: [[-40, -62], [40, -62]], bravo: [[-36, -34], [36, -34]], amor: [[-34, -50], [34, -50]], beso: [[-34, -30], [34, -50]] };
// El color va en una variable: así el mismo cuerpo entintado sirve para todos
Object.entries(MUNECOS).forEach(([k, m]) => {
  let van = -1;
  m.pintado = CUERPOS[k].cuerpo.replace(/<path [^>]*?>/g, (p) => (/class="[^"]*\bs\b/.test(p) && ++van === (m[5] || 0) ? p.replace(/ style="[^"]*"/, "").replace("<path", `<path style="fill:var(--piel,${/fill:([^"]+)"/.exec(p)?.[1] || { a: "#ffd23f", v: "#7fae4e", r: "#e04a35", z: "#5b8def" }[/class="(\w)/.exec(p)[1]] || "#ffd23f"})"`) : p));
});
// Entintar es lo que más demora: cada pieza se hace una sola vez y después se arman las pintas juntándolas
const entintados = {};
function entintada(llave, svg) {
  if (!entintados[llave]) { const c = document.createElementNS(SVGNS, "svg"); c.innerHTML = svg(); entintar(c, 3.2); entintados[llave] = c.innerHTML; }
  return entintados[llave];
}
function muneco(pinta, cara = "feliz") {
  let [k, color, gesto, gorro, extra] = partesDe(pinta);
  if (!MUNECOS[k]) k = "vaso";
  if (!CARAS[cara]) cara = "feliz";
  const el = crear("i", null, "muneco ficha"), [, , talla, alto, ancho] = MUNECOS[k], [, sitio, dibujo] = EXTRAS_PINTA[extra], y = CUERPOS[k].cara;
  // Con sombrero se achica lo justo para que quepa entero
  const s = gorro ? Math.min(talla, 108 / (36 * ancho - alto)) : talla, pone = (x, adentro) => `<g transform="scale(${s.toFixed(3)}) translate(${x})">${adentro}</g>`;
  el.dataset.muneco = `${k}-${cara}`;
  el.setAttribute("aria-hidden", "true");
  if (color) el.style.setProperty("--piel", COLORES_PINTA[color][1]);
  const pieza = extra && entintada(`e${extra}`, () => dibujo);
  el.innerHTML = `<svg viewBox="-52 -108 104 112">${sitio === "d" ? pone("0 0", pieza) : ""}<g transform="scale(${s.toFixed(3)})">${entintada(`${k}-${cara}`, () => {
    const natural = CUERPOS[k].cuerpo;
    CUERPOS[k].cuerpo = MUNECOS[k].pintado;
    const g = actor(k, 0, cara, ...(POSES[cara] || POSES.feliz), { y: 0 });
    CUERPOS[k].cuerpo = natural;
    return g;
  })}</g>${gesto ? pone(`0 ${y}`, entintada(`c${gesto}`, () => CARITAS_PINTA[gesto][1])) : ""}${sitio === "c" ? pone(`0 ${y}`, pieza) : sitio === "n" ? pone(`0 ${y + 24}`, pieza) : ""}${gorro ? pone(`0 ${alto}`, `<g transform="scale(${ancho})">${entintada(`g${gorro}`, () => SOMBREROS[gorro][1])}</g>`) : ""}</svg>`;
  return el;
}
DIBUJOS.calavera = '<path class="p s" d="M60 6Q100 8 100 46q0 18-14 25l-2 17q-24 8-48 0l-2-17Q20 64 20 46 20 8 60 6z"/><path class="t q" d="M32 46q2-12 13-11 11 2 9 13-3 10-13 9-10-2-9-11zM88 46q-2-12-13-11-11 2-9 13 3 10 13 9 10-2 9-11zM60 58l7 12H53z"/><path class="n f" d="M48 78v12M60 79v13M72 78v12"/>';
DIBUJOS.tele = '<path class="n b" d="M44 6l16 16L78 4"/><path class="z s" d="M10 22q50-6 100 0 5 32 0 64-50 6-100 0-5-32 0-64z"/><path class="p" d="M20 31q30-4 60 0 3 23 0 46-30 4-60 0-3-23 0-46z"/><path class="r f" d="M50 66Q26 50 34 41q8-6 16 4 8-10 16-4 8 9-16 25z"/><path class="a f" d="M90 38q6-5 11 0 1 7-5 9-7-1-6-9zM90 58q6-5 11 0 1 7-5 9-7-1-6-9z"/><path class="n b" d="M30 88l-6 12M90 88l6 12"/>';
DIBUJOS.lapiz = '<path class="a" d="M22 74L78 18l20 20-56 56-26 6z"/><path class="r" d="M78 18l8-8q5-4 10 1l9 9q5 5 1 10l-8 8z"/><path class="p" d="M22 74l20 20-26 6z"/><path class="t q" d="M18 90l8 8-10 2z"/><path class="lp f" d="M36 74l42-42"/>';
DIBUJOS.ruleta = '<circle class="p" cx="60" cy="52" r="44"/>' + [0, 1, 2, 3, 4, 5].map((i) => `<path class="${"ravzra"[i]} f" transform="rotate(${i * 60} 60 52)" d="M60 52L41 19Q60 8 79 19z"/>`).join("") + '<circle class="a" cx="60" cy="52" r="10"/><path class="t q" d="M52 0h16l-8 17z"/>';
