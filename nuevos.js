// Ocho juegos más para la pantalla grande, seis para cualquier tono y dos subidos de tono.
// p.rapido: una sola ronda, cuando el juego sale en una carta a mitad de otra partida (relampago(), en bolsillo.js)

/* ---------- Frases: * tibia, ** caliente, *** hirviendo ---------- */
const DILEMAS = [
  "Te pagan un millón al mes, pero ___", "Puedes comer lo que quieras sin engordar, pero ___", "Nunca vuelves a hacer fila, pero ___", "Hablas todos los idiomas, pero ___", "Te regalan una casa en la playa, pero ___", "Siempre encuentras parqueadero, pero ___",
  "Duermes cuatro horas y quedas como nuevo, pero ___", "Puedes hablar con los animales, pero ___", "Tu equipo gana siempre, pero ___", "Nunca te vuelve a dar guayabo, pero ___", "Vives cien años con salud, pero ___", "Puedes volar, pero ___",
  "Cantas como una estrella, pero ___", "Tu jefe te deja trabajar desde la casa, pero ___", "Tienes trago gratis de por vida, pero ___", "Te haces famoso mañana, pero ___", "Lees la mente, pero ___", "Tu celular nunca se descarga, pero ___",
  "Te ganas la lotería, pero ___", "Puedes volver al colegio con lo que sabes hoy, pero ___", "Nadie te vuelve a pedir plata prestada, pero ___", "Te vuelves invisible cuando quieras, pero ___", "Cocinas como tu abuela, pero ___", "Viajas gratis por el mundo, pero ___",
  "*Sales con la persona que más te gusta, pero ___", "*Todos los besos te salen perfectos, pero ___", "*Tu crush te escribe hoy, pero ___", "*Nadie se resiste a tu mirada, pero ___", "*Tienes una cita con alguien famoso, pero ___", "**Tienes el mejor sexo de tu vida, pero ___", "**Puedes durar toda la noche, pero ___", "**Tu cuerpo queda como siempre quisiste, pero ___",
  "**Cumples tu fantasía más rara, pero ___", "**Sabes qué le gusta a cada persona en la cama, pero ___", "**Te pagan por dormir sin ropa, pero ___", "***Haces un trío con quienes tú escojas, pero ___", "***Tienes ganas a toda hora y siempre hay con quién, pero ___", "***Te vas a otro cuarto con alguien de aquí, pero ___", "***Llegas al final cada vez que quieras, pero ___", "***Pasas una noche con tu ex, la mejor de todas, pero ___"];
const PARA_PALABRAS = [
  "¿Qué desayunaste hoy, con detalles?", "Describe a tu mamá brava", "¿Qué hay debajo de tu cama?", "¿Cómo se prepara un buen perro caliente?", "Cuenta la última vez que corriste", "¿Qué haces apenas llegas a la casa?", "Da las instrucciones para bañar un gato", "¿Cómo fue tu peor viaje en bus?",
  "¿Qué le dirías a tu yo de quince años?", "Describe tu barrio a un extraterrestre", "¿Qué llevas siempre en el bolso o los bolsillos?", "¿Cómo se baila bien una salsa?", "¿Qué comprarías con cincuenta mil pesos?", "Cuenta un sueño raro que hayas tenido", "¿Cómo se arregla un computador dañado?", "¿Qué pasa en una reunión de tu familia?", "¿Cómo convences a un niño de comer verduras?", "Describe el peor baño que has visto",
  "*¿Cómo es un beso perfecto?", "*¿Qué se pone alguien para una primera cita?", "*Describe tu último coqueteo", "**¿Qué pasa cuando se apaga la luz?", "**Da instrucciones para un buen masaje", "**Describe un motel con tres estrellas", "**¿Qué ruidos se oyen por la pared del vecino?", "***Cuenta qué harías con una noche entera y sin afán", "***Describe tu mejor movimiento sin decir dónde", "***¿Qué se hace primero cuando hay ganas?"];
const PRESTADAS = [
  "¿Qué dirá tu lápida?", "¿Por qué te echaron del trabajo?", "¿Cuál es tu grito de guerra?", "¿Qué le dijiste al policía?", "¿Cómo se llama tu primer disco?", "Vende este vaso en una frase", "¿Cuál es el secreto de la felicidad?", "¿Qué dice la galleta de la fortuna?", "¿Cómo empieza tu autobiografía?",
  "¿Qué pondrías en tu perfil de citas?", "¿Cuál es la regla número uno de esta casa?", "¿Qué prometes si te eligen presidente?", "¿Qué se le dice a una suegra?", "¿Cuál fue tu excusa por llegar tarde?", "¿Qué le pediste al genio?", "¿Cómo pides perdón?",
  "*¿Cuál es tu mejor frase para coquetear?", "*¿Qué le susurras a alguien en la pista de baile?", "**¿Qué gritas en el mejor momento?", "**¿Cómo se llama tu película para adultos?", "**¿Qué dice la reseña de tu última noche?", "***¿Qué le pides a alguien en la cama?", "***¿Cuál es tu palabra de seguridad y por qué?", "***¿Cómo describe tu ex tu mejor talento?"];
const INOCENTES = [
  "¿Qué te gusta hacer los domingos?", "¿Qué es lo mejor de tu mamá?", "¿Qué le pones a la hamburguesa?", "¿Qué haces cuando se va la luz?", "¿Qué te da miedo?", "¿Qué te gusta del mar?", "¿Qué opinas de los payasos?", "¿Qué le dirías a tu mascota?", "¿Qué haces cuando nadie te ve?", "¿Qué guardas en la nevera?",
  "¿Cómo te gustan las empanadas?", "¿Qué haces en un trancón?", "¿Qué te relaja?", "¿Qué fue lo último que compraste?", "¿Qué opinas del ajo?", "¿Cómo consuelas a un amigo?", "¿Qué haces si te sobra comida?", "¿Qué te llevarías a una isla?", "¿Cuál es tu plan ideal con la abuela?", "¿Cómo limpias la cocina?",
  "*¿Qué te gusta que te regalen?", "*¿Cómo te gusta el masaje?", "*¿Qué haces antes de dormir?", "**¿Cómo te comes un helado?", "**¿Qué es lo primero que haces en un hotel?", "**¿Qué tan larga te gusta una siesta?", "**¿Cómo pruebas si un colchón es bueno?", "***¿Cómo te gusta el banano?", "***¿Qué haces cuando algo no entra?", "***¿Cómo pides que sigan cuando te están rascando la espalda?", "***¿Qué dices cuando por fin terminas algo difícil?"];
