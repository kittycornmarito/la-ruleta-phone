// Escenas de las cartas: un elenco (vasito, pola y limón) con objetos de dibujos.js, en un lienzo de 240 × 160.
// El trazo lo pone entintar(): convierte cada línea en una pincelada de grosor irregular.

/* ---------- Caras ---------- */
const OJOS = '<path class="t q" d="M-11-4q0-4 3-4t3 4-3 4-3-4zM5-4q0-4 3-4t3 4-3 4-3-4z"/>';
const RUBOR = '<path class="rubor" d="M-19 5q4-4 8 0-4 4-8 0zM11 5q4-4 8 0-4 4-8 0z"/>';
const CERRADOS = '<path class="n f" d="M-13-4q5 5 10 0M3-4q5 5 10 0"/>';
const ABIERTOS = (dx, dy) => `<path class="p f" d="M-16-5q0-7 7-7t7 7-7 8-7-8zM2-5q0-7 7-7t7 7-7 8-7-8z"/><path class="t q" d="M${-11 + dx} ${-5 + dy}q2-3 4 0-2 4-4 0zM${7 + dx} ${-5 + dy}q2-3 4 0-2 4-4 0z"/>`;
const CARAS = {
  feliz: OJOS + '<path class="n f" d="M-8 5q8 9 17-1"/>' + RUBOR,
  risa: '<path class="n f" d="M-14-3q5-7 10 0M4-3q5-7 10 0"/><path class="r f" d="M-10 4q10 3 20-1-1 14-10 14T-10 4z"/>' + RUBOR,
  susto: ABIERTOS(0, 0) + '<path class="t q" d="M-4 11q4-6 8 0 0 7-4 7t-4-7z"/><path class="n f" d="M-15-16l7-3M9-19l7 3"/>',
  beso: CERRADOS + '<path class="r f" d="M-5 7q4-4 6-1 4-2 6 1-2 3-4 3 2 3-2 5-6 0-7-3 1-3 1-5z"/>' + RUBOR,
  picaro: OJOS + '<path class="n f" d="M-15-10l9 2M4-12q6-5 11 0M-7 7q9 4 15-5"/>' + RUBOR,
  mareado: '<path class="n f" d="M-13-8l8 7M-5-8l-8 7M5-8l8 7M13-8l-8 7M-10 9q4-5 7 0t7 0 6-1"/><path class="r f" d="M2 10q6-1 7 1 1 9-4 8-4-1-3-9z"/>' + RUBOR,
  bravo: OJOS + '<path class="n" d="M-15-12l11 5M15-12L4-7"/><path class="p f" d="M-10 7q10-5 20 0l-1 7q-9-4-18 0z"/><path class="n f" d="M-3 5v6M4 5v6"/>',
  triste: OJOS + '<path class="n f" d="M-14-9l8-4M14-9l-8-4M-7 11q7-7 14 0"/><path class="z f" d="M12 1q5 7 0 9-5-2 0-9z"/>',
  grita: '<path class="n f" d="M-14-9l8 4-8 4M14-9L6-5l8 4"/><path class="t q" d="M-9 5Q0-1 9 5q3 15-9 16T-9 5z"/><path class="r q" d="M-5 16q5-5 10 0-5 6-10 0z"/>',
  duda: ABIERTOS(2, -3) + '<path class="n f" d="M-4 10q5-4 10 0M-15-14q6-4 10-1M5-19q6-3 11 1"/>',
  amor: '<path class="r f" d="M-10 2q-8-7-5-10 3-2 5 1 3-3 5-1 3 4-5 10zM10 2Q2-5 5-8q3-2 5 1 3-3 5-1 3 4-5 10z"/><path class="n f" d="M-7 8q7 8 14 0"/>' + RUBOR,
  rey: CERRADOS + '<path class="n f" d="M-7 7q8 7 13-2M-14-10q5-3 9 0M5-10q5-3 9 0"/>' + RUBOR,
  viejo: OJOS + '<path class="p f" d="M0 6q-6-5-16 3 8 6 16 1 8 5 16-1Q6 1 0 6z"/><path class="n" d="M-15-11q5-3 9 0M6-11q5-3 9 0"/>',
  ciego: '<path class="r" d="M-25-12q25 5 50 0v12q-25 5-50 0z"/><path class="r f" d="M24-8l15-7-3 8 6 6-17 0z"/><path class="n f" d="M-6 9q6 5 12 0"/>',
};

