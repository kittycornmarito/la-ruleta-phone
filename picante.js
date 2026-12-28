// Lo subido de tono de la pantalla grande: más frases para los juegos de siempre y cuatro juegos que solo
// aparecen si el tono es picante y nadie juega «sin picante». * tibio, ** caliente, *** hirviendo.
// En todos vale lo mismo: primero se pregunta en secreto quién quiere, y decir que no nunca cuesta un trago

/* ---------- Más frases para los juegos de siempre ---------- */
REMATES.push(
  "*Lo que dice un piropo de albañil con posgrado", "*El peor momento para que se vaya la luz en una cita", "*Lo que piensa el colchón de tu cuarto", "**El peor nombre para ponerle a un juguete íntimo", "**Lo que nunca se debe decir antes de apagar la luz",
  "**La excusa cuando tu mamá abre la puerta en pleno acto", "**Un aviso que debería haber en todos los moteles", "**Lo que gritaría un narrador de fútbol en tu cuarto", "**El título de tu cuenta de contenido para adultos", "**Una palabra de seguridad pésima",
  "**Lo que se te olvidó en la casa de tu último romance", "***El peor momento para que suene la canción del himno", "***Lo que diría tu cama si la llamaran a declarar", "***Tu técnica secreta, con nombre de llave de lucha", "***Una reseña honesta de tu última noche con alguien",
  "***Lo que no se debe hacer con la comida, pero alguien ya hizo", "***El mensaje que le mandarías ahora mismo a quien más ganas le tienes");
REMATES_FINAL.push("**Convence a alguien de irse contigo esta noche, en una frase", "***Lo mejor que te podrían decir al oído ahora mismo", "***Describe tu mejor noche en tres palabras");
[["*", "El Viagra"], ["*", "Para el amor, el pez"]].forEach(([m, t]) => { const c = CUENTOS.find(([f]) => f.startsWith(t)); if (c) c[0] = m + c[0]; });
CUENTOS.push(
  ["*Los bonobos arreglan sus peleas con ___.", "sexo", ["haciendo el amor", "relaciones", "el sexo"], ["bananos", "un baile en grupo"]],
  ["*En un beso apasionado de diez segundos se pasan unos 80 millones de ___.", "bacterias", ["bacteria", "microbios", "gérmenes"], ["hormonas", "gotas de saliva"]],
  ["*La ciencia que estudia los besos se llama ___.", "filematología", ["filematologia"], ["besología", "labiometría"]],
  ["*El miedo a enamorarse se llama ___.", "filofobia", [], ["amorfobia", "cupidofobia"]],
  ["**La palabra «orquídea» viene del griego y significa ___.", "testículo", ["testiculos", "testículos"], ["beso de flor", "labio abierto"]],
  ["**La palabra «vainilla» es prima de la palabra ___.", "vagina", ["la vagina"], ["ventana", "vaivén"]],
  ["**Antes del caucho, los condones se hacían con ___.", "tripa de animal", ["tripas", "tripas de animal", "intestino", "intestinos", "intestino de animal", "tripa"], ["hojas de plátano", "papel encerado"]],
  ["**El doctor Kellogg, el de los cereales, recomendaba comida sin sabor para evitar ___.", "la masturbación", ["masturbación", "la masturbacion", "masturbarse"], ["los divorcios", "los sueños húmedos del ejército"]],
  ["**El pulpo macho le entrega su esperma a la hembra con ___.", "un brazo", ["un tentáculo", "brazo", "tentáculo", "el brazo", "un tentaculo"], ["una piedra hueca", "un beso"]],
  ["***La única función conocida del clítoris es ___.", "dar placer", ["el placer", "placer", "sentir placer"], ["regular la temperatura", "avisar la ovulación"]]);
GARABATOS.push("*un chupón gigante", "*un preso de amor con esposas de peluche", "*una vela en una cena que se puso intensa", "*un colchón agotado", "*un condón superhéroe", "*un vecino oyendo por la pared", "*un ex saliendo de la nevera", "*la cigüeña cobrando", "*un beso con brackets", "*un tanga perdido en la lavandería");
QUIENES.push(
  "**haría un trío si se lo proponen bien", "**tiene fotos en una carpeta con clave", "**gime más duro", "**se demora más en la cama", "**se acostaría con alguien de esta sala", "**ha hecho algo en un lugar público", "**tiene la fantasía más rara", "**pediría que lo amarren",
  "**aguantaría menos sin sexo", "**se vería mejor sin camiseta", "***tendría un juguete íntimo en la mesa de noche", "***se grabaría en la cama", "***diría que sí esta misma noche", "***manda en la cama", "***es capaz de despertar a los vecinos", "***probaría cualquier cosa una vez");
