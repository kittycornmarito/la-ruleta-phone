// Los juegos de la pantalla grande. En estos todos contestan al mismo tiempo, cada uno en su celular.
// jugar(p): p.gente son los que empezaron. Las herramientas (pedir, escena, andar, brindis…) están en pantalla.js

/* ---------- Herramientas ---------- */
// Al principio de una frase, * tibia, ** caliente, *** hirviendo. En las que son listas manda la más alta
const grado = (x) => (Array.isArray(x) ? Math.max(0, ...x.map((t) => (typeof t === "string" ? grado(t) : 0))) : /^\**/.exec(x)[0].length);
const sinMarca = (x) => (Array.isArray(x) ? x.map((t) => (typeof t === "string" ? sinMarca(t) : t)) : x.replace(/^\*+/, ""));
// Saca n frases que no hayan salido esta noche. Con el tono picante salen las picantes y suben: empiezan suaves,
// cada una va un poco más arriba que la anterior, y cada juego de la noche arranca más alto que el otro
function frases(clave, todas, n) {
  const usadas = (tele.usadas[clave] ||= []), pica = conPicante(), base = 1 + Math.max(0, noche() - 1) * 0.25 + (tele.fuerza === "muy" ? 0.8 : 0), salen = [];
  for (let i = 0; i < n; i++) {
    const quiere = Math.min(3, base + (1.4 * i) / Math.max(1, n - 1)), sirve = (k) => !salen.includes(k) && (pica ? grado(todas[k]) > 0 : !grado(todas[k])), nuevas = (k) => !usadas.includes(k);
    let hay = [...todas.keys()].filter((k) => sirve(k) && nuevas(k));
    if (!hay.length) { // ya salieron todas: se vuelve a empezar, y si no alcanzan se completa con las normales
      hay = [...todas.keys()].filter(sirve);
      if (!hay.length) hay = [...todas.keys()].filter((k) => !salen.includes(k) && (pica || !grado(todas[k])));
      hay.forEach((k) => { const v = usadas.indexOf(k); if (v >= 0) usadas.splice(v, 1); });
    }
    const lejos = new Map(hay.map((k) => [k, Math.abs(grado(todas[k]) - quiere) + Math.random() * 0.5])), k = hay.reduce((a, b) => (lejos.get(b) < lejos.get(a) ? b : a));
    usadas.push(k); salen.push(k);
  }
  guardarTele();
  const van = salen.map((k) => sinMarca(todas[k]));
  if (pica && tele.partida) (tele.partida.tandas ||= []).push({ todas, salen, van });
  return van;
}
// Alguien pasó a «sin picante» a mitad del juego: lo que falta por salir se cambia por frases normales
function enfriar() {
  (tele.partida?.tandas || []).forEach(({ todas, salen, van }) => {
    const suaves = revolver([...todas.keys()].filter((k) => !grado(todas[k]) && !salen.includes(k)));
    van.forEach((_, i) => { if (grado(todas[salen[i]]) && suaves.length) van[i] = todas[suaves.pop()]; });
  });
}
const limpio = (t, largo) => (typeof t === "string" ? t.replace(/\s+/g, " ").trim().slice(0, largo) : "");
const llano = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").replace(/^(el|la|los|las|un|una|unos|unas|su|sus) /, "").trim();
const entero = (x, a, b) => (Number.isInteger(x) && x >= a && x <= b ? x : undefined);
const caritas = (gente, cara) => { const c = crear("div", null, "caritas"); c.append(...gente.map((j, i) => { const m = muneco(j.muneco, cara); m.style.setProperty("--i", i); m.style.setProperty("--suyo", MUNECOS[j.muneco][1]); const s = crear("span"); s.style.setProperty("--i", i); s.append(m, crear("small", j.nombre)); return s; })); return c; };
const ronda = (n, de) => crear("p", n === de ? "Última ronda" : `Ronda ${n} de ${de}`, "va-ronda");
const aqui = (p) => p.gente.filter((j) => tele.gente.includes(j)); // los que empezaron y no han sacado
const suspenso = async (ms = 1500) => { efecto("tambor"); await andar(ms); };
// Todos los que votaron por cada opción
const agrupar = (r, n) => { const g = Array.from({ length: n }, () => []); r.forEach((x, id) => { const j = tele.gente.find((o) => o.id === id); if (j) [x].flat().forEach((k) => g[k]?.push(j)); }); return g; };
const tarjeta = (texto, clase = "") => { const t = crear("div", null, `papel ${clase}`); t.append(cabe("p", texto)); return t; };

