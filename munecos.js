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
// clave: [nombre, color de su placa, tamaño para que todos midan parecido]
const MUNECOS = {
  vaso: ["Vasito", "#ffd23f", 1.06], pola: ["Pola", "#6fbf73", 0.72], limon: ["Limón", "#a6d24b", 1.1], aji: ["Ají", "#ff6b57", 1.02],
  dado: ["Dado", "#5b8def", 1.12], empanada: ["Empanada", "#f0a040", 1.16], aguacate: ["Aguacate", "#8fb84e", 0.9], cactus: ["Cactus", "#4fae84", 0.92],
  pina: ["Piña", "#f7c62f", 0.84], corazon: ["Corazón", "#ff8fa3", 1.05], copa: ["Copa", "#c07be0", 0.88], hielo: ["Hielo", "#8fd3e8", 1.1],
};
const POSES = { feliz: [[-37, -26], [37, -26]], risa: [[-38, -66], [38, -66]], picaro: [[-36, -24], [38, -58]], duda: [[-36, -24], [30, -62]], susto: [[-34, -70], [34, -70]], triste: [[-34, -20], [34, -20]], rey: [[-38, -70], [38, -70]], mareado: [[-40, -34], [38, -20]], grita: [[-40, -62], [40, -62]], bravo: [[-36, -34], [36, -34]], amor: [[-34, -50], [34, -50]], beso: [[-34, -30], [34, -50]] };
const entintados = {};
function muneco(clave, cara = "feliz") {
  if (!MUNECOS[clave]) clave = "vaso";
  if (!CARAS[cara]) cara = "feliz";
  const el = crear("i", null, "muneco ficha"), llave = `${clave}-${cara}`;
  el.dataset.muneco = llave;
  el.setAttribute("aria-hidden", "true");
  if (!entintados[llave]) {
    el.innerHTML = `<svg viewBox="-52 -108 104 112">${actor(clave, 0, cara, ...(POSES[cara] || POSES.feliz), { y: 0, s: MUNECOS[clave][2] })}</svg>`;
    entintar(el.firstElementChild, 3.2);
    entintados[llave] = el.innerHTML;
  } else el.innerHTML = entintados[llave];
  return el;
}
DIBUJOS.lapiz = '<path class="a" d="M22 74L78 18l20 20-56 56-26 6z"/><path class="r" d="M78 18l8-8q5-4 10 1l9 9q5 5 1 10l-8 8z"/><path class="p" d="M22 74l20 20-26 6z"/><path class="t q" d="M18 90l8 8-10 2z"/><path class="lp f" d="M36 74l42-42"/>';
DIBUJOS.ruleta = '<circle class="p" cx="60" cy="52" r="44"/>' + [0, 1, 2, 3, 4, 5].map((i) => `<path class="${"ravzra"[i]} f" transform="rotate(${i * 60} 60 52)" d="M60 52L41 19Q60 8 79 19z"/>`).join("") + '<circle class="a" cx="60" cy="52" r="10"/><path class="t q" d="M52 0h16l-8 17z"/>';
