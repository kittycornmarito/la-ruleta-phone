// Minijuegos que se juegan en la pantalla. Cada carta con "app" abre uno de estos en #hojaJuego.
// Cada juego recibe (caja, orden): dónde pintar y los nombres de los que juegan, primero el de la carta.
let alCerrar = []; // lo que hay que apagar si cierran la hoja a la mitad
const NUM = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]; // la baraja
const espera = (fn, ms) => { const t = setTimeout(fn, ms); alCerrar.push(() => clearTimeout(t)); return t; };
const cada = (fn, ms) => { const t = setInterval(fn, ms); alCerrar.push(() => clearInterval(t)); return t; };
const apagar = () => { alCerrar.forEach((f) => f()); alCerrar = []; };
const revolver = (lista) => lista.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

// En un duelo del torneo, el juego avisa quién ganó con decidir(nombre o null, { nombre: texto }, espera). Si no, es null
let decidir = null;
function abrirApp(nombre, titulo, orden, alDecidir = null) {
  if (tele) return appEnCelular(nombre, titulo, orden, alDecidir);
  apagar();
  decidir = alDecidir;
  $("t7").textContent = titulo;
  $("hojaJuego").dataset.app = nombre;
  $("tablero").replaceChildren();
  if (!$("hojaJuego").open) $("hojaJuego").showModal();
  $("hojaJuego").scrollTop = 0;
  encoger($("t7"), 20);
  APPS[nombre]($("tablero"), orden, () => abrirApp(nombre, titulo, orden, alDecidir));
}

const aviso2 = (texto = "") => { const p = crear("p", texto, "grande"); p.setAttribute("aria-live", "polite"); return p; };
function amarillo(texto, fn) {
  const b = crear("button", null, "principal");
  b.type = "button";
  b.append(crear("span", texto));
  b.onclick = fn;
  return b;
}
const rotulo = (boton, texto) => { boton.firstElementChild.textContent = texto; encoger(boton.firstElementChild, 18); };
// Dibujo de dibujos.js con su tinta
function ficha(nombre) {
  const el = crear("div", null, "ficha");
  el.dataset.ficha = nombre;
  el.innerHTML = `<svg viewBox="0 -4 120 108" aria-hidden="true">${DIBUJOS[nombre]}</svg>`;
  entintar(el.firstElementChild, 3.4);
  return el;
}

// 3, 2, 1 encima del juego antes de empezar
function cuentaAtras(caja, fn) {
  const n = crear("div", null, "conteo");
  caja.append(n);
  const baja = (k) => {
    if (!k) { n.remove(); pitar(784, 0.16, 0, 0.14, "triangle"); return fn(); }
    n.replaceChildren(crear("b", k));
    pitar(392, 0.08, 0, 0.12, "triangle");
    espera(() => baja(k - 1), 620);
  };
  baja(3);
}
// Los dos del duelo, con lo que ha hecho cada uno
function marcador(orden, textos = {}, turno) {
  const m = crear("div", null, "marcador-duelo");
  orden.forEach((n) => {
    const d = crear("div", null, n === turno ? "ahora" : textos[n] ? "listo" : "");
    d.append(crear("b", n), crear("span", textos[n] || (n === turno ? "Le toca" : "Falta")));
    m.append(d);
  });
  return m;
}