/* ---------- Pique ---------- */
async function pique(p) {
  const vueltas = p.gente.length < 5 ? 2 : 1;
  for (let v = 0; v < vueltas; v++) {
    const gente = revolver(aqui(p)), n = gente.length;
    if (n < 3) break;
    const temas = frases("remates", REMATES, n), duelos = temas.map((tema_, i) => ({ tema: tema_, de: [gente[i], gente[(i + 1) % n]], dicen: ["", ""] }));
    escena("e-escriben", ronda(v + 1, vueltas + 1), crear("h1", "Escriban algo que haga reír"), crear("p", "Cada uno tiene dos frases en su celular.", "nota-esc"));
    const suyos = (j) => duelos.filter((d) => d.de.includes(j));
    const r = await pedir(gente, (j) => ({ k: "serie", partes: suyos(j).map((d, i) => ({ k: "texto", pregunta: d.tema, max: 60, nota: `${i + 1} de 2. Que dé risa, no que sea correcto.`, boton: i ? "Enviar" : "Siguiente" })) }),
      { seg: 95, valida: (x) => (Array.isArray(x) ? [0, 1].map((i) => limpio(x[i], 60)) : undefined), espera: "Ahora a ver qué escribieron los demás." });
    gente.forEach((j) => suyos(j).forEach((d, i) => { d.dicen[d.de.indexOf(j)] = r.get(j.id)?.[i] || ""; }));
    for (const d of duelos) await unPique(p, d);
    if (v < vueltas - 1) await marcadorFiesta(p);
  }
  await marcadorFiesta(p);
  // Al final todos responden lo mismo
  const [tema_] = frases("rematesFinal", REMATES_FINAL, 1), gente = aqui(p);
  if (gente.length < 2) return;
  escena("e-escriben", ronda(1, 1), cabe("h1", tema_, "tema"), crear("p", "Todos responden lo mismo. Vale doble.", "nota-esc"));
  decir(tema_);
  const r = await pedir(gente, () => ({ k: "texto", pregunta: tema_, max: 70, boton: "Enviar" }), { seg: 60, valida: (x) => limpio(x, 70) || undefined });
  const dicen = revolver(gente.filter((j) => r.has(j.id)).map((j) => ({ j, t: r.get(j.id) })));
  if (dicen.length < 2) return;
  const e = escena(`e-muro n${dicen.length}`, cabe("h2", tema_, "tema"), dicen.map((d, i) => { const t = tarjeta(d.t); t.style.setProperty("--i", i); return t; })), cuantos = dicen.length > 4 ? 2 : 1;
  const votan = conectados().filter((j) => dicen.some((d) => d.j !== j));
  await andar(2500);
  const votos = await pedir(votan, (j) => ({ k: "elige", pregunta: cuantos > 1 ? "Escoge las dos mejores" : "¿Cuál es la mejor?", cuantas: Math.min(cuantos, dicen.filter((d) => d.j !== j).length), ops: dicen.map((d, i) => ({ i, t: d.t })).filter((o) => dicen[o.i].j !== j) }),
    { seg: 40, valida: (x, j) => { const l = [...new Set([x].flat())].filter((i) => dicen[i] && dicen[i].j !== j); return l.length && l.length <= cuantos ? l : undefined; } });
  const g = agrupar(votos, dicen.length), alto = Math.max(...g.map((v) => v.length));
  await suspenso();
  [...e.querySelectorAll(".papel")].forEach((t, i) => { t.append(caritas(g[i]), crear("small", dicen[i].j.nombre, "autor")); t.classList.add(alto && g[i].length === alto ? "gana" : "pierde"); sumar(p, dicen[i].j, g[i].length * 100); });
  efecto("si"); pintarGente(); caber(e);
  await brindis(p, dicen.filter((_, i) => !g[i].length).map((d) => [d.j, 1, "Nadie votó por la tuya."]), 7500);
}
async function unPique(p, d) {
  const [a, b] = d.de, hay = d.dicen.map(Boolean);
  if (!hay[0] && !hay[1]) {
    escena("e-duelo", cabe("h2", d.tema, "tema"), crear("p", "Ninguno de los dos escribió nada.", "nota-esc"));
    return brindis(p, [[a, 1, "No contestaste."], [b, 1, "No contestaste."]], 4000);
  }
  const lados = d.dicen.map((t, i) => { const c = tarjeta(t || "(se quedó en blanco)", t ? "" : "blanco"); c.style.setProperty("--i", i); return c; });
  const caja = crear("div", null, "lados");
  caja.append(lados[0], crear("i", "o"), lados[1]);
  const e = escena("e-duelo", cabe("h2", d.tema, "tema"), caja);
  decir(`${d.tema}. ${d.dicen.filter(Boolean).join(". O, ")}`);
  if (hay[0] !== hay[1]) {
    const gana = d.de[hay[0] ? 0 : 1], pierde = d.de[hay[0] ? 1 : 0];
    sumar(p, gana, 100);
    lados.forEach((l, i) => { l.append(crear("small", d.de[i].nombre, "autor")); l.classList.add(d.de[i] === gana ? "gana" : "pierde"); });
    pintarGente();
    return brindis(p, [[pierde, 1, "Te quedaste en blanco."]], 5500);
  }
  await andar(2600);
  const votan = conectados().filter((j) => !d.de.includes(j));
  const r = await pedir(votan, () => ({ k: "elige", pregunta: d.tema, ops: d.dicen.map((t, i) => ({ i, t })) }), { seg: 22, valida: (x) => entero(x, 0, 1) });
  const g = agrupar(r, 2), total = r.size, [x, y] = g.map((v) => v.length);
  await suspenso(1100);
  lados.forEach((l, i) => {
    const pct = total ? Math.round((g[i].length / total) * 100) : 50;
    l.append(caritas(g[i]), crear("strong", `${pct} %`), crear("small", d.de[i].nombre, "autor"));
    l.classList.add(g[i].length > g[1 - i].length ? "gana" : "pierde");
    sumar(p, d.de[i], pct + (pct === 100 && total > 1 ? 50 : 0));
  });
  const paliza = total > 1 && (!x || !y);
  if (paliza) e.append(crear("div", "¡Paliza!", "sello"));
  efecto("si"); pintarGente();
  await brindis(p, x === y ? [[a, 1, "Empataron."], [b, 1, "Empataron."]] : [[x > y ? b : a, paliza ? 2 : 1, paliza ? "Te dieron paliza." : "Perdiste este pique."]], 5500);
}

