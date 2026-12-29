const dialog = $("dialog");
const pad = (n) => String(n).padStart(2, "0");
function did(step) {
  if (S.done[step]) return;
  S.done[step] = 1;
  drawBar();
}
let toastTimer;
function notify(text) {
  const toast = $("#toast");
  (dialog.open ? dialog : document.body).append(toast);
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.textContent = ""), 2200);
}
function showPanel(title, html, back) {
  $("#heading").textContent = title;
  $("#content").innerHTML = html;
  $("#content").scrollTop = 0;
  $("#back").hidden = !back;
  $("#back").onclick = back || null;
  $("#toast").textContent = "";
  if (!dialog.open) dialog.showModal();
  $("#close").focus();
}
$("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    dialog.close();
};
dialog.onclose = () => {
  if (!$("#sip").matches(":hover")) scheduleFold();
};
function setFocus(id) {
  S.lead = id;
  did("pick");
  refresh();
}
function step(delta) {
  const n = S.focus.length;
  if (n > 1)
    setFocus(S.focus[(S.focus.indexOf(active().id) + n + delta) % n]);
}
function saveNote(t, text) {
  if (!t.note) t.note = "Scratchpad " + t.id;
  S.notes[t.note] = text;
  did("note");
  Desk.draw();
}
function showNote(t, back) {
  showPanel(
    t.note,
    `<textarea id="memo" aria-label="Edit note"
 >${esc(S.notes[t.note])}</textarea>`,
    back,
  );
  $("#memo").oninput = (e) => {
    saveNote(t, e.target.value);
    if (t === active()) $("#notes").value = e.target.value;
  };
}
$("#before").onclick = () => step(-1);
$("#after").onclick = () => step(1);
$("#write").onclick = () => {
  fold();
  Desk.show("pad");
};
$("#notes").oninput = (e) => saveNote(active(), e.target.value);
$("#title").onclick = () => openTask(active()?.id);
$("#list").onclick = $("#todob").onclick = openTasks;

