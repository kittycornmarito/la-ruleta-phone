// Los juegos nuevos en un solo celular, pasándolo de mano en mano. Salen en las cartas y en los minijuegos.
// Si hay varios celulares conectados, la misma carta abre la versión de todos al tiempo (A_FIESTA, abajo)

// Las mismas pantallas del celular con mando (VISTAS), metidas en la ventana del juego
function enApp(caja, vista, al) {
  const v = crear("div", null, `vm en-app vm-${vista.k}`);
  VISTAS[vista.k](v, vista, al);
  caja.replaceChildren(v);
  $("hojaJuego").scrollTop = 0;
}
// «Dale el celular a…»: nadie ve lo de los demás
const pasar = (caja, a, fn, nota = "Que nadie más mire.") => { caja.replaceChildren(...[caraDe(a, "risa")].filter(Boolean), aviso2(`Dale el celular a ${a}`), crear("p", nota), amarillo(`Soy ${a}`, fn)); $("hojaJuego").scrollTop = 0; };
const papelito = (...textos) => { const p = crear("div", null, "papelito"); p.append(...textos.filter(Boolean).map((t, i) => crear(i ? "p" : "h3", t))); return p; };
const dosBotones = (si, no, alSi, alNo) => { const d = crear("div", null, "respuestas"); d.append(boton(no, "no", alNo), boton(si, "si", alSi)); return d; };
function resultado(caja, titulo, texto, sigue, ...extra) {
  caja.replaceChildren(aviso2(titulo), ...extra, crear("p", texto), ...sigue);
  repetir(caja.firstElementChild, "t-asoma"); vibrar(40);
}
// El tono sale de la partida. Si alguien juega sin picante, o es una partida normal, salen las tranquilas
const nivelSuelto = () => (tele || mando || !TOPES[estado.modo] || estado.jugadores.some((j) => j.tranqui) ? 0 : estado.modo === "muycaliente" ? 3 : 2);
const yaSalieron = new Map();
function sueltas(todas, n = 1, nivel = nivelSuelto()) {
  const vistas = yaSalieron.get(todas) || yaSalieron.set(todas, new Set()).get(todas), sirven = todas.filter((x) => (nivel ? grado(x) > 0 && grado(x) <= nivel : !grado(x)));
  let hay = sirven.filter((x) => !vistas.has(x));
  if (hay.length < n) { sirven.forEach((x) => vistas.delete(x)); hay = sirven; }
  const van = revolver(hay).slice(0, n);
  van.forEach((x) => vistas.add(x));
  return van.map(sinMarca);
}