/* ---------- Puro cuento ---------- */
async function cuento(p) {
  const rondas = 4, temas = frases("cuentos", CUENTOS, rondas);
  for (let k = 0; k < rondas; k++) {
    const [frase_, verdad, igual, casa] = temas[k], gente = aqui(p), vale = k === rondas - 1 ? 2 : 1, ciertas = [verdad, ...igual].map(llano);
    if (gente.length < 2) return;
    const enBlanco = frase_.replace("___", "________");
    escena("e-escriben", ronda(k + 1, rondas), cabe("h1", enBlanco, "tema"), crear("p", vale > 1 ? "Inventen una mentira que suene a verdad. Vale doble." : "Inventen una mentira que suene a verdad.", "nota-esc"));
    decir(frase_);
    const r = await pedir(gente, () => ({ k: "texto", pregunta: enBlanco, max: 32, boton: "Enviar mentira", nota: "Escribe solo lo que va en el espacio. Los demás tienen que creerte." }), {
      seg: 60, valida: (x) => { const t = limpio(x, 32).replace(/[.!]+$/, ""); return !llano(t) ? undefined : ciertas.includes(llano(t)) ? { error: "¡Esa es la verdad! Escribe una mentira." } : t; },
    });
    // Si dos inventan lo mismo, comparten la mentira
    const ops = [{ t: verdad, cierta: true, de: [] }];
    r.forEach((t, id) => { const j = gente.find((o) => o.id === id), ya = ops.find((o) => llano(o.t) === llano(t)); if (ya) ya.de.push(j); else ops.push({ t, de: [j] }); });
    casa.filter((t) => !ops.some((o) => llano(o.t) === llano(t))).slice(0, Math.max(1, 4 - ops.length)).forEach((t) => { if (ops.length < 9) ops.push({ t, de: [] }); });
    await adivinar(p, revolver(ops), { titulo: enBlanco, pregunta: "¿Cuál es la verdad?", vale, votan: conectados() });
    if (k < rondas - 1) await marcadorFiesta(p);
  }
}
// Todos buscan la verdad entre las mentiras. La usan «Puro cuento» y «Garabato»
async function adivinar(p, ops, { titulo, pregunta, vale = 1, votan, arte, alAcertar, siNadie }) {
  const lista_ = crear("div", null, `opciones-tele n${ops.length}`), cajas = ops.map((o, i) => { const c = tarjeta(o.t); c.style.setProperty("--i", i); return c; });
  lista_.append(...cajas);
  const e = escena(`e-adivina${arte ? " con-arte" : ""}`, arte ? [arte, cabe("h2", titulo, "tema")] : cabe("h2", titulo, "tema"), lista_);
  await andar(1500);
  const r = await pedir(votan, (j) => ({ k: "elige", pregunta, ops: ops.map((o, i) => ({ i, t: o.t })).filter((o) => !ops[o.i].de.includes(j)) }), { seg: 35, valida: (x, j) => (ops[x] && !ops[x].de.includes(j) ? entero(x, 0, ops.length - 1) : undefined) });
  const g = agrupar(r, ops.length), toman_ = [];
  const v = ops.findIndex((o) => o.cierta);
  // Con muchas opciones se van las que nadie votó, para leer mejor. Si nadie votó la verdad quedan todas: si no, se delataría
  if (ops.length > 6 && g[v].length) {
    cajas.forEach((c, i) => { if (!g[i].length) c.remove(); });
    lista_.className = `opciones-tele n${lista_.children.length}`;
    caber(e);
  }
  // Primero caen las mentiras que engañaron a alguien
  for (let i = 0; i < ops.length; i++) {
    if (ops[i].cierta || !g[i].length) continue;
    cajas[i].classList.add("mira");
    cajas[i].append(caritas(g[i], "duda"));
    caber(e);
    await suspenso(1300);
    cajas[i].classList.replace("mira", "mentira");
    cajas[i].append(crear("small", ops[i].de.length ? `Mentira de ${lista(ops[i].de.map((j) => j.nombre))}` : "Mentira de la casa", "autor"));
    efecto("no");
    ops[i].de.forEach((j) => sumar(p, j, g[i].length * 50 * vale));
    g[i].forEach((j) => toman_.push([j, 1, ops[i].de.length ? `Le creíste a ${lista(ops[i].de.map((o) => o.nombre))}.` : "Le creíste a la casa."]));
    pintarGente(); caber(e);
    await andar(1900);
  }
  cajas.forEach((c, i) => { if (i !== v && !g[i].length) c.classList.add("sobra"); });
  await suspenso(1000);
  cajas[v].classList.add("verdad");
  if (g[v].length) cajas[v].append(caritas(g[v], "risa"));
  cajas[v].append(crear("small", "La verdad", "autor"));
  caber(e); efecto("si");
  g[v].forEach((j) => { sumar(p, j, 100 * vale); alAcertar?.(j); });
  if (!g[v].length && siNadie) toman_.push(siNadie);
  pintarGente();
  decir(`La verdad es: ${ops[v].t}.`);
  await andar(1800);
  await brindis(p, toman_, 5000);
}

