function openTasks() {
  let bucket = "today",
    query = "";
  const tabs = { today: "Today", backlog: "Backlog", archive: "Archive" };

  function render() {
    showPanel(
      "To do",
      `
      <div class="stack">
        <div class="actions">${Object.entries(tabs)
          .map(
            ([key, name]) =>
              `<button data-bucket="${key}"
                class="${key === bucket ? "selected" : ""}"
            aria-pressed="${key === bucket}">${name}</button>`,
          )
          .join("")}
        </div>
        <form class="actions" id="task-search">
          <input class="grow" type="search"
            aria-label="Search tasks or enter a title"
            placeholder="Search or add a task"
            maxlength="120"
            value="${esc(query)}">
          <button class="primary">
            ${bucket === "archive" ? "+ Add to today" : "+ Add"}
          </button>
        </form>
        <div id="task-list"></div>
      </div>`,
    );
    const form = $("#task-search"),
      rows = $("#task-list");
    const field = form.querySelector("input");
    function filter() {
      query = field.value;
      const keyword = query.trim().toLowerCase();
      const matches = S.tasks.filter(
        (t) =>
          t.b === bucket &&
          [t.title, t.proj, t.next]
            .join(" ")
            .toLowerCase()
            .includes(keyword),
      );
      form.querySelector("button").disabled = !keyword;
      rows.innerHTML =
        matches
          .map((t) => {
            const index = S.focus.indexOf(t.id);
            return `<div class="row">
          <button class="grow task-link" data-task="${t.id}">${esc(t.title)}
            ${t.proj ? `<br><small>${esc(t.proj)}</small>` : ""}</button>
          ${
            bucket === "archive"
              ? `<button data-restore="${t.id}">Reopen</button>`
              : `<button data-focus="${t.id}" aria-pressed="${index >= 0}"
              class="${index >= 0 ? "selected" : ""}">
                ${index >= 0 ? "Focus 0" + (index + 1) : "+ Focus"}</button>`
          }
        </div>`;
          })
          .join("") ||
        `<p>${keyword ? "No matching tasks." : "No tasks here."}</p>`;
    }
    field.oninput = filter;
    form.onsubmit = (event) => {
      event.preventDefault();
      if (!query.trim()) return;
      if (bucket === "archive") bucket = "today";
      const t = makeTask(
        "t" + Date.now(),
        query.trim(),
        "",
        "",
        "",
        bucket,
      );

      S.tasks.unshift(t);
      query = "";
      refresh();
      render();
      notify("Added to " + tabs[bucket]);
    };
    document
      .querySelectorAll("#content [data-bucket]")
      .forEach((button) => {
        button.onclick = () => {
          bucket = button.dataset.bucket;
          render();
        };
      });
    rows.onclick = (event) => {
      const data = event.target.closest("button")?.dataset;
      if (data?.task) openTask(data.task, render);
      if (data?.focus) toggleTaskFocus(task(data.focus), render);
      if (data?.restore) moveTask(task(data.restore), "today", render);
    };
    filter();
  }
  render();
}

function unfocusTask(t) {
  S.focus = S.focus.filter((id) => id !== t.id);
  if (S.lead === t.id) S.lead = S.focus[0];
}

function moveTask(t, bucket, back) {
  t.b = bucket;

  unfocusTask(t);
  refresh();
  back();
  notify(
    bucket === "archive"
      ? "Task completed"
      : bucket === "today"
        ? "Moved to Today"
        : "Moved to Backlog",
  );
}

function toggleTaskFocus(t, back) {
  if (S.focus.includes(t.id)) {
    unfocusTask(t);
    refresh();
    back();
    return;
  }
  function assign(index) {
    t.b = "today";
    S.focus[index] = t.id;
    setFocus(t.id);
    back();
    notify("Current focus updated");
  }
  if (S.focus.length < 3) return assign(S.focus.length);
  showPanel(
    "Replace a focus",
    `<p>Choose a task to return to Today.</p>
    ${S.focus
      .map(
        (id, i) => `<div class="row"><small>0${i + 1}</small>
      <button class="task-link grow" data-slot="${i}">
        ${esc(task(id).title)}</button></div>`,
      )
      .join("")}`,
    back,
  );
  document.querySelectorAll("#content [data-slot]").forEach((button) => {
    button.onclick = () => assign(Number(button.dataset.slot));
  });
}

function openTask(id, back = openTasks) {
  const t = task(id);
  if (!t) return back();
  const focused = S.focus.includes(id),
    archived = t.b === "archive";
  const sessions = S.ses.filter((s) => s.task === id);
  showPanel(
    "Task",
    `<form class="stack" id="task-editor">
    <label>Title<input name="title" required pattern=".*\\S.*"
            maxlength="120"
            value="${esc(t.title)}"></label>
    <label>Project<input name="proj"
            maxlength="60" value="${esc(t.proj)}"></label>
    <label>Next step<input name="next"
            maxlength="180" value="${esc(t.next)}"></label>
    <div class="actions">
      <button class="primary" value="save">Save</button>
      ${
        archived
          ? '<button value="today">Reopen</button>'
          : `
        ${focused && id !== (S.lead || S.focus[0])
          ? '<button value="current">Make current</button>' : ""}
        <button value="focus">
          ${focused ? "Remove focus" : "Add to focus"}</button>
        ${t.b === "today"
          ? '<button value="backlog">To backlog</button>'
          : '<button value="today">To today</button>'}
        <button value="archive">Mark done</button>`
      }
    </div>
    ${t.note ? `<h3>Note</h3>
    <button class="task-link" value="note">${esc(t.note)} →</button>` : ""}
    ${sessions.length ? "<h3>Linked sessions</h3>" : ""}
    ${sessions
      .map(
        (
          s,
        ) => `<button class="task-link" value="session" data-session="${s.id}">
      <small>${s.id} · ${H[s.app].name}</small><br>
      ${esc(s.title)} →</button>`,
      )
      .join("")}
  </form>`,
    back,
  );
  $("#task-editor").onsubmit = (event) => {
    event.preventDefault();
    const button = event.submitter;
    for (const [key, value] of new FormData(event.currentTarget))
      t[key] = value.trim();

    refresh();
    switch (button?.value) {
      case "current":
        setFocus(id);
        return back();
      case "focus":
        return toggleTaskFocus(t, back);
      case "today":
      case "backlog":
      case "archive":
        return moveTask(t, button.value, back);
      case "note":
        return showNote(t, () => openTask(id, back));
      case "session":
        return openSession(button.dataset.session, () =>
          openTask(id, back),
        );
      default:
        back();
        notify("Task saved");
    }
  };
}
