/* The to-do list, one task, and which focus to replace. All of it in the
   sheet. What happens to a task is decided in kit/features/tasks.js. */
"use strict";
Modular.todo = ({
  sheet, tasks, say, changed, sessionsOf, onNote, onSession,
}) => {
  const { $, esc } = Kit;
  const TABS = { today: "Today", backlog: "Backlog", archive: "Archive" };
  const MOVED = { today: "Moved to Today", backlog: "Moved to Backlog",
    archive: "Task completed" };

  function move(id, bucket, back) {
    tasks.move(id, bucket);
    changed();
    back();
    say(MOVED[bucket]);
  }
  function toggle(id, back) {
    if (tasks.place(id) >= 0) {
      tasks.unfocus(id);
      changed();
      return back();
    }
    const put = (slot) => {
      tasks.focus(id, slot);
      changed("pick");
      back();
      say("Current focus updated");
    };
    if (tasks.full()) replace(put, back);
    else put();
  }
  function replace(put, back) {
    sheet.show(
      "Replace a focus",
      `<p>Choose a task to return to Today.</p>${tasks
        .inFocus()
        .map(
          (t, i) => `<div class="row"><small>0${i + 1}</small>
        <button class="task-link grow" data-slot="${i}">
          ${esc(t.title)}</button></div>`,
        )
        .join("")}`,
      back,
    );
    for (const b of document.querySelectorAll("#content [data-slot]"))
      b.onclick = () => put(+b.dataset.slot);
  }

  /* ---------- the list ---------- */
  const row = (t) => {
    const at = tasks.place(t.id);
    const button =
      t.b === "archive"
        ? `<button data-restore="${t.id}">Reopen</button>`
        : `<button data-focus="${t.id}" aria-pressed="${at >= 0}"
          class="${at >= 0 ? "selected" : ""}">
          ${at >= 0 ? "Focus 0" + (at + 1) : "+ Focus"}</button>`;
    return `<div class="row">
      <button class="grow task-link" data-task="${t.id}">${esc(t.title)}
        ${t.proj ? `<br><small>${esc(t.proj)}</small>` : ""}</button>
      ${button}</div>`;
  };
  function list(bucket = "today", words = "") {
    const again = () => list(bucket, words);
    const tab = ([id, name]) =>
      `<button data-bucket="${id}" aria-pressed="${id === bucket}"
        class="${id === bucket ? "selected" : ""}">${name}</button>`;
    sheet.show(
      "To do",
      `<div class="stack">
        <div class="actions">${Object.entries(TABS).map(tab).join("")}</div>
        <form class="actions" id="task-search">
          <input class="grow" type="search" maxlength="120"
            aria-label="Search tasks or enter a title"
            placeholder="Search or add a task" value="${esc(words)}">
          <button class="primary">
            ${bucket === "archive" ? "+ Add to today" : "+ Add"}</button>
        </form>
        <div id="task-list"></div>
      </div>`,
    );
    const form = $("#task-search");
    const field = form.querySelector("input");
    const rows = $("#task-list");
    function filter() {
      words = field.value;
      const some = words.trim();
      form.querySelector("button").disabled = !some;
      rows.innerHTML =
        tasks.search(bucket, words).map(row).join("") ||
        `<p>${some ? "No matching tasks." : "No tasks here."}</p>`;
    }
    field.oninput = filter;
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!words.trim()) return;
      const into = bucket === "archive" ? "today" : bucket;
      tasks.add(words.trim(), into);
      changed();
      list(into);
      say("Added to " + TABS[into]);
    };
    for (const b of document.querySelectorAll("#content [data-bucket]"))
      b.onclick = () => list(b.dataset.bucket, words);
    rows.onclick = (e) => {
      const { task, focus, restore } =
        e.target.closest("button")?.dataset || {};
      if (task) one(task, again);
      if (focus) toggle(focus, again);
      if (restore) move(restore, "today", again);
    };
    filter();
  }

  /* ---------- one task ---------- */
  const input = (name, label, value, most, more = "") =>
    `<label>${label}<input name="${name}" maxlength="${most}" ${more}
      value="${esc(value)}"></label>`;
  function choices(t) {
    const button = (value, label) =>
      `<button value="${value}">${label}</button>`;
    if (t.b === "archive") return button("today", "Reopen");
    const focused = tasks.place(t.id) >= 0;
    return [
      focused && t.id !== tasks.lead() ? button("current", "Make current") : "",
      button("focus", focused ? "Remove focus" : "Add to focus"),
      t.b === "today"
        ? button("backlog", "To backlog")
        : button("today", "To today"),
      button("archive", "Mark done"),
    ].join("");
  }
  function one(id, back = () => list()) {
    const t = tasks.find(id);
    if (!t) return back();
    const again = () => one(id, back);
    const sessions = sessionsOf(id);
    sheet.show(
      "Task",
      `<form class="stack" id="task-editor">
        ${input("title", "Title", t.title, 120, 'required pattern=".*\\S.*"')}
        ${input("proj", "Project", t.proj, 60)}
        ${input("next", "Next step", t.next, 180)}
        <div class="actions">
          <button class="primary" value="save">Save</button>
          ${choices(t)}
        </div>
        ${
          t.note
            ? `<h3>Note</h3><button class="task-link" value="note">
              ${esc(t.note)} →</button>`
            : ""
        }
        ${sessions.length ? "<h3>Linked sessions</h3>" : ""}
        ${sessions
          .map(
            (s) => `<button class="task-link" value="session"
              data-session="${s.id}"><small>${s.id} · ${s.tool}</small><br>
              ${esc(s.title)} →</button>`,
          )
          .join("")}
      </form>`,
      back,
    );
    $("#task-editor").onsubmit = (e) => {
      e.preventDefault();
      const { value, dataset } = e.submitter || {};
      tasks.edit(id, Object.fromEntries(new FormData(e.currentTarget)));
      changed();
      if (value === "current") {
        tasks.follow(id);
        changed("pick");
        back();
      } else if (value === "focus") toggle(id, back);
      else if (value in MOVED) move(id, value, back);
      else if (value === "note") onNote(t, again);
      else if (value === "session") onSession(dataset.session);
      else {
        back();
        say("Task saved");
      }
    };
  }
  return { list: () => list(), one };
};