/* ---------- Garabato ---------- */
// Un dibujo llega como trazos: { c: color, p: [x, y, x, y…] } en un cuadro de 400
const TINTAS = ["#2a0d12", "#e0402f", "#2846c8", "#2f8f5b", "#f3a51d"];
function limpiarDibujo(d) {
  if (!Array.isArray(d)) return undefined;
  let van = 0;
  const trazos = d.slice(0, 300).map((t) => ({ c: TINTAS[t?.c] ? t.c : 0, p: Array.isArray(t?.p) ? t.p.filter((n) => Number.isInteger(n) && n >= 0 && n <= 400) : [] })).filter((t) => t.p.length >= 2 && t.p.length % 2 === 0 && (van += t.p.length) < 9000);
  return trazos.length ? trazos : undefined;
}
function cuadro(trazos, animar) {
  const c = crear("div", null, "hoja-dibujo"), svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 400 400");
  let antes = 0;
  const total = trazos.reduce((s, t) => s + t.p.length, 0);
  trazos.forEach(({ c: color, p: q }) => {
    const l = document.createElementNS(SVGNS, "path");
    let d = `M${q[0]} ${q[1]}`;
    for (let i = 2; i < q.length - 2; i += 2) d += `Q${q[i]} ${q[i + 1]} ${(q[i] + q[i + 2]) / 2} ${(q[i + 1] + q[i + 3]) / 2}`;
    d += q.length > 2 ? `L${q.at(-2)} ${q.at(-1)}` : "l.1 0";
    l.setAttribute("d", d); l.setAttribute("stroke", TINTAS[color]);
    if (animar && !quieto) { l.setAttribute("pathLength", "1"); l.classList.add("se-dibuja"); l.style.animationDuration = `${Math.max(0.08, (q.length / total) * 3)}s`; l.style.animationDelay = `${(antes / total) * 3}s`; antes += q.length; }
    svg.append(l);
  });
  c.append(svg);
  return c;
}
async function garabato(p) {
  const gente = aqui(p), temas = frases("garabatos", GARABATOS, gente.length + 6), sobras = temas.splice(gente.length), suyo = new Map(gente.map((j, i) => [j.id, temas[i]]));
  escena("e-escriben", crear("h1", "A dibujar"), crear("p", "Cada uno tiene algo distinto. No se lo digan a nadie.", "nota-esc"));
  const r = await pedir(gente, (j) => ({ k: "dibuja", pregunta: suyo.get(j.id) }), { seg: 100, valida: limpiarDibujo, espera: "Ahora a mostrar las obras de arte." });
  const obras = revolver(gente.filter((j) => r.has(j.id))), flojos = gente.filter((j) => !r.has(j.id)), salen = obras.slice(0, 6);
  if (flojos.length) { escena("e-escriben", crear("h1", "Hojas en blanco")); await brindis(p, flojos.map((j) => [j, 1, "No dibujaste nada."]), 4000); }
  for (const [k, j] of salen.entries()) {
    if (!tele.gente.includes(j)) continue;
    const arte = cuadro(r.get(j.id), true), tema_ = suyo.get(j.id), otros = conectados().filter((o) => o !== j);
    escena("e-obra", crear("p", `Obra ${k + 1} de ${salen.length}`, "va-ronda"), arte, crear("h2", `¿Qué dibujó ${j.nombre}?`));
    const t = await pedir(otros, () => ({ k: "texto", pregunta: `¿Qué dibujó ${j.nombre}?`, max: 40, boton: "Enviar", nota: "Escribe un título que engañe a los demás." }), {
      seg: 40, valida: (x) => { const s = limpio(x, 40).replace(/[.!]+$/, ""); return !llano(s) ? undefined : llano(s) === llano(tema_) ? { error: "¡Es justo eso! Escribe otra cosa para engañar." } : s; },
    });
    const ops = [{ t: tema_, cierta: true, de: [] }];
    t.forEach((s, id) => { const o = tele.gente.find((x) => x.id === id), ya = ops.find((x) => llano(x.t) === llano(s)); if (!o) return; if (ya) ya.de.push(o); else ops.push({ t: s, de: [o] }); });
    while (ops.length < 4 && sobras.length) ops.push({ t: sobras.pop(), de: [] });
    await adivinar(p, revolver(ops), { titulo: `La obra de ${j.nombre}`, pregunta: "¿Cuál es el título de verdad?", votan: otros.filter((o) => tele.gente.includes(o)), arte: cuadro(r.get(j.id)), alAcertar: () => sumar(p, j, 50), siNadie: [j, 2, "Nadie entendió tu dibujo."] });
  }
  if (obras.length > 1) {
    const muro = crear("div", null, "museo");
    muro.append(...obras.map((j, i) => { const f = crear("figure"), c = crear("figcaption"); f.style.setProperty("--i", i); c.append(crear("b", j.nombre), crear("span", suyo.get(j.id))); f.append(cuadro(r.get(j.id)), c); return f; }));
    escena(`e-museo n${obras.length}`, crear("h1", "El museo de esta noche"), muro);
    await andar(8000);
  }
}