Object.assign(APPS, {
  // Uno le pone el pero, los demás votan con el pulgar
  dilema(caja, orden, otra) {
    const turno = (k) => {
      const quien = orden[k], tema = sueltas(DILEMAS)[0].replace("___", "").trim(), votan = orden.length - 1;
      pasar(caja, quien, () => enApp(caja, { k: "texto", pregunta: `${tema}…`, max: 60, boton: "Listo", nota: "Ponle un pero que parta al grupo en dos." }, (t) => {
        const frase_ = `${tema} ${t.replace(/^(\.\.\.|…|pero )/i, "")}`, cuantos = crear("div", null, "teclas");
        cuantos.append(...rango(0, votan).map((n) => boton(String(n), "", () => {
          const no = votan - n, parejo = Math.abs(n - no) <= 1, sigue = [...(k + 1 < orden.length ? [amarillo(`Sigue ${orden[k + 1]}`, () => turno(k + 1))] : []), k + 1 < orden.length ? enlace("Jugar otra vez", otra) : amarillo("Jugar otra vez", otra)];
          if (parejo) return resultado(caja, "¡Partidos!", n === no ? "Toman todos menos quien la escribió: 1 trago." : `Toman los que dijeron ${n < no ? "que sí" : "que no"}: 1 trago.`, sigue, papelito(frase_));
          tomar(quien, n && no ? 1 : 2);
          resultado(caja, `${quien}: ${n && no ? "1 trago" : "2 tragos"}`, n && no ? "No quedó pareja." : "Todos dijeron lo mismo.", sigue, papelito(frase_));
        })));
        caja.replaceChildren(papelito(frase_), aviso2("¿La aceptan? A la de tres, pulgar arriba o abajo"), crear("p", `¿Cuántos pulgares arriba hubo? ${quien} no vota.`), cuantos);
      }), "Léele la frase al grupo cuando termines.");
    };
    turno(0);
  },

  // Una persona pone el veneno; las demás van tomando copas
  veneno(caja, orden, otra) {
    const [pone, ...toman] = orden;
    const mesa = (alTocar, vacias = new Set()) => { const m = crear("div", null, "copas"); m.append(...rango(0, 5).map((i) => { const b = crear("button"); b.type = "button"; b.append(dibujito("coctel"), crear("span", `Copa ${i + 1}`)); b.disabled = vacias.has(i); b.onclick = () => alTocar(i, b); return b; })); return m; };
    pasar(caja, pone, () => {
      caja.replaceChildren(aviso2("¿Dónde pones el veneno?"), crear("p", "Toca una copa. Nadie más puede ver."), mesa((malo) => {
        const vacias = new Set();
        const va = () => {
          const quien = toman[vacias.size % toman.length], planta = toman.length === 1 && vacias.size > 1;
          caja.replaceChildren(aviso2(`${quien}, escoge una copa`), crear("p", planta ? `Si paras ya, ${pone} toma 1. Si llegas a la última, toma 3.` : `Quedan ${6 - vacias.size} y una tiene veneno. ${pone}, cara seria.`), mesa((i, b) => {
            [...caja.querySelectorAll(".copas button")].forEach((x) => { x.disabled = true; });
            b.classList.add("tocada"); pitar(300, 0.1); vibrar(20);
            espera(() => {
              if (i === malo) { b.classList.add("mala"); pitar(110, 0.5, 0, 0.2, "sawtooth"); vibrar([200, 60, 200]); tomar(quien, 2); return espera(() => resultado(caja, `¡Veneno! ${quien}: 2 tragos`, `${pone} lo escondió en la copa ${malo + 1}.`, [amarillo("Jugar otra vez", otra)], dibujito("calavera")), 900); }
              vacias.add(i); b.classList.add("buena"); pitar(620, 0.12);
              if (vacias.size < 5) return espera(va, 700);
              const n = toman.length === 1 ? 3 : 2; tomar(pone, n);
              espera(() => resultado(caja, `Nadie cayó. ${pone}: ${n} tragos`, "La última copa era la del veneno.", [amarillo("Jugar otra vez", otra)]), 700);
            }, 650);
          }, vacias), ...(planta ? [enlace("Paro aquí", () => { tomar(pone, 1); resultado(caja, `${quien} se salvó`, `${pone} toma 1 trago. El veneno estaba en la copa ${malo + 1}.`, [amarillo("Jugar otra vez", otra)]); })] : []));
        };
        pasar(caja, toman[0], va, "Ahora sí pueden mirar todos.");
      }));
    });
  },

  // Los demás regalan palabras y una persona contesta con ellas
  prestado(caja, orden, otra) {
    const [quien, ...dan] = orden, van = dan.slice(0, 4), palabras = [], tema = sueltas(PRESTADAS)[0];
    const contestar_ = () => pasar(caja, quien, () => {
      const suyas = revolver([...new Set([...palabras, ...revolver(["empanada", "suegra", "guayabo", "gallina", "burro", "secreto", "nevera", "cumbia"])])].slice(0, 12));
      enApp(caja, { k: "arma", pregunta: tema, palabras: [...suyas, ...PEGANTE], propias: suyas.length, max: 10 }, (l) => {
        const dicho = l.map((i) => [...suyas, ...PEGANTE][i]).join(" ").replace(/^./, (c) => c.toUpperCase());
        caja.replaceChildren(papelito(tema, dicho), aviso2("Léela en voz alta. ¿Se rieron?"), dosBotones("Sí, se rieron", "Ni un poquito",
          () => { van.forEach((n) => tomar(n, 1)); resultado(caja, `${quien} se salva`, `${lista(van)}: 1 trago.`, [amarillo("Jugar otra vez", otra)], papelito(tema, dicho)); },
          () => { tomar(quien, 2); resultado(caja, `${quien}: 2 tragos`, "El público es exigente.", [amarillo("Jugar otra vez", otra)], papelito(tema, dicho)); }));
      });
    }, "Vas a contestar una pregunta con las palabras que te dieron.");
    const pedirle = (k) => pasar(caja, van[k], () => enApp(caja, { k: "texto", pregunta: "Escribe tres palabras raras", max: 40, boton: "Listo", nota: `Separadas por espacios. ${quien} tendrá que usarlas.` }, (t) => {
      palabras.push(...t.split(/[\s,.;]+/).filter(Boolean).slice(0, 3).map((w) => w.slice(0, 18)));
      k + 1 < van.length ? pedirle(k + 1) : contestar_();
    }), `Que ${quien} no mire.`);
    pedirle(0);
  },

  // Todos señalan quién sería quién
  papel(caja, orden, otra) {
    const [donde, ...todos] = sueltas(PAPELES)[0], roles = orden.length < 4 ? [todos[0], ...todos.slice(1, orden.length - 1), todos[3]] : todos, son = [];
    const uno = (k) => {
      if (k === roles.length) {
        const peor = son.at(-1), lista_ = crear("ul", null, "reparto");
        lista_.append(...son.map((n, i) => { const li = crear("li"), quien = crear("b", n), cara = caraDe(n, i === k - 1 ? "susto" : "risa"); if (cara) li.append(cara); li.append(crear("span", roles[i]), quien); return li; }));
        tomar(peor, 2); revelar([...lista_.children]);
        return resultado(caja, donde, `${peor} toma 2 por el último papel. ${son[0]} manda 1 trago.`, [amarillo("Jugar otra vez", otra)], lista_);
      }
      const quienes = crear("div", null, "quienes-app");
      quienes.append(...orden.filter((n) => !son.includes(n)).map((n) => { const b = boton(null, "", () => { son.push(n); pitar(520 + k * 60, 0.1); uno(k + 1); }), cara = caraDe(n); if (cara) b.append(cara); b.append(crear("span", n)); return b; }));
      caja.replaceChildren(crear("p", `${donde} · Papel ${k + 1} de ${roles.length}`, "num-escalon"), aviso2(roles[k]), crear("p", "A la de tres, señalen todos. Toca a quien tenga más dedos."), quienes);
      repetir(caja.children[1], "t-asoma");
    };
    caja.replaceChildren(aviso2(donde), crear("p", `Hay ${roles.length} papeles. El último es el peor.`), amarillo("Repartir papeles", () => uno(0)));
  },

  // Uno dibuja, otro escribe la frase sin haber visto el dibujo
  camiseta(caja, orden, otra) {
    const [pinta, escribe] = orden;
    pasar(caja, pinta, () => enApp(caja, { k: "dibuja", pregunta: `Idea: ${sueltas(IDEAS_DIBUJO)[0]}`, libre: true }, (arte) =>
      pasar(caja, escribe, () => enApp(caja, { k: "texto", pregunta: "Una frase para una camiseta", max: 36, boton: "Listo", nota: `No sabes qué dibujó ${pinta}. Por eso es bueno.` }, (lema) => {
        const ropa = camiseta({ arte, lema, tela: Math.floor(Math.random() * TELAS.length) });
        caja.replaceChildren(ropa, aviso2("¿El grupo se la pondría?"), dosBotones("Me la pongo", "Ni de pijama",
          () => resultado(caja, "¡Vendida!", `${pinta} y ${escribe} mandan 2 tragos cada uno.`, [amarillo("Jugar otra vez", otra)], ropa),
          () => { tomar(pinta, 1); tomar(escribe, 1); resultado(caja, "A la basura", `${pinta} y ${escribe} toman 1 trago.`, [amarillo("Jugar otra vez", otra)], ropa); }));
 melodia([523, 659, 784]);
      }), `Que ${escribe} no vea el dibujo.`)));
  },

  // A la respuesta de alguien le cambian la pregunta
  contexto(caja, orden, otra) {
    const [a, b] = orden, tema = sueltas(INOCENTES)[0];
    pasar(caja, a, () => enApp(caja, { k: "texto", pregunta: tema, max: 50, boton: "Listo", nota: "Contesta en serio, sin repetir la pregunta." }, (dice) =>
      pasar(caja, b, () => enApp(caja, { k: "texto", pregunta: `${a} contestó: «${dice}»`, max: 70, boton: "Listo", nota: `Invéntate una pregunta que deje mal a ${a}.` }, (t) => {
        const nueva = `¿${t.replace(/^[¿\s]+|[?\s]+$/g, "").replace(/^./, (c) => c.toUpperCase())}?`;
        const final = (malo) => { tomar(malo, 2); resultado(caja, `${malo}: 2 tragos`, `La pregunta de verdad era: ${tema}`, [amarillo("Jugar otra vez", otra)], papelito(nueva, `${a}: «${dice}»`)); };
        caja.replaceChildren(papelito(nueva, `${a}: «${dice}»`), aviso2("Léanlo en voz alta. ¿Quién quedó peor?"), dosBotones(a, b, () => final(a), () => final(b)));
      }), "Vas a cambiarle la pregunta.")), "Es una pregunta fácil.");
  },

  // Duelo de toques: quien pierda escoge entre prenda, verdad o pasar
  prenda(caja, orden, otra) {
    conQuien(caja, orden, (a, b) => {
      const van = [];
      const tocar = (quien) => pasar(caja, quien, () => cuentaAtras(caja, () => {
        let n = 0; const golpe = crear("button", null, "golpe-app"), cifra = crear("b", "0"); golpe.type = "button"; golpe.append(cifra, crear("span", "¡Toca!"));
        golpe.onpointerdown = (e) => { e.preventDefault(); cifra.textContent = ++n; };
        caja.replaceChildren(golpe);
        espera(() => { van.push(n); vibrar(120); van.length < 2 ? tocar(b) : fin(); }, 5000);
      }), "Tienes 5 segundos para tocar lo más rápido que puedas.");
      const fin = () => {
        if (van[0] === van[1]) { van.length = 0; return resultado(caja, "Empate", "Va otra vez.", [amarillo("Repetir", () => tocar(a))]); }
        const [gana, pierde] = van[0] > van[1] ? [a, b] : [b, a], sigue = [amarillo("Jugar otra vez", otra)], opciones = crear("div", null, "tres-opciones");
        opciones.append(
          boton("Prenda", "si", () => resultado(caja, `Una prenda menos, ${pierde}`, "La que quieras. Un zapato, un anillo o una gorra también valen.", sigue)),
          boton("Verdad", "", () => resultado(caja, sueltas(VERDADES, 1, nivelSuelto() || 1)[0], `Contesta ${pierde}. Si no quieres, no contestes: nadie toma.`, sigue)),
          boton("Paso", "no", () => resultado(caja, `${pierde} pasa`, "Y está perfecto. Nadie toma.", sigue)));
        resultado(caja, `${gana} gana, ${Math.max(...van)} a ${Math.min(...van)}`, `${pierde} escoge. ${gana} manda 1 trago.`, [opciones]);
      };
      tocar(a);
    });
  },
});