COLADOS.push(
  ["n", "**¿Cuántos minutos dura una buena faena?", "**¿Cuántos minutos dura una buena siesta?"], ["n", "**¿Cuántas veces a la semana sería lo ideal?", "**¿Cuántas veces a la semana te bañas con agua caliente?"], ["n", "**Del 1 al 10, ¿qué tanto ruido haces en la cama?", "**Del 1 al 10, ¿qué tanto roncas?"],
  ["p", "**¿Con quién de aquí te irías a un motel?", "**¿Con quién de aquí te irías de paseo?"], ["p", "**¿Quién de aquí tiene mejor cuerpo?", "**¿Quién de aquí huele mejor?"], ["p", "***¿A quién de aquí le quitarías la ropa?", "***¿A quién de aquí le robarías la ropa?"],
  ["t", "**Di algo que se hace con la luz apagada", "**Di algo que se hace a escondidas"], ["t", "**Di un sitio donde lo harías", "**Di un sitio donde te quedarías a dormir"], ["t", "***Di algo que te gusta que te hagan en la cama", "***Di algo que te gusta que te digan por mensaje"], ["t", "***Di qué te quitarías primero", "***Di qué ropa botarías hoy"]);
TRIVIAS.push(
  ["*¿Qué hormona sube con los abrazos y los besos?", "Oxitocina", "Insulina", "Melatonina", "Cortisol"], ["*¿Quién era el dios griego del deseo?", "Eros", "Ares", "Hermes", "Hades"], ["*¿De dónde es el Kama Sutra?", "India", "China", "Grecia", "Egipto"], ["*¿Qué día es el Día Internacional del Beso?", "13 de abril", "14 de febrero", "1 de mayo", "31 de octubre"],
  ["*¿Quién pintó «El beso», ese cuadro lleno de dorado?", "Klimt", "Dalí", "Botero", "Monet"], ["*En los caballitos de mar, ¿quién queda embarazado?", "El macho", "La hembra", "Los dos", "Ninguno: ponen huevos en la arena"], ["*¿Qué ciudad es famosa por las vitrinas de su Barrio Rojo?", "Ámsterdam", "Viena", "Lisboa", "Oslo"],
  ["**¿Qué revista fundó Hugh Hefner?", "Playboy", "Penthouse", "Hustler", "Cosmopolitan"], ["**¿En qué año salió a la venta el Viagra?", "1998", "1978", "1988", "2008"], ["**¿Por qué el punto G se llama «G»?", "Por un médico de apellido Gräfenberg", "Por «gemido»", "Por «goce»", "Por la forma"],
  ["**¿Qué le gusta a una persona sapiosexual?", "La inteligencia", "Los pies", "La gente mayor", "Los uniformes"], ["**¿Cómo se llama el miedo a la desnudez?", "Gimnofobia", "Nudismo", "Ropofobia", "Pielofobia"], ["**¿Cómo se llama la protagonista de «Cincuenta sombras de Grey»?", "Anastasia", "Bella", "Valentina", "Christina"],
  ["***¿Cuántas fibras nerviosas le contaron al clítoris en 2022?", "Más de 10.000", "Unas 500", "Unas 2.000", "Unas 4.000"], ["***¿En cuál postura quedan de lado, uno detrás del otro?", "La cucharita", "El misionero", "La carretilla", "El loto"], ["***En un juego de dominación, ¿para qué sirve la palabra de seguridad?", "Para parar enseguida", "Para subir la intensidad", "Para cambiar de turno", "Para pedir silencio"],
  ["***¿Qué protege de infecciones y también de un embarazo?", "El condón", "La pastilla", "El anillo vaginal", "La T de cobre"]);
SECRETOS_VOCES.push(
  "**Me he acostado con alguien la primera noche", "**Lo he hecho en un lugar donde nos podían ver", "**Tengo un juguete íntimo", "**He hecho sexting en el trabajo o en clase", "**Me han amarrado o vendado los ojos", "**He tenido sexo con un ex este año", "**He pensado en otra persona en pleno acto", "**Me gusta que me hablen sucio",
  "**He hecho o me han hecho un baile privado", "***He estado con más de una persona a la vez", "***Me he grabado en la cama", "***Aceptaría un trío con gente de esta sala", "***Me he tocado pensando en alguien que conozco", "***Hoy me gustaría terminar la noche acompañado", "***Hay alguien aquí a quien le diría que sí ahora mismo", "***No tengo ropa interior puesta");