// Uno por uno: cada quien hace su intento y al final toma el peor. jugar(caja, listo) avisa con listo(puntaje, texto)
function porTurnos(caja, orden, otra, ayuda, jugar, conCuenta) {
  const notas = [], duelo = !!decidir, textos = {};
  const intentar = () => {
    const quien = orden[notas.length];
    caja.replaceChildren();
    const va = () => jugar(caja, (nota, texto) => {
      notas.push({ quien, nota, texto });
      textos[quien] = texto;
      if (duelo) return entreTurnos();
      caja.replaceChildren(aviso2(`${quien}: ${texto}`), amarillo(notas.length === orden.length ? "Ver quién toma" : `Sigue ${orden[notas.length]}`, sigue));
    });
    if (conCuenta) cuentaAtras(caja, va); else va();
  };
  // En un duelo se ven los dos al tiempo, y al terminar el segundo sale solo quién ganó
  const entreTurnos = () => {
    const quien = orden[notas.length];
    if (quien) return caja.replaceChildren(marcador(orden, textos, quien), aviso2(`${notas.length ? "Ahora" : "Empieza"} ${quien}`), crear("p", ayuda), amarillo("Empezar", intentar));
    caja.replaceChildren(marcador(orden, textos), aviso2("¿Quién ganó?"));
    const [x, y] = notas;
    decidir(x.nota === y.nota ? null : x.nota < y.nota ? x.quien : y.quien, textos, 1300);
  };
  const sigue = () => {
    if (notas.length === orden.length) {
      const peor = Math.max(...notas.map((n) => n.nota)), malos = notas.filter((n) => n.nota === peor).map((n) => n.quien);
      const tabla = crear("ul", null, "puntos");
      [...notas].sort((a, b) => a.nota - b.nota).forEach((n) => {
        const li = crear("li");
        li.append(crear("span", n.quien), crear("span", n.texto));
        tabla.append(li);
      });
      malos.forEach((n) => tomar(n, 2));
      revelar([...tabla.children]);
      caja.replaceChildren(aviso2(`${malos.length === orden.length && orden.length > 2 ? "Empate, todos" : lista(malos)}: 2 tragos`), tabla, amarillo("Jugar otra vez", otra));
      return;
    }
    caja.replaceChildren(aviso2(`Le toca a ${orden[notas.length]}`), crear("p", ayuda), amarillo("Empezar", intentar));
  };
  (duelo ? entreTurnos : sigue)();
}

const PALABRAS = ("Playa|Hospital|Avión|Discoteca|Cárcel|Cementerio|Gimnasio|Motel|Matrimonio|Circo|Ascensor|Aeropuerto|Piscina|Iglesia|Peluquería|" +
  "Taxi|Colegio|Supermercado|Karaoke|Guayabo|Tatuaje|Pizza|Empanada|Tequila|Vampiro|Bombero|Pirata|Payaso|Fantasma|Dentista|Futbolista|" +
  "Pingüino|Tiburón|Gallina|Mariachi|Reguetón|Vallenato|Navidad|Luna de miel|Divorcio|Resaca|Propina|Semáforo|Paraguas|Almohada|Ducha|" +
  "Bicicleta|Guitarra|Sombrero|Chismoso|Suegra|Ex|Primer beso|Cita a ciegas|Jefe|Profesor|Policía|Modelo|Astronauta|Mesero").split("|");
const CALIENTES = {
  accion: ["Besa", "Besa despacio", "Lame", "Muerde suave", "Acaricia", "Sopla", "Masajea", "Roza con los labios"],
  parte: ["el cuello", "la oreja", "los labios", "la espalda", "el abdomen", "el muslo", "el pecho", "la nuca", "la cadera", "donde te diga"],
  tiempo: ["10 segundos", "15 segundos", "20 segundos", "30 segundos"],
};