const IDEAS_DIBUJO = [
  "un animal que no existe", "tu jefe en vacaciones", "un vegetal furioso", "un superhéroe con guayabo", "lo que vive en tu nevera", "una mascota peligrosa", "un robot enamorado", "el logo de un equipo pésimo", "un monstruo con sueño", "una abuela en moto", "un santo de los borrachos", "tu espíritu animal", "un postre triste", "un alienígena bailando",
  "*un corazón con malas intenciones", "*un beso que salió mal", "**una fruta coqueta", "**un cupido con guayabo", "***lo que se ve por el hueco de la chapa", "***una almohada con secretos"];
const PAPELES = [
  ["Van a robar un banco", "Tiene el plan", "Maneja el carro", "Se distrae con la señora de la fila", "Lo cuenta en redes al otro día"], ["Se quedaron en una isla", "Hace la fogata", "Pesca para todos", "Le habla a un coco", "Se come la última galleta a escondidas"], ["Arman una banda", "Canta", "Consigue los conciertos", "Toca la maraca, y mal", "Renuncia por ego"],
  ["Hay un apocalipsis zombi", "Dirige el grupo", "Consigue la comida", "Quiere adoptar un zombi", "Es la primera víctima"], ["Abren un restaurante", "Cocina", "Cuadra la caja", "Pelea con los clientes", "Se come las ganancias"], ["Un matrimonio de la familia", "Da el discurso", "Coge el ramo", "Llora desde la entrada", "Se cae en la pista"],
  ["Viajan en carro 12 horas", "Maneja", "Pone la música", "Pregunta si ya van a llegar", "Pide parar en cada baño"], ["Es una telenovela", "Protagonista", "Quien lo arregla todo", "Villano o villana", "Muere en el primer capítulo"], ["Se les fue la mano en la fiesta", "Pide el taxi", "Cuida a los demás", "Da un discurso de amistad", "Amanece en el piso"],
  ["Es un colegio", "Le pone orden", "Le copian la tarea", "Vende dulces", "Vive en rectoría"], ["Una casa embrujada", "Entra de primeras", "Trae la linterna", "Se hace amigo del fantasma", "Grita y se esconde detrás de otro"], ["Un paseo de olla", "Prende el fogón", "Trae el parlante", "Se baña con ropa", "Olvidó traer lo suyo"],
  ["*Una noche de coqueteo", "Da el primer paso", "Consigue tres teléfonos", "Se enamora en diez minutos", "Le escribe a su ex"], ["*Una película romántica", "Se roba el corazón de todos", "Da el beso final", "Interrumpe el beso", "Se queda en la zona de amistad"],
  ["**Un hotel para adultos", "Reserva el cuarto con jacuzzi", "Lleva la maleta de juguetes", "Hace más ruido", "Se queda dormido en lo mejor"], ["**Una escena para adultos", "Dirige", "Es la estrella", "Se ríe en plena toma", "Pide doble de cuerpo"], ["**Póker de prendas", "Gana con toda la ropa puesta", "Hace trampa para perder", "Propone subir la apuesta", "Se queda en medias"],
  ["***La noche se puso buena", "Propone irse a otro cuarto", "Dice que sí a todo", "Quiere mirar", "Rompe la cama"], ["***Un club de fantasías", "Tiene la más rara", "Trae las esposas", "Pone las reglas", "Pide repetir"], ["***Confesiones de motel", "Tiene tarjeta de cliente frecuente", "Entra sin taparse la cara", "Pide la hora extra", "Se deja algo olvidado"]];
const PREGUNTAS_CITA = [
  "*Me recoges para la primera cita. ¿A dónde vamos?", "*Convénceme de bailar contigo", "*¿Qué me cocinarías?", "*Dime un piropo que nunca me hayan dicho", "*¿Cómo sabré que te gusto?", "*Estamos en un ascensor y se va la luz. ¿Qué haces?", "**¿Dónde sería nuestro primer beso?", "**¿Qué te gusta que te hagan en el cuello?", "**Descríbeme tu mejor masaje",
  "**Llueve y no tengo cómo irme. ¿Qué propones?", "**¿Qué me dirías al oído?", "**¿Qué prenda mía durarías más en quitar?", "**¿Eres de besos lentos o con afán?", "***Tenemos una hora y un cuarto. ¿Por dónde empiezas?", "***¿Qué harías para que no quiera irme?", "***¿Qué sabes hacer que me vaya a gustar?", "***Cuéntame una fantasía donde quepo yo", "***¿Mandas tú o mando yo?"];
const PREMIOS_CITA = ["*Un baile pegado de una canción", "*Un abrazo largo y un beso en la mejilla", "*Hablarse al oído durante un minuto", "**Un beso de 10 segundos", "**Tres besos en el cuello, por turnos", "**Un minuto en las piernas del otro", "***Un beso hasta que el grupo cuente 30", "***Tres minutos a solas en otro cuarto", "***Quitarle una prenda al otro, despacio"];

/* ---------- Herramientas ---------- */
const estan = (p) => aqui(p).filter((j) => j.en);
const cuantasRondas = (p, n) => (p.rapido ? 1 : n);
const numeradas = (lista_) => lista_.forEach((el, i) => el.style.setProperty("--i", i));
const marcar = async (p) => { if (!p.rapido) await marcadorFiesta(p); };
// Todos votan por lo que hicieron los demás. dicen: [{ j (de quién es), t (lo que se lee), el (cómo se ve), junto: otros que ganan }]
async function votarMuro(p, titulo, dicen, { pregunta, vale = 100, clase = "", seg = 40, castigo = "Nadie votó por la tuya." }) {
  const cajas = dicen.map((d) => d.el || tarjeta(d.t)), cuantos = dicen.length > 4 ? 2 : 1, votan = conectados().filter((j) => dicen.some((d) => d.j !== j));
  numeradas(cajas);
  const e = escena(`e-muro ${clase} n${dicen.length}`, cabe("h2", titulo, "tema"), cajas);
  await andar(2500);
  const suyas = (j) => dicen.map((d, i) => ({ i, t: d.t })).filter((o) => dicen[o.i].j !== j);
  const r = await pedir(votan, (j) => ({ k: "elige", pregunta: cuantos > 1 && suyas(j).length > 1 ? "Escoge las dos mejores" : pregunta, cuantas: Math.min(cuantos, suyas(j).length), ops: suyas(j) }),
    { seg, valida: (x, j) => { const l = [...new Set([x].flat())].filter((i) => dicen[i] && dicen[i].j !== j); return l.length && l.length <= cuantos ? l : undefined; } });
  const g = agrupar(r, dicen.length), alto = Math.max(...g.map((v) => v.length));
  await suspenso();
  cajas.forEach((t, i) => {
    t.append(caritas(g[i]), crear("small", dicen[i].firma || dicen[i].j.nombre, "autor"));
    t.classList.add(alto && g[i].length === alto ? "gana" : "pierde");
    sumar(p, dicen[i].j, g[i].length * vale);
    (dicen[i].junto || []).forEach((o) => sumar(p, o, (g[i].length * vale) / 2));
  });
  efecto("si"); pintarGente(); caber(e);
  await brindis(p, dicen.filter((_, i) => !g[i].length).map((d) => [d.j, 1, castigo]), 6500);
  return g;
}