GUSTOS.push(
  ["**¿Cómo le gusta la luz a {}?", "Apagada", "Prendida", "Con velas", "Con lo que haya"], ["**¿Qué prefiere {}: mandar u obedecer?", "Mandar", "Obedecer", "Por turnos", "Depende del trago"], ["**¿Qué prende más a {}?", "Un beso en el cuello", "Que le hablen al oído", "Una mirada", "Un masaje"], ["**¿A qué hora prefiere {} la acción?", "Al despertar", "En la tarde", "En la noche", "A cualquier hora"],
  ["**¿Qué haría {} en un motel?", "Estrenar el jacuzzi", "Ver todos los canales", "Pedir comida primero", "Ir directo al grano"], ["***¿Qué probaría {} primero?", "Vendas en los ojos", "Hielo", "Esposas de peluche", "Un disfraz"], ["***¿Cuál es el ritmo de {}?", "Despacio y con calma", "Rápido y sin aviso", "De menos a más", "Toda la noche"], ["***¿Qué fantasía tiene {}?", "Un desconocido", "Un lugar prohibido", "Más de dos personas", "Que lo amarren"],
  ["***Después de la acción, {}…", "Abraza", "Duerme", "Come", "Quiere otra"], ["***¿Dónde le gusta más a {} que le besen?", "El cuello", "La espalda", "Las piernas", "No se dice: se muestra"]);

/* ---------- Lo que se pide en los juegos nuevos ---------- */
// ¿A quién le…? Si la otra persona marcó lo mismo, hay coincidencia
const GANAS = ["*darías un abrazo largo, de los que se sienten", "*harías un baile pegado", "*darías un beso en el cuello", "*harías un masaje en los hombros", "*sostendrías la mirada medio minuto, sin hablar", "**darías un beso en la boca", "**dirías al oído lo que te provoca", "**harías un baile en las piernas", "**quitarías una prenda", "**darías un beso con hielo en la boca",
  "**pasarías la lengua por el cuello", "***darías un beso de un minuto, con manos", "***darías un beso donde te diga", "***propondrías ir a otro cuarto cinco minutos", "***darías un beso sentándote encima", "***quitarías la camiseta con los dientes", "***dejarías hacer contigo lo que quiera durante un minuto"];
const VERDADES = ["*¿Quién de aquí te pareció más atractivo cuando lo conociste?", "*¿Cuál ha sido tu mejor beso, y por qué?", "*¿Qué parte de tu cuerpo te gusta más?", "*¿Qué te conquista en cinco minutos?", "*¿Cuál es tu punto débil cuando te besan?", "*¿Qué ropa te hace sentir irresistible?", "**¿Con quién de aquí has soñado algo subido de tono?", "**¿Cuál es el lugar más arriesgado donde lo has hecho?",
  "**¿Qué es lo más atrevido que has mandado por mensaje?", "**¿Qué te prende y casi nadie sabe?", "**¿Cuál ha sido tu peor noche con alguien? Sin nombres", "**¿Cuánto es lo máximo que has aguantado sin nada de nada?", "**¿Qué juguete tienes o te gustaría tener?", "**¿Qué canción pondrías en la cama?", "***¿Cuál es la fantasía que no le has contado a nadie?", "***Describe tu mejor noche, con detalles",
  "***¿Qué te gusta que te digan en pleno acto?", "***Si pudieras escoger a alguien de aquí esta noche, ¿a quién?", "***¿Qué te falta por probar en la cama?", "***¿Qué haces cuando estás a solas y con ganas?", "***¿Qué es lo más intenso que has hecho en un mismo día?", "***¿Dónde quieres que te besen ahora mismo?"];
// {} es la persona que aceptó hacerlo. Las que no lo llevan se hacen a solas
const CANDELAS = ["*Baila 20 segundos como si nadie mirara, pero mirando a todos", "*Di un piropo atrevido a cada persona", "*Dale a {} un beso lento en la mano y otro en la mejilla", "*Baila pegado con {} durante 30 segundos", "*Hazle a {} un masaje de cuello de 30 segundos", "*Mira a {} a los ojos y muérdete el labio 15 segundos", "**Quítate una prenda como en una película", "**Actúa tu cara de placer, con sonido",
  "**Dale a {} tres besos en el cuello", "**Siéntate en las piernas de {} una ronda completa", "**Pásale un hielo por el cuello a {}, con la boca", "**Dile al oído a {} lo que le harías. Que se le note en la cara", "**Bésate con {} durante 10 segundos", "**Muérdele el lóbulo de la oreja a {}, suave", "***Hazle a {} un baile en las piernas durante media canción", "***Bésate con {} hasta que el grupo cuente 30",
  "***Quítale a {} una prenda, sin usar las manos", "***Besa a {} donde te señale", "***Quítate dos prendas, muy despacio", "***Deja que {} te bese el cuello un minuto. No puedes hacer ruido", "***Vete 3 minutos con {} a otro cuarto. No tienen que contar nada", "***Muestra, con una almohada, cuál es tu mejor movimiento"];