/* ---------- ¿Quién es más…? ---------- */
const opsGente = (gente) => gente.map((j, i) => ({ i, t: j.nombre, m: j.muneco }));
async function quienes(p) {
  const rondas = 6, temas = frases("quienes", QUIENES, rondas);
  for (let k = 0; k < rondas; k++) {
    const gente = aqui(p);
    if (gente.length < 2) return;
    const fila = crear("div", null, "fila-gente"), titulo = `¿Quién ${temas[k]}?`;
    fila.append(...gente.map((j) => persona(j)));
    const e = escena("e-votan", ronda(k + 1, rondas), cabe("h1", titulo, "tema"), fila);
    decir(titulo);
    const r = await pedir(conectados(), () => ({ k: "elige", pregunta: titulo, ops: opsGente(gente) }), { seg: 25, valida: (x) => entero(x, 0, gente.length - 1), espera: "Nadie va a saber por quién votaste." });
    const g = agrupar(r, gente.length), alto = Math.max(...g.map((v) => v.length)), top = alto ? gente.filter((_, i) => g[i].length === alto) : [];
    await suspenso();
    [...fila.children].forEach((f, i) => {
      const votos = crear("strong", g[i].length ? plural(g[i].length, "voto") : "");
      f.classList.add(top.includes(gente[i]) ? "gana" : "pierde");
      f.firstElementChild.replaceWith(muneco(gente[i].muneco, top.includes(gente[i]) ? "susto" : "risa"));
      f.append(votos);
    });
    g.forEach((v, i) => { if (top.includes(gente[i])) v.forEach((j) => sumar(p, j, Math.round(100 / top.length))); });
    efecto("si"); pintarGente(); caber(e);
    const golpe = alto > 2 && alto > r.size * 0.7;
    await brindis(p, top.map((j) => [j, golpe ? 2 : 1, golpe ? "Casi todos votaron por ti." : "Tienes la mayoría de votos."]), 5500);
  }
}

/* ---------- El colado ---------- */
async function colado(p) {
  const rondas = 3, temas = frases("colados", COLADOS, rondas), yaFue = [];
  for (let k = 0; k < rondas; k++) {
    const gente = aqui(p).filter((j) => j.en);
    if (gente.length < 3) return;
    const [tipo, real, otra] = temas[k], libres = gente.filter((j) => !yaFue.includes(j)), malo = azar(libres.length ? libres : gente);
    yaFue.push(malo);
    escena("e-escriben", ronda(k + 1, rondas), crear("h1", "Contesten sin mostrar"), crear("p", "Todos tienen la misma pregunta, menos una persona. Ni ella lo sabe.", "nota-esc"));
    const r = await pedir(gente, (j) => {
      const q = j === malo ? otra : real;
      return tipo === "p" ? { k: "elige", pregunta: q, ops: opsGente(gente) } : { k: "texto", pregunta: q, max: tipo === "n" ? 4 : 24, numero: tipo === "n", boton: "Enviar", nota: tipo === "n" ? "Solo un número." : "Una o dos palabras." };
    }, { seg: 40, valida: (x) => (tipo === "p" ? entero(x, 0, gente.length - 1) : tipo === "n" ? (/^\d{1,4}$/.test(String(x).trim()) ? String(+x) : { error: "Escribe solo un número." }) : limpio(x, 24) || undefined) });
    const dijo = (j) => (r.has(j.id) ? (tipo === "p" ? gente[r.get(j.id)].nombre : r.get(j.id)) : "no contestó");
    const fila = crear("div", null, "respuestas-tele");
    fila.append(...gente.map((j, i) => { const f = persona(j), t = crear("span", null, "dijo"); t.append(cabe("em", dijo(j))); f.style.setProperty("--i", i); f.append(t); return f; }));
    const e = escena(`e-colado n${gente.length}`, crear("p", "La pregunta era", "va-ronda"), cabe("h1", real, "tema"), fila);
    decir(`La pregunta era: ${real} ¿Quién tenía otra?`);
    e.append(crear("p", "Discutan en voz alta y voten en el celular: ¿quién tenía otra pregunta?", "nota-esc")); caber(e);
    await andar(3500);
    const v = await pedir(gente, (j) => ({ k: "elige", pregunta: "¿Quién tenía otra pregunta?", nota: `La de todos era: ${real}`, ops: opsGente(gente).filter((o) => gente[o.i] !== j) }), { seg: 75, valida: (x, j) => (gente[x] && gente[x] !== j ? x : undefined) });
    const g = agrupar(v, gente.length), im = gente.indexOf(malo), alto = Math.max(...g.map((a) => a.length)), pillado = g[im].length === alto && g.filter((a) => a.length === alto).length === 1 && alto > 0;
    await suspenso(2000);
    [...fila.children].forEach((f, i) => { f.classList.add(i === im ? "gana" : "pierde"); if (g[i].length) f.append(crear("strong", plural(g[i].length, "voto"))); if (i === im) f.firstElementChild.replaceWith(muneco(malo.muneco, pillado ? "susto" : "picaro")); });
    e.querySelector(".nota-esc").replaceWith(cabe("p", `Era ${malo.nombre}. Su pregunta: ${otra}`, "destape"));
    g[im].forEach((j) => sumar(p, j, 100));
    if (!pillado) sumar(p, malo, 200);
    efecto(pillado ? "si" : "no"); pintarGente(); caber(e);
    decir(`Era ${malo.nombre}. Su pregunta era: ${otra}`);
    await andar(3000);
    await brindis(p, pillado ? [[malo, 2, "Te pillaron."]] : gente.filter((j) => j !== malo).map((j) => [j, 1, `${malo.nombre} se les coló.`]), 6000);
    if (k < rondas - 1) await marcadorFiesta(p);
  }
}