/* ---------- Mitad y mitad ---------- */
async function mitades(p) {
  const vueltas = cuantasRondas(p, p.gente.length < 5 ? 2 : 1);
  for (let v = 0; v < vueltas; v++) {
    const gente = revolver(estan(p)), temas = frases("dilemas", DILEMAS, gente.length);
    if (gente.length < 3) return;
    const suyo = new Map(gente.map((j, i) => [j.id, temas[i].replace("___", "").trim()]));
    escena("e-escriben", ronda(v + 1, vueltas), crear("h1", "Pónganle un pero"), crear("p", "Que la mitad diga que sí y la otra mitad que no.", "nota-esc"));
    const r = await pedir(gente, (j) => ({ k: "texto", pregunta: `${suyo.get(j.id)}…`, max: 60, boton: "Enviar", nota: "Que no sea tan fácil decidirse. Ganas más entre más dividida quede la sala." }), { seg: 70, valida: (x) => limpio(x, 60).replace(/^(\.\.\.|…|pero )/i, "").trim() || undefined });
    const mudos = gente.filter((j) => !r.has(j.id));
    if (mudos.length) { escena("e-escriben", crear("h1", "Hay quien no escribió")); await brindis(p, mudos.map((j) => [j, 1, "No escribiste nada."]), 3500); }
    const salen = gente.filter((j) => r.has(j.id)).slice(0, p.rapido ? 3 : 8);
    for (const [k, j] of salen.entries()) {
      const votan = conectados().filter((o) => o !== j), frase_ = `${suyo.get(j.id)} ${r.get(j.id)}`;
      if (!tele.gente.includes(j) || votan.length < 2) continue;
      const lados = ["Lo acepto", "Ni loco"].map((t) => tarjeta(t)), caja = crear("div", null, "lados mitades");
      caja.append(lados[0], crear("i", "o"), lados[1]);
      const e = escena("e-duelo", crear("p", `Dilema ${k + 1} de ${salen.length}`, "va-ronda"), cabe("h2", frase_, "tema"), caja);
      decir(frase_);
      const w = await pedir(votan, () => ({ k: "elige", pregunta: frase_, ops: [{ i: 0, t: "Lo acepto", c: "si" }, { i: 1, t: "Ni loco", c: "no" }] }), { seg: 24, valida: (x) => entero(x, 0, 1) });
      const g = agrupar(w, 2), [a, b] = g.map((x) => x.length), total = a + b;
      await suspenso(1200);
      lados.forEach((l, i) => { l.append(caritas(g[i]), crear("strong", String(g[i].length))); l.classList.add(g[i].length >= g[1 - i].length ? "gana" : "pierde"); });
      const parejo = total ? 1 - Math.abs(a - b) / total : 0, partida = total > 1 && Math.abs(a - b) <= 1;
      sumar(p, j, Math.round(parejo * 200));
      if (partida) e.append(crear("div", "¡Partidos!", "sello"));
      efecto(partida ? "si" : "no"); pintarGente(); caber(e);
      await brindis(p, partida ? (a === b ? g.flat() : g[a < b ? 0 : 1]).map((o) => [o, 1, `${j.nombre} partió la sala.`]) : !a || !b ? [[j, 2, "Todos contestaron lo mismo."]] : g[a < b ? 0 : 1].map((o) => [o, 1, "Quedaste con los que son menos."]), 5000);
    }
    if (v < vueltas - 1) await marcar(p);
  }
}

/* ---------- Palabras prestadas ---------- */
const PEGANTE = ["y", "de", "con", "el", "la", "un", "una", "mi", "tu", "a", "en", "que", "no", "por", "muy", "es", "me", "sin"];
async function prestadas(p) {
  const rondas = cuantasRondas(p, 3), gente0 = estan(p);
  if (gente0.length < 3) return;
  const cuantas = gente0.length < 5 ? 2 : 1, para = frases("palabras", PARA_PALABRAS, gente0.length * cuantas), temas = frases("prestadas", PRESTADAS, rondas);
  escena("e-escriben", crear("h1", "Contesten con ganas"), crear("p", "Entre más raras sean sus palabras, mejor: se las van a robar.", "nota-esc"));
  const r = await pedir(gente0, (j) => ({ k: "serie", partes: Array.from({ length: cuantas }, (_, i) => ({ k: "texto", pregunta: para[gente0.indexOf(j) * cuantas + i], max: 90, boton: i + 1 < cuantas ? "Siguiente" : "Enviar", nota: "Escribe una frase larga, con palabras curiosas." })) }),
    { seg: 80, valida: (x) => (Array.isArray(x) && x.some((t) => limpio(t, 90)) ? x.slice(0, cuantas).map((t) => limpio(t, 90)) : undefined), espera: "Ahora las palabras cambian de dueño." });
  const partir = (t) => t.split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").slice(0, 18)).filter((w) => w && !PEGANTE.includes(w.toLowerCase()));
  const bolsa = gente0.flatMap((j) => (r.get(j.id) || []).flatMap(partir).map((w) => ({ w, de: j.id })));
  const RELLENO = "empanada suegra guayabo gallina jefe baile plata secreto burro nevera cumbia chisme lunes perfume abuela tornillo".split(" ").map((w) => ({ w, de: null }));
  for (let k = 0; k < rondas; k++) {
    const gente = estan(p), tema_ = temas[k];
    if (gente.length < 3) return;
    const tiene = new Map(gente.map((j) => {
      const vistas = new Set(), ajenas = revolver(bolsa.filter((b) => b.de !== j.id)).concat(revolver(RELLENO)).map((b) => b.w).filter((w) => !vistas.has(w.toLowerCase()) && vistas.add(w.toLowerCase())).slice(0, 14);
      return [j.id, [...revolver(ajenas), ...PEGANTE]];
    }));
    escena("e-escriben", ronda(k + 1, rondas), cabe("h1", tema_, "tema"), crear("p", "Armen la respuesta con palabras de los demás.", "nota-esc"));
    decir(tema_);
    const w = await pedir(gente, (j) => ({ k: "arma", pregunta: tema_, palabras: tiene.get(j.id), propias: 14, max: 10 }), { seg: 75, valida: (x, j) => { const l = Array.isArray(x) ? x.filter((i) => tiene.get(j.id)[i] !== undefined).slice(0, 10) : []; return l.length ? l.map((i) => tiene.get(j.id)[i]).join(" ").replace(/^./, (c) => c.toUpperCase()) : undefined; } });
    const dicen = revolver(gente.filter((j) => w.has(j.id)).map((j) => ({ j, t: w.get(j.id) })));
    if (dicen.length < 2) continue;
    await votarMuro(p, tema_, dicen, { pregunta: "¿Cuál es la mejor?", vale: k === rondas - 1 && !p.rapido ? 200 : 100 });
    if (k < rondas - 1) await marcar(p);
  }
}