const SUSURROS = ["*¿Qué fue lo primero que pensaste al ver hoy a {}?", "*Un piropo atrevido para {}", "*Invita a {} a una cita que no pueda rechazar", "*¿Qué parte de {} te distrae más?", "**¿Qué le harías a {} si se fuera la luz?", "**Mándale a {} el mensaje de las tres de la mañana", "**¿Dónde le darías un beso a {}?", "**Si {} fuera un trago, ¿cómo te lo tomarías?", "**Convence a {} de quedarse a dormir",
  "***¿Qué le harías a {} con una hora a solas?", "***Dile a {} una orden para esta noche", "***Cuéntale a {} una fantasía donde aparece", "***¿Qué le quitarías primero a {}, y cómo?"];
// Al principio, el número de personas que hace falta
const MEDIDAS = [[1, "*hacer una pasarela sexy por toda la sala"], [1, "*cantar un pedazo de reguetón como si fuera un secreto"], [2, "*bailar pegados media canción"], [2, "*quedarse frente a frente, casi besándose, 20 segundos"], [2, "*darse un masaje de un minuto"], [1, "*mandar un beso volado a la persona que más le gusta"], [1, "**quitarse la camiseta hasta el próximo juego"], [2, "**darse un beso de 10 segundos"], [2, "**tomar del mismo vaso y limpiarse a besos"],
  [1, "**fingir un orgasmo de 10 segundos"], [2, "**pasarse un hielo de boca en boca"], [1, "**hacerle un baile a una silla"], [2, "**intercambiar una prenda aquí mismo"], [2, "***darse un beso de 30 segundos, con manos"], [1, "***quitarse prendas durante media canción"], [2, "***quitarse una prenda el uno al otro, sin manos"], [2, "***encerrarse 3 minutos en otro cuarto"], [2, "***recorrerse el cuello a besos durante un minuto"], [1, "***quedarse en ropa interior, o como se sienta bien, una ronda"], [3, "***darse un beso entre tres"]];

/* ---------- Herramientas ---------- */
const LIBRE = "Decir que no es gratis.";
const siNo = (pregunta, si, no, nota) => ({ k: "elige", pregunta, nota, ops: [{ i: 1, t: si, c: "si" }, { i: 0, t: no, c: "no" }] });
const activos = (p) => aqui(p).filter((j) => j.en);
// Reparte los tragos que alguien ganó. Devuelve lo que recibe brindis()
async function mandan(p, ganan, cuantos) {
  const con = (j) => conectados().filter((o) => o !== j), toca = ganan.filter((j) => con(j).length), hacia = [];
  const suelta = (j, a) => { for (let i = 0; i < cuantos; i++) hacia.push([a[i % a.length], 1, `${j.nombre} te los manda.`]); };
  const eligen = toca.filter((j) => con(j).length > 1), otros = new Map(eligen.map((j) => [j.id, con(j)]));
  toca.filter((j) => !eligen.includes(j)).forEach((j) => suelta(j, con(j)));
  if (eligen.length) {
    const r = await pedir(eligen, (j) => ({ k: "elige", pregunta: `¿A quién le mandas ${cuantos > 1 ? `tus ${cuantos} tragos` : "un trago"}?`, nota: cuantos > 1 ? "Escoge hasta tres personas y se reparten." : "", boton: "Mandar", cuantas: Math.min(cuantos, otros.get(j.id).length), ops: opsGente(otros.get(j.id)) }),
      { seg: 20, valida: (x, j) => { const l = [...new Set([x].flat())].filter((i) => otros.get(j.id)[i]); return l.length && l.length <= cuantos ? l : undefined; }, espera: "Ahí les van." });
    eligen.forEach((j) => { if (r.has(j.id)) suelta(j, r.get(j.id).map((i) => otros.get(j.id)[i])); });
  }
  return hacia;
}
// Mientras alguien cumple: quien manda puede seguir sin esperar
async function cumplir(quienes, que, ms) {
  aTodos((j) => (quienes.includes(j) ? mirar("Te toca", `${que}. Si ya no quieres, no lo hagas: no pasa nada.`, "picaro") : mirar("Miren y animen", "Sin sacar el celular: nada de fotos ni videos.", "risa")));
  efecto("si");
  await andar(ms);
}