/* ---------- Rapidito ---------- */
async function rapidito(p) {
  const rondas = 8, temas = frases("trivias", TRIVIAS, rondas);
  for (let k = 0; k < rondas; k++) {
    const [q, buena, ...malas] = temas[k], ops = revolver([buena, ...malas]), bien = ops.indexOf(buena), vale = k === rondas - 1 ? 2 : 1;
    const caja = crear("div", null, "opciones-tele n4 colores"), cajas = ops.map((t, i) => { const c = tarjeta(t); c.style.setProperty("--i", i); return c; });
    caja.append(...cajas);
    const e = escena("e-adivina e-trivia", ronda(k + 1, rondas), cabe("h1", q, "tema"), caja);
    decir(q);
    aTodos(mirar("Atención", q, "duda"));
    await andar(2600);
    // El tiempo se mide en cada celular, para que una conexión lenta no le quite puntos a nadie
    const r = await pedir(conectados(), () => ({ k: "elige", pregunta: q, colores: true, mide: true, ops: ops.map((t, i) => ({ i, t })) }), { seg: 14, valida: (x) => (entero(x?.x, 0, 3) === undefined ? undefined : { x: x.x, ms: Math.max(300, Math.min(30000, +x.ms || 30000)) }) });
    const votos = new Map([...r].map(([id, v]) => [id, v.x])), g = agrupar(votos, 4);
    await suspenso(900);
    cajas.forEach((c, i) => { c.classList.add(i === bien ? "verdad" : "sobra"); if (g[i].length) c.append(caritas(g[i], i === bien ? "risa" : "triste")); });
    const seg = (j) => r.get(j.id).ms, listos = g[bien].sort((a, b) => seg(a) - seg(b));
    listos.forEach((j) => sumar(p, j, Math.round(100 + Math.max(0, 100 - seg(j) / 100)) * vale));
    if (listos[0]) e.append(crear("p", `Primero ${listos[0].nombre}, en ${(seg(listos[0]) / 1000).toFixed(1).replace(".", ",")} segundos`, "nota-esc"));
    efecto(listos.length ? "si" : "no"); pintarGente(); caber(e);
    const fallan = aqui(p).filter((j) => j.en && !g[bien].includes(j));
    await brindis(p, listos.length ? fallan.map((j) => [j, 1, votos.has(j.id) ? "Esa no era." : "Se te acabó el tiempo."]) : [], 4200);
  }
}

/* ---------- Secreto a voces ---------- */
async function voces(p) {
  const rondas = 6, temas = frases("voces", SECRETOS_VOCES, rondas);
  for (let k = 0; k < rondas; k++) {
    const gente = aqui(p).filter((j) => j.en), n = gente.length;
    if (n < 3) return;
    const e = escena("e-voces", ronda(k + 1, rondas), cabe("h1", `«${temas[k]}»`, "tema"), crear("p", "Contesten la verdad. Aquí solo se ve cuántos dijeron que sí.", "nota-esc"));
    decir(temas[k]);
    const r = await pedir(gente, () => ({ k: "serie", partes: [
      { k: "elige", pregunta: `«${temas[k]}»`, nota: "Nadie más verá tu respuesta.", ops: [{ i: 1, t: "Sí", c: "si" }, { i: 0, t: "No", c: "no" }] },
      { k: "cuantos", pregunta: "¿Cuántos dijeron que sí, contándote?", max: n, boton: "Enviar" }] }), { seg: 35, valida: (x) => (Array.isArray(x) && [0, 1].includes(x[0]) ? [x[0], entero(x[1], 0, n) ?? 0] : undefined) });
    if (!r.size) continue;
    const si = [...r.values()].filter(([s]) => s).length, falla = (j) => Math.abs(r.get(j.id)[1] - si), dicen = gente.filter((j) => r.has(j.id));
    const cifra = crear("div", "0", "cifra-grande"), puntos = crear("div", null, "vasos-si");
    e.querySelector(".nota-esc").replaceWith(cifra, puntos);
    puntos.append(...dicen.map(() => dibujito("vaso")));
    caber(e);
    await suspenso(700);
    for (let i = 1; i <= si; i++) { cifra.textContent = i; puntos.children[i - 1].classList.add("lleno"); repetir(cifra, "t-cae"); pitar(300 + i * 60, 0.1, 0, 0.12, "triangle"); await andar(520); }
    e.append(crear("p", si === 0 ? `Nadie, de ${r.size}. O eso dicen.` : si === r.size ? "¡Todos dijeron que sí!" : `${si === 1 ? "Una persona dijo" : `${si} personas dijeron`} que sí, de ${r.size}.`, "nota-esc"));
    dicen.forEach((j) => sumar(p, j, [100, 40][falla(j)] || 0));
    const peor = Math.max(...dicen.map(falla)), lejos = peor ? dicen.filter((j) => falla(j) === peor) : [];
    efecto("si"); pintarGente(); caber(e);
    await andar(1500);
    await brindis(p, lejos.length === dicen.length ? [] : lejos.map((j) => [j, 1, `Dijiste ${r.get(j.id)[1]} y eran ${si}.`]), 5000);
  }
}

