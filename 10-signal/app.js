const dialog = $("dialog");
const pad = (n) => String(n).padStart(2, "0");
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
$("#hide").onclick = () => ($("#pad").hidden = true);
$("#write").onclick = () => {
  $("#pad").hidden = false;
  fold();
  $("#notes").focus();
};
$("#notes").oninput = (e) => saveNote(active(), e.target.value);
$("#title").onclick = () => openTask(active()?.id);
$("#list").onclick = $("#todob").onclick = openTasks;

function showFocus() {
  const t = active();
  $("#line").textContent = $("#title").textContent =
    t?.title || "Pick a focus";
  $("#project").textContent = t?.proj || "Personal";
  $("#before").disabled = $("#after").disabled = S.focus.length < 2;
  $("#notes").disabled = !t;
  $("#notes").value = t?.note ? S.notes[t.note] : "";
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
let broken = false;
let lastAlert = "";
const pending = () => S.ses.find((s) => s.st === "pending");
function alertLine() {
  const s = pending();
  const key = broken ? "drive" : s?.id || "";
  if (key === lastAlert) return;
  lastAlert = key;
  const ask = $("#ask");
  if (!key) {
    ask.hidden = true;
    trace(true);
    return;
  }
  ask.hidden = false;
  ask.classList.toggle("err", broken);
  $("#question").textContent = broken
    ? "Google Drive disconnected"
    : s.ask;
  $("#question").onclick = broken ? inspect : () => openSession(s.id);
  $("#ok").textContent = broken ? "Inspect" : "Confirm";
  $("#ok").onclick = broken ? inspect : () => answer(s, true);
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
    broken = false;
    dialog.close();
    refresh();
    notify("Google Drive reconnected");
  };
}
function answer(s, yes, back) {
  if (s.st !== "pending") return;
  s.log.push(s.ask, yes ? "Approved" : "Declined");
  s.st = yes ? "busy" : "idle";
  refresh();
  if (dialog.open) openSession(s.id, back);
}
function openSession(id, back) {
  const s = ses(id);
  showPanel(
    H[s.app].name + " / " + id,
    `
   <div class="stack">
     <small>${word(s)}</small><h2>${esc(s.title)}</h2>
     ${s.log.map((line) => "<p>" + esc(line) + "</p>").join("")}
     ${
       s.st === "pending"
         ? `<strong>${esc(s.ask)}</strong>
       <div class="actions">
         <button id="yes" class="primary">Confirm</button>
         <button id="no">Decline</button>
       </div>`
         : `<button id="run">
         ${s.st === "busy" ? "Finish" : "Run"}</button>`
     }
     <button id="linked">Task · ${esc(task(s.task).title)} →</button>
   </div>`,
    back,
  );
  $("#linked").onclick = () =>
    openTask(s.task, () => openSession(id, back));
  if (s.st === "pending") {
    $("#yes").onclick = () => answer(s, true, back);
    $("#no").onclick = () => answer(s, false, back);
  } else {
    $("#run").onclick = () => {
      s.st = s.st === "busy" ? "done" : "busy";
      refresh();
      openSession(id, back);
    };
  }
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
    el.onclick = () => openSession(el.dataset.session, () => sessions(a));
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
  showFocus();
  channels();
  alertLine();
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
$("#sim").onclick = () => {
  showPanel(
    "Simulator",
    `<div class="stack">
   <p>Hover or tap the focus to open Signal. Choose a numbered point
   to jump to its session.</p>
   <p>All data is made up. Notes and edits last until reload.</p>
   <button id="request">Request approval</button>
   <button id="break">
     ${broken ? "Reconnect" : "Disconnect"} Google Drive</button>
   <button id="restart">Reset demo</button>
 </div>`,
  );
  $("#request").onclick = () => {
    ses("Q42").st = "pending";
    dialog.close();
    if (broken) notify("Inspect the connection first");
    refresh();
  };
  $("#break").onclick = () => {
    broken = !broken;
    dialog.close();
    refresh();
  };
  $("#restart").onclick = () => location.reload();
};
document.addEventListener("keydown", (e) => {
  if (dialog.open || e.target.matches("input,textarea") || e.repeat)
    return;
  if (e.key === "Escape") fold();
});
refresh();