/* ---------- Deseo mutuo ---------- */
async function mutuo(p) {
  const rondas = 5, temas = frases("ganas", GANAS, rondas);
  for (let k = 0; k < rondas; k++) {
    const gente = activos(p);
    if (gente.length < 2) return;
    const titulo = `¿A quién le ${temas[k]}?`;
    escena("e-escriben", ronda(k + 1, rondas), cabe("h1", titulo, "tema"), crear("p", "Marquen en secreto. Solo se sabrá si las dos personas se marcaron.", "nota-esc"));
    decir(titulo);
    const r = await pedir(gente, (j) => ({ k: "elige", pregunta: titulo, nota: "Marca a quien quieras. Si no es mutuo, nadie se entera.", boton: "Listo", cuantas: gente.length, ops: [...opsGente(gente).filter((o) => gente[o.i] !== j), { i: -1, t: "A nadie" }] }),
      { seg: 35, valida: (x, j) => (Array.isArray(x) && x.length ? (x.includes(-1) ? [] : [...new Set(x)].filter((i) => gente[i] && gente[i] !== j)) : undefined), espera: "Tu respuesta queda en secreto." });
    const quiere = (a, b) => (r.get(gente[a].id) || []).includes(b), libres = new Set(gente.keys()), parejas = [];
    revolver(gente.flatMap((_, a) => gente.map((__, b) => [a, b]).slice(a + 1))).forEach(([a, b]) => { if (quiere(a, b) && quiere(b, a) && libres.has(a) && libres.has(b)) { libres.delete(a); libres.delete(b); parejas.push([gente[a], gente[b]]); } });
    // A todos les sale una pregunta, para que nadie note quiénes coincidieron
    const con = (j) => parejas.find((q) => q.includes(j))?.find((o) => o !== j);
    escena("e-escriben", crear("h1", "Revisen su celular"), crear("p", "Todos tienen una pregunta. Que nadie la muestre.", "nota-esc"));
    const c = await pedir(gente, (j) => (con(j) ? siNo(`${con(j).nombre} marcó lo mismo contigo`, "Que se sepa", "Dejarlo en secreto", "Solo se muestra si los dos dicen que sí.") : siNo("¿Crees que hubo alguna coincidencia?", "Sí", "No", "Si aciertas, ganas 50 puntos.")), { seg: 20, valida: (x) => entero(x, 0, 1), espera: "Mira la pantalla." });
    const salen = parejas.filter((q) => q.every((j) => c.get(j.id) === 1));
    gente.forEach((j) => { if (!con(j) && c.has(j.id) && !!c.get(j.id) === !!parejas.length) sumar(p, j, 50); });
    await suspenso();
    if (!salen.length) {
      escena("e-votan", crear("h1", parejas.length ? "Hubo coincidencia" : "Esta vez no coincidieron"), crear("p", parejas.length ? "Pero se queda en secreto. ¿Quiénes serán?" : "Nadie sabrá a quién marcaste.", "nota-esc"));
      efecto(parejas.length ? "si" : "no"); pintarGente();
      aTodos(mirar(parejas.length ? "Hubo coincidencia" : "Nadie coincidió", "Lo que marcaste no se muestra.", "picaro"));
      await andar(4500);
      continue;
    }
    for (const q of salen) {
      const fila = crear("div", null, "fila-gente");
      fila.append(...q.map((j) => persona(j, "amor")));
      escena("e-votan", crear("p", "Coincidieron", "va-ronda"), fila, cabe("h1", lista(q.map((j) => j.nombre)), "tema"), crear("p", `A los dos les pasa lo mismo: «${titulo.replace("¿A quién le", "Te").replace("?", "")}». Si todavía quieren, este es el momento.`, "nota-esc"));
      melodia([523, 659, 784]); petalos($("tele"));
      decir(`Coincidieron ${lista(q.map((j) => j.nombre))}.`);
      q.forEach((j) => sumar(p, j, 150)); pintarGente();
      await cumplir(q, "Este es el momento", 25000);
    }
    const juntos = salen.flat();
    await brindis(p, gente.filter((j) => !juntos.includes(j)).map((j) => [j, 1, `Brinda por ${lista(salen[0].map((o) => o.nombre))}.`]), 4500);
  }
}