/* ---------- Elenco: pies en (0, 0) ---------- */
const CUERPOS = {
  vaso: { cara: -42, hombro: 21, cuerpo: '<path class="p s" d="M-26-82q26 5 52-1L20-13q-19 4-39 0z"/><path class="a s" d="M-24-66q9-6 20 0t27-2L19-14q-18 4-37 0z"/><path class="lp f" d="M-16-55l3 30"/>' },
  pola: { cara: -39, hombro: 26, cuerpo: '<path class="v s" d="M-9-117q9 3 18 0l1 19q1 9 11 16 7 5 7 15l-1 48q-1 7-7 7-20 3-41 0-6-1-6-8l-1-47q0-10 7-15 11-7 11-17z"/><path class="a" d="M-12-124q12 3 24-1l1 9q-13 4-26 1z"/><path class="p s" d="M-28-62q28 5 56 0l-1 40q-27 5-54 0z"/>' },
  limon: { cara: -40, hombro: 27, cuerpo: '<path class="v s" d="M0-76q5-7 10 1 22 7 23 33 0 28-29 31-4 5-9 0-29-4-28-33 1-26 23-32 3-6 10 0z"/><path class="lima f" d="M2-76q3-16 21-15-2 14-21 15z"/><path class="lp f" d="M-22-52q4-10 12-12"/>' },
};
// [quién, x, cara, mano izquierda, mano derecha, { y, s: tamaño, r: giro }]
function actor(quien, x, cara, izq = [-37, -26], der = [37, -26], { y = 146, s = 1, r = 0 } = {}) {
  const c = CUERPOS[quien], h = c.hombro, m = (p) => `<path class="p" d="M${p[0] - 5} ${p[1]}q0-6 6-6t5 6-6 6-5-6z"/>`;
  const brazo = (sx, p) => `<path class="n b" d="M${sx} -36Q${(sx + p[0]) / 2 + (p[1] > -40 ? sx / 4 : 0)} ${(p[1] - 36) / 2 + (p[1] > -40 ? 5 : -2)} ${p[0]} ${p[1]}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path class="n b" d="M-9-13q-3 6-1 12l-8 1M9-13q3 6 1 12l8 1"/>${brazo(-h, izq)}${brazo(h, der)}` +
    `${c.cuerpo}<g transform="translate(0 ${c.cara})">${CARAS[cara]}</g>${m(izq)}${m(der)}</g>`;
}
const V = (...a) => actor("vaso", ...a), B = (...a) => actor("pola", ...a), L = (...a) => actor("limon", ...a);
// Objeto de dibujos.js con el centro en (x, y)
const O = (nombre, x, y, s = 0.5, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-60 -50)">${DIBUJOS[nombre]}</g>`;
const GLOBITO = (x, y, texto, tam = 24, cola = -1) => `<g transform="translate(${x} ${y})"><path class="p" d="M-34-17Q0-26 35-16q7 17-1 32-12 4-22 3l${cola * 16} 15-1-14q-24 2-40-4-5-17 1-33z"/>${T(0, 0, tam, texto)}</g>`;
const AMORES = (...ps) => ps.map(([x, y, e]) => `<path class="r f" transform="translate(${x} ${y}) scale(${e})" d="M0 12Q-20-2-12-11-5-15 0-6 6-15 13-10 19-1 0 12z"/>`).join("");
const GOTAS = (x, y) => `<path class="n f" d="M${x} ${y}l-7-8M${x + 9} ${y - 5}l-1-11M${x + 18} ${y}l7-7"/>`;
const NUBE = (x, y, s = 1) => `<path class="p" transform="translate(${x} ${y}) scale(${s})" d="M-46 14q-14-14 4-22 2-20 24-14 14-14 28 2 22-4 22 14 18 6 6 20-40 8-84 0z"/>`;
const ARRIBA = [[-36, -86], [36, -86]];
const PAREJA = (a, b, ca = "beso", cb = "beso", x = 0) => a(88 + x, ca, [-34, -22], [28, -20], { r: 7 }) + b(152 + x, cb, [-28, -20], [34, -22], { r: -7 });

