/* Signal. The only file that knows both sides: it tells the views what the
   features say, and the features what somebody pressed.

   features    ../kit/features: tasks, sessions, timer, punch, attention,
               presence
   visuals     ./views, and ../kit/views and ../kit/effects */
"use strict";

/* ---------- what it can do ---------- */
const tasks = Kit.features.tasks(S);
const sessions = Kit.features.sessions(() => S.ses);
const timer = Kit.features.timer();
const punch = Kit.features.punch(S);
const ses = sessions.find;
const sheet = Kit.views.sheet(Kit.$("dialog"), {
  title: Kit.$("#heading"), body: Kit.$("#content"),
  back: Kit.$("#back"), close: Kit.$("#close"),
});
const presence = Kit.features.presence({ may: () => !sheet.open });
const attention = Kit.features.attention([
  () => S.br.drive && {
    key: "drive", broken: true, text: "Google Drive disconnected",
    button: "Inspect", look: inspect, act: inspect,
  },
  () => {
    const s = sessions.waiting();
    return s && {
      key: s.id, text: s.ask, button: "Confirm",
      look: () => openSession(s.id), act: () => answer(s),
    };
  },
]);

/* ---------- how it looks ---------- */
const toast = Kit.views.toast(Kit.$("#toast"), {
  into: () => (sheet.open ? Kit.$("dialog") : document.body),
});
const say = toast.show;
const line = Signal.line({
  onRest: presence.rest, onPass: presence.pass, onOpen: presence.show,
  onKey: (key) => ({ write, list: () => todo.list(), all })[key](),
});
const alert = Signal.alert({
  from: line.el, trace: Kit.effects.trace(Kit.$("#trace")),
});
const panel = Signal.panel({ line: line.el, onClose: presence.hide });
const dial = Signal.timer({
  onStart() {
    timer.start();
    did("timer");
  },
  onPause: timer.pause, onReset: timer.reset,
});
const sheets = Signal.sheets({ sheet, onSession: openSession });
const todo = Signal.todo({
  sheet, tasks, say, onSession: openSession, onNote: showNote,
  sessionsOf: (task) => sessions.on(task).map(named),
  changed(step) {
    if (step) did(step);
    refresh();
  },
});
const focus = Signal.focus({
  onPick: (id) => pick(tasks.follow(id)),
  onEdit: (id) => todo.one(id), onList: todo.list,
});
const channels = Signal.channels({
  onTool: all, onSession: openSession,
});
const pad = Signal.scratchpad({
  onStep: (by) => tasks.step(by) && pick(),
  onTitle: () => todo.one(tasks.current()?.id),
  onWrite: (text) => save(tasks.current(), text),
  onSession: openSession,
});

/* ---------- one leads to the other ---------- */
const named = (s) => ({ ...s, tool: H[s.app].name, word: sessions.word(s) });
const noteOf = (t) => (t?.note ? S.notes[t.note] : "");
function did(step) {
  if (S.done[step]) return;
  S.done[step] = 1;
  drawBar();
}
function pick() {
  did("pick");
  refresh();
}
function save(t, text) {
  t.note ||= "Scratchpad " + t.id;
  S.notes[t.note] = text;
  did("note");
  Desk.draw();
}
function showNote(t, back) {
  sheets.note(t.note, noteOf(t), (text) => {
    save(t, text);
    if (t === tasks.current()) pad.write(text);
  }, back);
}
function write() {
  presence.hide();
  Desk.show("pad");
}
function all(app) {
  sheets.sessions(H[app]?.name || "All sessions", sessions.of(app).map(named));
}
/* A session is in the window of its app. */
function openSession(id) {
  sheet.close();
  presence.hide();
  Desk.show(ses(id).app, id);
  did("jump");
}
function answer(s) {
  if (s.st !== "pending") return;
  Desk.answer(s, true);
  did("confirm");
}
function inspect() {
  sheets.connection(() => {
    delete S.br.drive;
    sheet.close();
    refresh();
    say("Google Drive reconnected");
  });
}
function refresh() {
  const t = tasks.current();
  document.body.className = S.os === "mac" ? "mac" : "";
  Kit.$("#sip").hidden = !!S.hid;
  line.draw(t);
  focus.draw(tasks.inFocus(), t);
  pad.draw(t, {
    note: noteOf(t), several: S.focus.length > 1,
    sessions: sessions.on(t?.id).map(named),
  });
  channels.draw(H, sessions);
  alert.draw(attention());
  Desk.draw();
  drawBar();
}