/* ---------- La misma carta, con cada uno en su celular ---------- */
const A_FIESTA = { dilema: "mitades", veneno: "ultimo", prestado: "prestadas", papel: "papeles", camiseta: "camisetas", contexto: "contexto", prenda: "prendas" };
// Solo si están todos los que juegan esta partida, para que nadie se quede mirando
const enTodos = (app) => !!tele && !!tele.motor && !!FIESTA[A_FIESTA[app]] && sePuede(A_FIESTA[app]) && tele.gente.every(presente);

// Una sola ronda de un juego de todos, a mitad de una partida de cartas. Al acabar, la partida sigue donde iba
async function relampago(id) {
  const g = FIESTA[id], gente = conectados(), p = tele.partida = { id, viva: true, rapido: true, gente, puntos: new Map(gente.map((j) => [j.id, 0])) };
  Object.assign(tele, { pausado: tele.motor, motor: null, en: "juego", app: null, ultimo: "" });
  cerrarHojas();
  document.body.classList.remove("con-motor");
  $("tele").dataset.en = "juego";
  tinte(g.color); musica("piensa");
  try {
    escena("e-presenta", dibujito(g.dibujo), crear("p", "Reto para todos", "va-ronda"), crear("h1", g.nombre), crear("p", g.que, "nota-esc"));
    melodia([392, 523, 659]); decir(`Reto para todos: ${g.nombre}. ${g.que}`);
    aTodos(mirar("Reto para todos", g.que, "grita")); pintarGente();
    await andar(5000);
    await g.jugar(p);
  } catch (e) {
    if (e === FIN) return;
    console.error(e);
  }
  if (tele?.partida === p) volverAlMotor();
}
// Quien entró o salió mientras tanto se pone al día antes de seguir
function volverAlMotor() {
  const id = tele.pausado, abierto = LLEGAN_TARDE.includes(id);
  tele.partida.viva = false;
  Object.assign(tele, { pausado: null, partida: null });
  if (abierto) {
    const turno = jugador()?.nombre, quedan = estado.jugadores.filter((o) => buscar(o.nombre));
    if (quedan.length > 1) estado.jugadores = quedan;
    tele.gente.forEach((j) => { if (!estado.jugadores.some((o) => o.nombre === j.nombre)) estado.jugadores.push({ nombre: j.nombre, muneco: j.muneco, puntos: 0, fallos: 0, tranqui: !!j.tranqui }); });
    const i = estado.jugadores.findIndex((o) => o.nombre === turno), n = estado.jugadores.length;
    estado.turno = Math.floor(estado.turno / n) * n + Math.max(0, i);
  }
  ponerMotor(id);
  cerrarCarta(true);
  pintarGente();
  pasarMando(true);
}