const ESCENAS = {
  si1: () => O("pregunta", 120, 42, 0.68) + V(58, "duda", [-34, -24], [30, -72]) + L(184, "picaro", [-42, -54], [34, -20]),
  si2: () => O("puerta", 122, 88, 1.18) + V(48, "picaro", undefined, [44, -46]) + L(198, "feliz", [-40, -56]),
  si3: () => O("verdades", 156, 78, 1.05) + V(70, "picaro", [-34, -24], [42, -52]),
  si4: () => O("mentiras", 84, 78, 1.05) + L(172, "picaro", [-44, -52], [34, -24]),
  si5: () => O("dado", 50, 112, 0.72, -8) + O("tres", 194, 114, 0.66, 20) + V(120, "risa", ...ARRIBA),
  si6: () => O("nota", 40, 52, 0.5, -8) + O("nota", 202, 74, 0.42, 14) + V(120, "risa", [-44, -78], [40, -14], { r: -11 }) + GOTAS(66, 112),
  si7: () => L(66, "grita", undefined, [34, -46]) + O("megafono", 128, 74, 0.6, -8) + B(194, "risa", [-10, -10], [12, -12], { s: 0.9 }),
  si8: () => GLOBITO(120, 28, "Yo nunca…", 17) + V(46, "susto", undefined, [30, -70], { s: 0.86 }) + B(120, "risa", undefined, undefined, { s: 0.74 }) + L(194, "picaro", [-30, -68], undefined, { s: 0.92 }),
  si9: () => O("preguntas", 120, 50, 0.76) + V(50, "duda", undefined, [38, -58]) + L(192, "duda", [-38, -58]),
  si10: () => V(46, "risa", undefined, [46, -50], { s: 0.92 }) + B(122, "susto", [-20, -80], [20, -80], { s: 0.92 }) + L(198, "risa", [-46, -52], undefined, { s: 0.92 }),
  si11: () => O("silla", 122, 100, 0.94) + V(134, "susto", ...ARRIBA, { y: 98, s: 0.82 }) + O("fuego", 34, 124, 0.56) + O("fuego", 78, 134, 0.42) + O("fuego", 176, 134, 0.42) + O("fuego", 212, 122, 0.6),
  si12: () => O("espejo", 122, 90, 1.02) + V(52, "picaro", [-36, -70], [30, -20]) + V(192, "picaro", [-30, -20], [36, -70]),
  si13: () => V(84, "beso", [-38, -60], [20, -20], { r: -3 }) + L(150, "duda", [-22, -20], [40, -60], { r: 3 }) + '<path class="n" d="M44 36q16-16 34-6M44 36l2-13M44 36l13-2M196 36q-16-16-34-6M196 36l-2-13M196 36l-13-2"/>',
  si14: () => V(66, "risa", undefined, [38, -60]) + GLOBITO(158, 54, "¡piernas!", 17),
  si15: () => L(176, "risa", [-38, -60]) + GLOBITO(82, 54, "¡mío!", 21, 1),
  si16: () => B(62, "risa", undefined, [42, -56]) + GLOBITO(160, 54, "¡cuatro!", 17),
  no1: () => O("lata", 158, 58, 1.04, 28) + V(80, "grita", undefined, [44, -64], { r: -8 }) + GOTAS(116, 96),
  no4: () => V(70, "picaro", undefined, [34, -66]) + O("pregunta", 164, 66, 0.88),
  no5: () => B(174, "duda", [-40, -58]) + O("pregunta", 78, 64, 0.84),
  no6: () => L(68, "beso", undefined, [36, -62]) + O("preguntas", 166, 66, 0.86) + AMORES([106, 40, 0.8]),
  no7: () => V(172, "amor", [-26, -30], [26, -30]) + O("pregunta", 82, 62, 0.8) + AMORES([212, 40, 1], [130, 28, 0.7]),
  no8: () => B(66, "picaro", undefined, [30, -78]) + O("pregunta", 162, 66, 0.88),
  no9: () => V(64, "duda", undefined, [30, -70]) + NUBE(166, 52, 1.15) + AMORES([166, 48, 1.3]) + '<path class="p f" d="M112 72q5-4 9 0-4 7-9 0zM104 86q3-3 6 0-3 5-6 0z"/>',
  no10: () => L(178, "risa", [-32, -74]) + NUBE(80, 52, 1.15) + T(80, 48, 32, "?!") + '<path class="p f" d="M128 72q5-4 9 0-4 7-9 0zM140 84q3-3 6 0-3 5-6 0z"/>',
  no11: () => B(64, "triste", [-22, -20], [22, -20]) + V(180, "bravo", [-40, -56], [30, -26]) + O("pregunta", 122, 40, 0.5),
  no12: () => V(120, "picaro", [-40, -34], [40, -34], { y: 128 }) + O("libro", 120, 122, 0.8) + AMORES([44, 50, 1], [194, 62, 0.8]),
  no13: () => L(120, "amor", [-40, -34], [40, -34], { y: 128 }) + O("libro", 120, 122, 0.8) + AMORES([42, 62, 0.8], [200, 44, 1.1]),
  no14: () => V(80, "mareado", undefined, undefined, { r: -9 }) + O("botella", 176, 122, 0.8, 84) + O("vaso", 206, 70, 0.3, 24),
  no15: () => O("puerta", 178, 84, 1.12) + B(80, "susto", [-24, -80], [24, -80]),
  no16: () => L(84, "triste", [-26, -20], [26, -20]) + O("corazonroto", 172, 74, 0.8, 6),
  no17: () => B(120, "triste", [-40, -36], [40, -36], { y: 126, s: 0.92 }) + O("libro", 120, 122, 0.8),
  no18: () => V(74, "amor", undefined, [44, -50]) + O("mensaje", 164, 76, 0.94, 8) + AMORES([204, 32, 0.9], [122, 38, 0.7]),
  si17: () => PAREJA(L, B, "beso", "susto", 30) + V(44, "rey", undefined, [40, -66], { s: 0.96 }) + O("corona", 44, 58, 0.36),
  si18: () => V(66, "picaro", undefined, [46, -48]) + O("rebote", 128, 66, 0.62) + L(196, "susto", [-24, -70], [26, -70]),
  si33: () => PAREJA(V, L, "beso", "amor") + AMORES([120, 36, 1.2], [88, 24, 0.7], [158, 26, 0.8]),
  si34: () => PAREJA(L, V) + O("vaso", 120, 38, 0.32, 10) + AMORES([66, 34, 0.8], [178, 32, 0.8]),
  si35: () => V(120, "rey", [-46, -66], [46, -66], { y: 118 }) + O("corona", 120, 28, 0.42) + NUBE(84, 128, 1.1) + NUBE(160, 132, 1.1),
  si36: () => O("agua", 146, 80, 1.24) + V(72, "feliz", undefined, [40, -44]) + GOTAS(196, 44),
  si39: () => B(150, "feliz", [-46, -50], [34, -24]) + V(86, "mareado", [-32, -20], [28, -20], { r: 10 }) + O("salvavidas", 206, 112, 0.5),
  si41: () => L(70, "bravo", [-34, -20], [32, -26]) + O("corazonroto", 128, 58, 0.62, -8) + V(188, "duda", [-24, -72], [24, -72]),
  si42: () => V(120, "risa", [-46, -70], [46, -70]) + O("vaso", 42, 46, 0.42, -24) + O("vaso", 200, 46, 0.42, 24) + GOTAS(56, 98) + GOTAS(166, 98),
  si43: () => V(150, "picaro", [-38, -40], [36, -78]) + O("escudo", 92, 92, 0.94, -5) + GOTAS(36, 62),
  si46: () => O("repetir", 158, 78, 1.04) + L(66, "picaro", undefined, [44, -48]),
  si20: () => B(168, "susto", [-26, -78], [26, -78], { s: 0.86 }) + V(72, "duda", undefined, [38, -66]) + O("duende", 72, 44, 0.44),
  si21: () => O("dedo", 160, 92, 1.12, 176) + V(66, "susto", [-26, -74], [26, -74]),
  si22: () => B(60, "bravo", undefined, [34, -22]) + O("groseria", 142, 52, 0.76) + L(204, "susto", [-24, -58], [24, -58], { s: 0.74 }),
  si23: () => O("tachado", 158, 78, 1.08, 6) + L(68, "risa", [-34, -78], [40, -54]),
  si25: () => O("campana", 164, 72, 0.98, 10) + V(70, "susto", [-22, -78], [30, -76]),
  si26: () => PAREJA(V, B) + O("dado", 206, 122, 0.42, 12) + AMORES([116, 32, 1]),
  si27: () => V(66, "susto", [-10, -26], [10, -26]) + O("si", 160, 68, 0.96),
  si32: () => L(174, "susto", [-10, -24], [10, -24]) + O("no", 80, 68, 0.96),
  si28: () => V(42, "feliz", undefined, [32, -70], { s: 0.86 }) + O("jarra", 124, 86, 1.12) + L(202, "risa", [-32, -72], undefined, { s: 0.9 }),
  si29: () => V(66, "susto", [-40, -64], [36, -72], { r: -10 }) + O("dado", 168, 90, 1.02, 18) + '<path class="n f" d="M216 60l14-4M220 82h14M216 104l12 5"/>',
  si30: () => B(88, "risa", [-34, -80], [38, -44], { s: 0.96 }) + V(158, "risa", [-24, -48], [40, -80]),
  si31: () => V(82, "grita", ...ARRIBA) + L(162, "grita", ...ARRIBA),
  si40: () => O("gota", 156, 72, 1.1) + V(66, "triste", undefined, [40, -52]),
  si48: () => V(120, "feliz", [-40, -66], [40, -66], { s: 0.92 }) + O("chupo", 120, 118, 0.36) + O("nota", 194, 60, 0.34, 10),
  si49: () => V(112, "viejo", [-34, -20], [50, -36], { r: 5 }) + O("baston", 166, 108, 0.76),
  si50: () => PAREJA(V, L, "amor", "amor") + AMORES([120, 30, 1.4], [60, 34, 0.8], [186, 30, 0.8]),
  si51: () => B(66, "duda", undefined, [44, -46]) + O("nombre", 160, 78, 0.98, -4),
  si52: () => L(174, "duda", [-44, -46]) + O("vocales", 80, 78, 0.98, 4),
  si53: () => V(60, "picaro", undefined, [44, -48]) + O("cedula", 156, 78, 1.02, -5),
  si54: () => L(182, "susto", [-44, -48]) + O("cedula", 84, 78, 1.02, 5),
  si55: () => B(84, "rey", undefined, [46, -60], { s: 1.14 }) + O("metro", 164, 74, 0.94, -66) + V(212, "duda", [-24, -70], undefined, { s: 0.5 }),
  si56: () => V(72, "bravo", [-34, -20], [34, -20], { s: 0.62 }) + O("metro", 124, 82, 0.9, -66) + B(188, "risa", [-34, -78], undefined, { s: 1.08 }),
  no42: () => V(74, "rey", undefined, [44, -58]) + O("vaso", 142, 74, 0.5, -14) + O("reloj", 200, 100, 0.62),
  no44: () => V(74, "susto", [-24, -72], undefined) + O("cuchara", 160, 74, 1.06),
  no47: () => L(68, "susto", [-12, -30], [12, -30]) + O("ojo", 164, 70, 0.92, -4) + GOTAS(20, 50),
  no48: () => O("jarra", 158, 86, 1.18) + V(66, "grita", ...ARRIBA, { r: 6 }),
  no51: () => V(68, "picaro", undefined, [46, -56]) + O("coctel", 156, 78, 1.12) + '<path class="p f" d="M126 22q6-6 10 0-4 9-10 0zM176 14q5-5 9 0-4 8-9 0zM204 34q7-6 12 1-6 9-12-1z"/>',
  no52: () => O("fuego", 120, 78, 1.5) + V(120, "bravo", [-42, -62], [42, -62]),
  si57: () => PAREJA(B, L) + AMORES([128, 32, 1.1], [168, 34, 0.7]),
  si58: () => O("botella", 158, 82, 1.14, 5) + L(68, "risa", [-36, -78], [46, -52]),
  si59: () => '<path class="n" d="M4 22q116 22 232-4"/>' + O("camiseta", 66, 62, 0.62, -4) + O("media", 190, 60, 0.56, 6) + V(126, "susto", [-14, -18], [14, -18], { s: 0.86 }),
  no54: () => PAREJA(V, V) + AMORES([120, 30, 1.2]),
  no56: () => V(120, "ciego", [-34, -20], [34, -20]) + O("beso", 42, 52, 0.42, -14) + O("beso", 200, 50, 0.42, 12) + O("beso", 34, 112, 0.34, 10) + O("beso", 208, 110, 0.34, -10),
  no58: () => B(92, "risa", [-44, -84], [40, -14], { r: 10, s: 0.94 }) + L(190, "susto", [-12, -28], [12, -28], { s: 0.88 }) + O("nota", 148, 38, 0.42, 8),
  no59: () => V(120, "ciego", [-34, -62], [34, -62]) + L(38, "picaro", undefined, [18, -26], { s: 0.8 }) + B(204, "picaro", [-18, -26], undefined, { s: 0.76 }) + T(120, 32, 40, "?"),
  no64: () => O("telefono", 156, 76, 1.12, 7) + L(66, "picaro", [-30, -22], [46, -50]),
  no65: () => V(92, "beso", [-20, -16], [20, -16], { r: 13 }) + O("vaso", 170, 104, 0.74) + '<path class="n" d="M124 146h96"/>',
  si62: () => O("camiseta", 148, 74, 0.98, 7) + L(66, "risa", [-24, -14], [22, -14], { r: 9 }) + GOTAS(196, 40),
  si63: () => V(48, "beso", undefined, [30, -22], { s: 0.9, r: 7 }) + L(120, "amor", undefined, undefined, { s: 0.8 }) + B(192, "duda", undefined, undefined, { s: 0.76 }) + AMORES([86, 38, 0.9], [150, 34, 0.7]),
  si65: () => L(46, "beso", undefined, [38, -48], { s: 0.9 }) + O("besotrago", 124, 66, 0.92) + V(202, "duda", [-38, -48], undefined, { s: 0.88 }),
  si67: () => O("dado", 58, 92, 0.94, -6) + V(132, "susto", ...ARRIBA, { s: 0.9 }) + O("camiseta", 200, 74, 0.62, 12),
  si68: () => V(56, "beso", undefined, [28, -20], { r: 8, s: 0.92 }) + B(120, "beso", undefined, undefined, { s: 0.84 }) + L(186, "beso", [-28, -20], undefined, { r: -8, s: 0.94 }) + AMORES([88, 28, 0.9], [154, 28, 0.9]),
  si69: () => O("repetir", 120, 68, 1.32) + PAREJA(L, V),
  no67: () => V(90, "grita", [-36, -78], [30, -38]) + O("microfono", 134, 100, 0.52) + L(196, "risa", [-24, -20], [24, -20], { s: 0.86 }),
  no68: () => L(158, "susto", [-26, -72], [28, -72]) + V(72, "picaro", undefined, [42, -52]) + '<path class="p f" d="M118 34q3-3 5 0-2 4-5 0zM130 26q3-3 5 0-2 4-5 0zM128 44q3-3 5 0-2 4-5 0zM142 36q3-3 5 0-2 4-5 0z"/>',
  no70: () => V(90, "beso", [-44, -76], [34, -22], { r: 19 }) + L(156, "beso", [-24, -22], [46, -72], { r: -14 }) + AMORES([116, 26, 1]),
  no75: () => PAREJA(V, L, "beso", "beso", -26) + O("reloj", 200, 62, 0.74, 8) + AMORES([94, 30, 0.9]),
  si70: () => B(72, "susto", [-24, -20], [46, -66]) + O("telefono", 150, 70, 0.86, 10) + AMORES([204, 42, 1.1], [196, 88, 0.7]),
  si71: () => L(62, "beso", undefined, [46, -44]) + O("vasos", 160, 82, 0.92) + '<path class="p" d="M96 124q60 8 126-1l-4 9q-60 7-118 0z"/>',
  si72: () => V(120, "risa", ...ARRIBA) + O("vaso", 40, 60, 0.46, -20) + O("vaso", 200, 60, 0.46, 20) + O("vaso", 84, 30, 0.3, -8) + O("vaso", 158, 30, 0.3, 8),
  si74: () => O("mensaje", 158, 76, 1.12, -6) + V(68, "picaro", [-10, -26], [46, -52]),
  si76: () => V(54, "rey", undefined, [48, -56]) + O("corona", 54, 54, 0.38) + PAREJA(B, L, "susto", "amor", 44),
  si79: () => B(70, "triste", undefined, [22, -20]) + GLOBITO(156, 50, "uf…", 28) + L(208, "risa", [-24, -20], [24, -20], { s: 0.68 }),
  si80: () => V(120, "mareado", ...ARRIBA, { r: -6 }) + O("camiseta", 124, 54, 0.74, 14) + GOTAS(180, 70),
  si75: () => O("camara", 158, 82, 1.08, 5) + L(66, "risa", [-36, -80], [44, -50]),
  no20: () => O("dado", 160, 84, 1.12, 10) + V(66, "susto", [-24, -72], [30, -72]),
  no21: () => V(76, "beso", [-34, -22], undefined) + O("labial", 162, 80, 0.98, 24) + '<path class="rubor" d="M54 106q9-8 16 0-7 9-16 0zM84 106q9-8 16 0-7 9-16 0z"/>',
  no22: () => V(152, "mareado", undefined, [40, -70], { r: 8 }) + V(94, "mareado", [-40, -70], undefined, { r: -8 }),
  no24: () => O("camiseta", 52, 58, 0.72, -16) + O("media", 194, 58, 0.7, 14) + B(122, "susto", [-14, -14], [14, -14], { s: 0.9 }) + GOTAS(172, 118),
  no25: () => V(126, "mareado", undefined, undefined) + O("beso", 152, 92, 0.26, -16) + L(46, "picaro", undefined, [28, -30], { s: 0.86 }) + AMORES([196, 48, 1.1]),
  no27: () => V(68, "triste", undefined, [44, -58]) + O("telefono", 156, 74, 1.02, 8) + '<path class="n" d="M196 40q12 8 14 22M206 26q18 12 21 34"/>',
  no28: () => O("mensaje", 82, 76, 1.08, 5) + L(174, "picaro", [-44, -52], [30, -22]) + O("camara", 212, 38, 0.38, 8),
  no29: () => V(120, "grita", [-28, -60], [28, -60], { s: 1.18 }) + '<path class="n" d="M52 56L24 42M46 84H16M54 112l-26 12M188 56l28-14M194 84h30M186 112l26 12"/>',
  no30: () => B(70, "susto", [-24, -80], [44, -54]) + O("camara", 162, 84, 1.02, -5),
  no31: () => B(120, "bravo", [-40, -30], [40, -30], { s: 0.8 }) + V(120, "risa", [-44, -66], [44, -66], { y: 58, s: 0.6 }),
  no32: () => V(120, "mareado", [-36, -14], [36, -14], { y: 32, r: 180, s: 1 }) + '<path class="z f" d="M116 128q5-9 9 0-4 9-9 0z"/><path class="n" d="M46 46v52M36 86l10 13 11-12M194 46v52M184 86l10 13 11-12"/>',
  no33: () => O("dragon", 156, 76, 1.2) + V(58, "susto", [-24, -72], [26, -72]),
  no34: () => L(120, "risa", [-44, -70], [40, -60], { r: 14 }) + O("nota", 42, 60, 0.46, -10) + '<path class="n" d="M176 112q22-20 6-34-18-8-20 8 4 14 22 4 12 26-10 36"/>',
  no35: () => B(112, "susto", [-26, -78], [30, -78]) + O("media", 134, 128, 0.52, -24) + '<path class="n f" d="M180 64q8-8 0-14M194 72q10-10 0-20"/>',
  no36: () => B(76, "picaro", undefined, [32, -36]) + O("microfono", 122, 96, 0.52) + GLOBITO(180, 46, "¡ay!", 26) + L(200, "susto", [-12, -30], [12, -30], { s: 0.62 }),
  no37: () => PAREJA(L, B, "beso", "duda") + O("beso", 140, 92, 0.16, -10) + AMORES([116, 30, 0.9]),
  no38: () => O("diente", 160, 78, 1.06, 6) + L(68, "picaro", undefined, [42, -48]),
  no39: () => V(182, "grita", [-36, -64], [-36, -26], { y: 108, r: -82, s: 1.12 }) + GOTAS(66, 52) + '<path class="n" d="M206 78v-34M197 54l9-11 9 11"/>',
  no40: () => O("pesa", 120, 44, 0.98) + L(120, "bravo", [-34, -88], [34, -88]) + GOTAS(48, 98),
  no41: () => V(96, "grita", [-42, -76], [28, -36]) + O("microfono", 138, 98, 0.52) + O("nota", 200, 52, 0.52, 10) + O("nota", 34, 44, 0.34, -10),
  no78: () => O("tres", 168, 82, 1.1, 8) + B(70, "rey", undefined, [46, -54]) + O("corona", 70, 18, 0.3),
  no79: () => O("diente", 172, 80, 0.94, 8) + V(86, "susto", [-26, -72], [30, -26]) + AMORES([134, 34, 0.8]),
  no80: () => V(64, "mareado", undefined, [40, -56]) + O("camiseta", 146, 104, 0.72, -5) + O("camiseta", 160, 66, 0.72, 6) + O("camiseta", 146, 30, 0.6, -6),
  no89: () => L(178, "susto", [-40, -56]) + O("camiseta", 78, 60, 0.92, -8) + O("vasos", 84, 124, 0.42),
  no82: () => O("martillo", 162, 74, 1.12, -4) + V(64, "susto", [-24, -76], [26, -76]),
  no83: () => O("repetir", 120, 76, 1.48) + V(120, "mareado", [-40, -28], [40, -28], { s: 0.92 }),
  no85: () => V(120, "mareado", ...ARRIBA, { s: 0.92 }) + L(42, "beso", undefined, [34, -34], { s: 0.86, r: 7 }) + B(200, "beso", [-34, -34], undefined, { s: 0.78, r: -7 }),
  no86: () => V(56, "beso", undefined, [44, -44]) + O("vasos", 122, 92, 0.46) + L(174, "risa", undefined, undefined, { s: 0.74 }) + B(218, "duda", undefined, undefined, { s: 0.68 }),
  no88: () => L(40, "duda", undefined, [32, -48], { s: 0.86 }) + O("cambio", 122, 72, 0.94) + B(206, "risa", [-32, -48], undefined, { s: 0.78 }),
  no92: () => O("zapato", 158, 92, 1.12, -6) + V(58, "mareado", [-24, -72], [34, -58]) + GOTAS(140, 36),
};

