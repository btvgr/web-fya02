(() => {
  // Fuente local de la demostración. Cada perfil y conversación es ficticio.
  const categories = new Map([
    ["vida", "Vida escolar"],
    ["arte", "Arte y cultura"],
    ["ciencia", "Ciencia y tecnología"],
    ["ideas", "Ideas para el colegio"],
    ["preguntas", "Preguntas"],
    ["otros", "Otros"],
  ]);

  const profiles = {
    pixel: { alias: "PixelMenta", avatar: "mint" },
    nube: { alias: "NubeVioleta", avatar: "violet" },
    chispa: { alias: "ChispaCoral", avatar: "coral" },
    orbita: { alias: "ÓrbitaAzul", avatar: "blue" },
  };

  const topics = [
    {
      id: "recreo",
      category: "vida",
      author: "pixel",
      date: "2026-12-09",
      title: "¿Y si armamos un rincón de juegos para el recreo?",
      message: "Podríamos empezar con ajedrez, damas y cartas con retos rápidos. ¿Qué juego sumarías para que cualquiera pueda unirse en cinco minutos?",
      replies: [
        { id: "recreo-1", author: "nube", date: "2026-12-09", message: "Un tangram con tarjetas de distintos niveles. Se puede jugar en equipo aunque nadie conozca las reglas." },
        { id: "recreo-2", author: "orbita", date: "2026-12-10", message: "Haría un tablero de damas con cartón reutilizado y tapas de botellas para las fichas." },
      ],
    },
    {
      id: "mural",
      category: "arte",
      author: "nube",
      date: "2026-12-08",
      title: "Un mural para dibujar lo que nos une",
      message: "Imagino un mural hecho de pequeñas ilustraciones. Cada persona podría dibujar algo que le recuerde al colegio y luego uniríamos todas las piezas.",
      replies: [
        { id: "mural-1", author: "chispa", date: "2026-12-09", message: "Podríamos acordar tres colores y dejar que cada quien elija su técnica. Así todas las piezas tendrían algo en común." },
      ],
    },
    {
      id: "vivero",
      category: "ciencia",
      author: "orbita",
      date: "2026-12-07",
      title: "¿Qué riego funciona mejor para un mini vivero?",
      message: "Propongo comparar dos macetas con el mismo tipo de planta. Una recibiría agua con goteo y la otra con regadera. Podríamos anotar cuánta agua usamos.",
      replies: [
        { id: "vivero-1", author: "pixel", date: "2026-12-08", message: "Además del agua, anotemos cuántas horas de luz recibe cada maceta para comparar en condiciones parecidas." },
      ],
    },
    {
      id: "libros",
      category: "ideas",
      author: "chispa",
      date: "2026-12-06",
      title: "Intercambio de libros que ya leímos",
      message: "¿Qué tal una estantería para dejar un libro y llevarse otro? Podríamos poner una nota con una recomendación breve y sin revelar el final.",
      replies: [],
    },
    {
      id: "estudio",
      category: "preguntas",
      author: "pixel",
      date: "2026-12-05",
      title: "¿Cómo organizan el estudio cuando se juntan varias tareas?",
      message: "A mí me ayuda dividir las tareas grandes en pasos cortos. Me gustaría conocer otras maneras de repartir el tiempo sin olvidar los descansos.",
      replies: [
        { id: "estudio-1", author: "nube", date: "2026-12-06", message: "Me sirve anotar primero las fechas de entrega y elegir una tarea pequeña para empezar." },
      ],
    },
    {
      id: "papel",
      category: "otros",
      author: "nube",
      date: "2026-12-04",
      title: "Un reto de figuras con una hoja reutilizada",
      message: "El reto es crear una figura que se sostenga en pie usando una sola hoja de papel. ¿Se te ocurre una que no sea un avión?",
      replies: [],
    },
  ];

  const reportedExamples = [
    { target: "recreo", label: "Tema · Rincón de juegos para el recreo", reason: "Ejemplo de reporte por contenido fuera de tema." },
    { target: "mural-1", label: "Respuesta · Un mural para dibujar lo que nos une", reason: "Ejemplo de reporte por otro incumplimiento." },
  ];
  const moderation = new Map();
  const page = document.querySelector(".patio-page");
  const feed = page.querySelector("[data-patio-topics]");
  const search = page.querySelector("#patio-search");
  const filters = page.querySelector("[data-patio-filters]");
  const chips = filters.querySelector(".patio-chips");
  const results = page.querySelector("[data-patio-count]");
  const empty = page.querySelector("[data-patio-empty]");
  const categoryField = page.querySelector("#patio-category");
  const composer = page.querySelector("#patio-compose");
  const thread = page.querySelector("#patio-thread");
  const modDialog = page.querySelector("#patio-moderation");
  const modStatus = modDialog.querySelector("[data-patio-mod-status]");
  const dialogs = new Map([composer, thread, modDialog].map((dialog) => [dialog.id, dialog]));
  const formatDate = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  let category = "";

  const normalize = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const stateFor = (id) => moderation.get(id) ?? "visible";
  const visibleReplies = (topic) => topic.replies.filter((reply) => stateFor(reply.id) === "visible");

  function fromTemplate(id) {
    return page.querySelector(id).content.firstElementChild.cloneNode(true);
  }

  function showDialog(dialog, trigger) {
    dialog.addEventListener("close", () => trigger.focus(), { once: true });
    dialog.showModal();
    dialog.querySelector("[data-patio-close]").focus();
  }

  function fillContent(card, entry) {
    const profile = profiles[entry.author];
    card.querySelector("[data-author]").textContent = profile.alias;
    card.querySelector("[data-avatar]").dataset.avatar = profile.avatar;
    const time = card.querySelector("time");
    time.dateTime = entry.date;
    time.textContent = formatDate.format(new Date(entry.date));
    card.querySelector("[data-message]").textContent = entry.message;
  }

  function topicCard(topic) {
    const card = fromTemplate("#patio-topic-template");
    fillContent(card, topic);
    card.querySelector("[data-title]").textContent = topic.title;
    const chip = card.querySelector("[data-category]");
    chip.textContent = categories.get(topic.category);
    chip.dataset.category = topic.category;
    const count = visibleReplies(topic).length;
    card.querySelector("[data-reply-count]").textContent = count === 1 ? "1 comentario" : `${count} comentarios`;
    return card;
  }

  function openThread(topic, trigger) {
    const original = topicCard(topic);
    original.querySelector(".patio-card-footer").remove();
    original.append(fromTemplate("#patio-report-template"));
    thread.querySelector("[data-patio-original]").replaceChildren(original);

    const replies = visibleReplies(topic).map((reply) => {
      const card = fromTemplate("#patio-reply-template");
      fillContent(card, reply);
      card.append(fromTemplate("#patio-report-template"));
      return card;
    });
    const emptyReplies = document.createElement("p");
    emptyReplies.textContent = "Este tema de ejemplo aún no tiene respuestas visibles.";
    thread.querySelector("[data-patio-replies]").replaceChildren(...(replies.length ? replies : [emptyReplies]));
    showDialog(thread, trigger);
  }

  function renderTopics() {
    const query = normalize(search.value.trim());
    const matching = topics.filter((topic) => {
      const searchable = normalize([topic.title, topic.message, profiles[topic.author].alias, categories.get(topic.category)].join(" "));
      return stateFor(topic.id) === "visible" && (!category || topic.category === category) && searchable.includes(query);
    });

    const cards = matching.map((topic) => {
      const card = topicCard(topic);
      const button = card.querySelector("[data-patio-thread]");
      button.setAttribute("aria-label", `Ver conversación: ${topic.title}`);
      button.addEventListener("click", () => openThread(topic, button));
      return card;
    });
    feed.replaceChildren(...cards);
    empty.hidden = cards.length !== 0;
    results.textContent = cards.length === 1 ? "1 tema de ejemplo" : `${cards.length} temas de ejemplo`;
  }

  function setCategory(value) {
    category = value;
    chips.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.value === value));
    });
    renderTopics();
  }

  function setupModeration() {
    const stateLabels = { visible: "Visible", oculto: "Oculto", eliminado: "Eliminado" };
    const list = modDialog.querySelector("[data-patio-mod-items]");

    for (const example of reportedExamples) {
      const row = fromTemplate("#patio-mod-template");
      const state = row.querySelector("[data-state]");
      const visibility = row.querySelector("[data-visibility]");
      const remove = row.querySelector("[data-delete]");
      row.querySelector("[data-title]").textContent = example.label;
      row.querySelector("[data-message]").textContent = example.reason;

      const updateRow = () => {
        const value = stateFor(example.target);
        state.textContent = `Estado del ejemplo: ${stateLabels[value]}`;
        visibility.textContent = value === "oculto" ? "Restaurar" : "Ocultar";
        visibility.disabled = value === "eliminado";
        remove.disabled = value === "eliminado";
      };

      const changeState = (value) => {
        moderation.set(example.target, value);
        updateRow();
        renderTopics();
        modStatus.textContent = `${example.label}. Estado del ejemplo: ${stateLabels[value]}.`;
        if (value === "eliminado") {
          modDialog.querySelector("[data-patio-close]").focus();
        }
      };

      visibility.addEventListener("click", () => changeState(stateFor(example.target) === "oculto" ? "visible" : "oculto"));
      remove.addEventListener("click", () => changeState("eliminado"));
      updateRow();
      list.append(row);
    }
  }

  for (const [value, label] of [["", "Todos"], ...categories]) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.value = value;
    chip.textContent = label;
    chip.setAttribute("aria-pressed", String(!value));
    chip.addEventListener("click", () => setCategory(value));
    chips.append(chip);
    if (value) {
      categoryField.add(new Option(label, value));
    }
  }

  search.addEventListener("input", renderTopics);
  page.querySelector("[data-patio-reset]").addEventListener("click", () => {
    search.value = "";
    setCategory("");
    search.focus();
  });

  page.querySelectorAll("[data-patio-open]").forEach((button) => {
    button.addEventListener("click", () => showDialog(dialogs.get(button.dataset.patioOpen), button));
    button.hidden = false;
  });

  dialogs.forEach((dialog) => {
    dialog.querySelector("[data-patio-close]").addEventListener("click", () => dialog.close());
    // Incluso un envío implícito por teclado carece de efectos en la demo.
    dialog.addEventListener("submit", (event) => event.preventDefault());
    dialog.addEventListener("close", () => {
      dialog.querySelectorAll("form").forEach((form) => form.reset());
    });
  });

  const message = composer.querySelector("#patio-message");
  const count = composer.querySelector("[data-patio-character-count]");
  const updateCount = () => { count.textContent = `${message.value.length} / ${message.maxLength}`; };
  message.addEventListener("input", updateCount);
  composer.addEventListener("close", updateCount);

  setupModeration();
  renderTopics();
  filters.hidden = false;
  page.querySelector("[data-patio-moderation]").hidden = false;
})();