/* ---------- Verdad o candela ---------- */
async function candela(p) {
  const base = revolver(activos(p)), turnos = (base.length < 4 ? [...base, ...base] : base).slice(0, 8), n = turnos.length;
  const verdades = frases("verdades", VERDADES, n * 2), candelas = frases("candelas", CANDELAS, n * 2);
  for (let k = 0; k < n; k++) {
    const j = turnos[k];
    if (!tele.gente.includes(j) || !j.en) continue;
    escena("e-votan", ronda(k + 1, n), persona(j, "picaro"), crear("h1", `${j.nombre}, ¿verdad o candela?`), crear("p", "Escoge en tu celular. También puedes pasar.", "nota-esc"));
    decir(`${j.nombre}, ¿verdad o candela?`);
    const v = (await pedir([j], () => ({ k: "elige", pregunta: "¿Verdad o candela?", nota: LIBRE, ops: [{ i: 0, t: "Verdad" }, { i: 1, t: "Candela" }, { i: 2, t: "Esta la paso", c: "no" }] }), { seg: 25, valida: (x) => entero(x, 0, 2) })).get(j.id) ?? 2;
    const paso = async () => { escena("e-votan", persona(j, "risa"), crear("h1", `${j.nombre} pasa`), crear("p", "Y está perfecto. Nadie toma.", "nota-esc")); aTodos(mirar("Sigue el turno", "Mira la pantalla.")); await andar(2600); };
    if (v === 2) { await paso(); continue; }
    const dos = (v ? candelas : verdades).slice(k * 2, k * 2 + 2), corto = (t) => t.replace("{}", "alguien");
    const cual = (await pedir([j], () => ({ k: "elige", pregunta: "Escoge una", nota: LIBRE, ops: [...dos.map((t, i) => ({ i, t: corto(t) })), { i: 2, t: "Ninguna, paso", c: "no" }] }), { seg: 30, valida: (x) => entero(x, 0, 2) })).get(j.id) ?? 2;
    if (cual === 2) { await paso(); continue; }
    let que = dos[cual], con = null;
    if (que.includes("{}")) {
      // Primero los demás dicen en secreto si aceptarían. Quien tiene el turno solo ve a los que dijeron que sí
      const otros = conectados().filter((o) => o !== j);
      escena("e-votan", persona(j, "picaro"), cabe("h1", corto(que), "tema"), crear("p", `¿Quién se anima con ${j.nombre}? Contesten en secreto.`, "nota-esc"));
      const r = await pedir(otros, () => siNo(corto(que), `Sí, con ${j.nombre}`, "Yo no", `Lo hace ${j.nombre}. Nadie sabrá si dijiste que no.`), { seg: 25, valida: (x) => entero(x, 0, 1), espera: "Tu respuesta queda en secreto." });
      const quieren = otros.filter((o) => r.get(o.id) === 1 && tele.gente.includes(o));
      const e = (await pedir([j], () => ({ k: "elige", pregunta: quieren.length ? "¿Con quién?" : "Esta vez no se dio", nota: quieren.length ? "Estas personas dijeron que sí. No digas quiénes eran." : "No le cuentes a nadie. Ganas 50 puntos por valiente.", ops: [...opsGente(quieren), ...(quieren.length ? [{ i: -1, t: "Mejor paso" }] : [{ i: -1, t: "Seguir" }])] }), { seg: 20, valida: (x) => entero(x, -1, quieren.length - 1) })).get(j.id) ?? -1;
      if (!quieren[e]) { sumar(p, j, quieren.length ? 0 : 50); await paso(); continue; }
      con = quieren[e]; que = que.replace("{}", con.nombre);
    }
    const fila = crear("div", null, "fila-gente");
    fila.append(...[j, con].filter(Boolean).map((o) => persona(o, "picaro")));
    escena("e-votan", crear("p", v ? "Candela" : "Verdad", "va-ronda"), fila, cabe("h1", que, "tema"));
    decir(que);
    await cumplir([j, con].filter(Boolean), que, v ? 30000 : 22000);
    const jurado = conectados().filter((o) => o !== j && o !== con), r = jurado.length ? await pedir(jurado, () => siNo(v ? "¿Lo hizo?" : "¿Le creen?", "Sí", "No"), { seg: 15, valida: (x) => entero(x, 0, 1) }) : new Map(), si = [...r.values()].filter(Boolean).length;
    const vale = r.size - si <= si;
    escena("e-votan", persona(j, vale ? "rey" : "risa"), crear("h1", vale ? (v ? "¡Lo hizo!" : "Le creen") : v ? "Será otro día" : "No le creen"), crear("p", vale ? `${j.nombre} manda un trago.` : "Nadie toma.", "nota-esc"));
    efecto(vale ? "si" : "no");
    if (vale) { sumar(p, j, v ? 150 : 100); if (con) sumar(p, con, 100); pintarGente(); await brindis(p, await mandan(p, [j].filter((o) => o.en), 1), 3800); } else await andar(2500);
  }
}

