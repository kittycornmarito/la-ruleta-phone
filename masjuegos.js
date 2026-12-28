// Más minijuegos para la ventana del celular. Se escriben igual que los de minijuegos.js
const boton = (texto, clase, fn) => { const b = crear("button", texto, clase); b.type = "button"; b.onclick = fn; return b; };

Object.assign(APPS, {
  topos(caja, orden, otra) {
    porTurnos(caja, orden, otra, "Toca las botellas: cada una vale 1. La gota de agua te quita 2. Son 15 segundos.", (c, listo) => {
      const mesa = crear("div", null, "huecos"), marca = aviso2("0"), barra = crear("div", null, "tiempo"), fin = performance.now() + 15000;
      let puntos = 0;
      const huecos = Array.from({ length: 9 }, () => {
        const h = boton(null, "hueco", null);
        h.onpointerdown = (e) => {
          e.preventDefault();
          if (!h.dataset.que) return;
          const agua = h.dataset.que === "agua", sale = crear("em", agua ? "−2" : "+1", agua ? "mal" : "");
          puntos += agua ? -2 : 1;
          sale.style.left = `${h.offsetLeft + h.offsetWidth / 2}px`; sale.style.top = `${h.offsetTop + h.offsetHeight / 2}px`;
          mesa.append(sale);
          espera(() => sale.remove(), 600);
          repetir(h, agua ? "salpica" : "golpe");
          pitar(h.dataset.que === "agua" ? 160 : 620, 0.06); vibrar(20);
          ponerNumero(marca, puntos);
          vaciar(h);
        };
        mesa.append(h);
        return h;
      });
      const vaciar = (h) => { delete h.dataset.que; h.replaceChildren(); h.setAttribute("aria-label", "Vacío"); };
      huecos.forEach(vaciar);
      const t = cada(() => {
        if (performance.now() >= fin) { clearInterval(t); huecos.forEach(vaciar); barra.remove(); espera(() => listo(-puntos, plural(puntos)), 700); return; }
        const libres = huecos.filter((h) => !h.dataset.que);
        if (!libres.length) return;
        const h = azar(libres), agua = Math.random() < 0.25;
        h.dataset.que = agua ? "agua" : "botella";
        h.setAttribute("aria-label", agua ? "Agua" : "Botella");
        h.append(ficha(agua ? "gota" : "botella"));
        const esta = h.firstChild;
        espera(() => esta.classList.add("baja"), 820);
        espera(() => { if (h.firstChild === esta) vaciar(h); }, 950);
      }, 480);
      c.append(marca, barra, mesa);
    }, true);
  },

  colores(caja, orden, otra) {
    const COLORES = { Rojo: "#c92a1c", Azul: "#2846c8", Verde: "#1f7a43", Morado: "#8a2a8f" }, nombres = Object.keys(COLORES);
    porTurnos(caja, orden, otra, "Toca el color de la tinta, no lo que dice la palabra. Son 10, y cada error suma 2 segundos.", (c, listo) => {
      const palabra = crear("div", null, "cartel tinta-falsa"), dos = crear("div", null, "respuestas"), dice = crear("p", null, "puntitos"), desde = performance.now();
      let van = 0, malas = 0, tinta;
      const poner = () => {
        tinta = azar(nombres.filter((n) => n !== tinta));
        palabra.textContent = azar(nombres.filter((n) => n !== tinta));
        palabra.style.color = COLORES[tinta];
        repetir(palabra, "cambia");
      };
      rango(1, 10).forEach(() => dice.append(crear("i")));
      dice.setAttribute("aria-label", "10 palabras");
      nombres.forEach((n) => dos.append(boton(n, null, () => {
        if (van === 10) return;
        dice.children[van++].className = n === tinta ? "bien" : "mal";
        if (n === tinta) pitar(620, 0.05); else { malas++; pitar(160, 0.12); vibrar(80); sacudir(dos); }
        if (van < 10) return poner();
        const s = (performance.now() - desde) / 1000 + malas * 2;
        espera(() => listo(Math.round(s * 100), `${s.toFixed(1)} s${malas ? `, ${malas} mal` : ""}`), 500);
      })));
      poner();
      c.append(palabra, dice, dos);
    }, true);
  },

  dibuja(caja, orden, otra) {
    const palabra = azar(PALABRAS);
    const dibujar = () => {
      const lienzo = crear("canvas", null, "lienzo"), reloj = crear("p", "60", "grande"), dos = crear("div", null, "respuestas");
      let queda = 60, antes = null;
      const acabar = (bien) => {
        clearInterval(t);
        const hoja = crear("p", bien ? `Toman todos menos ${orden[0]} y quien adivinó.` : `${orden[0]} toma 2 tragos.`);
        dos.remove();
        reloj.textContent = `Era «${palabra}»`;
        caja.append(hoja, amarillo("Jugar otra vez", otra));
      };
      dos.append(boton("Borrar", null, () => pincel.clearRect(0, 0, lienzo.width, lienzo.height)), boton("¡Adivinaron!", "si", () => acabar(true)));
      caja.replaceChildren(reloj, lienzo, dos);
      const r = lienzo.getBoundingClientRect(), e = devicePixelRatio || 1;
      lienzo.width = r.width * e; lienzo.height = r.height * e;
      const pincel = lienzo.getContext("2d");
      Object.assign(pincel, { lineWidth: 5 * e, lineCap: "round", lineJoin: "round", strokeStyle: TINTA });
      const donde = (ev) => { const q = lienzo.getBoundingClientRect(); return [(ev.clientX - q.left) * e, (ev.clientY - q.top) * e]; };
      const linea = (a, b) => { pincel.beginPath(); pincel.moveTo(...a); pincel.lineTo(...b); pincel.stroke(); };
      lienzo.onpointerdown = (ev) => { lienzo.setPointerCapture?.(ev.pointerId); antes = donde(ev); linea(antes, antes); };
      lienzo.onpointermove = (ev) => { if (!antes) return; const p = donde(ev); linea(antes, p); antes = p; };
      lienzo.onpointerup = lienzo.onpointercancel = () => { antes = null; };
      const t = cada(() => {
        reloj.textContent = --queda;
        if (queda) return;
        pitar(180, 0.5, 0, 0.2); vibrar(300);
        acabar(false);
      }, 1000);
    };
    caja.append(aviso2(`Dibuja ${orden[0]}`), crear("p", "Los demás no miran la palabra. Sin letras, sin números y sin hablar."), amarillo("Ver mi palabra", () =>
      caja.replaceChildren(aviso2(palabra), crear("p", "Tienes 60 segundos para que la adivinen."), amarillo("Empezar a dibujar", dibujar))));
  },

  numero(caja, orden, otra) {
    const malo = 1 + Math.floor(Math.random() * 100), dice = aviso2(), rango_ = crear("p", null, "entre"), cifra = crear("div", null, "cifra"), barra = crear("input"), pasos = crear("div", null, "pisos");
    let menor = 1, mayor = 100, turno = 0;
    barra.type = "range";
    barra.setAttribute("aria-label", "Número");
    const quien = () => orden[turno % orden.length];
    const mostrar = () => { cifra.textContent = barra.value; };
    const poner = (texto) => {
      dice.textContent = texto;
      rango_.textContent = menor === mayor ? `Solo queda el ${menor}` : `Está entre ${menor} y ${mayor}`;
      barra.min = menor; barra.max = mayor; barra.value = Math.round((menor + mayor) / 2);
      mostrar();
    };
    const mover = (d) => () => { barra.value = +barra.value + d; mostrar(); };
    barra.oninput = mostrar;
    const menos = boton("−", null, mover(-1)), mas = boton("+", null, mover(1));
    menos.setAttribute("aria-label", "Uno menos"); mas.setAttribute("aria-label", "Uno más");
    pasos.append(menos, cifra, mas);
    const decir = amarillo("Decir este número", () => {
      const n = +barra.value;
      if (n === malo) {
        dice.textContent = `${quien()} dijo el maldito: 2 tragos`;
        rango_.textContent = `Era el ${malo}`;
        vibrar([200, 60, 200]); pitar(110, 0.4, 0, 0.2, "sawtooth");
        barra.remove(); pasos.remove(); decir.remove();
        caja.append(amarillo("Jugar otra vez", otra));
        return;
      }
      if (n < malo) menor = n + 1; else mayor = n - 1;
      turno++;
      pitar(500, 0.05);
      poner(`Se salvó. Sigue ${quien()}`);
    });
    poner(`Empieza ${quien()}`);
    caja.append(dice, rango_, pasos, barra, decir);
  },

  parejas(caja, orden, otra) {
    const duelo = !!decidir, FIGURAS = ["limon", "corona", "corazon", "fuego", "botella", "coctel"].slice(0, duelo ? 5 : 6), mesa = crear("div", null, duelo ? "memoria de-cinco" : "memoria"), dice = aviso2(`Empieza ${orden[0]}`), pares = orden.map(() => 0);
    let turno = 0, vistas = [], quieta = false;
    revolver([...FIGURAS, ...FIGURAS]).forEach((f, i) => {
      const c = boton(null, "tapa", () => {
        if (quieta || vistas.includes(c) || c.dataset.lista) return;
        c.replaceChildren(ficha(f)); c.classList.add("vuelta"); c.setAttribute("aria-label", f);
        pitar(480, 0.05);
        vistas.push(c);
        if (vistas.length < 2) return;
        const [a, b] = vistas, igual = a.dataset.f === b.dataset.f, j = turno % orden.length;
        quieta = true;
        if (igual) {
          a.dataset.lista = b.dataset.lista = 1;
          pares[j]++;
          vistas = []; quieta = false;
          espera(() => [a, b].forEach((x) => x.classList.add("junta")), 260);
          pitar(660, 0.12, 0.1, 0.12, "triangle");
          // Son cinco parejas: con tres ya no lo alcanzan
          if (duelo && pares[j] === 3) {
            quieta = true;
            dice.textContent = `¡Tercera pareja de ${orden[j]}!`;
            return decidir(orden[j], Object.fromEntries(orden.map((n, k) => [n, plural(pares[k], "pareja")])), 1500);
          }
          if (pares.reduce((x, y) => x + y) < FIGURAS.length) { dice.textContent = duelo ? `¡Pareja! ${orden[0]} ${pares[0]}, ${orden[1]} ${pares[1]}` : `¡Pareja! Otra vez ${orden[j]}`; return; }
          const tabla = crear("ul", null, "puntos");
          orden.map((n, k) => [n, pares[k]]).filter(([, p]) => p).sort((x, y) => y[1] - x[1]).forEach(([n, p]) => { const li = crear("li"); li.append(crear("span", n), crear("span", plural(p, "pareja"))); tabla.append(li); });
          caja.replaceChildren(aviso2("Manda 1 trago por cada pareja"), tabla, amarillo("Jugar otra vez", otra));
          return;
        }
        turno++;
        espera(() => vistas.forEach(sacudir), 420);
        espera(() => {
          vistas.forEach((v) => { v.replaceChildren(); v.classList.remove("vuelta"); v.setAttribute("aria-label", "Tapada"); });
          vistas = []; quieta = false;
          dice.textContent = `Le toca a ${orden[turno % orden.length]}`;
        }, 900);
      });
      c.dataset.f = f;
      c.setAttribute("aria-label", "Tapada");
      mesa.append(c);
    });
    caja.append(dice, mesa);
  },

  triqui(caja, orden, otra) {
    const duelo = !!decidir, quien = duelo ? revolver(orden) : [orden[0], orden[1] || "El otro"], marcas = Array(9).fill(null), mesa = crear("div", null, "triqui"), dice = aviso2(`${quien[0]} juega con X`);
    const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const TRAZOS = ['<path pathLength="1" d="M24 24 76 76"/><path pathLength="1" d="M76 24 24 76"/>', '<circle pathLength="1" cx="50" cy="50" r="28"/>'];
    const cola = [[], []]; // en los duelos, las fichas de cada uno de la más vieja a la más nueva
    let van = 0, fin = false;
    const borrar = (k) => { marcas[k] = null; const b = mesa.children[k]; b.replaceChildren(); b.className = ""; b.setAttribute("aria-label", `Casilla ${k + 1}`); };
    marcas.forEach((_, i) => {
      const b = boton(null, null, () => {
        if (fin || marcas[i] !== null) return;
        const j = van++ % 2;
        if (duelo) { if (cola[j].length === 3) borrar(cola[j].shift()); cola[j].push(i); }
        marcas[i] = j;
        b.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${TRAZOS[j]}</svg>`; b.className = j ? "o" : "x"; b.setAttribute("aria-label", "XO"[j]);
        pitar(j ? 420 : 560, 0.05);
        const gana = LINEAS.find((l) => l.every((k) => marcas[k] === j));
        fin = !!gana || (!duelo && van === 9);
        // La que se va a borrar en la próxima jugada se ve clarita
        if (duelo) [...mesa.children].forEach((x, k) => x.classList.toggle("vieja", !gana && cola[1 - j].length === 3 && cola[1 - j][0] === k));
        gana?.forEach((k, n) => { mesa.children[k].style.setProperty("--i", n); mesa.children[k].classList.add("gana"); });
        dice.textContent = gana ? (duelo ? `¡Tres en línea de ${quien[j]}!` : `Ganó ${quien[j]}. ${quien[1 - j]} toma 2`) : fin ? "Empate: 1 trago cada uno" : `Le toca a ${quien[1 - j]} con ${"XO"[1 - j]}`;
        if (!fin) return;
        vibrar(100);
        if (duelo) return decidir(quien[j], { [quien[j]]: "tres en línea" }, 1500);
        caja.append(amarillo("Revancha", otra));
      });
      b.setAttribute("aria-label", `Casilla ${i + 1}`);
      mesa.append(b);
    });
    caja.append(dice, mesa);
  },

  servir(caja, orden, otra) {
    porTurnos(caja, orden, otra, "Deja el botón hundido para servir y suéltalo justo en la línea. Solo hay un intento.", (c, listo) => {
      const vaso = crear("div", null, "servido"), linea = crear("i"), nivel = crear("b"), meta = 50 + Math.random() * 40, ritmo = 22 + Math.random() * 26;
      let desde = 0, va = 0, t = null, fin = false;
      linea.style.bottom = `${meta}%`;
      vaso.append(nivel, linea);
      const b = amarillo("Mantén hundido", null);
      const soltar = () => {
        if (!t || fin) return;
        fin = true;
        clearInterval(t);
        const dif = Math.abs(va - meta);
        b.disabled = true;
        vibrar(40);
        vaso.classList.remove("cae");
        vaso.classList.add(dif < 1.5 ? "justo" : "fallo");
        if (va >= 100) sacudir(vaso);
        pitar(dif < 8 ? 660 : 200, 0.15, 0, 0.12, "triangle");
        espera(() => listo(Math.round(dif * 10), va >= 100 ? "se regó" : dif < 1.5 ? "¡perfecto!" : `${va < meta ? "le faltó" : "se pasó"} ${Math.round(dif)}%`), 1100);
      };
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (t) return;
        b.setPointerCapture?.(e.pointerId);
        desde = performance.now();
        vaso.classList.add("cae");
        t = cada(() => { va = Math.min(100, ((performance.now() - desde) / 1000) * ritmo); nivel.style.height = `${va}%`; if (va >= 100) soltar(); }, 16);
      };
      b.onpointerup = b.onpointercancel = soltar;
      b.oncontextmenu = (e) => e.preventDefault();
      c.append(vaso, b);
    });
  },

  ruletica(caja, orden) {
    const PREMIOS = [["Toma 1", "toma 1 trago"], ["Manda 2", "manda 2 tragos a quien quiera"], ["Todos", "toman todos"], ["Libre", "se salva"],
      ["Toma 2", "toma 2 tragos"], ["Derecha", "toma quien está a su derecha"], ["Agua", "toma agua"], ["Regla", "inventa una regla para esta ronda"]];
    const COLOR = ["#ffd23f", "#e04a35", "#5fa8b5", "#7fae4e"], disco = crear("div", null, "disco"), dice = aviso2(`Gira ${orden[0]}`);
    disco.innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${PREMIOS.map(([t], i) =>
      `<path d="${petalo(i * 45, 12, 98, 21.5)}" fill="${COLOR[i % 4]}"/><text transform="rotate(${i * 45}) translate(0 -66)" fill="${TINTA}">${t}</text>`).join("")}<circle r="13" fill="${TINTA}"/></svg>`;
    const marco = crear("div", null, "disco-marco"), rueda = disco.firstElementChild;
    marco.append(disco);
    let turno = 0, giro = 0;
    const b = amarillo("Girar", () => {
      const i = Math.floor(Math.random() * PREMIOS.length), quien = orden[turno % orden.length];
      b.disabled = true;
      dice.textContent = "…";
      giro += 1440 + (((-i * 45 - giro) % 360) + 360) % 360;
      rueda.style.transform = `rotate(${giro}deg)`;
      espera(() => {
        dice.textContent = `${quien}: ${PREMIOS[i][1]}`;
        vibrar(60); pitar(520, 0.12, 0, 0.14, "triangle");
        turno++;
        rotulo(b, `Gira ${orden[turno % orden.length]}`);
        b.disabled = false;
      }, quieto ? 60 : 2700);
    });
    caja.append(marco, dice, b);
  },

  // Dos personas marcan en secreto lo que harían. Solo se ve en qué coinciden
  deseos(caja, orden, otra) {
    conQuien(caja, orden, (a, b) => {
      const van = [3, 3, 2].flatMap((n, g) => revolver(DESEOS[g]).slice(0, n)), dicen = [];
      const marcar = (quien) => {
        const si = new Set(), lista_ = crear("div", null, "deseos");
        lista_.append(...van.map((t, i) => {
          const x = boton(t, "", () => { si.has(i) ? si.delete(i) : si.add(i); x.setAttribute("aria-pressed", si.has(i)); pitar(si.has(i) ? 620 : 420, 0.05); });
          x.setAttribute("aria-pressed", false);
          return x;
        }));
        caja.replaceChildren(aviso2(`${quien}, ¿qué harías con ${quien === a ? b : a}?`), crear("p", "Marca lo que quieras, o nada. Solo se verá lo que marquen los dos."), lista_, amarillo("Listo", () => {
          dicen.push(si);
          if (dicen.length === 1) return caja.replaceChildren(aviso2(`Dale el celular a ${b}`), crear("p", "Que nadie más mire."), amarillo(`Soy ${b}`, () => marcar(b)));
          const los = van.filter((_, i) => dicen.every((s) => s.has(i)));
          const hoja = crear("ul", null, "coinciden");
          hoja.append(...los.map((t) => crear("li", t)));
          revelar([...hoja.children]);
          caja.replaceChildren(aviso2(los.length ? `Coincidieron en ${los.length}` : "Esta vez no coincidieron"), ...(los.length ? [hoja, crear("p", "Escojan una y háganla ahora, o déjenla para después.")] : [crear("p", "Lo que marcó cada uno ya se borró.")]), amarillo("Jugar otra vez", otra));
          if (los.length) { melodia([523, 659, 784]); vibrar([60, 40, 120]); }
        }));
        $("hojaJuego").scrollTop = 0;
      };
      caja.replaceChildren(aviso2(`Dale el celular a ${a}`), crear("p", "Que nadie más mire."), amarillo(`Soy ${a}`, () => marcar(a)));
    });
  },

  // Cada escalón sube el tono. Se acaba cuando cualquiera diga
  escalera(caja, orden, otra) {
    conQuien(caja, orden, (a, b) => {
      const total = ESCALERA.length, subir = (k) => {
        const barra = crear("div", null, "peldanos"), dos = crear("div", null, "respuestas");
        barra.append(...ESCALERA.map((_, i) => crear("i", null, i < k ? "ya" : i === k ? "va" : "")));
        const [hace, recibe] = k % 2 ? [b, a] : [a, b];
        const fin = (n) => { caja.replaceChildren(aviso2(n === total ? "¡Llegaron arriba!" : n ? `Subieron ${n} de ${total}` : "Hoy no se subieron"), crear("p", n === total ? "Manden 5 tragos entre los demás, o queden en paz." : "Hasta ahí llegaron y está perfecto. Nadie toma."), amarillo("Jugar otra vez", otra)); if (n === total) melodia([523, 659, 784, 1047]); };
        dos.append(boton("Hasta aquí", "no", () => fin(k)), boton(k + 1 === total ? "¡Hecho!" : "Hecho, sube", "si", () => { pitar(400 + k * 60, 0.1, 0, 0.12, "triangle"); vibrar(30); k + 1 === total ? fin(total) : subir(k + 1); }));
        caja.replaceChildren(crear("p", `Escalón ${k + 1} de ${total}`, "num-escalon"), barra, aviso2(azar(ESCALERA[k]).replaceAll("$A", hace).replaceAll("$B", recibe)), crear("p", "Suben solo si los dos quieren."), dos);
        repetir(caja.children[2], "t-asoma");
      };
      subir(0);
    });
  },
});
// Para los juegos de a dos: si hay más gente, primero dicen con quién
function conQuien(caja, orden, fn) {
  if (orden.length < 2) return caja.append(aviso2("Este se juega con los nombres puestos"));
  if (orden.length === 2) return fn(orden[0], orden[1]);
  const g = crear("div", null, "respuestas muchas");
  g.append(...orden.slice(1).map((n) => boton(n, "", () => fn(orden[0], n))));
  caja.append(aviso2(`${orden[0]}, ¿con quién juegas?`), crear("p", "Pregúntale primero si quiere."), g);
}
const DESEOS = [
  ["Tomarnos de la mano un rato", "Un abrazo largo", "Bailar pegados", "Un beso en el cuello", "Un masaje en los hombros", "Que me hables al oído", "Un beso cortico", "Sentarme en tus piernas"],
  ["Un beso de un minuto", "Besos en la espalda", "Que me quites una prenda", "Un masaje sin camiseta", "Que me muerdas el labio", "Que me vendes los ojos", "Bailarte encima", "Pasarte un hielo por la piel"],
  ["Irnos a otro cuarto diez minutos", "Quedarnos solos cuando se acabe la fiesta", "Que me digas qué hacer", "Bañarnos juntos", "Dormir juntos hoy", "Quitarnos todo", "Cumplirte una fantasía", "Jugar con las manos amarradas"],
];
const ESCALERA = [
  ["$A mira a los ojos a $B durante 10 segundos.", "$A le toma las manos a $B y le dice algo bonito."],
  ["$A le acaricia la cara a $B, muy despacio.", "$A y $B se abrazan hasta respirar al mismo ritmo."],
  ["$A le dice al oído a $B qué es lo que más le gusta de su cuerpo.", "$A le huele el cuello a $B, sin tocarlo."],
  ["$A le da a $B un beso en el cuello.", "$A le da a $B un beso junto a la boca."],
  ["$A y $B se besan 10 segundos.", "$A le muerde suave el labio a $B."],
  ["$A le quita una prenda a $B.", "$A le pone las manos en la cintura a $B, por debajo de la ropa."],
  ["$A le besa a $B el cuello, los hombros y la espalda.", "$A se sienta encima de $B y se besan 30 segundos."],
  ["$B le dice a $A dónde quiere el último beso.", "$A y $B se van solos 5 minutos. Lo que siga lo deciden allá."],
];
