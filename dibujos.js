// Dibujos de las cartas, en un lienzo de 120 × 100.
// Clases: p papel, a amarillo, r rojo, v verde, z azul, t tinta, n sin relleno, f línea fina.
const T = (x, y, tam, texto, clase = "t") => `<text x="${x}" y="${y}" font-size="${tam}" class="${clase}">${texto}</text>`;
const VASO = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><path class="p" d="M0 0h44l-7 62H7z"/><path class="a" d="M3 20h38l-4.700 42H7.700z"/></g>`;
const PIPS = (...ps) => ps.map(([x, y]) => `<circle class="t" cx="${x}" cy="${y}" r="5"/>`).join("");
const DADO = (pips) => `<g transform="rotate(-10 60 50)"><rect class="p" x="27" y="17" width="66" height="66" rx="12"/>${pips}</g>`;
const GLOBO = (dentro) => `<path class="p" d="M22 12h76q8 0 8 8v42q0 8-8 8H58L38 90V70H22q-8 0-8-8V20q0-8 8-8z"/>${dentro}`;
const CEL = (dentro) => `<rect class="t" x="36" y="4" width="48" height="92" rx="9"/><rect class="p" x="41" y="14" width="38" height="68"/>${dentro}`;
const CORAZON = (x, y, e, c = "r") => `<path class="${c}" transform="translate(${x} ${y}) scale(${e})" d="M0 30C-50 0-30-34 0-12 30-34 50 0 0 30z"/>`;
const TARJETA = (x, y, g, ok) => `<g transform="translate(${x} ${y}) rotate(${g})"><rect class="p" x="-17" y="-25" width="34" height="50" rx="4"/><path class="${ok ? "lv" : "lr"}" d="${ok ? "M-9 1l6 8L10-9" : "M-8-8L8 8M8-8L-8 8"}"/></g>`;
const PERSONA = (x, c) => `<g transform="translate(${x} 0)"><path class="${c}" d="M-25 92q0-38 25-38t25 38z"/><circle class="p" cy="34" r="18"/></g>`;
const FLECHA = (t) => `<path transform="${t}" class="a" d="M0-8h46v-13l28 21-28 21V8H0z"/>`;

// Carta de baraja: palo en rojo (r) o negro (t)
const PALOS = {
  corazon: "M0 12Q-18-2-11-10-4-13 0-5 5-13 11-10 18-2 0 12z", rombo: "M0-13Q5-5 11 0 5 6 0 13-5 6-11 0-5-5 0-13z",
  pica: "M0-13Q17 1 10 8 4 11 2 5L5 13H-5L-2 5Q-4 11-10 8-17 1 0-13z", trebol: "M0-13q8 1 6 9 9-1 8 6-3 6-11 2l3 9h-12l3-9q-8 4-11-2-1-7 8-6-2-8 6-9z",
};
const NAIPE = (x, y, g, palo, e = 1) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${e})"><rect class="p" x="-20" y="-28" width="40" height="56" rx="5"/><path class="${/corazon|rombo/.test(palo) ? "r" : "t"} q" d="${PALOS[palo]}"/></g>`;
const REVES = (x, y, g = 0, e = 1) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${e})"><rect class="p" x="-20" y="-28" width="40" height="56" rx="5"/><path class="r" d="M-13-21h26v42h-26z"/><path class="lp f" d="M-7-13L7 13M7-13L-7 13"/></g>`;