/* ---------- Al oído ---------- */
async function oido(p) {
  const rondas = 4, temas = frases("susurros", SUSURROS, rondas), yaFue = [];
  for (let k = 0; k < rondas; k++) {
    const gente = activos(p);
    if (gente.length < 3) return;
    escena("e-escriben", ronda(k + 1, rondas), crear("h1", "¿Quién quiere que le digan cosas al oído?"), crear("p", "Contesten en secreto. Sale una persona entre las que quieran.", "nota-esc"));
    const q = await pedir(gente, () => siNo("¿Quieres que los demás te escriban algo atrevido?", "Sí, a mí", "Esta vez no", "Nadie sabrá lo que contestaste."), { seg: 18, valida: (x) => entero(x, 0, 1), espera: "Tu respuesta queda en secreto." });
    const quieren = gente.filter((j) => q.get(j.id) === 1 && tele.gente.includes(j)), nuevos = quieren.filter((j) => !yaFue.includes(j));
    if (!quieren.length) { escena("e-votan", crear("h1", "Hoy amanecieron tímidos"), crear("p", "Nadie toma. Vamos con la siguiente.", "nota-esc")); await andar(3000); continue; }
    const j = azar(nuevos.length ? nuevos : quieren), titulo = temas[k].replace("{}", j.nombre);
    yaFue.push(j);
    escena("e-votan", persona(j, "amor"), cabe("h1", titulo, "tema"), crear("p", "Escriban. Va sin nombre: solo se sabrá de quién es la que más le guste.", "nota-esc"));
    decir(titulo);
    const otros = conectados().filter((o) => o !== j), r = await pedir(otros, () => ({ k: "texto", pregunta: titulo, max: 80, boton: "Decírselo", nota: "Sin nombre. Si escoge la tuya, se sabrá que fuiste tú." }), { seg: 60, valida: (x) => limpio(x, 80) || undefined });
    const dicen = revolver(otros.filter((o) => r.has(o.id)).map((o) => ({ o, t: r.get(o.id) })));
    if (!dicen.length || !tele.gente.includes(j)) { escena("e-votan", persona(j, "risa"), crear("h1", "Los dejaste sin palabras")); await andar(3000); continue; }
    const e = escena(`e-muro n${dicen.length}`, cabe("h2", titulo, "tema"), dicen.map((d, i) => { const t = tarjeta(d.t); t.style.setProperty("--i", i); return t; }));
    await andar(2500);
    const cual = (await pedir([j], () => ({ k: "elige", pregunta: "¿Cuál te gustó más?", nota: "Se sabrá de quién es.", ops: [...dicen.map((d, i) => ({ i, t: d.t })), { i: -1, t: "Ninguna", c: "no" }] }), { seg: 40, valida: (x) => entero(x, -1, dicen.length - 1) })).get(j.id) ?? -1;
    await suspenso();
    if (cual < 0) { aTodos(mirar("Ninguna ganó", "Habrá que esforzarse más.", "risa")); await andar(2500); continue; }
    const { o } = dicen[cual];
    [...e.querySelectorAll(".papel")].forEach((t, i) => { t.classList.add(i === cual ? "gana" : "pierde"); if (i === cual) t.append(crear("small", `Fue ${o.nombre}`, "autor")); });
    sumar(p, o, 200); sumar(p, j, 50); caber(e); efecto("si"); pintarGente();
    decir(`Fue ${o.nombre}.`);
    await andar(3200);
    await brindis(p, await mandan(p, [o].filter((x) => x.en), 2), 4200);
  }
}