/* ---------- Fuera de contexto ---------- */
async function contexto(p) {
  const rondas = cuantasRondas(p, 2);
  for (let k = 0; k < rondas; k++) {
    const gente = revolver(estan(p)), n = gente.length;
    if (n < 3) return;
    const temas = frases("inocentes", INOCENTES, n);
    escena("e-escriben", ronda(k + 1, rondas), crear("h1", "Contesten normal"), crear("p", "Una pregunta inocente para cada uno. Todavía.", "nota-esc"));
    const r = await pedir(gente, (j) => ({ k: "texto", pregunta: temas[gente.indexOf(j)], max: 50, boton: "Enviar", nota: "Contesta en serio, con una frase corta. No repitas la pregunta." }), { seg: 45, valida: (x) => limpio(x, 50) || undefined, espera: "Alguien le va a cambiar la pregunta." });
    // A cada uno le llega la respuesta de otra persona, sin la pregunta que era
    const dichas = gente.filter((j) => r.has(j.id));
    if (dichas.length < 2) continue;
    const victima = (j) => { const i = dichas.indexOf(j); return i < 0 ? dichas[gente.indexOf(j) % dichas.length] : dichas[(i + 1) % dichas.length]; };
    escena("e-escriben", ronda(k + 1, rondas), crear("h1", "Ahora cámbienles la pregunta"), crear("p", "Que la respuesta quede lo peor posible.", "nota-esc"));
    const q = await pedir(gente, (j) => ({ k: "texto", pregunta: `${victima(j).nombre} contestó: «${r.get(victima(j).id)}»`, max: 70, boton: "Enviar", nota: `¿A qué pregunta? Invéntate una que deje mal a ${victima(j).nombre}.` }), { seg: 65, valida: (x) => { const t = limpio(x, 70).replace(/^[¿\s]+|[?\s]+$/g, ""); return t ? `¿${t.replace(/^./, (c) => c.toUpperCase())}?` : undefined; }, espera: "Ay, ay, ay." });
    const obras = revolver(gente.filter((j) => q.has(j.id))).slice(0, 8), dicen = [];
    for (const j of obras) {
      const v = victima(j), quien = persona(v, "susto"), globo = tarjeta(`«${r.get(v.id)}»`);
      const e = escena("e-votan e-contexto", cabe("h2", q.get(j.id), "tema"));
      decir(q.get(j.id)); aTodos(mirar(q.get(j.id), "Mira la pantalla.", "duda"));
      await andar(2300);
      const fila = crear("div", null, "contesta"); fila.append(quien, globo); e.append(fila); caber(e);
      efecto("no"); decir(r.get(v.id));
      await andar(3000);
      dicen.push({ j, t: `${q.get(j.id)} «${r.get(v.id)}»`, firma: `${j.nombre} contra ${v.nombre}`, junto: [v] });
    }
    if (dicen.length > 1) await votarMuro(p, "¿Cuál quedó peor?", dicen, { pregunta: "¿Cuál quedó peor?", clase: "largo", castigo: "Nadie votó por tu pregunta." });
    if (k < rondas - 1) await marcar(p);
  }
}

/* ---------- Camisetas ---------- */
// Menos puntos en cada trazo, para mandar el dibujo a otro celular
function aligerar(trazos, tope = 700) {
  const total = trazos.reduce((s, t) => s + t.p.length / 2, 0), paso = Math.max(1, Math.ceil(total / (tope / 2)));
  return trazos.slice(0, 120).map(({ c, p: q }) => { const s = []; for (let i = 0; i < q.length; i += 2) if (!((i / 2) % paso) || i >= q.length - 2) s.push(q[i], q[i + 1]); return { c, p: s }; });
}
const TELAS = ["#ffd23f", "#8fd3e8", "#ff9d8a", "#a6d24b", "#d3b1f0", "#fff3dc"];
function camiseta({ arte, lema, tela }) {
  const c = crear("div", null, "camiseta"), t = crear("div", null, "tela");
  c.style.setProperty("--tela", TELAS[tela % TELAS.length]);
  t.innerHTML = '<svg viewBox="0 0 200 210" aria-hidden="true"><path d="M66 8Q100 34 134 8L160 20 196 62 168 86 156 74V204H44V74L32 86 4 62 40 20z"/></svg>';
  t.append(cuadro(arte), cabe("p", lema));
  c.append(t);
  return c;
}
async function camisetas(p) {
  const gente = estan(p), n = gente.length;
  if (n < 3) return;
  const ideas = frases("ideas", IDEAS_DIBUJO, n);
  escena("e-escriben", crear("h1", "Dibujen algo para una camiseta"), crear("p", "Lo que quieran. Si no se les ocurre, el celular les da una idea.", "nota-esc"));
  const d = await pedir(gente, (j) => ({ k: "dibuja", pregunta: `Idea: ${ideas[gente.indexOf(j)]}`, libre: true }), { seg: p.rapido ? 60 : 80, valida: limpiarDibujo, espera: "Qué obra. Ahora faltan las frases." });
  escena("e-escriben", crear("h1", "Ahora escriban frases"), crear("p", "Para una camiseta cualquiera: no saben con qué dibujo van a caer.", "nota-esc"));
  const l = await pedir(gente, () => ({ k: "serie", partes: [1, 2].map((i) => ({ k: "texto", pregunta: i > 1 ? "Otra frase" : "Una frase para una camiseta", max: 36, boton: i > 1 ? "Enviar" : "Siguiente", nota: "Un lema, un grito, un consejo pésimo…" })) }), { seg: 60, valida: (x) => { const t = Array.isArray(x) ? x.map((y) => limpio(y, 36)).filter(Boolean) : []; return t.length ? t.slice(0, 2) : undefined; } });
  const artes = gente.filter((j) => d.has(j.id)).map((j) => ({ j, a: aligerar(d.get(j.id)) })), lemas = gente.flatMap((j) => (l.get(j.id) || []).map((t) => ({ j, t })));
  if (artes.length < 2 || lemas.length < 2) { escena("e-escriben", crear("h1", "No alcanzó la tela"), crear("p", "Faltaron dibujos o frases.", "nota-esc")); return brindis(p, gente.filter((j) => !d.has(j.id) || !l.has(j.id)).map((j) => [j, 1, "Te faltó material."]), 4000); }
  // A cada uno le tocan dibujos y frases de los demás. Se reparten en orden para que salgan todos
  const mazoA = revolver(artes), mazoL = revolver(lemas), toca = new Map(gente.map((j, i) => {
    const de = (lista_, cuantos) => { const giro = lista_.map((_, k) => lista_[(i * cuantos + k) % lista_.length]), ajenas = giro.filter((x) => x.j !== j); return (ajenas.length ? ajenas : giro).slice(0, cuantos); };
    return [j.id, { a: de(mazoA, 2), l: de(mazoL, 3) }];
  }));
  escena("e-escriben", crear("h1", "Armen la camiseta"), crear("p", "Junten un dibujo con una frase. Ninguno es suyo.", "nota-esc"));
  const c = await pedir(gente, (j) => ({ k: "serie", partes: [{ k: "elige", pregunta: "Escoge el dibujo", ops: toca.get(j.id).a.map((x, i) => ({ i, d: x.a, t: `Dibujo ${i + 1}` })) }, { k: "elige", pregunta: "Escoge la frase", ops: toca.get(j.id).l.map((x, i) => ({ i, t: x.t })) }] }),
    { seg: 50, valida: (x, j) => { const s = toca.get(j.id); return Array.isArray(x) && s.a[x[0]] ? [x[0], s.l[x[1]] ? x[1] : 0] : undefined; } });
  let quedan = gente.filter((j) => c.has(j.id)).map((j, i) => { const s = toca.get(j.id), [a, b] = c.get(j.id); return { j, arte: s.a[a].a, lema: s.l[b].t, tela: i, junto: [...new Set([s.a[a].j, s.l[b].j])].filter((o) => o !== j) }; });
  if (quedan.length < 2) return;
  const votar = (grupo, titulo, vale) => votarMuro(p, titulo, grupo.map((x) => ({ j: x.j, t: x.lema, el: camiseta(x), junto: x.junto, firma: `La armó ${x.j.nombre}` })), { pregunta: "¿Cuál te pondrías?", clase: "e-ropa", vale, seg: 25, castigo: "Nadie se pondría la tuya." });
  // Con mucha gente hay desfile por grupos y una final con las que ganaron
  if (quedan.length > 4) {
    const partes = quedan.length > 8 ? 3 : 2, grupos = Array.from({ length: partes }, (_, i) => quedan.filter((__, k) => k % partes === i)), ganan = [];
    for (const [i, g] of grupos.entries()) { const v = await votar(g, `Desfile ${i + 1} de ${partes}`, 100), alto = Math.max(...v.map((x) => x.length)); ganan.push(g[v.findIndex((x) => x.length === alto)]); }
    quedan = ganan;
  }
  const v = await votar(quedan, quedan.length === n ? "¿Cuál se pondrían?" : "La gran final", 150), alto = Math.max(...v.map((x) => x.length)), gana = quedan[v.findIndex((x) => x.length === alto)];
  if (!tele.gente.includes(gana.j)) return;
  escena("e-obra e-prenda", crear("p", "La camiseta de la noche", "va-ronda"), camiseta(gana), crear("p", `La armó ${gana.j.nombre}${gana.junto.length ? `, con ayuda de ${lista(gana.junto.map((o) => o.nombre))}` : ""}.`, "nota-esc"));
  melodia([523, 659, 784]); petalos($("tele"));
  await andar(5500);
}

