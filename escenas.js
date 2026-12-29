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
const MOVIL = (x, y, e, dentro) => `<g transform="translate(${x} ${y}) scale(${e})"><rect class="t" x="-30" y="-54" width="60" height="108" rx="9"/><rect class="p" x="-24" y="-42" width="48" height="84"/>${dentro}</g>`;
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

  /* Candela */
  si82: () => L(62, "picaro", undefined, [44, -56]) + O("hielo", 146, 66, 0.72, 8) + V(204, "susto", [-26, -70], undefined, { s: 0.88 }) + AMORES([108, 34, 0.7]),
  si83: () => V(120, "ciego", [-42, -50], [42, -50]) + O("hielo", 44, 72, 0.52, -10) + O("media", 198, 74, 0.56, 12),
  si84: () => B(148, "rey", undefined, undefined, { s: 0.94 }) + L(74, "feliz", [-34, -24], [52, -48]) + O("reloj", 210, 44, 0.5, 8),
  si85: () => V(72, "susto", [-36, -70], [24, -20]) + L(140, "picaro", [-30, -58], undefined, { r: -6 }) + GLOBITO(198, 40, "psst…", 17) + AMORES([106, 34, 0.7]),
  si86: () => PAREJA(V, L, "beso", "beso", 0) + O("reloj", 120, 28, 0.42) + '<path class="n f" d="M112 78h16M112 74v8M128 74v8"/>',
  si87: () => PAREJA(B, V, "beso", "amor") + O("beso", 178, 116, 0.18, 12) + AMORES([44, 40, 1], [120, 26, 0.7]),
  si88: () => O("silla", 154, 92, 0.98) + V(154, "duda", [-16, -14], [16, -14], { y: 124, s: 0.84 }) + L(58, "picaro", undefined, [46, -56]) + O("vaso", 112, 76, 0.34, 12),
  si89: () => V(98, "amor", [-36, -60], [26, -24], { r: 9 }) + B(142, "rey", [-26, -24], [36, -60], { r: -4 }) + O("nota", 34, 46, 0.46, -10) + O("nota", 210, 50, 0.4, 12),
  si90: () => V(82, "picaro", [-10, -16], [12, -58]) + L(180, "amor", [-46, -52], undefined) + '<path class="lr" d="M56 60l8 8M64 60l-8 8M96 122l8 8M104 122l-8 8M66 128l7 7M73 128l-7 7"/>',
  si91: () => O("pregunta", 62, 58, 0.8) + O("camiseta", 184, 58, 0.78, 8) + V(122, "susto", [-34, -58], [34, -58], { s: 0.92 }),
  si92: () => L(56, "feliz", undefined, [46, -60]) + '<path class="p s" d="M96 40q58-8 122-2l-2 72q-60 6-118 2z"/><path class="n f" d="M106 50q50-6 102-1M106 102q50 5 100 0"/>' + O("beso", 158, 78, 0.68, -6),
  si93: () => '<path class="a" d="M112 6h16l16 24H96z"/><path class="n f" d="M100 38l-8 10M120 38v12M140 38l8 10"/>' + V(74, "amor", undefined, [44, -52]) + L(170, "amor", [-44, -44], undefined) + O("vaso", 120, 92, 0.36, 4),
  no93: () => V(120, "susto", [-24, -20], [24, -20]) + L(38, "picaro", undefined, [30, -58], { s: 0.82 }) + B(204, "picaro", [-30, -58], undefined, { s: 0.78 }) + GOTAS(110, 52),
  no94: () => V(66, "susto", [-22, -20], [22, -20]) + L(178, "rey", undefined, undefined) + AMORES([122, 48, 1.5]) + '<path class="n f" d="M98 88h10M114 88h10M130 88h10"/>',
  no95: () => B(82, "picaro", [-38, -62], [34, -40]) + O("microfono", 130, 96, 0.56) + O("libro", 192, 74, 0.72, 6),
  no96: () => '<path class="p s" d="M88 104h64v44H88zM26 120h62v28H26zM152 126h62v22h-62z"/>' + T(120, 128, 28, "1") + T(56, 134, 20, "2") + T(184, 137, 17, "3") + V(120, "rey", undefined, undefined, { y: 104, s: 0.8 }) + L(56, "feliz", undefined, undefined, { y: 120, s: 0.72 }) + B(184, "triste", undefined, undefined, { y: 126, s: 0.66 }),
  no97: () => L(120, "susto", [-42, -70], [42, -70]) + O("camiseta", 46, 50, 0.68, -14) + O("zapato", 198, 52, 0.62, 12) + GOTAS(110, 34),
  no98: () => V(98, "mareado", undefined, undefined) + O("diente", 162, 72, 0.7, -8) + L(206, "picaro", [-30, -46], undefined, { s: 0.8 }) + AMORES([44, 40, 0.9]),
  no99: () => B(120, "amor", [-36, -80], [36, -80], { r: 6 }) + O("fuego", 38, 116, 0.6) + O("fuego", 204, 116, 0.6) + AMORES([64, 40, 0.8], [180, 34, 1]),
  no100: () => V(112, "grita", [-40, -78], [40, -78], { r: -7 }) + O("hielo", 180, 86, 0.66, 10) + O("hielo", 42, 122, 0.4, -12) + '<path class="n f" d="M58 62q-8-5 0-10t0-10M164 40q8-5 0-10t0-10"/>',
  no101: () => '<path class="a s" d="M92 66q28-8 58 0 8 32 0 64-30 8-58 0-8-32 0-64z"/><path class="n f" d="M100 76q22-5 42 0M100 121q22 5 42 0"/>' + L(68, "picaro", undefined, [46, -44], { r: 8 }) + B(204, "risa", [-28, -70], [24, -70], { s: 0.76 }),
  no102: () => V(62, "duda", undefined, [38, -66]) + '<path class="p s" d="M108 30q28-5 56 0l-1 44q-28 4-54 0zM156 84q28-5 56 0l-1 44q-28 4-54 0z"/>' + T(136, 53, 32, "10", "tr") + T(184, 107, 32, "3"),

  /* Zona de peligro */
  si94: () => O("telefono", 160, 74, 1.14, 6) + V(64, "risa", undefined, [46, -54]) + GOTAS(204, 38),
  si95: () => [30, 74, 118, 162, 206].map((x, i) => O("vaso", x, 122 - (i === 2 ? 4 : 0), 0.44)).join("") + L(120, "duda", ...ARRIBA, { y: 104, s: 0.86 }) + T(120, 14, 22, "?"),
  si96: () => V(48, "bravo", undefined, [36, -58], { s: 0.92 }) + B(194, "bravo", [-36, -58], undefined, { s: 0.9 }) + O("dado", 100, 48, 0.5, -10) + O("tres", 142, 64, 0.5, 14),
  si97: () => B(74, "bravo", undefined, [44, -70]) + O("martillo", 154, 56, 0.9, -8) + V(200, "susto", [-24, -76], [24, -76], { s: 0.72 }),
  si98: () => L(120, "picaro", [-42, -58], [42, -58]) + O("pregunta", 44, 50, 0.7, -8) + O("pregunta", 198, 50, 0.7, 8),
  si99: () => V(60, "bravo", [-34, -24], [34, -40]) + L(180, "duda", [-34, -40], [34, -24]) + '<path class="n" d="M94 104q6-7 14 0t14 0 14 0 12 2"/><path class="a" d="M112 96h18v18h-18z"/><path class="n" d="M115 96q0-10 6-10t6 10"/>',
  si100: () => L(56, "picaro", undefined, [38, -72]) + O("mensaje", 130, 60, 0.8, -4) + V(204, "susto", [-42, -52], undefined, { s: 0.86 }),
  si101: () => '<path class="p s" d="M84 84q36-6 74 0l-4 62q-32 3-66 0z"/>' + B(120, "grita", [-36, -58], [36, -58], { y: 118, s: 0.86 }) + O("martillo", 190, 48, 0.58, 10) + V(38, "duda", [-14, -84], undefined, { s: 0.72 }) + L(206, "triste", undefined, undefined, { s: 0.68 }),
  no103: () => O("salsa", 164, 76, 1.12, 10) + V(70, "grita", [-28, -70], undefined) + O("fuego", 100, 34, 0.34),
  no104: () => O("camara", 178, 72, 0.96, 6) + L(76, "mareado", [-38, -78], [46, -58]) + GOTAS(120, 40),
  no105: () => V(48, "susto", undefined, [32, -52], { s: 0.92 }) + O("telefono", 112, 72, 0.76, 6) + B(168, "risa", [-34, -62], undefined, { s: 0.82 }) + L(214, "risa", [-28, -72], undefined, { s: 0.68 }),
  no106: () => B(96, "duda", [-14, -14], [14, -14]) + O("vaso", 152, 74, 0.46, -18) + V(204, "feliz", [-42, -58], undefined, { s: 0.82 }),
  no107: () => V(112, "feliz", [-34, -30], [44, -76]) + '<path class="p" d="M118 64q38-6 80 0-38 9-80 0z"/>' + O("coctel", 142, 40, 0.42) + O("vaso", 176, 42, 0.36) + GLOBITO(44, 72, "¡amor!", 16, 1),
  no108: () => V(120, "susto", [-22, -16], [22, -16], { s: 0.94 }) + O("pregunta", 34, 42, 0.56, -10) + O("pregunta", 206, 42, 0.56, 10) + O("pregunta", 40, 104, 0.46, 6) + O("pregunta", 202, 104, 0.46, -6),
  no109: () => '<path class="p s" d="M130 82q46-6 92 0l-4 64q-42 3-84 0z"/>' + L(176, "bravo", [-34, -52], [34, -52], { y: 116, s: 0.86 }) + O("martillo", 126, 50, 0.52, -10) + V(56, "triste", [-14, -18], [14, -18]),
  no110: () => '<path class="c3" d="M168-10h82v158h-82z"/><path class="n" d="M168-10v158"/>' + V(134, "grita", [-44, -36], [28, -30], { y: 128, r: 6 }) + '<path class="n b" d="M124 122l-26 2-2 22h-10M142 124l-26 4-2 20h-10"/>' + O("reloj", 44, 50, 0.6) + GOTAS(172, 38),
  no111: () => O("dado", 158, 80, 1.02, 12) + '<path class="r" d="M138 50q-20-8-18-32 8 14 28 18zM178 58q22-2 26-24-12 10-28 8z"/>' + B(60, "susto", [-24, -78], [26, -78]),
  no112: () => V(92, "duda", undefined, undefined) + O("labial", 142, 92, 0.56, -52) + L(200, "risa", [-36, -48], undefined, { s: 0.86 }) + AMORES([92, 128, 0.7]),
  no113: () => '<path class="t" d="M164 42q38 2 38 40-2 38-40 38-38-2-38-40 4-36 40-38z"/><path class="a" d="M154 30h20v14h-20z"/><path class="n" d="M164 30q0-18 18-16"/><path class="lp" d="M138 78q2-18 16-22"/>' + O("fuego", 190, 14, 0.24) + T(164, 86, 32, "10", "tp") + L(64, "grita", [-28, -72], [32, -72]),
  no114: () => O("martillo", 48, 56, 0.72, -8) + O("camiseta", 194, 60, 0.8, 8) + B(122, "duda", [-34, -50], [34, -50], { s: 0.92 }),

  /* Más candela */
  si102: () => V(64, "picaro", undefined, [38, -76]) + O("corona", 64, 56, 0.4) + AMORES([122, 36, 1], [150, 58, 1], [122, 82, 1]) + L(200, "susto", [-26, -72], undefined, { s: 0.84 }),
  si103: () => '<path class="p s" d="M96 118q60-8 130 0l-2 26q-64 6-126 0z"/>' + L(160, "risa", [-34, -56], [-36, -22], { y: 104, r: 84, s: 0.86 }) + O("vaso", 144, 52, 0.36, 20) + V(54, "picaro", undefined, [44, -58]),
  si104: () => PAREJA(V, B, "beso", "beso") + O("hielo", 121, 34, 0.5, 6) + AMORES([42, 48, 0.8], [204, 60, 0.9]),
  si105: () => L(58, "amor", undefined, [44, -58]) + O("camiseta", 128, 60, 0.7, -8) + V(192, "amor", [-40, -58], undefined, { s: 0.94 }) + O("reloj", 128, 116, 0.36),
  si106: () => B(58, "picaro", undefined, [36, -62]) + '<path class="t" d="M88 54q10-4 22 0l-2 48q-9 4-18 0z"/><path class="r q" d="M95 62h8v8h-8z"/><path class="p q" d="M95 76h8v5h-8zM95 87h8v5h-8z"/><path class="n f" d="M122 60q8 12 0 26M132 52q14 20 0 42"/>' + V(188, "mareado", [-40, -78], [40, -20], { r: 8 }),
  si107: () => O("silla", 120, 98, 1) + B(120, "rey", [-38, -30], [38, -30], { y: 134, s: 0.8 }) + L(142, "risa", [-30, -52], [34, -60], { y: 104, s: 0.62 }) + AMORES([48, 52, 1], [198, 44, 0.8]),
  si108: () => V(58, "amor", undefined, [34, -66]) + NUBE(146, 48, 1.1) + AMORES([124, 46, 0.9], [168, 46, 0.9]) + L(206, "duda", undefined, undefined, { s: 0.7 }),
  si109: () => V(42, "beso", undefined, [30, -24], { s: 0.78, r: 5 }) + L(98, "beso", [-26, -24], [30, -24], { s: 0.78 }) + B(150, "beso", [-26, -24], [30, -24], { s: 0.74 }) + V(202, "amor", [-26, -24], undefined, { s: 0.78, r: -5 }) + AMORES([70, 40, 0.6], [124, 34, 0.6], [178, 40, 0.6]),
  si110: () => '<path class="t" d="M22 60h14v86H22zM204 84h14v62h-14z"/><path class="p s" d="M36 98q80-8 170 0v36q-86 6-170 0z"/>' + V(94, "feliz", [-18, -22], [24, -22], { y: 122, s: 0.74, r: 6 }) + L(146, "beso", [-24, -22], [18, -22], { y: 122, s: 0.74, r: -6 }) + '<path class="z" d="M58 108q60-8 148 0v32q-76 6-148 0z"/>',
  no115: () => O("dado", 120, 72, 0.9, 6) + O("camiseta", 44, 66, 0.72, -10) + O("vaso", 200, 72, 0.76, 8),
  no116: () => B(62, "picaro", undefined, [42, -52]) + O("mensaje", 146, 68, 1.02, 5) + O("fuego", 210, 48, 0.44),
  no117: () => V(58, "susto", [-20, -20], [22, -20]) + '<path class="t s" d="M108 24h110v76H108z"/><path class="lp" d="M122 44h54M122 60h76M122 76h40"/>' + AMORES([196, 82, 0.8]) + L(202, "viejo", [-34, -58], undefined, { s: 0.6 }),
  no118: () => V(40, "beso", undefined, undefined, { s: 0.58 }) + L(98, "risa", undefined, undefined, { s: 0.74 }) + B(176, "grita", [-34, -76], [34, -76], { s: 0.96 }) + '<path class="n" d="M60 74q6-6 0-12M126 62q9-9 0-20M222 52q12-12 0-26M232 60q18-20 0-42"/>',
  no119: () => L(66, "susto", [-14, -14], [14, -14]) + '<path class="r s" d="M118 58q22 5 44 0l-3 20q-13 2-16 14h-6q-3-12-16-14z"/><path class="z s" d="M174 78q20 5 40 0l-3 18q-12 2-15 13h-5q-3-11-14-13z"/>' + T(168, 38, 32, "?"),
  no120: () => V(92, "rey", [-36, -78], [38, -30]) + O("camiseta", 178, 58, 0.86, 22) + '<path class="n f" d="M136 60q8-8 16-4M134 74q8-6 18-2"/>',
  no121: () => B(120, "ciego", undefined, undefined, { s: 0.94 }) + '<path class="p" d="M40 74q14-14 30-6l16 2q6 4 0 8l-14 2q-12 14-30 6zM200 74q-14-14-30-6l-16 2q-6 4 0 8l14 2q12 14 30 6z"/>' + T(40, 38, 28, "?") + T(200, 38, 28, "?"),
  no122: () => L(80, "risa", [-44, -66], [46, -40], { r: 16 }) + '<path class="a s" d="M126 88q30-8 60 0 6 26 0 52-30 8-60 0-6-26 0-52z"/>' + V(208, "susto", [-24, -76], undefined, { s: 0.66 }) + GOTAS(110, 32),
  no123: () => V(60, "picaro", undefined, [28, -72]) + NUBE(162, 54, 1.2) + T(146, 52, 34, "¿") + AMORES([166, 52, 0.9]) + T(186, 52, 34, "?"),
  no124: () => L(48, "beso", undefined, [32, -40], { r: 9, s: 0.92 }) + V(120, "susto", [-22, -18], [22, -18]) + B(192, "beso", [-32, -40], undefined, { r: -9, s: 0.86 }) + AMORES([84, 32, 0.7], [158, 30, 0.7]),
  no125: () => '<path class="t s" d="M98 14h44v112H98z"/><path class="v q" d="M108 98q12-8 24 0 4 14-12 20-14-4-12-20z"/><path class="a q" d="M108 62q12-8 24 0 4 14-12 20-14-4-12-20z"/><path class="r q" d="M108 26q12-8 24 0 4 14-12 20-14-4-12-20z"/>' + V(52, "amor", undefined, [36, -54]) + L(192, "picaro", [-38, -54], undefined),

  /* Juegos para tomar */
  si111: () => O("tres", 82, 34, 0.56, -10) + O("tres", 158, 34, 0.56, 14) + B(120, "bravo", [-40, -70], [40, -70], { s: 0.9 }) + V(38, "risa", undefined, undefined, { s: 0.66 }) + L(204, "risa", undefined, undefined, { s: 0.68 }),
  si112: () => O("dado", 46, 108, 0.6, -10) + V(104, "duda", [-36, -50], [34, -72]) + '<path class="p s" d="M146 22h72v92h-72z"/>' + T(182, 42, 24, "7") + T(182, 68, 24, "14") + T(182, 96, 28, "21", "tr"),
  si113: () => L(60, "grita", undefined, [36, -60]) + '<path class="a" d="M160 14l14 20 24-10-4 24 26 8-22 14 12 22-26-4-8 24-16-20-24 14 4-26-26-6 22-16-14-20 26 2z"/>' + T(164, 60, 28, "¡Pum!", "tr"),
  si114: () => V(56, "ciego", [-36, -70], [34, -70]) + O("campana", 130, 50, 0.62, 10) + L(192, "susto", [-36, -58], [32, -58], { s: 0.94 }) + '<path class="n f" d="M100 104q34 18 66 2M166 106l-11-4M166 106l-5 11"/>',
  si115: () => O("vaso", 184, 106, 0.86) + O("moneda", 146, 32, 0.36, 12) + '<path class="n f" d="M84 88q8 44 22 48M112 136q6-66 24-92"/>' + V(54, "picaro", undefined, [36, -64]),
  si116: () => L(50, "bravo", undefined, [34, -50]) + B(192, "bravo", [-34, -50], undefined, { s: 0.92 }) + '<path class="p s" d="M96 50q18-8 28 4 2 18-12 22-18 2-20-10zM136 80l26-20q8 0 6 6l-16 12 18 4q6 6-2 8l-28 0q-8-2-4-10z"/>' + T(120, 28, 24, "¡Ya!"),
  si117: () => V(120, "grita", [-40, -64], [40, -64]) + '<path class="v" d="M96 66q-22-4-20-24 2-10 12-8-4 14 14 20zM106 60q-14-22 0-38 10-4 12 6-8 10 2 28zM126 58q0-26 16-34 12 2 8 12-12 6-10 26zM140 66q10-24 28-20 8 6 0 14-12-2-18 12z"/>' + '<path class="n f" d="M44 70l20 8M196 70l-20 8M42 98h20M198 98h-20"/>',
  si118: () => V(50, "picaro", undefined, [42, -58]) + O("voltear", 130, 78, 0.92) + O("voltear", 196, 104, 0.6, 180),
  si119: () => L(70, "picaro", [-34, -24], [42, -40]) + O("dado", 128, 108, 0.46, -8) + V(196, "duda", [-38, -30], [24, -72], { s: 0.88 }) + GLOBITO(142, 40, "¡es 6!", 17, -1),
  si120: () => B(60, "grita", [-20, -20], [40, -70]) + O("megafono", 120, 66, 0.5, -6) + V(172, "susto", [-36, -84], [36, -84], { s: 0.72 }) + L(218, "susto", [-26, -72], [26, -72], { s: 0.6 }),
  si121: () => O("camara", 46, 66, 0.62, -6) + V(120, "susto", [-46, -56], [42, -78], { r: 5 }) + '<path class="p s" d="M168 74h54v44h-54z"/><path class="t" d="M166 56l52-12 3 13-52 12z"/><path class="lp" d="M180 53l6 9M196 49l6 9"/>',
  si122: () => O("si", 48, 48, 0.72, -6) + O("no", 192, 48, 0.72, 6) + V(120, "mareado", [-14, -34], [14, -34]),

  /* De grupo */
  si123: () => V(38, "bravo", undefined, [28, -60], { s: 0.78 }) + L(80, "risa", undefined, [30, -58], { s: 0.7 }) + B(162, "risa", [-30, -62], undefined, { s: 0.7 }) + V(206, "bravo", [-28, -60], undefined, { s: 0.78 }) + T(120, 60, 32, "VS", "tr"),
  si124: () => V(44, "duda", undefined, undefined, { s: 0.8 }) + B(120, "susto", undefined, undefined, { s: 0.78 }) + L(196, "duda", undefined, undefined, { s: 0.8 }) + T(44, 42, 32, "1") + T(120, 26, 32, "2") + T(196, 42, 32, "2", "tr"),
  si125: () => V(40, "feliz", ...ARRIBA, { s: 0.72, y: 146 }) + L(96, "risa", [-36, -78], [36, -78], { s: 0.74, y: 128 }) + B(154, "risa", ...ARRIBA, { s: 0.68, y: 118 }) + V(208, "feliz", undefined, undefined, { s: 0.68, y: 146 }) + '<path class="z" d="M-6 142q32-16 60-2t66-14 62 6 66 2v32H-6z"/>',
  si126: () => L(48, "susto", undefined, undefined, { s: 0.84 }) + V(194, "susto", undefined, undefined, { s: 0.84 }) + O("dedo", 96, 62, 0.72, -10) + O("dedo", 146, 62, 0.72, 10),
  si127: () => '<path class="c3" d="M88 0h64l44 146H44z"/>' + V(120, "picaro", [-30, -20], [30, -20]) + '<path class="t" d="M84 66q36-12 74-2l-2 7q-36-6-70 3zM98 62q2-26 24-26 22 2 22 24-24-4-46 2z"/>' + L(34, "ciego", undefined, undefined, { s: 0.62 }) + B(208, "ciego", undefined, undefined, { s: 0.6 }),
  si128: () => V(82, "bravo", undefined, [24, -22], { r: 6 }) + L(156, "risa", [-24, -22], undefined, { r: -6 }) + '<path class="n f" d="M108 58h22M108 64h22"/>' + GOTAS(198, 48),
  si129: () => V(120, "susto", [-22, -22], [22, -22], { s: 0.86 }) + O("dedo", 40, 70, 0.62, 78) + O("dedo", 200, 70, 0.62, -78) + O("dedo", 120, 14, 0.4, 180),
  si130: () => O("libro", 120, 58, 0.98) + V(36, "duda", undefined, [28, -56], { s: 0.76 }) + L(204, "risa", [-28, -56], undefined, { s: 0.8 }),
  si131: () => L(84, "risa", [-36, -74], [34, -40]) + '<path class="v s" d="M150 98q2-32 34-32t34 32q-34 6-68 0z"/><path class="lp f" d="M184 72v22M184 94l-18-16M184 94l18-16"/>' + T(184, 128, 28, "½"),

  /* Con baraja */
  si132: () => { const fila = (n, y) => Array.from({ length: n }, (_, i) => REVES(120 + (i - (n - 1) / 2) * 27, y, 0, 0.58)).join(""); return NAIPE(120, 24, 0, "corazon", 0.6) + fila(2, 58) + fila(3, 92) + fila(4, 126) + V(34, "bravo", undefined, [30, -70], { s: 0.8 }) + L(206, "grita", [-28, -66], undefined, { s: 0.84 }); },
  si134: () => NAIPE(92, 76, -6, "pica", 1.3) + REVES(152, 76, 6, 1.3) + '<path class="lv" d="M152 26V10M145 17l7-8 7 8"/><path class="lr" d="M152 122v14M145 130l7 8 7-8"/>' + V(38, "duda", undefined, undefined, { s: 0.74 }) + L(208, "duda", undefined, undefined, { s: 0.72 }),
  si135: () => '<path class="p" d="M10 52h222v3H10zM10 90h222v3H10z"/>' + NAIPE(152, 38, 90, "corazon", 0.74) + NAIPE(88, 74, 90, "pica", 0.74) + NAIPE(186, 112, 90, "rombo", 0.74) + '<path class="n f" d="M98 34h20M94 44h22M34 70h20M30 80h22M132 108h20M128 118h22"/>' + V(38, "grita", [-28, -80], [28, -80], { s: 0.6, y: 148 }),
  si136: () => '<path class="a s" d="M36 34q84-10 170 0 8 40 4 88-90 8-178 0-4-46 4-88z"/><path class="z" d="M48 48h40v32H48zM100 47h40v32h-40zM152 48h40v32h-40z"/><path class="t" d="M58 126q14-12 26 0-2 20-14 20t-12-20zM156 126q14-12 26 0-2 20-14 20t-12-20z"/>' + NAIPE(68, 100, -4, "trebol", 0.5) + NAIPE(104, 100, 3, "corazon", 0.5) + NAIPE(140, 100, -3, "pica", 0.5) + NAIPE(176, 100, 4, "rombo", 0.5) + `<g transform="translate(120 66) scale(.6)">${CARAS.mareado}</g>`,
  si137: () => V(120, "rey", [-40, -60], [40, -60]) + O("corona", 120, 52, 0.44) + NAIPE(38, 92, -12, "corazon", 1.05) + NAIPE(202, 92, 12, "pica", 1.05),
  si138: () => V(60, "duda") + NAIPE(60, 48, -4, "rombo", 0.62) + L(178, "risa") + NAIPE(178, 52, 5, "trebol", 0.62) + T(120, 50, 36, "?"),

  /* Al rojo vivo y Sin censura: el dibujo solo muestra los objetos y las caras, nunca la acción */
  si150: () => O("dado", 70, 92, 0.95, -8) + O("dado", 164, 84, 0.8, 14) + AMORES([118, 40, 0.8], [40, 40, 0.5], [206, 34, 0.6]) + GOTAS(110, 78),
  si151: () => V(66, "picaro", undefined, [46, -48]) + L(180, "amor", [-52, -46]) + AMORES([121, 58, 0.8]),
  si152: () => PAREJA(V, L) + O("reloj", 120, 34, 0.5) + AMORES([46, 38, 0.6], [196, 40, 0.6]),
  si153: () => O("silla", 62, 98, 0.95) + V(158, "picaro", ...ARRIBA, { r: 6 }) + O("nota", 208, 44, 0.5, 8) + O("nota", 104, 36, 0.38, -10),
  si154: () => L(82, "beso") + V(162, "amor", undefined, [34, -80]) + AMORES([118, 40, 0.6], [134, 24, 0.4]) + GOTAS(196, 48),
  si155: () => PAREJA(V, B, "feliz", "amor") + O("camiseta", 34, 48, 0.5, -14) + O("camiseta", 208, 46, 0.5, 12),
  si156: () => V(66, "picaro", undefined, [40, -70]) + L(184, "susto") + NUBE(126, 32, 0.85) + AMORES([124, 30, 0.7]),
  si157: () => O("puerta", 120, 80, 1.3) + AMORES([120, 76, 0.7]) + L(38, "duda", undefined, undefined, { s: 0.7 }) + V(204, "picaro", undefined, undefined, { s: 0.72 }),
  si158: () => V(84, "feliz", undefined, [44, -40]) + '<path class="p s" d="M112 122q60-10 116 0v22H112z"/>' + L(178, "rey", undefined, undefined, { y: 130, s: 0.72 }) + O("reloj", 206, 34, 0.42),
  no165: () => V(120, "picaro", ...ARRIBA, { r: -5 }) + O("camiseta", 50, 60, 0.55, -16) + O("nota", 194, 44, 0.5, 8) + O("media", 196, 108, 0.42, 14),
  no166: () => O("libro", 66, 92, 0.95, -4) + L(172, "picaro", [-46, -48]) + AMORES([64, 40, 0.7], [104, 32, 0.45]),
  no167: () => O("fuego", 40, 90, 0.75) + O("fuego", 200, 90, 0.75) + V(120, "amor", ...ARRIBA) + T(120, 24, 30, "1, 2, 3"),
  no168: () => V(92, "amor", [-26, -84], [26, -84]) + L(178, "beso", [-44, -44]) + O("reloj", 206, 36, 0.4),
  no169: () => V(66, "duda", undefined, [30, -70]) + NUBE(162, 56, 1.35) + T(160, 54, 44, "?") + AMORES([112, 92, 0.4]),
  no170: () => V(70, "grita", undefined, [44, -52]) + B(176, "susto") + O("microfono", 122, 74, 0.44, 24) + GOTAS(114, 40),
  no171: () => TARJETA(56, 76, -10, true) + TARJETA(184, 76, 10, false) + L(120, "duda", ...ARRIBA) + T(120, 22, 30, "¿?"),
  no172: () => V(104, "feliz") + O("labial", 190, 88, 0.8, 12) + [[88, 92], [118, 80], [110, 116]].map(([x, y]) => O("beso", x, y, 0.2, -8)).join("") + AMORES([44, 46, 0.6]),
  no173: () => '<path class="p s" d="M52 20q68-10 136 0v118q-68 8-136 0z"/>' + V(120, "picaro", [-22, -30], [30, -84], { r: 5, s: 0.94, y: 140 }) + GOTAS(20, 60) + GOTAS(202, 60),
  si159: () => L(76, "picaro", undefined, [38, -78]) + V(166, "picaro", [-38, -78]) + '<path class="p" d="M96 14h50v34H96z"/><path class="n f" d="M96 14l25 20 25-20"/>' + AMORES([121, 42, 0.5]),
  si160: () => V(56, "amor", undefined, undefined, { s: 0.8 }) + B(120, "beso", undefined, undefined, { s: 0.84 }) + L(186, "amor", undefined, undefined, { s: 0.8 }) + AMORES([86, 34, 0.6], [154, 34, 0.6]),
  si161: () => V(74, "amor") + L(176, "beso") + O("tachado", 126, 38, 0.5) + AMORES([38, 40, 0.5], [210, 44, 0.5]),
  si162: () => V(74, "rey", undefined, [44, -64]) + O("corona", 74, 48, 0.42) + L(178, "amor", undefined, undefined, { s: 0.78 }),
  si163: () => O("diente", 60, 84, 0.85, -8) + O("media", 122, 60, 0.55, 12) + V(188, "risa", [-20, -30], [20, -30]),
  si164: () => V(74, "ciego", ...ARRIBA) + O("hielo", 154, 54, 0.6, -8) + O("fuego", 200, 100, 0.66),
  si165: () => O("mensaje", 74, 84, 0.95, -8) + O("mensaje", 168, 84, 0.95, 8) + AMORES([121, 40, 0.8]),
  no174: () => '<path class="r s" d="M20 146q-2-62 44-70 56-14 112 0 46 10 44 70z"/><path class="lp f" d="M44 110q30-10 60 0M130 122q30-10 60 0"/>' + V(88, "picaro", [-20, -34], [20, -34], { y: 116, s: 0.72 }) + L(152, "feliz", [-22, -34], [22, -34], { y: 116, s: 0.72 }) + '<path class="r" d="M18 98q50-14 102-4t102 4v50H18z"/>' + AMORES([120, 22, 0.6]),
  no175: () => O("megafono", 56, 78, 0.8, -8) + V(132, "picaro", undefined, [36, -84]) + O("martillo", 200, 70, 0.6, 12) + AMORES([90, 34, 0.5]),
  no176: () => O("hielo", 58, 88, 0.85, -8) + V(134, "picaro", [-40, -60]) + O("limon", 204, 92, 0.6, 10),
  no177: () => O("telefono", 62, 84, 1, -8) + O("microfono", 118, 54, 0.42, 12) + L(182, "susto", [-30, -78], [30, -78]),
  no178: () => V(66, "viejo", undefined, [40, -30]) + O("puerta", 124, 86, 0.8) + B(188, "picaro", undefined, [30, -92], { s: 0.92 }),
  no179: () => O("dedo", 62, 92, 0.8, 12) + L(170, "amor") + '<path class="n f" d="M100 122q14-20 6-40t12-46M108 46l11-12 8 13"/>',
  no180: () => O("reloj", 50, 56, 0.6, -6) + V(120, "picaro") + O("pregunta", 196, 66, 0.72, 8),

  /* En el celular */
  si139: () => '<path class="c3" d="M34 116q86-22 172 0-4 28-86 28t-86-28z"/>' + O("botella", 120, 100, 0.85, 74) + V(40, "susto", undefined, undefined, { s: 0.6, y: 92 }) + L(200, "risa", undefined, undefined, { s: 0.6, y: 92 }),
  si140: () => MOVIL(120, 82, 1.1, '<circle class="r" cx="-12" cy="-18" r="9"/><circle class="a" cx="13" cy="2" r="9"/><circle class="z" cx="-9" cy="24" r="9"/>') + O("dedo", 46, 84, 0.7, 72) + O("dedo", 194, 100, 0.7, -72),
  si141: () => '<path class="v s" d="M22 78q4-34 44-34 8-20 26-10 6 8 4 12h92q34 4 32 34l-14 10H40z"/><path class="v" d="M30 124q90 14 188-2l-2 18q-90 12-180 0z"/><path class="p" d="M44 88l10 18 10-18zM72 88l10 18 10-18zM100 88l10 18 10-18zM128 88l10 18 10-18zM156 88l10 18 10-18zM184 88l10 18 10-18z"/><circle class="p" cx="82" cy="46" r="8"/><circle class="t q" cx="84" cy="47" r="3"/>',
  si142: () => MOVIL(78, 82, 1.15, '<path class="v" d="M-22-36h44v72h-44z"/>' + T(0, 0, 24, "¡Ya!")) + V(174, "susto", [-48, -58]) + GOTAS(128, 44),
  si143: () => '<path class="n b" d="M62 96q58 10 116 0"/><path class="r" d="M112 94h16v26l-8-7-8 7z"/>' + V(46, "bravo", undefined, [28, -48], { r: -9 }) + L(194, "bravo", [-28, -48], undefined, { r: 9 }),
  si144: () => '<path class="r" d="M22 34h40v40H22z"/><path class="z" d="M66 34h40v40H66z"/><path class="v" d="M22 78h40v40H22z"/><path class="a" d="M66 78h40v40H66z"/>' + V(174, "mareado", [-36, -80]) + T(174, 24, 28, "?"),
  si145: () => O("reloj", 74, 80, 1.1) + T(178, 36, 40, "10") + L(178, "duda", undefined, undefined, { s: 0.9 }),
  si146: () => V(44, "feliz", undefined, undefined, { s: 0.78 }) + L(120, "picaro", undefined, undefined, { s: 0.86 }) + V(198, "feliz", undefined, undefined, { s: 0.78 }) + '<path class="t" d="M90 98q30-9 60 0l-3 14q-13 6-24-6h-6q-11 12-24 6z"/><path class="p q" d="M100 103q7-5 13 1-7 5-13-1zM127 104q6-6 13-1-6 6-13 1z"/>' + GLOBITO(120, 26, "¿Quién?", 19),
  si147: () => V(120, "duda", [-34, -92], [34, -92]) + '<path class="t" d="M76 36h88v40H76z"/><path class="p" d="M82 41h76v30H82z"/>' + T(120, 57, 22, "Pirata") + GOTAS(28, 60) + GOTAS(196, 60),
  si148: () => NAIPE(70, 84, -8, "corazon", 1.35) + REVES(164, 84, 8, 1.35) + '<path class="lv" d="M117 72V44M107 54l10-12 10 12"/><path class="lr" d="M117 96v28M107 114l10 12 10-12"/>',
  si149: () => '<path class="r s" d="M34 28q84-12 166 0v110q-84 8-166 0z"/><path class="p" d="M48 54h42v52H48zM96 54h42v52H96zM144 54h42v52h-42z"/><path class="n b" d="M202 96h14V52"/><circle class="a" cx="216" cy="46" r="10"/>' + O("limon", 69, 80, 0.32) + O("limon", 117, 80, 0.32) + O("corona", 165, 80, 0.32),
  /* Más al rojo vivo y sin censura */
  si174: () => V(82, "amor", [-34, -24], [34, -34]) + L(162, "amor", [-36, -34], [34, -24]) + O("reloj", 121, 30, 0.42),
  si175: () => V(120, "ciego", [-34, -24], [34, -24]) + L(44, "beso", undefined, [34, -50], { s: 0.72 }) + B(200, "picaro", undefined, undefined, { s: 0.7 }) + O("pregunta", 74, 32, 0.34) + O("pregunta", 170, 30, 0.34),
  si176: () => O("hielo", 92, 38, 0.6, 12) + O("gota", 84, 86, 0.3) + O("gota", 104, 106, 0.24) + V(38, "picaro", undefined, [40, -88]) + L(178, "rey", [-34, -30], [38, -68]),
  si177: () => O("vaso", 120, 74, 0.8) + GOTAS(112, 24) + V(48, "beso", undefined, [40, -60]) + L(196, "amor", [-40, -60]),
  si178: () => PAREJA(B, L, "amor", "amor") + O("nota", 34, 44, 0.46, -10) + O("nota", 210, 44, 0.46, 10),
  si179: () => L(74, "duda", [-38, -20], [34, -20]) + V(166, "picaro", [-58, -46], [36, -24]) + AMORES([106, 96, 0.5]) + O("pregunta", 60, 32, 0.4),
  si180: () => '<path class="p s" d="M14 60h212l-6 14H20z"/>' + V(56, "picaro", undefined, [44, -14], { s: 0.86 }) + L(188, "susto", [-44, -14], undefined, { s: 0.86 }) + O("mensaje", 121, 116, 0.5, -6),
  si181: () => O("espejo", 120, 82, 1.15) + V(50, "amor", [-34, -30], [22, -52]) + V(190, "amor", [-22, -52], [34, -30]),
  si182: () => O("silla", 78, 96, 1) + V(84, "mareado", [-18, -20], [18, -20], { y: 118, s: 0.86 }) + L(180, "picaro", [-52, -66], [34, -30]) + AMORES([130, 34, 0.6]),
  si183: () => '<path class="p s" d="M14 144v-20h42v-24h42V76h42V52h42V28h44v116z"/>' + V(36, "duda", undefined, undefined, { y: 124, s: 0.6 }) + L(118, "picaro", undefined, undefined, { y: 76, s: 0.62 }) + O("fuego", 204, 8, 0.4),
  no189: () => NUBE(158, 46, 1.3) + AMORES([140, 42, 0.9], [176, 40, 0.6]) + V(58, "rey", undefined, [32, -66]),
  no190: () => O("ojo", 122, 38, 0.8) + V(40, "duda", undefined, undefined, { s: 0.76 }) + B(122, "picaro", undefined, undefined, { s: 0.6 }) + L(202, "susto", undefined, undefined, { s: 0.8 }),
  no191: () => O("camiseta", 64, 60, 0.7, -10) + GLOBITO(184, 44, "¡shh!", 21) + V(122, "picaro", [-46, -62], [30, -30], { s: 0.92 }),
  no192: () => O("hielo", 170, 60, 0.8, -10) + O("gota", 164, 116, 0.36) + O("gota", 190, 128, 0.26) + B(80, "mareado", [-34, -60], [50, -70]),
  no193: () => O("megafono", 52, 66, 0.62, -8) + GLOBITO(124, 28, "¡uy!", 22) + V(176, "rey", [-40, -30], [38, -66], { r: 6 }) + AMORES([218, 38, 0.6]),
  no194: () => '<path class="r s" d="M88 34q32-8 64 0l6 92q-38 10-76 0z"/><path class="n b" d="M120 32v96"/><circle class="a" cx="108" cy="54" r="7"/><circle class="a" cx="108" cy="80" r="7"/><circle class="a" cx="108" cy="106" r="7"/>' + V(38, "picaro", undefined, [58, -88], { s: 0.86 }) + L(202, "amor", undefined, undefined, { s: 0.84 }),
  no195: () => O("moneda", 46, 46, 0.42, -12) + O("moneda", 200, 40, 0.46, 12) + O("moneda", 212, 104, 0.34) + O("nota", 58, 104, 0.4) + L(126, "picaro", ...ARRIBA, { r: -8 }),
  no196: () => O("cambio", 120, 84, 0.72) + O("fuego", 48, 60, 0.7) + O("hielo", 196, 62, 0.66) + V(120, "duda", ...ARRIBA, { s: 0.6 }),
  no197: () => MOVIL(166, 80, 1.2, AMORES([-6, -20, 0.6], [6, 0, 0.9], [-4, 24, 0.5])) + V(74, "picaro", undefined, [50, -56]) + GOTAS(200, 22),
  no198: () => O("diente", 56, 48, 0.44, -10) + O("diente", 104, 34, 0.36) + O("diente", 146, 36, 0.36) + O("diente", 194, 50, 0.44, 10) + L(84, "grita", undefined, undefined, { s: 0.86 }) + V(164, "susto", ...ARRIBA, { s: 0.74 }),
  si197: () => '<path class="v s" d="M20 26q46-10 92-4l-6 62q-44 6-88-2z"/><path class="r s" d="M128 22q46-6 92 4l2 56q-44 8-88 2z"/><path class="lp b" d="M50 54l14 14 26-32M156 38l32 32M188 38l-32 32"/>' + V(66, "picaro", undefined, [30, -70], { s: 0.72 }) + L(174, "duda", undefined, undefined, { s: 0.72 }),
  si198: () => '<path class="c3" d="M20 118q100-20 200 0-2 26-100 26T20 118z"/>' + O("coctel", 58, 98, 0.5) + O("coctel", 120, 94, 0.62, 4) + O("coctel", 182, 98, 0.5) + O("calavera", 120, 36, 0.46, -6) + V(28, "susto", undefined, undefined, { s: 0.52, y: 88 }) + L(212, "picaro", undefined, undefined, { s: 0.54, y: 88 }),
  si199: () => '<path class="a s" d="M84 16l54-6 4 24-54 6z"/><path class="p s" d="M146 38l58-2 1 24-58 2z"/><path class="r s" d="M88 54l46 4-2 24-46-4z"/><path class="p s" d="M150 76l46-6 4 24-46 6z"/><path class="n b" d="M98 26l28-3M160 49l32-1M100 67l20 2M164 86l20-3"/>' + V(44, "duda", undefined, [32, -64], { s: 0.92 }) + L(214, "risa", undefined, undefined, { s: 0.6 }),
  si200: () => '<path class="p s" d="M76 10l88-4 2 46-88 4z"/><path class="n b" d="M90 24h58M90 38h40"/>' + V(46, "grita", undefined, [44, -40], { s: 0.8 }) + L(120, "susto", undefined, undefined, { s: 0.72 }) + B(194, "risa", [-44, -40], undefined, { s: 0.66 }),
  si201: () => '<path class="z s" d="M92 16q28 18 56 0l24 12 26 34-24 18-10-8v70H76V72l-10 8-24-18 26-34z"/><path class="a" d="M120 46q16-22 26-6 6 16-26 38-32-22-26-38 10-16 26 6z"/><path class="lp b" d="M90 100h60M98 116h44"/>' + V(26, "amor", undefined, [36, -50], { s: 0.66 }) + L(216, "risa", [-34, -50], undefined, { s: 0.66 }),
  si202: () => '<path class="p s" d="M66 10q50-8 104 0 14 26-2 46-26 6-44 5l-14 17-4-17q-24 0-38-5-14-22-2-46z"/><path class="n b" d="M84 28h36"/><path class="lr b" d="M82 28h42M86 44h64"/>' + V(46, "susto", undefined, undefined, { s: 0.84 }) + L(194, "picaro", undefined, [30, -62], { s: 0.84 }),
  si203: () => '<path class="lb b" d="M120 6v40"/><path class="r s" d="M98 46l22-10 22 10 18 16-12 14-8-6v36h-40V70l-8 6-12-14z"/>' + V(46, "bravo", undefined, [40, -44], { s: 0.86 }) + L(196, "risa", [-40, -44], undefined, { s: 0.86 }),
  si184: () => '<path class="p s" d="M72 18q50-6 98 0l-4 116q-46 6-90 0z"/><path class="n b" d="M104 46h48M104 76h48M104 106h48"/>' + AMORES([88, 46, 0.7], [88, 76, 0.7], [88, 106, 0.7]) + V(34, "picaro", undefined, undefined, { s: 0.78 }) + L(206, "picaro", undefined, undefined, { s: 0.78 }),
  si185: () => O("reloj", 186, 58, 0.82) + V(62, "picaro", ...ARRIBA, { r: -4 }) + L(140, "amor", undefined, undefined, { s: 0.76 }),
  si186: () => '<path class="t" d="M12 14q108-10 216 0v122q-108 10-216 0z"/><path class="p f" d="M46 60q9-8 18 0-9 8-18 0zM74 60q9-8 18 0-9 8-18 0zM146 78q9-8 18 0-9 8-18 0zM174 78q9-8 18 0-9 8-18 0z"/>' + AMORES([120, 40, 0.8], [116, 112, 0.5]),
  si187: () => O("cuchara", 60, 62, 0.86, -18) + '<path class="p s" d="M92 120q48-10 96 0l-8 24q-40 6-80 0z"/><path class="r" d="M104 118q6-34 36-30 32-2 36 30-36 8-72 0z"/>' + AMORES([140, 74, 0.7]) + L(212, "beso", [-34, -50], undefined, { s: 0.72 }),
  si188: () => V(128, "ciego", [-40, -30], [40, -30]) + L(38, "picaro", undefined, [36, -70], { s: 0.8 }) + AMORES([86, 40, 0.6], [178, 56, 0.6], [186, 110, 0.6]),
  si189: () => '<path class="p s" d="M78 96q44-8 88 0l-6 12H84z"/><path class="n b" d="M122 106v36M104 144h36"/>' + O("coctel", 104, 70, 0.42) + O("coctel", 142, 70, 0.42) + V(38, "amor", undefined, [34, -44], { s: 0.9 }) + L(204, "picaro", [-34, -44], undefined, { s: 0.9 }),
  si190: () => O("camiseta", 154, 44, 0.54, 10) + O("media", 196, 74, 0.46, -10) + O("zapato", 166, 116, 0.5) + GLOBITO(100, 28, "sigue…", 17) + V(54, "picaro", undefined, [36, -58]),
  si191: () => O("labial", 44, 78, 0.9, -10) + V(150, "amor", ...ARRIBA) + '<path class="r f" d="M128 104q5-6 9 0 4-6 9 0-4 9-9 9t-9-9zM156 118q5-6 9 0 4-6 9 0-4 9-9 9t-9-9zM150 84q4-5 7 0 4-5 7 0-3 7-7 7t-7-7z"/>',
  si192: () => O("campana", 194, 50, 0.66, 14) + '<path class="lr b" d="M168 26l52 52M220 26l-52 52"/>' + V(70, "susto", [-18, -34], [18, -34]) + L(138, "beso", [-34, -44], undefined, { s: 0.8 }),
  si193: () => V(120, "rey", ...ARRIBA, { y: 128 }) + O("corona", 120, 30, 0.46) + L(38, "grita", undefined, undefined, { s: 0.66 }) + B(204, "amor", undefined, undefined, { s: 0.62 }) + '<path class="r" d="M76 128h88v18H76z"/>',
  si194: () => V(54, "amor", undefined, [36, -34]) + L(188, "amor", [-36, -34]) + T(120, 50, 40, "3 2 1", "tr") + '<path class="n b" d="M96 100h20M104 92l-9 8 9 8M124 100h20M136 92l9 8-9 8"/>',
  si195: () => '<path class="n b" d="M16 26q104 22 208 0"/>' + O("media", 60, 58, 0.5) + O("camiseta", 120, 66, 0.5) + O("media", 180, 58, 0.5) + V(52, "picaro", undefined, undefined, { s: 0.62 }) + L(188, "risa", undefined, undefined, { s: 0.66 }),
  si196: () => PAREJA(V, L, "feliz", "beso") + O("corona", 156, 38, 0.36, 8) + '<path class="t s" d="M66 44h36v8H66zM72 20h24v24H72z"/>' + AMORES([120, 34, 0.7], [28, 50, 0.6], [214, 54, 0.6]),
  no199: () => O("libro", 78, 92, 1.05) + O("beso", 78, 38, 0.44) + L(184, "beso", [-52, -46], [36, -56]),
  no200: () => V(120, "picaro", [-14, -34], [14, -34]) + '<path class="r s" d="M94 104q26-10 52 0v14q-26 8-52 0z"/><path class="r" d="M146 108l28-12 4 14-20 4 14 14-12 8z"/>' + L(210, "picaro", [-34, -40], undefined, { s: 0.74 }) + AMORES([48, 60, 1], [66, 110, 0.6]),
  no201: () => O("chupo", 48, 50, 0.44, -8) + '<path class="r s" d="M74 112q46 8 92 0l-6 24q-24 2-34-12h-12q-10 14-34 12z"/>' + AMORES([92, 122, 0.4], [148, 122, 0.4]) + V(120, "picaro", [-40, -70], [40, -70], { y: 118, s: 0.9 }) + O("camara", 206, 50, 0.44) + '<path class="lr b" d="M184 28l44 44M228 28l-44 44"/>',
  no202: () => V(120, "amor", [-34, -20], [34, -20]) + L(50, "beso", undefined, undefined, { r: 10 }) + B(190, "beso", undefined, undefined, { r: -10, s: 0.84 }) + AMORES([84, 34, 0.5], [156, 30, 0.5]),
  no203: () => '<path class="p s" d="M96 16h116v120H96z"/><path class="n b" d="M136 44h62M136 76h62M136 108h62M106 38h14v14h-14zM106 70h14v14h-14zM106 102h14v14h-14z"/><path class="lr b" d="M106 44l6 8 14-18"/>' + V(46, "duda", undefined, [38, -60], { s: 0.96 }),
  no204: () => V(84, "picaro", [-34, -66], [20, -20], { r: -4 }) + L(156, "risa", [-20, -20], [36, -64], { r: 4 }) + O("telefono", 34, 62, 0.48) + O("telefono", 208, 62, 0.48) + T(120, 28, 24, "3:00"),
  no205: () => '<path class="n f" d="M34 34q44-22 60 14t58 14 54 46" stroke-dasharray="7 8"/>' + O("dedo", 204, 112, 0.6, 20) + V(72, "amor", [-34, -24], [30, -20]) + AMORES([152, 62, 0.5]),
  no206: () => O("camara", 58, 84, 0.9) + '<path class="t s" d="M132 24h84v52h-84z"/><path class="p" d="M138 32l12-2 6 12-12 2zM164 30l12-2 6 12-12 2zM190 28l12-2 6 12-12 2z"/>' + L(174, "rey", [-38, -40], [38, -56], { s: 0.72 }),
  no207: () => O("labial", 176, 62, 0.8, 24) + B(86, "risa", [-40, -40], [38, -50]) + '<path class="lr f" d="M66 104q8-14 14 0t14 0 14-2"/>' + AMORES([92, 116, 0.4]),
  no208: () => '<path class="p s" d="M16 116q104-12 208 0v28H16z"/>' + B(160, "rey", undefined, undefined, { y: 118, s: 0.62, r: 84 }) + V(74, "feliz", undefined, [48, -36], { s: 0.96 }) + AMORES([170, 40, 0.7], [198, 58, 0.45]),
  no209: () => V(120, "rey", [-34, -24], [34, -24]) + GLOBITO(56, 36, "psst", 20) + GLOBITO(194, 36, "ven…", 20) + L(40, "picaro", undefined, undefined, { s: 0.56 }) + B(202, "picaro", undefined, undefined, { s: 0.5 }),
  no210: () => V(56, "bravo", undefined, [40, -62]) + L(186, "picaro", [-42, -62]) + O("fuego", 121, 60, 0.8) + O("vasos", 121, 124, 0.4),
  si166: () => '<path class="t" d="M20 128q24-12 48 0-24 12-48 0zM96 128q24-12 48 0-24 12-48 0zM172 128q24-12 48 0-24 12-48 0z"/>' + O("botella", 44, 88, 0.72) + O("gota", 196, 96, 0.6) + V(120, "grita", [-40, -80], [40, -80], { s: 0.72, y: 122 }),
  si167: () => '<path class="p s" d="M26 24q94-8 188 0v44q-94 8-188 0z"/>' + T(120, 47, 38, "Rojo", "z") + V(66, "mareado", undefined, undefined, { s: 0.6 }) + L(178, "duda", undefined, undefined, { s: 0.72 }),
  si168: () => MOVIL(82, 82, 1.15, '<path class="n" d="M-14 20V-4L0-18 14-4v24zM-4 20V8h8v12"/>') + L(180, "picaro", [-52, -52], [38, -26]) + '<path class="a" d="M118 78l22 8-3 8-22-8z"/><path class="t" d="M115 86l-8-6 11-2z"/>',
  si169: () => MOVIL(120, 82, 1.15, T(0, -2, 34, "66", "tr")) + V(42, "susto", undefined, undefined, { s: 0.78 }) + L(200, "susto", undefined, undefined, { s: 0.86 }),
  si170: () => REVES(48, 84, -8, 1.1) + REVES(192, 84, 8, 1.1) + '<path class="p s" d="M78 48h38v56H78zM124 48h38v56h-38z"/>' + O("limon", 97, 76, 0.34) + O("limon", 143, 76, 0.34),
  si171: () => '<path class="n b" d="M98 26v108M142 26v108M62 60h116M62 100h116"/><path class="lr b" d="M70 32l20 20M90 32L70 52M110 70l20 20M130 70l-20 20M150 108l20 20M170 108l-20 20"/><circle class="n lv b" cx="160" cy="42" r="11"/><circle class="n lv b" cx="80" cy="118" r="11"/>' + V(28, "bravo", undefined, undefined, { s: 0.62 }) + L(212, "duda", undefined, undefined, { s: 0.7 }),
  si172: () => '<path class="p s" d="M76 44q34 4 68 0l-9 100q-25 4-50 0z"/><path class="a" d="M80 84q30 5 60 0l-6 57q-24 4-48 0z"/><path class="lr" d="M66 72h88"/>' + B(196, "picaro", [-52, -92], [30, -24]),
  si173: () => `<g transform="translate(92 82)"><circle class="p s" r="58"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path class="${"arzv"[i % 4]}" d="${petalo(i * 45, 8, 52, 20)}"/>`).join("")}<circle class="t" r="8"/></g><path class="r" d="M82 14h20L92 34z"/>` + V(196, "risa", [-44, -60], [36, -70], { s: 0.9 }),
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
  candela: '<path class="c2" d="M-10 160V62q14 10 16 30 10-40 34-62 2 34 20 46 8-44 34-66 4 40 26 54 10-34 26-46 4 30 20 40 14-36 36-54 0 40 16 52 12-12 14-26 12 14 18 30v100z"/><path class="c3" d="M-10 160v-46q20 4 26 22 8-26 26-38 4 22 20 30 10-26 28-36 6 24 24 32 12-22 26-28 6 20 22 26 12-24 30-32 4 22 20 28 14-10 38-14v56z"/>' + MESA,
  peligro: '<path class="c3" d="M-10 4h260v26H-10z"/><path class="c4" d="M-6 30L20 4h22L16 30zM46 30L72 4h22L68 30zM98 30l26-26h22l-26 26zM150 30l26-26h22l-26 26zM202 30l26-26h22v0l-26 26z"/><path class="c2" d="M-10 58l24 12 20-16 26 14 22-12 28 14 26-14 24 12 28-12 22 14 24-14 16 10v92H-10z"/>' + MESA,
  juego: '<path class="c3" d="M30-6q40 22 86 2 50 24 134-2v30q-60 20-128 6T-10 30V0z"/><path class="c2" d="M20 52q12-10 22 2-2 16-14 14-12-4-8-16zM196 58q14-8 22 4-2 16-16 12-10-4-6-16zM108 48l14-6 8 14-14 8zM62 88l16-4 4 14-15 5zM166 92l12-8 10 12-12 8z"/>' + MESA,
  grupo: '<path class="c3" d="M120 150L-10 60V20zM120 150L30-10h44zM120 150L104-10h34zM120 150L170-10h44zM120 150L250 20v44z"/>' + MESA,
  brasa: '<path class="c2" d="M-10-10h260v170H-10z"/><path class="c1" d="M120-6q92 6 104 74 2 74-104 80Q14 142 16 68 28 0 120-6z"/><path class="c3" d="M26 30q-14-10-8-18 6-4 9 3 4-7 9-3 6 8-10 18zM216 118q-14-10-8-18 6-4 9 3 4-7 9-3 6 8-10 18zM212 34q-11-8-6-14 5-3 7 2 3-5 7-2 5 6-8 14z"/>' + MESA,
  infierno: '<path class="c2" d="M-10-10h56q10 80-12 150h-44zM250-10h-56q-10 80 12 150h44z"/><path class="c3 v7" d="M8-8q10 70-4 130M28-8q8 60-8 130M232-8q-10 70 4 130M212-8q-8 60 8 130"/><path class="c3" d="M120 10q44 0 46 40-2 40-46 42-44-2-46-42 2-40 46-40z"/>' + MESA,
  celular: '<path class="c3" d="M16 10h34v34H16zM62 6h34v34H62zM108 10h34v34h-34zM154 6h34v34h-34zM200 10h34v34h-34zM16 56h34v34H16zM62 52h34v34H62zM108 56h34v34h-34zM154 52h34v34h-34zM200 56h34v34h-34z"/>' + MESA,
  baraja: '<path class="c2" d="M-10-10h260v170H-10z"/><path class="c1" d="M8 8q112-10 224 0 8 60 0 118-112 10-224 0-8-60 0-118z"/><path class="c3" d="M24 34q-14-10-8-18 6-4 9 3 4-7 9-3 6 8-10 18zM214 16q14 10 8 18-6 4-9-3-4 7-9 3-6-8 10-18z"/>' + MESA,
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
    if (el.matches("path.s")) {
      // Sombra pintada en el borde de abajo a la derecha
      const id = `som${++pinceladas}`, d = el.getAttribute("d");
      el.insertAdjacentHTML("afterend", `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path class="sombra" d="${d}" transform="translate(-4.5 -3.5)"/></g>`);
      el.nextElementSibling.nextElementSibling.after(tinta);
    } else el.after(tinta);
    el.classList.add("relleno");
  });
}