/* ---------- ¿Me conoces? ---------- */
async function conoces(p) {
  const base = revolver(aqui(p)), turnos = (base.length < 4 ? [...base, ...revolver(base)] : base).slice(0, 7), temas = frases("gustos", GUSTOS, turnos.length);
  for (let k = 0; k < turnos.length; k++) {
    const j = turnos[k], otros = conectados().filter((o) => o !== j);
    if (!tele.gente.includes(j) || !j.en || !otros.length) continue;
    const [q, ...ops] = temas[k].map((t) => t.replaceAll("{}", j.nombre));
    const caja = crear("div", null, "opciones-tele n4"), cajas = ops.map((t, i) => { const c = tarjeta(t); c.style.setProperty("--i", i); return c; });
    caja.append(...cajas);
    const quien = persona(j, "picaro"), e = escena("e-adivina e-conoces", ronda(k + 1, turnos.length), quien, cabe("h1", q, "tema"), caja);
    decir(q);
    const r = await pedir([j, ...otros], (o) => (o === j ? { k: "elige", pregunta: q, nota: "Se trata de ti. Contesta la verdad.", ops: ops.map((t, i) => ({ i, t })) } : { k: "elige", pregunta: q, nota: `Adivina qué va a contestar ${j.nombre}.`, ops: ops.map((t, i) => ({ i, t })) }), { seg: 30, valida: (x) => entero(x, 0, 3) });
    if (!r.has(j.id)) { await brindis(p, [[j, 1, "No contestaste."]], 3500); continue; }
    const bien = r.get(j.id);
    r.delete(j.id);
    const g = agrupar(r, 4);
    await suspenso();
    cajas.forEach((c, i) => { c.classList.add(i === bien ? "verdad" : "sobra"); if (g[i].length) c.append(caritas(g[i], i === bien ? "risa" : "triste")); });
    g[bien].forEach((o) => { sumar(p, o, 100); sumar(p, j, 50); });
    efecto(g[bien].length ? "si" : "no"); pintarGente(); caber(e);
    await brindis(p, g[bien].length ? otros.filter((o) => p.gente.includes(o) && !g[bien].includes(o)).map((o) => [o, 1, `No conoces a ${j.nombre}.`]) : [[j, 2, "Aquí nadie te conoce."]], 5500);
  }
}

/* ---------- Manos rápidas ---------- */
// Cada reto se hace dentro del celular, así la conexión no cuenta. nota: lo que midió el celular
const seg1 = (ms) => `${(ms / 1000).toFixed(2).replace(".", ",")} s`;
const RETOS = {
  toques: { nombre: "Metralleta", texto: "Toca lo más rápido que puedas durante 7 segundos.", mas: true, dice: (n) => plural(n, "toque"), tope: 200 },
  siete: { nombre: "Siete segundos", texto: "Para el reloj cuando creas que van 7 segundos. No lo vas a ver.", dice: (n) => `a ${seg1(n)}`, tope: 20000 },
  reflejo: { nombre: "Verde y ya", texto: "Toca apenas la pantalla se ponga verde. Si te adelantas, pierdes.", dice: (n) => (n >= 9000 ? "se adelantó" : seg1(n)), tope: 9000 },
  tinta: { nombre: "La tinta engaña", texto: "Toca el color de la tinta, no lo que dice la palabra. Son 8.", dice: seg1, tope: 60000 },
  orden: { nombre: "Del 1 al 12", texto: "Toca los números en orden, del 1 al 12.", dice: seg1, tope: 60000 },
  contar: { nombre: "Ojo de cantinero", texto: "Vas a ver botellas un momento. Di cuántas eran.", dice: (n) => (n ? `falló por ${n}` : "exacto"), tope: 99 },
};
async function manos(p) {
  const orden = revolver(Object.keys(RETOS)).slice(0, 5);
  for (let k = 0; k < orden.length; k++) {
    const id = orden[k], t = RETOS[id], gente = aqui(p).filter((j) => j.en);
    if (gente.length < 2) return;
    escena("e-reto", ronda(k + 1, orden.length), crear("h1", t.nombre), cabe("p", t.texto, "tema"));
    aTodos(mirar(t.nombre, t.texto, "bravo"));
    decir(`${t.nombre}. ${t.texto}`);
    await andar(4800);
    const datos = id === "contar" ? { n: 7 + Math.floor(Math.random() * 9) } : {};
    const r = await pedir(gente, () => ({ k: "reto", id, texto: t.texto, ...datos }), { seg: 34, valida: (x) => (Number.isFinite(x) && x >= 0 ? Math.min(Math.round(x), t.tope) : undefined), espera: "Mira la pantalla a ver cómo quedaste." });
    const nota = (j) => (!r.has(j.id) ? null : r.get(j.id)), van = [...gente].sort((a, b) => (nota(a) === null) - (nota(b) === null) || (t.mas ? nota(b) - nota(a) : nota(a) - nota(b)));
    const puesto = (j) => van.findIndex((o) => nota(o) === nota(j)), PAGA = [100, 70, 50, 30, 20];
    const barras = crear("div", null, "barras retos");
    barras.append(...van.map((j, i) => { const f = persona(j, puesto(j) === 0 ? "risa" : i === van.length - 1 ? "triste" : "feliz"); f.style.setProperty("--i", van.length - 1 - i); f.append(crear("strong", nota(j) === null ? "no jugó" : t.dice(nota(j)))); if (!puesto(j)) f.classList.add("gana"); return f; }));
    await suspenso(900);
    escena("e-barras", crear("h1", `${van.filter((j) => !puesto(j)).length > 1 ? "Empate en" : `${van[0].nombre} gana`} ${t.nombre}`), barras);
    van.forEach((j) => { if (nota(j) !== null) sumar(p, j, (PAGA[puesto(j)] || 10) * (k === orden.length - 1 ? 2 : 1)); });
    efecto("si"); pintarGente();
    const ultimo = nota(van.at(-1)), pierden = van.filter((j) => nota(j) === ultimo);
    await andar(1500);
    await brindis(p, pierden.length === van.length ? [] : pierden.map((j) => [j, 1, `Quedaste de último en ${t.nombre}.`]), 5000);
  }
}