/* ---------- Reparto de papeles ---------- */
async function papeles(p) {
  const rondas = cuantasRondas(p, 3), temas = frases("papeles", PAPELES, rondas);
  for (let k = 0; k < rondas; k++) {
    const gente = estan(p), [donde, ...roles] = temas[k], van = gente.length < 4 ? [roles[0], ...roles.slice(1, gente.length - 1), roles[3]] : roles;
    if (gente.length < 3) return;
    const caja = crear("div", null, "opciones-tele papeles n4"), cajas = van.map((t) => tarjeta(t));
    numeradas(cajas); caja.append(...cajas);
    const e = escena("e-adivina e-papeles", ronda(k + 1, rondas), cabe("h1", donde, "tema"), caja);
    decir(`${donde}. ¿Quién hace qué?`);
    const r = await pedir(gente, () => ({ k: "serie", unico: true, partes: van.map((t, i) => ({ k: "elige", pregunta: t, nota: `${donde}. Papel ${i + 1} de ${van.length}.`, ops: opsGente(gente) })) }), { seg: 60, valida: (x) => (Array.isArray(x) && x.length ? van.map((_, i) => entero(x[i], 0, gente.length - 1) ?? -1) : undefined) });
    if (!r.size) continue;
    const bien = new Map(gente.map((j) => [j.id, 0])), yaTiene = new Set(), toman_ = [];
    for (let i = 0; i < van.length; i++) {
      const votos = gente.map((_, q) => [...r].filter(([, x]) => x[i] === q).map(([id]) => id)), libres = [...gente.keys()].filter((q) => !yaTiene.has(q));
      const q = libres.reduce((a, b) => (votos[b].length > votos[a].length ? b : a)), con = votos[q].map((id) => tele.gente.find((j) => j.id === id)).filter(Boolean);
      if (!con.length) { cajas[i].classList.add("sobra"); continue; }
      yaTiene.add(q);
      cajas[i].classList.add("mira");
      await suspenso(1100);
      cajas[i].classList.replace("mira", i === van.length - 1 ? "mentira" : "verdad");
      cajas[i].append(persona(gente[q], i === van.length - 1 ? "susto" : "risa", `${con.length} de ${r.size}`));
      con.forEach((j) => { bien.set(j.id, bien.get(j.id) + 1); sumar(p, j, con.length > 1 ? 50 : 0); });
      if (i === van.length - 1) toman_.push([gente[q], 1, `Te dieron este papel: ${van[i].toLowerCase()}.`]);
      efecto("si"); pintarGente(); caber(e); decir(`${van[i]}: ${gente[q].nombre}.`);
      await andar(1900);
    }
    gente.forEach((j) => { if (r.has(j.id) && !bien.get(j.id)) toman_.push([j, 1, "No coincidiste con nadie."]); });
    await brindis(p, toman_, 5200);
    if (k < rondas - 1) await marcar(p);
  }
}

