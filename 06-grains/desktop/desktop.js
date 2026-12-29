/* Puts the desktop together: its features, its views, and the few functions
   a mock may call. One original for every mock, in mocks/desktop/. Change it
   there, then run: python3 mocks/desktop.py */
"use strict";
(() => {
  const START = [["unreal"], ["code", "C109"]];
  const time = () => new Date().toTimeString().slice(0, 5);
  let root;
  let view;
  let shell;
  let menu;
  let switcher;
  let writing;

  /* ---------- features ---------- */
  // Measured when it changes, and not every time someone asks.
  let size = { w: 0, h: 0 };
  const measure = () => (size = { w: root.offsetWidth, h: root.offsetHeight });
  const windows = Desk.features.windows({
    size: () => size,
    bars: () =>
      Desk.mac() ? { top: 28, bottom: 78 } : { top: 0, bottom: 48 },
    opens: (app) =>
      Desk.host.own?.[app]?.place?.() || Desk.apps[app].opens,
    clear: () => Desk.host.clear?.() ?? 150,
  });
  const rooms = Desk.features.rooms({ changed: () => Desk.draw(), time });
  const talk = Desk.features.talk({
    sessions: () => Desk.S().ses,
    on: {
      drawn: () => Desk.host.draw(),
      asking: (s) => {
        if (Desk.S().pick) delete Desk.S().pick[s.app];
      },
      asked: (s) => Desk.host.asked?.(s),
      done: (s) => Desk.host.done?.(s),
      posted: rooms.posted,
    },
  });
  const day = Desk.features.day({
    talk,
    sessions: () => Desk.S().ses,
    fail: (on) => Desk.host.fail(on),
    hidden: () => document.hidden,
  });

  /* ---------- windows ---------- */
  const frames = () => {
    view.frames();
    shell.draw();
  };
  function show(app, inside, pan = true) {
    const { w, from } = windows.open(app, inside);
    if (from === "new") view.make(w);
    view.frame(w);
    view.fill(w);
    frames();
    view.came(w, from);
    writing.focus(w);
    if (pan) Desk.host.show?.(view.of(w).el);
  }
  function minimise(app) {
    const w = windows.get(app);
    if (!w || w.min) return;
    windows.minimise(w);
    view.minimised(w);
    frames();
    writing.focus();
  }
  function close(app) {
    const w = windows.get(app);
    if (!w) return;
    windows.close(w);
    view.closed(w);
    frames();
    writing.focus();
  }
  function mode(app, to, start) {
    const w = windows.get(app);
    if (!w) return;
    const from = start || view.css(windows.rect(w));
    windows.mode(w, to);
    view.fill(w);
    frames();
    view.changed(w, from);
    writing.focus(w);
  }
  function look(app, inside) {
    const w = windows.get(app);
    Object.assign(w, { view: inside, field: "", cursor: null });
    Desk.draw();
    const page = view.of(w).body.querySelector("[data-scroll]");
    if (page?.classList.contains("note")) page.scrollTop = 0;
    writing.focus(w);
  }

  /* ---------- what the modules and a mock may call ---------- */
  Object.assign(Desk, {
    pressed: "",
    rooms,
    talk: talk.of,
    day,
    frames,
    wins: windows.all,
    front: windows.front,
    show,
    minimise,
    close,
    mode,
    toggle: (app) =>
      mode(app, windows.get(app)?.mode === "max" ? "normal" : "max"),
    raise(w) {
      if (windows.raise(w)) frames();
    },
    focus: (w) => writing.focus(w),
    bar: Desk.views.bar,
    draw() {
      if (!root) return;
      view.draw();
      shell.draw();
    },
    press(id) {
      Desk.pressed = id;
      Desk.draw();
    },
    addApp: (app, parts) => (Desk.apps[app] = parts),

    ask: talk.ask,
    finish: talk.finish,
    answer: talk.answer,
    waiting: talk.waiting,
    rename(from, to) {
      windows.rename(from, to);
      talk.rename(from, to);
    },
    /* You sent something: into a room, a new session, or an open one. */
    said(w, key, text) {
      if (key[0] === "#") return rooms.write(key.slice(1), text);
      if (key.startsWith("new-")) w.view = Desk.host.create(w.app, text).id;
      else w.view = key;
      talk.prompt(Desk.shown(w), text);
    },
  });

  /* ---------- clicks ---------- */
  const appOf = (el) => el.closest(".dk-win").id.slice(2);
  function allow(id, yes) {
    const s = Desk.find(id);
    if (s?.st !== "pending") return;
    talk.answer(s, yes);
    Desk.host.answered?.(s);
    writing.focus();
  }
  const DO = {
    app(app) {
      const w = windows.get(app);
      if (!Desk.mac() && w && !w.min && w === windows.front()) minimise(app);
      else show(app);
    },
    open: (app) => show(app),
    min: minimise,
    max: Desk.toggle,
    normal: (app) => mode(app, "normal"),
    left: (app) => mode(app, "left"),
    right: (app) => mode(app, "right"),
    close,
    switch: (app) => switcher.pick(app),
    menu: (app, b) => menu.below(app, b),
    view: (inside, b) => look(appOf(b), inside),
    send: (_, b) => writing.send(windows.get(appOf(b))),
    allow: (id) => allow(id, true),
    deny: (id) => allow(id, false),
    create(name, b) {
      const app = appOf(b);
      Desk.S().notes[name] = "## Purpose\nWhat this is for.";
      if (Desk.S().br) delete Desk.S().br.note;
      Desk.host.draw();
      look(app, name);
    },
    full: () => shell.full(),
    soon: () => day.next(),
  };
  document.addEventListener("click", (e) => {
    if (!menu) return;
    const b = e.target.closest("[data-d]");
    if (!e.target.closest(".dk-pop") && b?.dataset.d !== "menu") menu.close();
    if (!b) return;
    if (b.closest(".dk-pop")) menu.close();
    DO[b.dataset.d](b.dataset.id, b);
  });
  /* The panel and the bar don't take the keyboard away from a window, unless
     you click into one of their own fields. */
  document.addEventListener("mousedown", (e) => {
    if (e.target.closest("#desktop")) return;
    if (
      e.target.closest("input,textarea,select,label,dialog,[draggable=true]")
    )
      return;
    e.preventDefault();
  });

  /* ---------- start ----------
     The mock gives: S() its data, title(s), tools() the AI tools it follows,
     draw() to redraw everything, create(app, text) for a new session,
     fail(on) to break a connection or bring it back. Optional: windows of its
     own, show(element) to bring one into view on a phone, clear() for where
     the panel ends, noted(name) after writing in a note, and asked(s),
     done(s) and answered(s) when that happens to a session. */
  const el = (id, html) => {
    const e = document.createElement("div");
    e.id = id;
    e.innerHTML = html;
    return e;
  };
  Desk.start = (host) => {
    Desk.host = host;
    const desk = Kit.$("#desk");
    root = el("desktop", `<canvas class="dk-wall"></canvas>
      <div class="dk-wins"><div class="dk-ghost" hidden></div></div>
      <div class="dk-shell"></div><div class="dk-park" hidden></div>`);
    const above = el("dk-above", `<div class="dk-pop" hidden></div>
      <div class="dk-switch" hidden></div>`);
    desk.prepend(root);
    desk.append(above);
    Desk.note = Desk.views.note();
    shell = Desk.views.shell(root, windows);
    menu = Desk.views.menu(root, above, windows);
    switcher = Desk.views.switcher(above, windows);
    view = Desk.views.windows(root, windows);
    writing = Desk.views.writing(root, windows, view);
    Desk.views.pointer(root, windows, view);
    watch();
    Desk.reset();
    setInterval(() => document.hidden || shell.draw(), 15000);
  };
  /* The desktop gets another size. The wallpaper is stretched while that goes
     on, and drawn again once it is over. */
  function watch() {
    const paint = Desk.views.wallpaper(root.querySelector(".dk-wall"));
    let painted = false;
    let soon;
    measure();
    new ResizeObserver(() => {
      measure();
      clearTimeout(soon);
      if (painted) soon = setTimeout(paint, 160);
      else paint();
      painted = true;
      windows.resized();
      frames();
    }).observe(root);
  }
  Desk.reset = () => {
    shell.reset();
    rooms.reset();
    day.start();
    view.clear();
    windows.reset();
    for (const [app, inside] of START) show(app, inside, false);
    shell.draw();
  };
})();