presence.changed.on((open) => {
  line.open(open);
  if (open) did("open");
  drawBar();
  if (open) dial.draw(timer);
  if (open) panel.show();
  else panel.hide();
});
// A closed panel draws nothing, so the timer only shows while it is open.
timer.changed.on(() => presence.open && dial.draw(timer));
sheet.changed.on((open) => {
  if (open) toast.clear();
  else if (!Kit.$("#sip").matches(":hover")) presence.leave();
});
Kit.$("#sip").onpointerenter = presence.stay;
Kit.$("#sip").onpointerleave = (e) =>
  e.pointerType === "mouse" && presence.leave();
document.addEventListener("pointerdown", (e) =>
  presence.press(!!e.target.closest("#sip,#demo"), e.pointerType !== "mouse"),
);
Kit.$("#punch").onclick = () => {
  const label = (text) => (Kit.$("#punch").textContent = text);
  if (!punch.in) {
    punch.punchIn();
    label("Punch out");
    return say("Pulled sample changes · This computer is in charge");
  }
  sheets.punchOut(() => {
    punch.punchOut();
    label("Punch in");
    sheet.close();
    say("Sample changes pushed · Lock released");
  });
};
Kit.$("#tools").onclick = () =>
  sheets.settings(timer.minutes, timer.last, {
    trace: "Alert waveform", panel: "Panel transitions",
  });

/* ---------- the bar below the desktop ---------- */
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
    steps: STEPS, done: S.done, breaks: BREAKS, on: S.br, open: breaking,
    extras: `<button class="b" data-do="panel">
      ${presence.open ? "Close" : "Open"} panel</button>`,
  });
}
const A = {
  panel: () => (presence.open ? presence.hide() : presence.show()),
  tour() {
    const next = STEPS.find(([step]) => !S.done[step])?.[0];
    breaking = !next;
    drawBar();
    if (/jump|pick|timer|open/.test(next)) presence.show();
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
    if (S.br.drive) say("Inspect the connection first");
    if (s) Desk.ask(s, "Post the summary to #sky-harbor?");
  },
  evDone() {
    breaking = false;
    const s = S.ses.find((s) => s.st === "busy");
    if (s) Desk.finish(s);
    else say("Nothing is working right now.");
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

/* ---------- what the desktop needs from the panel ---------- */
const host = {
  S: () => S,
  title: (s) => `${s.title} [${s.id}]`,
  tools: () => Object.keys(H),
  draw: () => refresh(),
  clear: () => 96,
  answered: () => did("confirm"),
  done: (s) => (s.st = "done"),
  noted: () => pad.write(noteOf(tasks.current())),
  create(app, text) {
    const t = tasks.current();
    const id = sessions.next(app, H[app].letter);
    const s = session(id, app, t?.id, text.slice(0, 40), []);
    s.proj = t?.proj;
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
  own: { pad: { el: pad.el, pinned: true } },
};
Desk.addApp("pad", {
  name: "Scratchpad", colours: ["#ff8a52", "#c8410c"],
  opens: [0.3, 0.25, 0.42, 0.56],
  drawing: '<path d="m4 16 4-9h3l-4 9zm6 2 4-13h3l-4 13zm7-3 3-8h2l-3 8z"/>',
});
document.addEventListener("keydown", (e) => {
  if (sheet.open || e.target.matches("input,textarea") || e.repeat) return;
  if (e.key === "Escape") presence.hide();
});
Desk.start(host);
refresh();