/* ---------- Último en pie ---------- */
async function ultimo(p) {
  const VIDAS = 3, tope = p.rapido ? 1 : 9, temas = frases("trivias", TRIVIAS, tope), vidas = new Map(p.gente.map((j) => [j.id, VIDAS])), racha = new Map();
  const vivo = (j) => vidas.get(j.id) > 0, vivos = () => estan(p).filter(vivo);
  const corazones = (j) => { const c = crear("div", null, "vidas"); c.setAttribute("aria-label", plural(vidas.get(j.id), "vida")); c.append(...Array.from({ length: VIDAS }, (_, i) => { const x = dibujito(i < vidas.get(j.id) ? "corazon" : "corazonroto"); x.classList.toggle("perdida", i >= vidas.get(j.id)); return x; })); return c; };
  const fila = (gente, cara) => { const f = crear("div", null, "fila-gente con-vidas"); f.append(...gente.map((j) => { const q = persona(j, vivo(j) ? cara?.(j) || "feliz" : "mareado"); q.classList.toggle("fantasma", !vivo(j)); q.append(corazones(j)); return q; })); return f; };
  for (let k = 0; k < tope; k++) {
    const gente = estan(p);
    if (gente.length < 2 || (vivos().length < 2 && k)) break;
    const [q, buena, ...malas] = temas[k], ops = revolver([buena, ...malas]), ok = ops.indexOf(buena), caja = crear("div", null, "opciones-tele n4 colores"), cajas = ops.map((t) => tarjeta(t));
    numeradas(cajas); caja.append(...cajas);
    const e = escena("e-adivina e-trivia", crear("p", `Pregunta ${k + 1}. Quedan ${vivos().length} en pie`, "va-ronda"), cabe("h1", q, "tema"), caja);
    decir(q); aTodos((j) => mirar("Atención", q, "duda"));
    await andar(2200);
    const r = await pedir(gente, (j) => ({ k: "elige", pregunta: q, colores: true, nota: vivo(j) ? "" : "Eres un fantasma. Con dos seguidas, revives.", ops: ops.map((t, i) => ({ i, t })) }), { seg: 16, valida: (x) => entero(x, 0, 3) });
    const g = agrupar(r, 4);
    await suspenso(900);
    cajas.forEach((c, i) => { c.classList.add(i === ok ? "verdad" : "sobra"); if (g[i].length) c.append(caritas(g[i], i === ok ? "risa" : "triste")); });
    const bien = g[ok];
    bien.forEach((j) => sumar(p, j, 100));
    efecto(bien.length ? "si" : "no"); pintarGente(); caber(e);
    await andar(2600);
    const reviven = gente.filter((j) => { if (vivo(j)) return false; racha.set(j.id, bien.includes(j) ? (racha.get(j.id) || 0) + 1 : 0); return racha.get(j.id) > 1; });
    reviven.forEach((j) => { vidas.set(j.id, 1); racha.set(j.id, 0); });
    const caen = vivos().filter((j) => !bien.includes(j) && !reviven.includes(j));
    if (!caen.length) {
      escena("e-votan", crear("h1", reviven.length ? `${lista(reviven.map((j) => j.nombre))} ${reviven.length > 1 ? "vuelven" : "vuelve"} del más allá` : "Todos se salvan"), fila(gente));
      await andar(3000);
      continue;
    }
    // Quienes fallaron se la juegan: unas veces con las copas, otras escogiendo un número que nadie más escoja
    const copas = k % 2 === 0 || caen.length === 1, malasCopas = Math.min(3, 1 + Math.floor(k / 3)), otros = gente.filter((j) => !caen.includes(j));
    const mesa = crear("div", null, "copas-tele"), sitios = rango(0, copas ? 3 : 4).map((i) => { const c = tarjeta(String(i + 1)); if (copas) c.prepend(dibujito("coctel")); return c; });
    numeradas(sitios); mesa.append(...sitios);
    const f = escena("e-votan e-copas", crear("h1", copas ? `Hay veneno en ${malasCopas === 1 ? "una copa" : `${malasCopas} copas`}` : "Que nadie escoja tu número"), crear("p", `${lista(caen.map((j) => j.nombre))}: ${copas ? `cada quien escoge una copa.${otros.length ? " Los demás ponen el veneno." : ""}` : "si dos escogen el mismo, pierden una vida."}`, "nota-esc"), mesa);
    decir(copas ? "Escojan una copa." : "Escojan un número.");
    const w = await pedir(copas ? gente : caen, (j) => ({ k: "elige", pregunta: caen.includes(j) ? (copas ? "¿Qué copa te tomas?" : "Escoge un número") : "¿Dónde pones el veneno?", ops: sitios.map((_, i) => ({ i, t: copas ? `Copa ${i + 1}` : String(i + 1) })) }), { seg: 16, valida: (x) => entero(x, 0, sitios.length - 1) });
    const suya = (j) => w.get(j.id) ?? Math.floor(Math.random() * sitios.length);
    const escogen = new Map(caen.map((j) => [j, suya(j)])), votos = sitios.map((_, i) => otros.filter((j) => w.get(j.id) === i).length + Math.random() * 0.9);
    const veneno = copas ? [...sitios.keys()].sort((a, b) => votos[b] - votos[a]).slice(0, malasCopas) : [...sitios.keys()].filter((i) => [...escogen.values()].filter((x) => x === i).length > 1);
    sitios.forEach((c, i) => { const los = caen.filter((j) => escogen.get(j) === i); if (los.length) c.append(caritas(los, "susto")); });
    caber(f);
    await suspenso(1800);
    sitios.forEach((c, i) => c.classList.add(veneno.includes(i) ? "mentira" : "verdad"));
    const pierden = caen.filter((j) => veneno.includes(escogen.get(j)));
    pierden.forEach((j) => vidas.set(j.id, vidas.get(j.id) - 1));
    efecto(pierden.length ? "no" : "si"); vibrar(60);
    await andar(2300);
    const mueren = pierden.filter((j) => !vivo(j));
    escena("e-votan", crear("h1", mueren.length ? `${lista(mueren.map((j) => j.nombre))} ${mueren.length > 1 ? "son fantasmas" : "es un fantasma"}` : pierden.length ? "Una vida menos" : "¡Se salvaron!"), fila(gente, (j) => (pierden.includes(j) ? "triste" : caen.includes(j) ? "risa" : "feliz")));
    await brindis(p, pierden.map((j) => [j, 1, copas ? "Te tocó el veneno." : "Escogieron el mismo número."]), 4300);
  }
  estan(p).forEach((j) => sumar(p, j, vidas.get(j.id) * 100));
  pintarGente();
}