/* ---------- La cartelera ---------- */
const FIESTA = {
  pique: { nombre: "Pique", color: "#d9452f", dibujo: "microfono", min: 3, jugar: pique, que: "Escribe la respuesta más chistosa y que voten por ti.",
    pasos: ["Cada uno termina dos frases en su celular.", "Las respuestas se enfrentan de a dos y los demás votan.", "Quien pierde el pique toma. Si nadie vota por ti, tomas doble."] },
  cuento: { nombre: "Puro cuento", color: "#f0a72c", dibujo: "mentiras", min: 2, jugar: cuento, que: "Inventa una mentira que parezca verdad.",
    pasos: ["Sale un dato real y rarísimo, con un hueco.", "Cada uno escribe una mentira para llenarlo.", "Busquen la verdad entre las mentiras. Quien se crea una, toma."] },
  garabato: { nombre: "Garabato", color: "#5fb0c9", dibujo: "lapiz", min: 3, jugar: garabato, que: "Dibuja una locura y que adivinen qué es.",
    pasos: ["Cada uno dibuja algo distinto en su celular.", "Los demás inventan un título falso para cada dibujo.", "Hay que encontrar el título de verdad. Quien caiga, toma."] },
  quienes: { nombre: "¿Quién es más…?", color: "#a3106f", dibujo: "corona", min: 3, jugar: quienes, que: "Voten en secreto por alguien de la sala.",
    pasos: ["Sale una pregunta sobre ustedes.", "Cada uno vota en secreto por una persona.", "Quien tenga más votos toma. Votar con la mayoría da puntos."] },
  colado: { nombre: "El colado", color: "#5a3d9a", dibujo: "duende", min: 3, jugar: colado, que: "Una persona recibió otra pregunta. Pillen quién.",
    pasos: ["Todos contestan la misma pregunta, menos una persona.", "Se ven las respuestas y se discute en voz alta.", "Si pillan al colado, toma 2. Si no, toman los demás."] },
  rapidito: { nombre: "Rapidito", color: "#ffd23f", dibujo: "reloj", min: 2, jugar: rapidito, que: "Ocho preguntas. Gana quien sepa y corra.",
    pasos: ["Sale una pregunta con cuatro respuestas.", "Entre más rápido aciertes, más puntos.", "Quien falle toma 1. La última vale doble."] },
  voces: { nombre: "Secreto a voces", color: "#18735a", dibujo: "globo", min: 3, jugar: voces, que: "Confiesa sin que nadie sepa que fuiste tú.",
    pasos: ["Contesta sí o no, con la verdad. Es anónimo.", "Adivina cuántos dijeron que sí.", "Quien quede más lejos toma 1."] },
  conoces: { nombre: "¿Me conoces?", color: "#ff7a8f", dibujo: "corazon", min: 2, jugar: conoces, que: "Adivina qué va a contestar cada persona.",
    pasos: ["La pregunta es sobre una persona de la sala.", "Ella contesta y los demás adivinan qué dijo.", "Quien falle toma 1. Si nadie acierta, ella toma 2."] },
  manos: { nombre: "Manos rápidas", color: "#6fbf4a", dibujo: "telefono", min: 2, jugar: manos, que: "Cinco retos de pulso, ojo y velocidad.",
    pasos: ["Todos hacen el mismo reto en su celular, al tiempo.", "Son cinco y duran segundos.", "El último de cada uno toma 1."] },
  ruleta: { nombre: "La ruleta", color: "#c92a1c", dibujo: "ruleta", min: 2, motor: true, que: "Gira, di las palabras a tiempo y saca una carta." },
  mazo: { nombre: "Al mazo", color: "#12613c", dibujo: "naipes", min: 2, motor: true, que: "Ves tres cartas, las lees y usas la que quieras." },
  tres: { nombre: "Tres tapadas", color: "#4a62d8", dibujo: "voltear", min: 2, motor: true, que: "Destapa una carta a ciegas y cúmplela." },
  mano: { nombre: "Mano secreta", color: "#7a2f8f", dibujo: "ojo", min: 2, motor: true, que: "Tus cartas solo salen en tu celular. Úsalas o mándalas." },
  reyes: { nombre: "Copa del rey", color: "#b5771a", dibujo: "corona", min: 2, motor: true, que: "Cada número tiene su regla. Ojo con el cuarto rey." },
  camino: { nombre: "El camino", color: "#2f7d8c", dibujo: "dado", min: 2, motor: true, que: "Tira el dado y avanza por un tablero de sorpresas." },
  bus: { nombre: "El bus", color: "#d0701e", dibujo: "botella", min: 2, motor: true, que: "Adivina cuatro cartas para bajarte." },
  torneo: { nombre: "Torneo", color: "#a51d2d", dibujo: "campana", min: 2, motor: true, que: "Duelos de a dos hasta que quede una persona." },
};