const DIBUJOS = {
  naipes: NAIPE(34, 54, -18, "trebol") + NAIPE(86, 54, 18, "rombo") + NAIPE(60, 46, 0, "corazon", 1.1),
  moneda: '<circle class="a" cx="60" cy="50" r="34"/><circle class="n f" cx="60" cy="50" r="26"/>' + T(60, 51, 38, "$"),
  voltear: '<path class="r" d="M38 86l8-60h28l8 60z"/><path class="p" d="M34 82h52v9H34z"/><path class="n f" d="M44 42h32M42 56h36"/><path class="n" d="M18 58Q8 26 34 12M34 12l-12 0M34 12l-3 11"/>',
  hielo: '<path class="z" d="M24 34l36-16 38 14-2 40-36 20-34-18z"/><path class="p" d="M24 34l36-16 38 14-38 18z"/><path class="n" d="M60 50v42"/><path class="lp" d="M34 52v14M42 58v8"/><path class="z f" d="M14 80q5-10 9 0-4 9-9 0zM100 84q5-9 9 0-4 8-9 0z"/>',
  salsa: '<path class="a" d="M52 4h16v14H52z"/><path class="r" d="M50 18h20v12q14 6 14 20v38q0 6-6 6H42q-6 0-6-6V50q0-14 14-20z"/><path class="p" d="M36 50h48v28H36z"/><path class="r" d="M46 60q16-2 24 6-4 10-14 6-8-3-10-12z"/><path class="v" d="M46 60l-6-5 9-1z"/>',
  pregunta: GLOBO(T(60, 43, 56, "?", "tr")),
  preguntas: `<path class="a" d="M46 34h62v40H92v16L76 74H46z"/><path class="p" d="M10 8h62v44H42L26 68V52H10z"/>${T(41, 32, 38, "?", "tr")}${T(90, 56, 30, "?")}`,
  globo: GLOBO('<path class="n" d="M30 30h60M30 42h60M30 54h34"/>'),
  groseria: GLOBO(T(60, 42, 27, "#@%!", "tr")),
  si: GLOBO(T(60, 43, 46, "SÍ")) + '<path class="lr" d="M20 84L100 6"/>',
  no: GLOBO(T(60, 43, 46, "NO")) + '<path class="lr" d="M20 84L100 6"/>',
  puerta: '<path class="t" d="M30 6h60v88H30z"/><path class="r" d="M38 13h44v81H38z"/><path class="n" d="M46 22h28v24H46zM46 56h28v28H46z"/><circle class="a" cx="77" cy="52" r="4"/><path class="n" d="M14 94h92"/>',
  verdades: TARJETA(28, 54, -12, 1) + TARJETA(92, 54, 12, 0) + TARJETA(60, 46, 0, 1),
  mentiras: TARJETA(28, 54, -12, 0) + TARJETA(92, 54, 12, 1) + TARJETA(60, 46, 0, 0),
  dado: DADO(PIPS([43, 33], [77, 33], [60, 50], [43, 67], [77, 67])),
  tres: DADO(PIPS([43, 33], [60, 50], [77, 67])),
  nota: '<path class="t" d="M46 20l44-12v14L54 32v44h-8z"/><path class="t" d="M82 12h8v54h-8z"/><ellipse class="r" cx="40" cy="78" rx="15" ry="11" transform="rotate(-18 40 78)"/><ellipse class="r" cx="76" cy="68" rx="15" ry="11" transform="rotate(-18 76 68)"/>',
  megafono: '<path class="a" d="M30 38L84 12v66L30 58z"/><path class="r" d="M14 38h18v20H14z"/><path class="p" d="M32 60l6 26h13l-5-20z"/><path class="n" d="M94 30l14-8M96 46h16M94 62l14 8"/>',
  dedo: '<path class="p" d="M50 58V14q0-8 8-8t8 8v30l22 6q10 3 8 14l-4 18q-2 12-14 12H62q-8 0-13-7L30 62q-4-7 2-11t11 2z"/><path class="n" d="M66 44v14M78 48v12"/><path class="lr" d="M40 12l-10-6M38 26H24M76 12l10-6M78 26h14"/>',
  fuego: '<path class="r" d="M62 4q4 20 20 32t12 34q-4 24-34 24T26 70q-2-16 12-30 2 10 9 12Q42 26 62 4z"/><path class="a" d="M62 46q0 12 9 18t3 18q-4 10-14 10t-15-11q-2-10 6-17 1 6 5 6 1-14 6-24z"/>',
  espejo: '<ellipse class="a" cx="60" cy="38" rx="32" ry="34"/><ellipse class="z" cx="60" cy="38" rx="22" ry="24"/><path class="lp" d="M50 38l16-16M56 48l16-16"/><path class="a" d="M54 71h12v24H54z"/>',
  espaldas: '<path class="r" d="M12 94q0-40 26-40 21 0 21 40z"/><path class="z" d="M108 94q0-40-26-40-21 0-21 40z"/><path class="p" d="M26 34l-8 8 8 3zM94 34l8 8-8 3z"/><circle class="p" cx="41" cy="36" r="17"/><circle class="p" cx="79" cy="36" r="17"/><path class="t" d="M41 19a17 17 0 0 1 16 22q-4-8-10-10-8-2-6-12zM79 19a17 17 0 0 0-16 22q4-8 10-10 8-2 6-12z"/><circle class="t" cx="33" cy="36" r="1.500"/><circle class="t" cx="87" cy="36" r="1.500"/><path class="lr" d="M22 14H6M12 7l-7 7 7 7M98 14h16M108 7l7 7-7 7"/>',
  lata: '<path class="r" d="M38 14h44l5 9v58l-5 10H38l-5-10V23z"/><path class="p" d="M33 36h54v28H33z"/><path class="n" d="M38 14h44M38 91h44"/><path class="a" d="M50 8h20v7H50z"/>' + T(60, 51, 21, "POLA"),
  libro: '<path class="p" d="M60 24Q40 10 12 16v66q28-6 48 8 20-14 48-8V16Q80 10 60 24z"/><path class="n" d="M60 24v66"/><path class="n f" d="M24 32q14-2 24 4M24 46q14-2 24 4M24 60q14-2 24 4M96 32q-14-2-24 4M96 46q-14-2-24 4"/>',
  corona: '<path class="a" d="M18 80L10 28l28 22L60 12l22 38 28-22-8 52z"/><path class="r" d="M18 80h84v13H18z"/><circle class="p" cx="10" cy="26" r="6"/><circle class="p" cx="60" cy="11" r="6"/><circle class="p" cx="110" cy="26" r="6"/>',
  rebote: FLECHA("translate(22 30)") + FLECHA("translate(98 70) rotate(180)"),
  beso: '<path class="r" d="M10 46Q28 34 44 20q8-5 16 3 8-8 16-3 16 14 34 26-20 38-50 38T10 46z"/><path class="t" d="M10 46q26-2 36 1 8 3 14 0 6 3 14 0 10-3 36-1-24 14-50 14T10 46z"/><path class="lp" d="M42 74q8 3 16 3"/>',
  agua: '<path class="p" d="M34 10h52l-7 82H41z"/><path class="z" d="M37 38q11-7 23 0t23 0l-4 54H41z"/>',
  salvavidas: '<circle class="p" cx="60" cy="50" r="42"/><path class="r" d="M46 10a42 42 0 0 1 28 0l-9 25a16 16 0 0 0-10 0zM46 90a42 42 0 0 0 28 0l-9-25a16 16 0 0 1-10 0zM20 36a42 42 0 0 0 0 28l25-9a16 16 0 0 1 0-10zM100 36a42 42 0 0 1 0 28l-25-9a16 16 0 0 0 0-10z"/><circle class="hueco" cx="60" cy="50" r="16"/>',
  corazon: CORAZON(60, 48, 1.300),
  corazonroto: CORAZON(60, 48, 1.300) + '<path class="p" d="M60 32l-12 16 16 8-9 30 23-36-15-7z"/>',
  escudo: '<path class="z" d="M60 6q18 12 40 12 2 54-40 77Q18 72 20 18 42 18 60 6z"/><path class="lp" d="M42 50l13 14 24-28"/>',
  repetir: '<path class="a s" d="M101 58Q98 98 58 97 18 94 17 54 20 14 60 11q14 0 25 7l9-13 13 39-42 1 9-13Q46 24 36 52q2 26 24 27 20-1 23-21z"/>',
  duende: '<path class="v" d="M28 52Q34 14 74 4q-6 14 18 48z"/><path class="p" d="M32 52L8 44q4 22 26 24zM88 52l24-8q-4 22-26 24z"/><path class="p" d="M32 52h56q2 42-28 42T32 52z"/><path class="a" d="M26 46h68v10H26z"/><circle class="t" cx="49" cy="67" r="3.500"/><circle class="t" cx="71" cy="67" r="3.500"/><path class="n" d="M48 78q12 9 24 0"/>',
  tachado: '<path class="p" d="M32 8h56v84H32z"/><path class="n f" d="M42 26h36M42 40h36M42 54h36M42 68h24"/><path class="lr" d="M16 88L104 12"/>',
  campana: '<path class="a" d="M22 78q12-10 12-34 0-28 26-28t26 28q0 24 12 34z"/><path class="t" d="M48 80q2 13 12 13t12-13z"/><circle class="t" cx="60" cy="12" r="5"/><circle class="r" cx="90" cy="24" r="15"/>' + T(90, 25, 20, "1", "tp"),
  jarra: '<path class="n" d="M84 38h10q12 0 12 12v14q0 12-12 12H84"/><path class="a" d="M30 30h54v64H30z"/><path class="p" d="M26 34q-8-12 6-16 4-14 18-8 12-10 22 0 16-2 16 12 0 12-14 10-4 8-14 4-6 8-14 0-12 6-20-2z"/><path class="n" d="M45 54v28M57 54v28M70 54v28"/>',
  pareja: PERSONA(36, "r") + PERSONA(84, "z") + CORAZON(60, 74, 0.400, "a"),
  gota: '<path class="p" d="M36 4h48l-6 34H42z" transform="rotate(180 60 21)"/><path class="z" d="M60 46q18 24 18 34a18 18 0 0 1-36 0q0-10 18-34z"/>',
  chupo: '<circle class="n g" cx="60" cy="76" r="15"/><path class="a" d="M48 34q-6-26 12-26t12 26z"/><rect class="r" x="18" y="34" width="84" height="26" rx="13"/><circle class="p" cx="60" cy="58" r="9"/>',
  baston: '<path class="a s" d="M44 92l1-60Q46 5 68 5q22 2 23 29l-13 1Q77 18 67 18 57 19 57 34l1 58z"/><path class="t" d="M43 84h16v11H43z"/>',
  nombre: `<rect class="r" x="12" y="14" width="96" height="74" rx="8"/><rect class="p" x="18" y="38" width="84" height="40"/>${T(60, 27, 15, "MI NOMBRE", "tp")}${T(60, 59, 32, "B C D")}`,
  vocales: `<rect class="r" x="12" y="14" width="96" height="74" rx="8"/><rect class="p" x="18" y="38" width="84" height="40"/>${T(60, 27, 15, "MI NOMBRE", "tp")}${T(60, 59, 30, "AEIOU")}`,
  cedula: '<rect class="p" x="8" y="18" width="104" height="66" rx="7"/><path class="a" d="M8 32v-7q0-7 7-7h90q7 0 7 7v7z"/><path class="z" d="M18 40h30v34H18z"/><circle class="p" cx="33" cy="52" r="7"/><path class="r" d="M21 74q0-13 12-13t12 13z"/><path class="n f" d="M58 46h42M58 58h26"/>' + T(80, 72, 14, "1 2 3 4"),
  metro: '<path class="a" d="M12 34h96v34H12z" transform="rotate(-24 60 50)"/><path class="n" transform="rotate(-24 60 50)" d="M24 34v18M36 34v11M48 34v18M60 34v11M72 34v18M84 34v11M96 34v18"/>',
  vaso: VASO(30, 6, 1.400),
  vasos: VASO(10, 22) + VASO(66, 22),
  cuchara: '<path class="p" d="M64 48L24 88q-6 5-10 1t1-10l40-40z"/><ellipse class="p" cx="78" cy="30" rx="28" ry="20" transform="rotate(-45 78 30)"/><ellipse class="a" cx="78" cy="30" rx="18" ry="11" transform="rotate(-45 78 30)"/>',
  ojo: '<path class="p" d="M6 50q54-66 108 0-54 62-108 0z"/><circle class="z" cx="60" cy="48" r="21"/><circle class="t" cx="60" cy="48" r="10"/><circle class="p" cx="67" cy="41" r="4"/>',
  coctel: '<path class="p" d="M14 16h92L64 62v24h18v8H38v-8h18V62z"/><path class="r" d="M29 32h62L60 64z"/><path class="n" d="M72 40l22-34"/><circle class="v" cx="72" cy="40" r="7"/>',
  botella: '<path class="v" d="M50 14h20v20q16 10 16 26v34H34V60q0-16 16-26z"/><path class="p" d="M34 60h52v22H34z"/><path class="a" d="M46 5h28v11H46z"/><path class="n f" d="M44 71h32"/>',
  camiseta: '<path class="a" d="M42 10L10 28l12 24 14-7v47h48V45l14 7 12-24-32-18q-18 16-36 0z"/><path class="n" d="M36 45V34M84 45V34"/>',
  venda: '<path class="p" d="M28 44q0-36 32-36t32 36-32 50-32-50z"/><path class="r" d="M24 34h72v20H24zM92 38l20-8-6 14 8 12-22-4z"/><path class="n" d="M46 72q14 10 28 0"/>',
  telefono: CEL(CORAZON(60, 48, 0.550)),
  mensaje: CEL('<path class="z" d="M34 30h50v26H56l-10 9v-9H34z"/><path class="n f" d="M42 43h34"/>') ,
  besotrago: `<g transform="translate(2 14) scale(.52)"><path class="r" d="M10 46Q28 34 44 20q8-5 16 3 8-8 16-3 16 14 34 26-20 38-50 38T10 46z"/><path class="t" d="M10 46q26-2 36 1 8 3 14 0 6 3 14 0 10-3 36-1-24 14-50 14T10 46z"/></g>${VASO(74, 8, 0.900)}<path class="n" d="M36 84h48M76 77l9 7-9 7M44 77l-9 7 9 7"/>`,
  cambio: '<path class="a" d="M20 22L4 32l6 12 6-3v23h26V41l6 3 6-12-16-10q-9 8-18 0z"/><path class="z" d="M82 22L66 32l6 12 6-3v23h26V41l6 3 6-12-16-10q-9 8-18 0z"/><path class="n" d="M36 78h48M76 71l9 7-9 7M44 71l-9 7 9 7"/>',
  microfono: '<path class="t" d="M50 50l14 14-38 32q-6 2-9-2t0-9z"/><circle class="p" cx="74" cy="36" r="27"/><path class="n f" d="M56 24l30 32M66 13l32 34M56 50l34-36M68 60l30-32"/>',
  limon: '<path class="a" d="M10 44h100a50 46 0 0 1-100 0z"/><path class="p" d="M20 44h80a40 36 0 0 1-80 0z"/><path class="a" d="M56 48v26q-20-3-26-26zM64 48v26q20-3 26-26z"/><path class="n f" d="M34 22l3 8M52 14l2 8M70 14l-2 8M88 22l-3 8"/>',
  reloj: '<path class="t" d="M54 4h12v12H54z"/><circle class="r" cx="60" cy="54" r="40"/><circle class="p" cx="60" cy="54" r="29"/><path class="n" d="M60 54V34M60 54l13 9"/>',
  camara: '<path class="r" d="M12 28h24l8-14h32l8 14h24v60H12z"/><circle class="p" cx="60" cy="56" r="24"/><circle class="z" cx="60" cy="56" r="14"/><circle class="a" cx="96" cy="40" r="5"/>',
  labial: '<path class="r" d="M46 44V18q14-14 28-12v38z"/><path class="a" d="M42 42h36v18H42z"/><path class="t" d="M36 60h48v34H36z"/>',
  silla: '<path class="r" d="M34 6h12v46h40v12H46v30H34z"/><path class="r" d="M76 64h10v30H76z"/><path class="a" d="M40 44h48v12H40z"/>',
  cabeza: `<g transform="rotate(180 60 40)">${VASO(38, 6, 1)}</g><path class="z" d="M60 80q7 9 7 13a7 6 0 0 1-14 0q0-4 7-13z"/><path class="lr" d="M18 22v48M8 59l10 12 10-12M102 22v48M92 59l10 12 10-12"/>`,
  dragon: '<path class="v" d="M20 58q-2-32 28-38l-4-14 18 12 16-10-2 16q24 6 32 28 4 18-14 20-16 0-26-8-6 22-28 20-18-4-20-26z"/><circle class="p" cx="64" cy="36" r="8"/><circle class="t" cx="66" cy="37" r="3"/><circle class="t" cx="96" cy="52" r="3"/><path class="r" d="M70 76q18-6 40 14-18-2-24 5-8-2-16-19z"/>',
  media: '<path class="p" d="M44 6h34v44q0 8 8 14l12 9q8 8 2 16-6 6-16 6H66q-10 0-16-8-6-8-6-22z"/><path class="r" d="M44 6h34v13H44zM44 30h34v11H44z"/><path class="r" d="M92 69l6 4q8 8 2 16-6 6-16 6h-4q-2-18 12-26z"/>',
  diente: '<path class="p" d="M30 10q14 0 30 6 16-6 30-6 20 4 14 30-6 18-12 48-6 10-13-2-6-28-19-28T41 86q-7 12-13 2-6-30-12-48-6-26 14-30z"/><path class="n f" d="M34 24q12 0 20 5"/>',
  pesa: '<path class="t" d="M22 44h76v12H22z"/><path class="r" d="M20 20h16v60H20zM84 20h16v60H84z"/><path class="a" d="M8 32h12v36H8zM100 32h12v36h-12z"/>',
  martillo: '<path class="a" d="M56 48l10-10 42 42q4 6-1 11t-11 1z"/><path class="r" d="M46 10l34 34-20 20-34-34z"/><path class="r" d="M50 4l36 36-8 8-36-36zM28 26l36 36-8 8-36-36z"/><path class="t" d="M10 84h48v10H10z"/>',
  zapato: '<path class="r" d="M16 28q16 12 32-8l32 34q28 2 30 24H12q-2-24 4-50z"/><path class="p" d="M10 76h102v14H10z"/><path class="lp" d="M52 40l10-9M61 49l10-9M70 58l9-8"/>',
};