/* ---------- Cita a ciegas (picante) ---------- */
async function cita(p) {
  const rondas = cuantasRondas(p, 2), yaFue = [];
  for (let k = 0; k < rondas; k++) {
    const gente = activos(p);
    if (gente.length < 3) return;
    escena("e-escriben", ronda(k + 1, rondas), crear("h1", "¿Quién busca una cita?"), crear("p", "Contesten en secreto. Una persona pregunta y las demás la enamoran sin decir quiénes son.", "nota-esc"));
    const r = await pedir(gente, () => ({ k: "elige", pregunta: "¿Qué quieres hacer en esta cita?", nota: "Es secreto. Decir que no es gratis.", ops: [{ i: 1, t: "Que me enamoren" }, { i: 2, t: "Enamorar" }, { i: 3, t: "Cualquiera de las dos" }, { i: 0, t: "Esta vez solo miro", c: "no" }] }), { seg: 20, valida: (x) => entero(x, 0, 3), espera: "Tu respuesta queda en secreto." });
    const quiere = (j, ...n) => n.includes(r.get(j.id)) && tele.gente.includes(j), buscan = gente.filter((j) => quiere(j, 1, 3)), nuevos = buscan.filter((j) => !yaFue.includes(j));
    const posibles = revolver(nuevos.length ? nuevos : buscan).sort((a, b) => (r.get(a.id) === 3) - (r.get(b.id) === 3)), j = posibles.find((x) => gente.filter((o) => o !== x && quiere(o, 2, 3)).length > 1);
    if (!j) { escena("e-votan", crear("h1", "Hoy no hay cita"), crear("p", "No alcanzó la gente. Nadie toma.", "nota-esc")); aTodos(mirar("Hoy no hay cita", "Nadie sabrá qué contestaste.")); await andar(3200); continue; }
    yaFue.push(j);
    const compiten = revolver(gente.filter((o) => o !== j && quiere(o, 2, 3))).slice(0, 5), apodos = ["Tequila", "Ron", "Mezcal", "Ginebra", "Vodka"], preguntas = frases("cita", PREGUNTAS_CITA, 6);
    const dicho = compiten.map(() => []);
    for (let q = 0; q < 2; q++) {
      const tres = preguntas.slice(q * 3, q * 3 + 3);
      escena("e-votan", persona(j, "amor"), crear("h1", `${j.nombre} hace la pregunta ${q + 1}`), crear("p", `Compiten ${lista(apodos.slice(0, compiten.length))}. ¿Quiénes serán?`, "nota-esc"));
      const cual = (await pedir([j], () => ({ k: "elige", pregunta: "¿Qué les preguntas?", ops: tres.map((t, i) => ({ i, t })) }), { seg: 20, valida: (x) => entero(x, 0, 2) })).get(j.id) ?? 0;
      escena("e-votan", persona(j, "amor"), cabe("h1", tres[cual], "tema"), crear("p", "Quienes compiten están escribiendo.", "nota-esc"));
      decir(tres[cual]);
      const w = await pedir(compiten, (o) => ({ k: "texto", pregunta: tres[cual], max: 70, boton: "Enviar", nota: `Eres ${apodos[compiten.indexOf(o)]}. Que no se note quién eres.` }), { seg: 50, valida: (x) => limpio(x, 70) || undefined });
      dicho.forEach((d, i) => d.push(w.get(compiten[i].id) || "(se quedó sin palabras)"));
      const e = escena(`e-muro e-cita n${compiten.length}`, cabe("h2", tres[cual], "tema"), compiten.map((_, i) => { const t = tarjeta(dicho[i][q]); t.append(crear("small", apodos[i], "autor")); t.style.setProperty("--i", i); return t; }));
      caber(e); aTodos(mirar("Lean las respuestas", "Nadie diga cuál es la suya.", "picaro"));
      await andar(3500 + compiten.length * 1200);
    }
    const e = escena(`e-muro e-cita n${compiten.length}`, cabe("h2", `${j.nombre}, ¿con quién sales?`, "tema"), compiten.map((_, i) => { const t = tarjeta(dicho[i][1]); t.append(crear("small", apodos[i], "autor")); t.style.setProperty("--i", i); return t; }));
    const con = (await pedir([j], () => ({ k: "elige", pregunta: "¿Con quién te quedas?", nota: "Se sabrá quién es.", ops: compiten.map((_, i) => ({ i, t: `${apodos[i]}: ${dicho[i].join(" / ")}` })) }), { seg: 35, valida: (x) => entero(x, 0, compiten.length - 1) })).get(j.id) ?? 0, o = compiten[con];
    await suspenso(2000);
    [...e.querySelectorAll(".papel")].forEach((t, i) => t.classList.add(i === con ? "gana" : "pierde"));
    sumar(p, o, 200); sumar(p, j, 100); pintarGente();
    if (!tele.gente.includes(o) || !tele.gente.includes(j)) continue;
    const dos = crear("div", null, "fila-gente"); dos.append(persona(j, "amor"), persona(o, "amor"));
    escena("e-votan", crear("p", `${apodos[con]} era…`, "va-ronda"), dos, crear("h1", `${o.nombre} y ${j.nombre}`), crear("p", "Les estamos preguntando algo en secreto.", "nota-esc"));
    melodia([523, 659, 784]); petalos($("tele")); decir(`${apodos[con]} era ${o.nombre}.`);
    const [premio] = frases("premios", PREMIOS_CITA, 1);
    const s = await pedir([j, o], (x) => siNo(`Su premio: ${premio[0].toLowerCase()}${premio.slice(1)}. ¿Quieres?`, "Sí quiero", "Mejor brindamos", `Con ${x === j ? o.nombre : j.nombre}. Solo pasa si los dos dicen que sí, y no se dirá quién dijo que no.`), { seg: 20, valida: (x) => entero(x, 0, 1), espera: "Mira la pantalla." });
    if ([j, o].every((x) => s.get(x.id) === 1)) {
      const f = crear("div", null, "fila-gente"); f.append(persona(j, "beso"), persona(o, "beso"));
      escena("e-votan", crear("p", "Los dos dijeron que sí", "va-ronda"), f, cabe("h1", premio, "tema"));
      decir(premio);
      await cumplir([j, o], premio, 28000);
    }
    await brindis(p, compiten.filter((x) => x !== o).map((x) => [x, 1, `${j.nombre} escogió a ${o.nombre}.`]), 4500);
  }
}

