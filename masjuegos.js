// Más minijuegos para la ventana del celular. Se escriben igual que los de minijuegos.js
const boton = (texto, clase, fn) => { const b = crear("button", texto, clase); b.type = "button"; b.onclick = fn; return b; };

Object.assign(APPS, {
  topos(caja, orden, otra) {
    porTurnos(caja, orden, otra, "Toca las botellas: cada una vale 1. La gota de agua te quita 2. Son 15 segundos.", (c, listo) => {
      const mesa = crear("div", null, "huecos"), marca = aviso2("0"), fin = performance.now() + 15000;
      let puntos = 0;
      const huecos = Array.from({ length: 9 }, () => {
        const h = boton(null, "hueco", null);
        h.onpointerdown = (e) => {
          e.preventDefault();
          if (!h.dataset.que) return;
          puntos += h.dataset.que === "agua" ? -2 : 1;
          pitar(h.dataset.que === "agua" ? 160 : 620, 0.06); vibrar(20);
          marca.textContent = puntos;
          vaciar(h);
        };
        mesa.append(h);
        return h;
      });
      const vaciar = (h) => { delete h.dataset.que; h.replaceChildren(); h.setAttribute("aria-label", "Vacío"); };
      huecos.forEach(vaciar);
      const t = cada(() => {
        if (performance.now() >= fin) { clearInterval(t); huecos.forEach(vaciar); espera(() => listo(-puntos, plural(puntos)), 400); return; }
        const libres = huecos.filter((h) => !h.dataset.que);
        if (!libres.length) return;
        const h = azar(libres), agua = Math.random() < 0.25;
        h.dataset.que = agua ? "agua" : "botella";
        h.setAttribute("aria-label", agua ? "Agua" : "Botella");
        h.append(ficha(agua ? "gota" : "botella"));
        const esta = h.firstChild;
        espera(() => { if (h.firstChild === esta) vaciar(h); }, 950);
      }, 480);
      c.append(marca, mesa);
    });
  },

  colores(caja, orden, otra) {
    const COLORES = { Rojo: "#c92a1c", Azul: "#2846c8", Verde: "#1f7a43", Morado: "#8a2a8f" }, nombres = Object.keys(COLORES);
    porTurnos(caja, orden, otra, "Toca el color de la tinta, no lo que dice la palabra. Son 10, y cada error suma 2 segundos.", (c, listo) => {
      const palabra = crear("div", null, "cartel tinta-falsa"), dos = crear("div", null, "respuestas"), dice = crear("p", "Van 0 de 10"), desde = performance.now();
      let van = 0, malas = 0, tinta;
      const poner = () => {
        tinta = azar(nombres.filter((n) => n !== tinta));
        palabra.textContent = azar(nombres.filter((n) => n !== tinta));
        palabra.style.color = COLORES[tinta];
      };
      nombres.forEach((n) => dos.append(boton(n, null, () => {
        if (van === 10) return;
        if (n === tinta) pitar(620, 0.05); else { malas++; pitar(160, 0.12); vibrar(80); }
        dice.textContent = `Van ${++van} de 10`;
        if (van < 10) return poner();
        const s = (performance.now() - desde) / 1000 + malas * 2;
        listo(Math.round(s * 100), `${s.toFixed(1)} s${malas ? `, ${malas} mal` : ""}`);
      })));
      poner();
      c.append(palabra, dice, dos);
    });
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
    const FIGURAS = ["limon", "corona", "corazon", "fuego", "botella", "coctel"], mesa = crear("div", null, "memoria"), dice = aviso2(`Empieza ${orden[0]}`), pares = orden.map(() => 0);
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
          if (pares.reduce((x, y) => x + y) < FIGURAS.length) { dice.textContent = `¡Pareja! Otra vez ${orden[j]}`; return; }
          const tabla = crear("ul", null, "puntos");
          orden.map((n, k) => [n, pares[k]]).filter(([, p]) => p).sort((x, y) => y[1] - x[1]).forEach(([n, p]) => { const li = crear("li"); li.append(crear("span", n), crear("span", plural(p, "pareja"))); tabla.append(li); });
          caja.replaceChildren(aviso2("Manda 1 trago por cada pareja"), tabla, amarillo("Jugar otra vez", otra));
          return;
        }
        turno++;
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
    const quien = [orden[0], orden[1] || "El otro"], marcas = Array(9).fill(null), mesa = crear("div", null, "triqui"), dice = aviso2(`${quien[0]} juega con X`);
    const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    let van = 0, fin = false;
    marcas.forEach((_, i) => {
      const b = boton(null, null, () => {
        if (fin || marcas[i] !== null) return;
        const j = van++ % 2;
        marcas[i] = j;
        b.textContent = "XO"[j]; b.className = j ? "o" : "x"; b.setAttribute("aria-label", "XO"[j]);
        pitar(j ? 420 : 560, 0.05);
        const gana = LINEAS.find((l) => l.every((k) => marcas[k] === j));
        fin = !!gana || van === 9;
        gana?.forEach((k) => mesa.children[k].classList.add("gana"));
        dice.textContent = gana ? `Ganó ${quien[j]}. ${quien[1 - j]} toma 2` : fin ? "Empate: 1 trago cada uno" : `Le toca a ${quien[1 - j]} con ${"XO"[1 - j]}`;
        if (fin) { vibrar(100); caja.append(amarillo("Revancha", otra)); }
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
        espera(() => listo(Math.round(dif * 10), va >= 100 ? "se regó" : dif < 1.5 ? "¡perfecto!" : `${va < meta ? "le faltó" : "se pasó"} ${Math.round(dif)}%`), 900);
      };
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (t) return;
        b.setPointerCapture?.(e.pointerId);
        desde = performance.now();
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
});