/* ---------- Fondos, uno por tipo: el lugar donde pasa la carta ---------- */
const MESA = '<path class="c2" d="M-10 128q60-6 130-1t132-2v40H-10z"/><path class="c1 v7" d="M4 139q40-4 92-1M130 143q50-3 96 0M30 151q60-3 100 0"/>';
const FONDOS = {
  jueguito: '<path class="c3" d="M-10 28q70 34 130 16T252 18l-2-30H-10z"/><path class="c2" d="M12 26l22 7-14 21zM52 38l24 3-15 22zM98 42l24-2-10 24zM144 38l23-6-7 24zM188 28l22-9-3 25z"/>' + MESA,
  suerte: '<path class="c3" d="M184-14q46 4 48 44-6 44-50 42-42-6-42-46 6-40 44-40z"/><path class="c2" d="M-10 86q30-30 62-10 24-34 62-6 40-26 66 4 34-20 72 6v60H-10z"/><path class="c3" d="M20 30l4-9 5 8 9 1-6 7 2 9-9-4-8 5 1-10-7-6zM84 18l3-6 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5z"/>' + MESA,
  regla: '<path class="c3" d="M-4 12q24-4 50 0v20q-24 3-50 0zM54 11q30-3 58 1v20q-28 3-58 0zM122 13q30-4 58 0v19q-28 3-58 0zM190 12q30-3 56 0v20q-30 2-56 0zM-10 42q16-2 28 0v20q-14 2-28 0zM28 42q28-3 56 0v20q-28 3-56 0zM94 43q28-4 58-1v20q-28 3-58 1zM162 42q28-3 56 0v20q-28 3-56 0zM228 42h22v20h-22zM-4 74q24-3 50 0v19q-24 3-50 0zM54 73q30-3 58 0v20q-28 3-58 0zM122 74q30-3 58 0v19q-28 3-58 0zM190 73q30-3 56 0v20q-30 2-56 0z"/>' + MESA,
  cagaste: '<path class="c3" d="M-10-10h260v52q-60 12-126 4T-10 48z"/><path class="c2 v7" d="M28-8q2 28-1 52M78-8q-2 30 1 56M130-8q3 30 0 57M182-8q-2 28 1 52M224-8q1 26-1 48"/>' + MESA + '<path class="c3" d="M150 140q20-10 44-3 26 1 24 9-26 9-50 4-26 0-18-10z"/>',
  siosi: '<path class="c3" d="M196 8q18 0 20 20-3 20-22 20-19-3-19-21 3-18 21-19z"/><path class="c2" d="M-10 74l22-2V44l24-3 1 26 18 1V32l28 3v44l20-1V56l26-2 1 28 20-1V40l26 2 1 36 18 1V58l24-1 1 24 32-2v60H-10z"/><path class="c3" d="M18 52h6v7h-6zM62 44h6v7h-6zM70 60h6v7h-6zM112 64h6v7h-6zM156 50h6v7h-6zM164 66h5v7h-5zM204 66h6v7h-6zM30 20h2v3h-2zM110 16h3v3h-3zM146 24h2v3h-2z"/>' + MESA,
  besitos: '<path class="c3" d="M40-10h160q16 70 0 140H40q-14-70 0-140z"/>' + MESA + '<path class="c2" d="M-10-10h66q4 46-22 84 6 40-6 72H-10zM250-10h-66q-4 46 22 84-6 40 6 72h38z"/><path class="c1 v7" d="M10-6q4 60-6 130M32-6q2 40-16 74M230-6q-4 60 6 130M208-6q-2 40 16 74"/>',
  buencamino: '<path class="c3" d="M-10-10h260v84H-10z"/><path class="c4" d="M44 12q15 0 16 15-1 17-17 16-15-1-15-16 2-15 16-15z"/><path class="c1" d="M-10 80q44-44 92-12 46-46 100-6 34-22 70 6v90H-10z"/><path class="c2" d="M-10 112q60-22 122-8t140-10v70H-10z"/><path class="c3" d="M126 66q12 14-6 28t10 24q26 14-8 46h70q14-40-20-52-34-10-20-24 10-12-14-22z"/>',
  publicidad: '<path class="c3" d="M18 6q100-8 204 2 6 54-2 104-100 8-202 0-6-54 0-106z"/><path class="c2 v7" d="M60-10l8 16M120-10v14M182-10l-8 17"/>' + MESA,
  reto: '<path class="c2" d="M-10-10h260v170H-10z"/><path class="c1" d="M98-10h44l74 142q-96 14-192 0z"/><path class="c3" d="M20 134q96-20 198-2 14 12-2 20-100 14-196 0-12-8 0-18z"/>',
  mala: '<path class="c2" d="M-10-10h260v38q-14 22-36 10-20 22-46 6-24 20-50 4-26 18-50 0-28 14-44-8-20 8-34-8z"/><path class="c3" d="M196 44l-18 30 13 1-15 30 36-40-14-1 14-21zM30 50l-10 20 9 1-9 22 25-31-10-1 9-13z"/><path class="c2 v7" d="M70 62l-6 16M104 70l-6 16M142 62l-6 16M86 98l-5 13M156 96l-5 13"/>' + MESA,
};