/* ---------- Prenda o verdad (picante) ---------- */
async function prendas(p) {
  const rondas = cuantasRondas(p, 6), retos = [...revolver(["toques", "siete", "reflejo", "tinta", "orden"]), "reflejo", "toques"], verdades = frases("verdades", VERDADES, rondas * 2), lleva = new Map();
  for (let k = 0; k < rondas; k++) {
    const id = retos[k % retos.length], t = RETOS[id], gente = activos(p);
    if (gente.length < 2) return;
    escena("e-reto", ronda(k + 1, rondas), crear("h1", t.nombre), cabe("p", `${t.texto} Quien quede de último escoge: prenda, verdad o pasar.`, "tema"));
    aTodos(mirar(t.nombre, t.texto, "bravo")); decir(`${t.nombre}. ${t.texto}`);
    await andar(4600);
    const r = await pedir(gente, () => ({ k: "reto", id, texto: t.texto }), { seg: 34, valida: (x) => (Number.isFinite(x) && x >= 0 ? Math.min(Math.round(x), t.tope) : undefined) });
    const nota = (j) => r.get(j.id) ?? (t.mas ? -1 : Infinity), van = [...gente].sort((a, b) => (t.mas ? nota(b) - nota(a) : nota(a) - nota(b)) || 0), j = azar(van.filter((o) => nota(o) === nota(van.at(-1)))), gana = van[0];
    if (!r.size) continue;
    const barras = crear("div", null, "barras retos");
    barras.append(...van.map((o, i) => { const f = persona(o, o === gana ? "risa" : o === j ? "triste" : "feliz"); f.style.setProperty("--i", van.length - 1 - i); f.append(crear("strong", r.has(o.id) ? t.dice(nota(o)) : "no jugó")); if (o === gana) f.classList.add("gana"); return f; }));
    escena("e-barras", crear("h1", `${j.nombre} quedó de último`), barras);
    sumar(p, gana, 100); efecto("si"); pintarGente();
    await andar(3200);
    if (!tele.gente.includes(j)) continue;
    escena("e-votan", persona(j, "picaro"), crear("h1", `${j.nombre}: ¿prenda o verdad?`), crear("p", "Escoge en su celular. Pasar es gratis.", "nota-esc"));
    decir(`${j.nombre}, ¿prenda o verdad?`);
    const v = (await pedir([j], () => ({ k: "elige", pregunta: "¿Prenda o verdad?", nota: "Un zapato, un anillo o una gorra también son prendas. Decir que no es gratis.", ops: [{ i: 0, t: "Me quito una prenda" }, { i: 1, t: "Digo una verdad" }, { i: 2, t: "Paso", c: "no" }] }), { seg: 25, valida: (x) => entero(x, 0, 2) })).get(j.id) ?? 2;
    if (v === 2) { escena("e-votan", persona(j, "risa"), crear("h1", `${j.nombre} pasa`), crear("p", "Y está perfecto. Nadie toma.", "nota-esc")); aTodos(mirar("Sigue el juego", "Mira la pantalla.")); await andar(2500); continue; }
    if (v === 0) lleva.set(j, (lleva.get(j) || 0) + 1);
    const que = v ? verdades[k * 2] : "Una prenda menos. La que quiera, y al ritmo que quiera";
    escena("e-votan", crear("p", v ? "Verdad" : `Prenda número ${lleva.get(j)}`, "va-ronda"), persona(j, v ? "duda" : "picaro"), cabe("h1", que, "tema"));
    decir(que);
    await cumplir([j], v ? que : "Quítate la que quieras", v ? 20000 : 14000);
    sumar(p, j, 150); pintarGente();
    if (gana !== j && gana.en) await brindis(p, await mandan(p, [gana], 1), 3600);
  }
}

/* ---------- En la cartelera ---------- */
CON_TONO.push("mitades", "prestadas", "contexto", "camisetas", "papeles", "ultimo");
{
  const NUEVOS = {
    contexto: { nombre: "Fuera de contexto", color: "#ee7b30", dibujo: "mensaje", min: 3, jugar: contexto, que: "Cámbiale la pregunta a la respuesta de alguien.",
      pasos: ["Cada uno contesta una pregunta inocente.", "Otra persona recibe tu respuesta y le inventa una pregunta peor.", "Voten por la que quedó más fea. Si nadie vota por la tuya, tomas."] },
    prestadas: { nombre: "Palabras prestadas", color: "#3fa58c", dibujo: "preguntas", min: 3, jugar: prestadas, que: "Contesta usando solo palabras de los demás.",
      pasos: ["Todos contestan cualquier cosa. El juego les roba las palabras.", "Sale otra pregunta y la contestas con las palabras de los demás.", "Se vota por la mejor. Con cero votos, tomas."] },
    camisetas: { nombre: "Camisetas", color: "#4c86d9", dibujo: "camiseta", min: 3, jugar: camisetas, que: "Un dibujo ajeno, una frase ajena y un desfile.",
      pasos: ["Dibuja algo y escribe dos frases.", "Arma una camiseta con un dibujo y una frase de los demás.", "Se vota por la mejor. También ganan quienes la dibujaron y la escribieron."] },
    mitades: { nombre: "Mitad y mitad", color: "#8a5fd0", dibujo: "voltear", min: 3, jugar: mitades, que: "Ponle un pero a algo buenísimo y divide la sala.",
      pasos: ["Te sale algo buenísimo y tú le pones el pero.", "Los demás dicen si lo aceptan.", "Ganas más si la sala queda partida en dos. Si todos dicen lo mismo, tomas 2."] },
    papeles: { nombre: "Reparto de papeles", color: "#c23b6b", dibujo: "nombre", min: 3, jugar: papeles, que: "¿Quién sería quién? Repártanse los papeles.",
      pasos: ["Sale una situación con sus papeles.", "Cada uno le da un papel a cada persona.", "Coincidir da puntos. A quien le den el peor papel, toma."] },
    ultimo: { nombre: "Último en pie", color: "#2b2f55", dibujo: "calavera", min: 2, jugar: ultimo, que: "Trivia con tres vidas, veneno y fantasmas.",
      pasos: ["Todos contestan y tienen tres vidas.", "Quien falle se la juega con las copas o con un número.", "Sin vidas eres un fantasma, pero con dos aciertos seguidos revives."] },
  };
  const { pique: a, cuento: b, garabato: c, quienes: d, colado: e, voces: f, conoces: g, rapidito: h, manos: i, ...cartas } = FIESTA, { mutuo, candela: ver, oido: al, mide: me, ...motores } = cartas;
  Object.keys(FIESTA).forEach((k) => delete FIESTA[k]);
  // El grupo dice en qué parte del menú sale
  const grupo = (g_, juegos) => Object.entries(juegos).forEach(([k, x]) => { FIESTA[k] = { ...x, grupo: g_ }; });
  grupo("risa", { pique: a, contexto: NUEVOS.contexto, cuento: b, prestadas: NUEVOS.prestadas, garabato: c, camisetas: NUEVOS.camisetas });
  grupo("gente", { quienes: d, papeles: NUEVOS.papeles, mitades: NUEVOS.mitades, colado: e, voces: f, conoces: g });
  grupo("compite", { ultimo: NUEVOS.ultimo, rapidito: h, manos: i });
  grupo("picante", { fuego: { nombre: "Solo picante", color: "#c92a1c", dibujo: "fuego", min: 2, motor: true, picante: true, que: "Verdad, reto o carta. Todo sube de tono." }, mutuo, candela: ver, cita: { nombre: "Cita a ciegas", color: "#d13a6c", dibujo: "venda", min: 3, picante: true, jugar: cita, que: "Enamora a alguien sin que sepa quién eres.",
    pasos: ["En secreto dices si quieres que te enamoren, enamorar o mirar.", "Quien busca cita hace dos preguntas. Los demás contestan sin nombre.", "Escoge a alguien. El premio solo pasa si los dos dicen que sí."] },
  prendas: { nombre: "Prenda o verdad", color: "#b03a1e", dibujo: "camiseta", min: 2, picante: true, jugar: prendas, que: "El último de cada reto escoge: prenda, verdad o pasar.",
    pasos: ["Todos hacen un reto rápido en su celular.", "El último escoge: quitarse una prenda, decir una verdad o pasar.", "Pasar es gratis. Quien gane el reto manda un trago."] }, oido: al, mide: me });
  grupo("cartas", motores);
}
const GRUPOS = { risa: "Para reírse", gente: "Sobre ustedes", compite: "A competir", picante: "Picantes", cartas: "Con cartas" };