/* ---------- ¿Quién se le mide? ---------- */
async function mide(p) {
  const rondas = 6, temas = frases("medidas", MEDIDAS.filter(([n]) => n <= Math.max(2, activos(p).length)), rondas);
  for (let k = 0; k < rondas; k++) {
    const gente = activos(p), [cuantos, que] = temas[k];
    if (gente.length < 2) return;
    const van = Math.min(cuantos, gente.length), titulo = `¿Quién se le mide a ${que}?`;
    escena("e-escriben", ronda(k + 1, rondas), cabe("h1", titulo, "tema"), crear("p", van > 1 ? `Salen ${van} al azar, solo entre quienes digan que sí.` : "Sale una persona al azar, solo entre quienes digan que sí.", "nota-esc"));
    decir(titulo);
    const r = await pedir(gente, () => siNo(`¿Te le mides a ${que}?`, "Me le mido", "Paso", van > 1 ? "Sería con alguien que también diga que sí. Nadie sabrá si pasaste." : "Nadie sabrá si pasaste."), { seg: 22, valida: (x) => entero(x, 0, 1), espera: "Tu respuesta queda en secreto." });
    const quieren = revolver(gente.filter((j) => r.get(j.id) === 1 && tele.gente.includes(j))), salen = quieren.length >= van ? quieren.slice(0, van) : [];
    await suspenso();
    if (!salen.length) {
      escena("e-votan", crear("h1", "Esta se queda en el tintero"), crear("p", "No alcanzó la gente. Nadie toma.", "nota-esc"));
      aTodos(mirar("No se dio", "Nadie sabrá qué contestaste.")); efecto("no"); await andar(3000);
      continue;
    }
    const fila = crear("div", null, "fila-gente");
    fila.append(...salen.map((j) => persona(j, "grita")));
    escena("e-votan", crear("p", salen.length > 1 ? "Les toca" : "Le toca", "va-ronda"), fila, cabe("h1", `${lista(salen.map((j) => j.nombre))}: a ${que}`, "tema"));
    decir(`Le toca a ${lista(salen.map((j) => j.nombre))}.`);
    await cumplir(salen, `A ${que}`, 30000);
    const jurado = conectados().filter((j) => !salen.includes(j));
    let nota = 7;
    if (jurado.length) {
      const v = await pedir(jurado, () => ({ k: "cuantos", pregunta: `¿Cuánto les pones a ${lista(salen.map((j) => j.nombre))}? Cero si no lo hicieron`, max: 10 }), { seg: 18, valida: (x) => entero(x, 0, 10) });
      nota = v.size ? [...v.values()].reduce((a, b) => a + b, 0) / v.size : 7;
    }
    escena("e-votan", crear("p", `La nota de ${lista(salen.map((j) => j.nombre))}`, "va-ronda"), crear("div", nota.toFixed(1).replace(".", ","), "cifra-grande"), crear("p", nota >= 5 ? `${salen.length > 1 ? "Mandan un trago cada uno" : "Manda 2 tragos"}.` : "Nadie toma.", "nota-esc"));
    salen.forEach((j) => sumar(p, j, Math.round(nota * 20))); efecto(nota >= 5 ? "si" : "no"); pintarGente();
    if (nota >= 5) { await andar(2200); await brindis(p, await mandan(p, salen.filter((j) => j.en), salen.length > 1 ? 1 : 2), 4200); } else await andar(3200);
  }
}

const CON_TONO = ["pique", "cuento", "garabato", "quienes", "colado", "rapidito", "voces", "conoces"]; // los que también suben de tono
Object.assign(FIESTA, {
  mutuo: { nombre: "Deseo mutuo", color: "#c2185b", dibujo: "corazon", min: 2, picante: true, jugar: mutuo, que: "Marca a quién le harías algo. Solo se sabe si es mutuo.",
    pasos: ["Marca en secreto a quién le harías lo que salga. O a nadie.", "Si dos se marcaron, el celular les avisa solo a ellos.", "Se muestra si los dos quieren. Los demás brindan."] },
  candela: { nombre: "Verdad o candela", color: "#e2571e", dibujo: "fuego", min: 2, picante: true, jugar: candela, que: "Verdades y retos que suben de tono en cada turno.",
    pasos: ["En tu turno escoges verdad, candela o pasar.", "Si el reto es con alguien, solo ves a quienes dijeron que sí.", "Si cumples, mandas un trago. Pasar no cuesta nada."] },
  oido: { nombre: "Al oído", color: "#6a2c91", dibujo: "labial", min: 3, picante: true, jugar: oido, que: "Todos le escriben algo atrevido a quien quiera oírlo.",
    pasos: ["Sale una persona entre las que quieran que les escriban.", "Los demás le escriben algo atrevido, sin nombre.", "Escoge la que más le guste. Quien la escribió manda 2 tragos."] },
  mide: { nombre: "¿Quién se le mide?", color: "#8e1b2f", dibujo: "megafono", min: 2, picante: true, jugar: mide, que: "Retos cada vez más calientes. Solo sale quien dijo que sí.",
    pasos: ["Sale un reto y cada uno dice en secreto si se le mide.", "Sale alguien al azar, solo entre quienes dijeron que sí.", "Los demás ponen la nota. Si pasan de 5, mandan tragos."] },
});