/* ---------- Pincel ---------- */
const SVGNS = "http://www.w3.org/2000/svg";
let pinceladas = 0;
function contorno(el) {
  const v = (n) => +el.getAttribute(n) || 0;
  if (el.tagName === "path") return el.getAttribute("d");
  if (el.tagName === "rect") {
    const [x, y, w, h, r] = ["x", "y", "width", "height", "rx"].map(v);
    return `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;
  }
  const a = v("rx") || v("r"), b = v("ry") || v("r");
  return `M${v("cx") - a} ${v("cy")}a${a} ${b} 0 1 1 ${2 * a} 0a${a} ${b} 0 1 1 ${-2 * a} 0z`;
}
function entintar(svg, grueso = 3.4) {
  svg.querySelectorAll("path, circle, ellipse, rect").forEach((el, k) => {
    if (el.closest("clipPath") || el.matches(".q, .rubor")) return;
    const g = grueso * (el.matches(".f") ? 0.72 : el.matches(".b, .g") ? 1.25 : el.matches(".lr, .lv") ? 1.7 : el.matches(".lt") ? 5 : el.matches(".lb") ? 3.2 : 1);
    const trozos = contorno(el).split(/(?=M)/);
    let trazo = "";
    trozos.forEach((d, j) => {
      const forma = document.createElementNS(SVGNS, "path");
      forma.setAttribute("d", d);
      const largo = forma.getTotalLength();
      if (!largo) return;
      const n = Math.max(5, Math.ceil(largo / 3)), cerrado = /z/i.test(d), fase = k * 1.7 + j * 2.3;
      const izq = [], der = [], ps = [];
      for (let i = 0; i <= n; i++) ps.push(forma.getPointAtLength((i / n) * largo));
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * largo, p = ps[i], a = ps[Math.max(0, i - 1)], b = ps[Math.min(n, i + 1)];
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        // Más carga de tinta según la dirección, como un pincel inclinado, y temblor de la mano
        let w = g * (0.36 + 0.34 * Math.abs(Math.sin(ang + 0.7)) + 0.09 * Math.sin(t / 7 + fase) + 0.06 * Math.sin(t / 2.9 + fase * 2));
        if (!cerrado) w *= Math.min(1, 0.35 + 2.4 * Math.min(i, n - i) / n);
        const tiembla = 0.32 * Math.sin(t / 5.3 + fase) + 0.22 * Math.sin(t / 11 + fase);
        const nx = -Math.sin(ang), ny = Math.cos(ang);
        izq.push([p.x + nx * (w + tiembla), p.y + ny * (w + tiembla)]);
        der.unshift([p.x - nx * (w - tiembla), p.y - ny * (w - tiembla)]);
      }
      const linea = (ps) => ps.map((q) => q.map((c) => c.toFixed(1)).join(" ")).join("L");
      trazo += cerrado ? `M${linea(izq)}ZM${linea(der)}Z` : `M${linea(izq)}L${linea(der)}Z`;
    });
    const tinta = document.createElementNS(SVGNS, "path");
    tinta.setAttribute("d", trazo);
    tinta.setAttribute("class", "tinta " + ["lr", "lv", "lp", "lb"].filter((c) => el.classList.contains(c)).join(" "));
    if (el.getAttribute("transform")) tinta.setAttribute("transform", el.getAttribute("transform"));
    if (el.matches(".s")) {
      // Sombra pintada en el borde de abajo a la derecha
      const id = `som${++pinceladas}`, d = el.getAttribute("d");
      el.insertAdjacentHTML("afterend", `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path class="sombra" d="${d}" transform="translate(-4.5 -3.5)"/></g>`);
      el.nextElementSibling.nextElementSibling.after(tinta);
    } else el.after(tinta);
    el.classList.add("relleno");
  });
}