// Only when the text is different, or the cursor would jump to the end.
function showNotes(t) {
  const text = t?.note ? S.notes[t.note] : "";
  if ($("#notes").value !== text) $("#notes").value = text;
}
function showFocus() {
  const t = active();
  $("#line").textContent = $("#title").textContent =
    t?.title || "Pick a focus";
  $("#project").textContent = t?.proj || "Personal";
  $("#before").disabled = $("#after").disabled = S.focus.length < 2;
  $("#notes").disabled = !t;
  showNotes(t);
  $("#notes").placeholder = t
    ? "Start a note…"
    : "Choose a task from To do.";
  $("#links").replaceChildren();
  for (const s of S.ses.filter((s) => s.task === t?.id)) {
    const link = document.createElement("button");
    link.textContent = H[s.app].name + " / " + s.id + " →";
    link.onclick = () => openSession(s.id);
    $("#links").append(link);
  }
  $("#focus").replaceChildren();
  S.focus.forEach((id, i) => {
    const button = document.createElement("button");
    button.className = id === t.id ? "current" : "";
    button.innerHTML = `<span class="mono">${pad(i + 1)}</span>
   <strong>${esc(task(id).title)}</strong>`;
    button.title = id === t.id ? "Edit task" : "Switch focus";
    button.onclick = () => (id === t.id ? openTask(id) : setFocus(id));
    $("#focus").append(button);
  });
}
let lastAlert = "";
const pending = () => S.ses.find((s) => s.st === "pending");
function alertLine() {
  const s = pending();
  const key = S.br.drive ? "drive" : s?.id || "";
  if (key === lastAlert) return;
  lastAlert = key;
  const ask = $("#ask");
  if (!key) {
    ask.hidden = true;
    trace(true);
    return;
  }
  ask.hidden = false;
  ask.classList.toggle("err", !!S.br.drive);
  $("#question").textContent = S.br.drive
    ? "Google Drive disconnected"
    : s.ask;
  $("#question").onclick = S.br.drive ? inspect : () => openSession(s.id);
  $("#ok").textContent = S.br.drive ? "Inspect" : "Confirm";
  $("#ok").onclick = S.br.drive ? inspect : () => answer(s, true);
  trace();
  if (moves("trace"))
    ask.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: beat * 0.5,
      delay: beat,
      fill: "backwards",
    });
}
function inspect() {
  showPanel(
    "Google Drive",
    `
   <p>Claude cannot read files. Other tools are still connected.</p>
   <button id="fix" class="primary">Reconnect</button>`,
  );
  $("#fix").onclick = () => {
    delete S.br.drive;
    dialog.close();
    refresh();
    notify("Google Drive reconnected");
  };
}
function answer(s, yes) {
  if (s.st !== "pending") return;
  Desk.answer(s, yes);
  did("confirm");
}
/* A session is in the window of its app. */
function openSession(id) {
  dialog.close();
  fold();
  Desk.show(ses(id).app, id);
  did("jump");
}
function sessions(a) {
  const rows = S.ses.filter((s) => !a || s.app === a);
  showPanel(
    H[a]?.name || "All sessions",
    rows
      .map(
        (s) => `
   <button class="row task-link" data-session="${s.id}">
     <span class="grow"><small>${H[s.app].name} / ${s.id}</small>
     <br>${esc(s.title)}</span><small>${word(s)}</small>
   </button>`,
      )
      .join(""),
  );
  for (const el of document.querySelectorAll("[data-session]")) {
    el.onclick = () => openSession(el.dataset.session);
  }
}
$("#all").onclick = () => sessions();
function channels() {
  $("#channels").replaceChildren();
  for (const [a, agent] of Object.entries(H)) {
    const channel = document.createElement("section");
    const title = document.createElement("button");
    title.textContent = agent.name;
    title.onclick = () => sessions(a);
    channel.append(title);
    for (const s of S.ses.filter((s) => s.app === a)) {
      const b = document.createElement("button");
      b.className = "point " + s.st;
      b.title = s.title + " · " + word(s);
      b.setAttribute("aria-label", s.id + " " + b.title);
      b.innerHTML = "<i></i>" + s.id;
      b.onclick = () => openSession(s.id);
      channel.append(b);
    }
    $("#channels").append(channel);
  }
}
function refresh() {
  document.body.className = S.os === "mac" ? "mac" : "";
  $("#sip").hidden = !!S.hid;
  showFocus();
  channels();
  alertLine();
  Desk.draw();
  drawBar();
}
$("#punch").onclick = () => {
  if (S.punch === "out") {
    S.punch = "in";
    $("#punch").textContent = "Punch out";
    notify("Pulled sample changes · This computer is in charge");
  } else {
    showPanel(
      "Punch out",
      `<p>Push changes and release this computer?</p>
     <button id="release" class="primary">Punch out</button>`,
    );
    $("#release").onclick = () => {
      S.punch = "out";
      $("#punch").textContent = "Punch in";
      dialog.close();
      notify("Sample changes pushed · Lock released");
    };
  }
};

let minutes = 25,
  seconds = minutes * 60,
  deadline,
  interval;
function paintTimer() {
  if (!opened) return;
  $("time").textContent =
    pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
  $("#start").disabled = !!deadline;
  $("#pause").disabled = !deadline;
  $("#clock svg").style.setProperty("--left", seconds / (minutes * 60));
}
function pause() {
  clearInterval(interval);
  deadline = 0;
  paintTimer();
}
function tick() {
  seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  if (!seconds) pause();
  else paintTimer();
}
$("#start").onclick = () => {
  if (!seconds) seconds = minutes * 60;
  deadline = Date.now() + seconds * 1000;
  interval = setInterval(tick, 1000);
  paintTimer();
  did("timer");
};
$("#pause").onclick = pause;
$("#reset").onclick = () => {
  seconds = minutes * 60;
  pause();
};
$("#clock svg").innerHTML =
  Array.from(
    { length: 60 },
    (_, i) =>
      `<path d="M50 2v${i % 5 ? 4 : 8}" transform="rotate(${6 * i} 50 50)"/>`,
  ).join("") + '<circle cx="50" cy="50" r="38" pathLength="1"/>';