const APPS = {
  botella(caja, orden, otra) {
    const mesa = crear("div", null, "ronda"), aguja = ficha("botella"), dice = aviso2(`Gira ${orden[0]}`);
    aguja.classList.add("aguja-botella");
    orden.forEach((n, i) => {
      const a = (i / orden.length) * 2 * Math.PI, s = crear("span", n);
      s.style.left = `${50 + 39 * Math.sin(a)}%`;
      s.style.top = `${50 - 43 * Math.cos(a)}%`;
      mesa.append(s);
    });
    mesa.append(aguja);
    let quien = 0, giros = 0, angulo = 0;
    const b = amarillo("Girar", () => {
      if (giros === 5) return otra();
      b.disabled = true;
      const a = azar(orden.map((_, i) => i).filter((i) => i !== quien)), meta = (a / orden.length) * 360;
      angulo += 1440 + ((meta - angulo) % 360 + 360) % 360;
      aguja.style.transform = `rotate(${angulo}deg)`;
      dice.textContent = "…";
      espera(() => {
        giros++;
        vibrar(60);
        dice.textContent = `${orden[a]}: toma 1 trago o haz un reto de ${orden[quien]}`;
        mesa.querySelectorAll("span").forEach((s, i) => s.classList.toggle("sale", i === a));
        quien = a;
        rotulo(b, giros === 5 ? "Jugar otra vez" : `Gira ${orden[a]}`);
        b.disabled = false;
      }, quieto ? 60 : 2500);
    });
    caja.append(mesa, dice, b);
  },

  dedos(caja) {
    const zona = crear("div", "", "zona"), dice = aviso2("Pongan un dedo cada uno"), dedos = new Map();
    let reloj, listo = false;
    const contar = () => {
      clearTimeout(reloj);
      if (listo) return;
      dice.textContent = dedos.size < 2 ? "Pongan un dedo cada uno" : `${dedos.size} dedos. No se muevan…`;
      if (dedos.size < 2) return;
      reloj = espera(() => {
        listo = true;
        const elegido = azar([...dedos.keys()]);
        dedos.forEach((d, id) => d.classList.add(id === elegido ? "sale" : "fuera"));
        dice.textContent = "Ese dedo toma 2 tragos";
        vibrar([80, 60, 200]);
        espera(() => { listo = false; dedos.forEach((d) => d.remove()); dedos.clear(); dice.textContent = "Levanten los dedos y vuelvan a ponerlos"; }, 4000);
      }, 2500);
    };
    const mover = (d, e) => { const r = zona.getBoundingClientRect(); d.style.left = `${e.clientX - r.left}px`; d.style.top = `${e.clientY - r.top}px`; };
    zona.onpointerdown = (e) => {
      if (listo) return;
      e.preventDefault();
      const d = crear("i");
      mover(d, e);
      zona.append(d);
      dedos.set(e.pointerId, d);
      contar();
    };
    zona.onpointermove = (e) => { const d = dedos.get(e.pointerId); if (d && !listo) mover(d, e); };
    const quitar = (e) => { if (listo || !dedos.has(e.pointerId)) return; dedos.get(e.pointerId).remove(); dedos.delete(e.pointerId); contar(); };
    // En la ventana: así cuenta aunque suelten el dedo por fuera de la zona
    addEventListener("pointerup", quitar);
    addEventListener("pointercancel", quitar);
    alCerrar.push(() => { removeEventListener("pointerup", quitar); removeEventListener("pointercancel", quitar); });
    zona.oncontextmenu = (e) => e.preventDefault();
    caja.append(dice, zona);
  },

  cocodrilo(caja, orden, otra) {
    const boca = crear("div", null, "boca"), dice = aviso2("Toquen un diente"), malo = Math.floor(Math.random() * 12);
    boca.innerHTML = '<svg viewBox="0 0 200 52" aria-hidden="true"><path d="M8 52Q4 22 40 20 44 2 62 8q10 4 9 13h58q-1-9 9-13 18-6 22 12 36 2 32 32z"/><circle cx="56" cy="18" r="6"/><circle cx="144" cy="18" r="6"/><circle cx="90" cy="38" r="3"/><circle cx="110" cy="38" r="3"/></svg>';
    const dientes = crear("div", null, "dientes");
    for (let i = 0; i < 12; i++) {
      const d = crear("button");
      d.type = "button";
      d.setAttribute("aria-label", `Diente ${i + 1}`);
      d.onclick = () => {
        d.disabled = true;
        if (i !== malo) { pitar(500 + i * 30, 0.05); dice.textContent = "Se salvó. Pasa el celular"; return; }
        boca.classList.add("mordio");
        dientes.querySelectorAll("button").forEach((x) => { x.disabled = true; });
        dice.textContent = "¡Te mordió! Toma 2 tragos";
        vibrar([200, 60, 200]); pitar(110, 0.4, 0, 0.2, "sawtooth");
        caja.append(amarillo("Jugar otra vez", otra));
      };
      dientes.append(d);
    }
    boca.append(dientes);
    caja.append(dice, boca);
  },

  reflejos(caja, orden, otra) {
    porTurnos(caja, orden, otra, "Cuando la pantalla se ponga verde, tócala.", (c, listo) => {
      const zona = crear("button", "Espera…", "zona luz");
      zona.type = "button";
      let desde = 0;
      const t = espera(() => { desde = performance.now(); zona.classList.add("ya"); zona.textContent = "¡Ya!"; }, 1500 + Math.random() * 3000);
      zona.onpointerdown = () => {
        clearTimeout(t);
        zona.onpointerdown = null;
        const ms = Math.round(performance.now() - desde);
        zona.textContent = desde ? `${ms} ms` : "¡Muy pronto!";
        zona.classList.add(desde ? "toco" : "antes");
        if (desde) pitar(700, 0.08); else { pitar(150, 0.25, 0, 0.16, "sawtooth"); vibrar(120); sacudir(zona); }
        // Se alcanza a leer, y el mismo toque no cae en el botón que sigue
        espera(() => (desde ? listo(ms, `${ms} ms`) : listo(9999, "se adelantó")), 900);
      };
      c.append(zona);
    });
  },

  diez(caja, orden, otra) {
    porTurnos(caja, orden, otra, "Para el reloj cuando creas que van 10 segundos.", (c, listo) => {
      const cifra = crear("div", "0.0", "cifra"), aro = crear("div", null, "aro"), desde = performance.now(), va = () => (performance.now() - desde) / 1000;
      aro.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="corre" cx="50" cy="50" r="44" pathLength="1"/></svg>';
      aro.append(cifra);
      const t = cada(() => {
        const s = va();
        cifra.textContent = s < 3 ? s.toFixed(1) : "?";
        if (s >= 3) aro.classList.add("a-ciegas");
      }, 100);
      const b = amarillo("Parar", () => {
        clearInterval(t);
        const s = va();
        b.disabled = true;
        cifra.textContent = s.toFixed(2);
        aro.className = "aro paro";
        pitar(620, 0.1); vibrar(40);
        espera(() => listo(Math.round(Math.abs(s - 10) * 100), `${s.toFixed(2)} s`), 1100);
      });
      c.append(aro, b);
    });
  },

  cuerda(caja, orden, otra) {
    const duelo = !!decidir, zona = crear("div", null, "zona cuerda"), nudo = crear("i"), soga = crear("u"), lados = ["arriba", "abajo"].map((c, i) => boton(duelo ? orden[i] : "¡Toca!", c));
    let pos = 50, fin = true;
    const pintar = () => { nudo.style.top = `${pos}%`; soga.style.backgroundPositionY = `${pos * 3}px`; };
    lados.forEach((b, i) => {
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (fin) return;
        pos += i ? 2.5 : -2.5;
        pintar();
        repetir(b, "jala");
        if (pos > 10 && pos < 90) return;
        fin = true;
        lados[i].textContent = "¡Ganaste!"; lados[i].classList.add("gana");
        lados[1 - i].textContent = duelo ? "Perdiste" : "Toma 2 tragos"; lados[1 - i].classList.add("pierde");
        vibrar(150); melodia([523, 784]);
        if (duelo) return decidir(orden[i], { [orden[i]]: "se llevó la cuerda" }, 1300);
        espera(() => caja.append(amarillo("Revancha", otra)), 700);
      };
    });
    pintar();
    zona.append(lados[0], soga, nudo, lados[1]);
    caja.append(zona);
    cuentaAtras(zona, () => { fin = false; });
  },

  memoria(caja, orden, otra) {
    const dice = aviso2(), luces = crear("div", null, "luces"), nombres = ["Rojo", "Azul", "Verde", "Amarillo"], serie = [];
    let turno = 0, van = 0, oye = false;
    const prende = (i, ms = 350) => { luces.children[i].classList.add("prende"); pitar([330, 392, 494, 587][i], 0.2, 0, 0.12, "triangle"); espera(() => luces.children[i].classList.remove("prende"), ms); };
    const quien = () => orden[turno % orden.length];
    const mostrar = () => {
      oye = false; van = 0;
      serie.push(Math.floor(Math.random() * 4));
      dice.textContent = `${quien()}, mira bien`;
      serie.forEach((s, k) => espera(() => prende(s), 700 + k * 600));
      espera(() => { oye = true; dice.textContent = `${quien()}, repítelo (${serie.length})`; }, 700 + serie.length * 600);
    };
    nombres.forEach((n, i) => {
      const b = crear("button");
      b.type = "button";
      b.setAttribute("aria-label", n);
      b.onclick = () => {
        if (!oye) return;
        prende(i, 200);
        if (serie[van] !== i) {
          oye = false;
          dice.textContent = decidir ? `${quien()} falló` : `${quien()} falló: 2 tragos`;
          vibrar([200, 60, 200]); pitar(110, 0.4, 0, 0.2, "sawtooth");
          sacudir(luces);
          luces.children[serie[van]].classList.add("era");
          if (decidir) return decidir(orden[(turno + 1) % 2], { [quien()]: `falló en la ronda ${serie.length}` }, 1700);
          tomar(quien(), 2);
          caja.append(amarillo("Jugar otra vez", otra));
        } else if (++van === serie.length) { oye = false; turno++; repetir(luces, "ola"); dice.textContent = `¡Bien! Sigue ${quien()}`; espera(mostrar, 1500); }
      };
      luces.append(b);
    });
    const b = amarillo("Empezar", () => { b.remove(); mostrar(); });
    dice.textContent = `Empieza ${quien()}`;
    caja.append(dice, luces, b);
  },

  infiltrado(caja, orden, otra) {
    const palabra = azar(PALABRAS), malo = azar(orden);
    let i = 0;
    const pasar = () => {
      if (i === orden.length) {
        caja.replaceChildren(aviso2(`Empieza ${azar(orden)}`), crear("p", "Cada uno dice una sola palabra como pista. Después voten todos al tiempo, señalando."),
          amarillo("Ver quién era", () => caja.replaceChildren(aviso2(`Era ${malo}`), crear("p", `La palabra era «${palabra}».`), crear("p", `Si lo pillaron, ${malo} toma 2. Si no, toman 2 todos los demás.`), amarillo("Jugar otra vez", otra))));
        return;
      }
      const quien = orden[i++];
      caja.replaceChildren(aviso2(`Dale el celular a ${quien}`), crear("p", "Que nadie más mire."), amarillo("Ver mi palabra", () => {
        const es = quien === malo;
        caja.replaceChildren(aviso2(es ? "Eres el infiltrado" : palabra), crear("p", es ? "No sabes la palabra. Disimula con las pistas de los demás." : "Hay un infiltrado que no la sabe. No se la pongas fácil."), amarillo("Ya la vi", pasar));
      }));
    };
    pasar();
  },

  frente(caja, orden, otra) {
    const palabras = revolver(PALABRAS);
    let bien = 0, queda = 45;
    const b = amarillo("Empezar", () => {
      const cartel = crear("div", palabras.pop(), "cartel"), reloj = crear("p", "45", "grande"), dos = crear("div", null, "respuestas");
      const opcion = (texto, clase, suma) => { const x = crear("button", texto, clase); x.type = "button"; x.onclick = () => { bien += suma; vibrar(30); cartel.textContent = palabras.pop() || "Ya no hay más"; }; return x; };
      dos.append(opcion("Paso", "no", 0), opcion("Adivinó", "si", 1));
      caja.replaceChildren(reloj, cartel, dos);
      const t = cada(() => {
        reloj.textContent = --queda;
        if (queda > 0) return;
        clearInterval(t);
        pitar(180, 0.5, 0, 0.2); vibrar(300);
        caja.replaceChildren(aviso2(`Adivinó ${bien}`), crear("p", bien ? `Reparte ${plural(Math.min(5, bien), "trago")}.` : "No reparte nada."), amarillo("Jugar otra vez", otra));
      }, 1000);
    });
    caja.append(aviso2("Celular en la frente"), crear("p", "La pantalla queda mirando a los demás. Ellos dan las pistas y tocan «Adivinó» o «Paso»."), b);
  },

  mayor(caja, orden, otra) {
    const palos = Object.keys(PALOS);
    const una = (no) => azar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].filter((n) => n !== no));
    const naipe = crear("div", null, "cartica"), dice = aviso2("¿La que sigue es mayor o menor?"), dos = crear("div", null, "respuestas");
    let n = azar([5, 6, 7, 8, 9]), seguidos = 0;
    const pintar = () => {
      const p = azar(palos);
      naipe.innerHTML = `<b>${NUM[n]}</b><svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="${PALOS[p]}"/></svg>`;
      naipe.classList.toggle("roja", /corazon|rombo/.test(p));
    };
    const elegir = (sube) => {
      const antes = n;
      n = una(antes);
      pintar();
      if (n > antes === sube) seguidos++;
      else { seguidos = 0; vibrar(200); }
      if (seguidos === 3) { dos.hidden = true; dice.textContent = "Tres seguidas: te salvaste"; caja.append(amarillo("Que siga otro", otra)); return; }
      dice.textContent = seguidos ? `Bien, llevas ${seguidos}` : "No era: 1 trago. Vas de cero";
    };
    [["Menor", "no", false], ["Mayor", "si", true]].forEach(([t, c, s]) => { const b = crear("button", t, c); b.type = "button"; b.onclick = () => elegir(s); dos.append(b); });
    pintar();
    caja.append(naipe, dice, crear("p", "El A vale 1 y la K vale 13. Nunca sale la misma dos veces seguidas."), dos);
  },

  tragamonedas(caja) {
    const FIGURAS = ["limon", "corona", "corazon", "fuego", "botella"], rollos = crear("div", null, "rollos"), dice = aviso2("Tira y cruza los dedos");
    const poner = (i, f) => rollos.replaceChild(ficha(f), rollos.children[i]);
    ["limon", "corona", "corazon"].forEach((f) => rollos.append(ficha(f)));
    const b = amarillo("Tirar", () => {
      b.disabled = true;
      dice.textContent = "…";
      const sale = [0, 1, 2].map(() => azar(FIGURAS));
      sale.forEach((f, i) => {
        let k = 0;
        const t = cada(() => poner(i, FIGURAS[(k++ + i) % 5]), 110);
        espera(() => { clearInterval(t); poner(i, f); pitar(400 + i * 120, 0.06); }, quieto ? 50 : 700 + i * 500);
      });
      espera(() => {
        const distintas = new Set(sale).size;
        dice.textContent = { 1: "Tres iguales: ¡toman todos!", 2: "Dos iguales: manda 1 trago", 3: "Nada: toma 1 trago" }[distintas];
        if (distintas === 1) vibrar([80, 50, 80, 50, 200]);
        b.disabled = false;
      }, quieto ? 120 : 1900);
    });
    caja.append(rollos, dice, b);
  },

  calientes(caja) {
    const dados = crear("div", null, "tres"), casillas = Object.keys(CALIENTES).map(() => { const d = crear("b", "?"); dados.append(d); return d; });
    const b = amarillo("Tirar", () => {
      b.disabled = true;
      const poner = () => Object.values(CALIENTES).forEach((l, i) => { casillas[i].textContent = azar(l); });
      const t = cada(poner, 90);
      espera(() => { clearInterval(t); poner(); vibrar(60); rotulo(b, "Tirar otra vez"); b.disabled = false; }, quieto ? 50 : 900);
    });
    caja.append(dados, crear("p", "Primero pregunten si los dos quieren. Si no, tiren otra vez o déjenlo ahí: nadie toma."), b);
  },
};