$("#tools").onclick = () => {
  showPanel(
    "Settings",
    `<div class="stack">
   <label>Minutes per focus
     <input id="minutes" type="number" min="1" max="60"
       value="${minutes}"></label>
   <p>Changing the duration resets the timer.</p>
   <label><input id="wave" type="checkbox"> Alert waveform</label>
   <label><input id="spread" type="checkbox"> Panel transitions</label>
   <small>Reduced motion on your device overrides both effects.</small>
 </div>`,
  );
  $("#minutes").onchange = (e) => {
    minutes = Math.min(60, Math.max(1, Math.round(+e.target.value)));
    e.target.value = minutes;
    $("#reset").click();
  };
  for (const [selector, key] of [
    ["#wave", "trace"],
    ["#spread", "panel"],
  ]) {
    $(selector).checked = motion[key];
    $(selector).onchange = (e) => (motion[key] = e.target.checked);
  }
};

// The bar below the desktop, and what it can do.
const STEPS = [
  ["confirm", "Something needs you. Press Confirm, and Claude carries on."],
  ["open", "Rest on the focus. Every AI tool gets a channel."],
  ["jump", "Choose a numbered point to land in that session."],
  ["pick", "Open To do and pick another focus."],
  ["note", "Write in the scratchpad. Each task keeps its own note."],
  ["timer", "Start the focus timer in the open panel."],
];
const BREAKS = [
  [
    "drive",
    "Google Drive disconnects",
    "A pink line names it. Inspect it to reconnect.",
  ],
];
let breaking = false;
function drawBar() {
  Desk.bar({
    steps: STEPS,
    done: S.done,
    breaks: BREAKS,
    on: S.br,
    open: breaking,
    extras: `<button class="b" data-do="panel">
      ${opened ? "Close" : "Open"} panel</button>`,
  });
}
const A = {
  panel: () => (opened ? fold() : openPanel()),
  tour() {
    const next = STEPS.find(([step]) => !S.done[step])?.[0];
    breaking = !next;
    drawBar();
    if (/jump|pick|timer|open/.test(next)) openPanel();
    if (next === "note") Desk.show("pad");
  },
  os(which) {
    S.os = which;
    refresh();
  },
  brkP() {
    breaking = !breaking;
    drawBar();
  },
  brk() {
    breaking = false;
    host.fail(!S.br.drive);
  },
  fixAll() {
    breaking = false;
    host.fail(false);
    drawBar();
  },
  evAsk() {
    breaking = false;
    const s = S.ses.find((s) => s.app === "claude" && s.st !== "pending");
    if (S.br.drive) notify("Inspect the connection first");
    if (s) Desk.ask(s, "Post the summary to #sky-harbor?");
  },
  evDone() {
    breaking = false;
    const s = S.ses.find((s) => s.st === "busy");
    if (s) Desk.finish(s);
    else notify("Nothing is working right now.");
    drawBar();
  },
  reset: () => location.reload(),
  tray() {
    S.hid = !S.hid;
    refresh();
  },
  jump: openSession,
  note: (name) => Desk.show("obsidian", name),
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (b) A[b.dataset.do](b.dataset.id);
  else if (breaking && !e.target.closest("#brk")) A.brkP();
});

// What the desktop around the panel needs from it.
const CODES = { claude: "Q", code: "C", gpt: "G", gemini: "M" };
const host = {
  S: () => S,
  title: (s) => `${s.title} [${s.id}]`,
  tools: () => Object.keys(H),
  draw: () => refresh(),
  clear: () => 96,
  answered: () => did("confirm"),
  done: (s) => (s.st = "done"),
  noted: () => showNotes(active()),
  create(app, text) {
    const last = S.ses
      .filter((s) => s.app === app)
      .map((s) => +s.id.slice(1));
    const id = CODES[app] + (Math.max(...last) + 1);
    const s = session(id, app, active()?.id, text.slice(0, 40), []);
    s.proj = active()?.proj;
    S.ses.push(s);
    return s;
  },
  fail(on) {
    if (on === !!S.br.drive) return false;
    if (on) S.br.drive = 1;
    else delete S.br.drive;
    refresh();
    return true;
  },
  own: { pad: { el: $("#pad"), pinned: true } },
};
Desk.addApp("pad", "Scratchpad", "#ff8a52", "#c8410c", [
  0.3, 0.25, 0.42, 0.56,
], '<path d="m4 16 4-9h3l-4 9zm6 2 4-13h3l-4 13zm7-3 3-8h2l-3 8z"/>');
document.addEventListener("keydown", (e) => {
  if (dialog.open || e.target.matches("input,textarea") || e.repeat)
    return;
  if (e.key === "Escape") fold();
});
Desk.start(host);
refresh();
