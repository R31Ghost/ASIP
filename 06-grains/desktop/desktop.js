/* The desktop around the panel: taskbar, Dock, menu bar, switching between
   windows, full screen, and the bar below it. One original for every mock, in
   mocks/desktop/. Change it there, then run: python3 mocks/desktop.py */
"use strict";
(() => {
  const PINNED = ["claude", "code", "gpt", "unreal", "p4", "slack", "obsidian",
    "browser"];
  const START = [["unreal"], ["code", "C109"]];
  const S = () => Desk.host.S();
  const isMac = () => S().os === "mac";
  const el = (tag, id, html = "") => {
    const e = document.createElement(tag);
    e.id = id;
    e.innerHTML = html;
    return e;
  };
  const draw = (node, html) =>
    morphdom(node, `<div>${html}</div>`, {
      childrenOnly: true,
      getNodeKey: (n) => n.dataset?.k,
      onBeforeElUpdated: (a, b) => !a.isEqualNode(b),
    });
  let desk;
  let root;
  let shell;
  let above;
  const running = new Set();

  /* ---------- taskbar, Dock and menu bar ---------- */
  const PANEL = '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" ' +
    'height="8" rx="3"/><path d="M7.500 12v.01M11 12h6"/></svg>';
  const SHRINK = '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 ' +
    '20v-5H4M15 20v-5h5"/></svg>';
  Desk.shell = () => {
    if (!shell) return;
    const wins = Desk.wins();
    const top = Desk.front()?.app;
    wins.forEach((w) => running.add(w.app));
    const open = (a) => wins.some((w) => w.app === a);
    const alive = (a) => open(a) || (isMac() && running.has(a));
    const extra = Object.keys(Desk.host.own || {}).filter(
      (a) => Desk.host.own[a].pinned,
    );
    const icons = [...PINNED, ...extra];
    for (const a of running)
      if (!icons.includes(a) && open(a)) icons.push(a);
    const icon = (a) => `<button data-k="i-${a}" data-d="app" data-id="${a}"
      class="${alive(a) ? "run" : ""} ${a === top ? "top" : ""}"
      title="${Desk.app(a)[0]}" aria-label="${Desk.app(a)[0]}">
      ${Desk.icon(a, isMac() ? 44 : 27)}</button>`;
    const tools = Desk.host.tools();
    const calls = S().ses.some(
      (s) => s.st === "pending" && tools.includes(s.app),
    );
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    const pad = (n) => String(n).padStart(2, "0");
    const tray =
      (document.fullscreenElement
        ? `<button data-k="full" data-d="full" title="Leave full screen"
          aria-label="Leave full screen">${SHRINK}</button>`
        : "") +
      `<button data-k="tray" data-do="tray" class="${calls ? "call" : ""}"
        title="Show or hide A SIP" aria-label="Show or hide A SIP">${PANEL}
      </button>`;
    root.classList.toggle("mac", isMac());
    draw(
      shell,
      isMac()
        ? `<div class="dk-menu" data-k="menu"><b>${
            top ? Desk.app(top)[0] : "Finder"
          }</b>${
            top
              ? `<button data-d="menu" data-id="${top}">Window</button>`
              : ""
          }<div class="dk-tray">${tray}<span>${now.toLocaleDateString("en", {
            weekday: "short", day: "numeric", month: "short",
          })} ${time}</span></div></div>
          <div class="dk-dock" data-k="dock">${icons.map(icon).join("")}</div>`
        : `<div class="dk-task" data-k="task">${icons.map(icon).join("")}
          <div class="dk-tray">${tray}<span>${time}<br>${now.getFullYear()}/${
            pad(now.getMonth() + 1)}/${pad(now.getDate())}</span></div></div>`,
    );
  };
  Desk.iconRect = (a) => {
    const i = shell.querySelector(`[data-k="i-${a}"]`);
    if (!i) return null;
    const b = i.getBoundingClientRect();
    const r = root.getBoundingClientRect();
    const k = r.width / root.offsetWidth || 1;
    return {
      x: (b.left + b.width / 2 - r.left) / k,
      y: (b.top + b.height / 2 - r.top) / k,
    };
  };
  function icon(a) {
    const w = Desk.wins().find((w) => w.app === a);
    if (!isMac() && w && !w.min && w === Desk.front()) Desk.minimise(a);
    else Desk.show(a);
  }

  /* ---------- the menu of a window ---------- */
  const appOf = (el) => el.closest(".dk-win").id.slice(2);
  function menu(a, x, y, up) {
    const w = Desk.wins().find((w) => w.app === a);
    const items = !w
      ? [["open", "Open"]]
      : [
          w.min || w !== Desk.front() ? ["open", "Bring to front"] : null,
          w.min ? null : ["min", "Minimise"],
          w.mode === "normal" ? null : ["normal", "Restore"],
          w.mode === "max" ? null : ["max", "Maximise"],
          Desk.narrow() || w.mode === "left" ? null : ["left", "Left half"],
          Desk.narrow() || w.mode === "right" ? null : ["right", "Right half"],
          ["close", "Close"],
        ].filter(Boolean);
    const box = above.querySelector(".dk-pop");
    box.innerHTML = items
      .map(([d, l]) => `<button data-d="${d}" data-id="${a}">${l}</button>`)
      .join("");
    box.hidden = false;
    const left = Math.min(x, root.offsetWidth - box.offsetWidth - 8);
    box.style.left = Math.max(8, left) + "px";
    box.style.top = (up ? y - box.offsetHeight : y) + "px";
  }
  const closeMenu = () => (above.querySelector(".dk-pop").hidden = true);
  const inDesk = (e) => {
    const r = root.getBoundingClientRect();
    const k = r.width / root.offsetWidth || 1;
    return [(e.clientX - r.left) / k, (e.clientY - r.top) / k];
  };
  function menuFor(target, x, y) {
    const i = target.closest("[data-d=app]");
    const cap = target.closest(".dk-cap");
    if (i) {
      const c = Desk.iconRect(i.dataset.id);
      menu(i.dataset.id, c.x - 60, c.y - (isMac() ? 34 : 28), true);
    } else if (cap) menu(appOf(cap), x, y);
    return i || cap;
  }

  /* ---------- switching, like Alt+Tab ----------
     A page only gets the real keys in full screen, in Chrome and Edge.
     Alt+Q does the same everywhere. */
  let turn = null;
  function paintSwitch() {
    const box = above.querySelector(".dk-switch");
    box.hidden = !turn;
    if (!turn) return;
    box.innerHTML = turn.list
      .map(
        (a, i) => `<button data-d="switch" data-id="${a}"
        class="${i === turn.at ? "on" : ""}">${Desk.icon(a, 52)}
        <span class="el">${Desk.app(a)[0]}</span></button>`,
      )
      .join("");
  }
  function step(back) {
    const list = Desk.wins().map((w) => w.app).reverse();
    if (!list.length) return;
    turn ||= { list, at: Desk.front() ? 0 : -1 };
    const n = turn.list.length;
    turn.at = (turn.at + (back ? -1 : 1) + n) % n;
    paintSwitch();
  }
  function endSwitch(go) {
    const a = turn?.list[turn.at];
    turn = null;
    paintSwitch();
    if (go && a) Desk.show(a);
  }
  addEventListener(
    "keydown",
    (e) => {
      const tab = e.code === "Tab" && (e.altKey || e.metaKey);
      const q = e.code === "KeyQ" && e.altKey && !e.metaKey;
      if ((tab || q) && !e.ctrlKey) {
        e.preventDefault();
        e.stopPropagation();
        step(e.shiftKey);
      } else if (turn && e.key === "Escape") {
        e.stopPropagation();
        endSwitch(false);
      }
    },
    true,
  );
  addEventListener(
    "keyup",
    (e) => {
      if (!turn || !/^(Alt|Meta|AltGraph)$/.test(e.key)) return;
      e.preventDefault(); // or the browser would open its own menu
      endSwitch(true);
    },
    true,
  );
  addEventListener("blur", () => turn && endSwitch(false));

  /* ---------- full screen ---------- */
  async function full() {
    if (document.fullscreenElement) return document.exitFullscreen();
    await document.documentElement.requestFullscreen();
    await navigator.keyboard
      ?.lock?.(["Tab", "AltLeft", "AltRight", "MetaLeft", "MetaRight",
        "Escape"])
      .catch(() => {});
  }
  document.addEventListener("fullscreenchange", () => {
    document.body.classList.toggle("full", !!document.fullscreenElement);
    if (!document.fullscreenElement) navigator.keyboard?.unlock?.();
    Desk.shell();
    dispatchEvent(new Event("resize"));
  });

  /* ---------- the bar below the desktop ----------
     The same in every mock. `extras` is what only one mock has. */
  const folder = location.pathname.split("/").at(-2) || "";
  Desk.bar = ({ steps, done, breaks, on, open, extras = "", fit = null }) => {
    const n = steps.filter((s) => done[s[0]]).length;
    const next = steps.find((s) => !done[s[0]]);
    const soon = next?.[0] === "confirm" && !Desk.waiting();
    const count = Object.keys(on).length;
    const text = soon
      ? "Write something in any window. A request will come by itself."
      : next
        ? next[1]
        : "That’s the whole day. Now try breaking something.";
    const button = (d, id, label, cls = "") =>
      `<button data-do="${d}" data-id="${id}" class="${cls}">${label}</button>`;
    draw(
      document.querySelector("#demo"),
      `<a class="home" data-k="home" href="../index.html#${folder}">
        <svg viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6"/></svg>
        All mocks</a>
      <button class="tour" data-k="tour" ${
        soon ? 'data-d="soon" title="Make it happen now"' : 'data-do="tour"'
      }><span class="dots" aria-hidden="true">${steps
        .map((s) => `<i class="${done[s[0]] ? "on" : ""}"></i>`)
        .join("")}</span><b class="el">${text}</b>
        <em>${n} of ${steps.length}</em></button>
      ${extras && `<div class="dk-own" data-k="own">${extras}</div>`}
      ${
        fit === null
          ? ""
          : button("fit", "", fit ? "Zoom in" : "Zoom out", "b")
      }${
        document.fullscreenEnabled
          ? `<button data-d="full" class="b full" data-k="full">
            Full screen</button>`
          : ""
      }<div class="pick" data-k="os">${button(
        "os", "win", "Windows", isMac() ? "" : "on")}${button(
        "os", "mac", "Mac", isMac() ? "on" : "")}</div>
      ${button("brkP", "", "Break it" + (count ? ` (${count})` : ""),
        "b last " + (open ? "on" : ""))}`,
    );
    draw(
      document.querySelector("#brk"),
      !open
        ? ""
        : `<h2>Break it and watch the panel</h2><div class="grid">${breaks
            .map(
              ([k, label, more]) => `<button role="switch" data-do="brk"
              aria-checked="${!!on[k]}" data-id="${k}"><span><b>${label}</b>
              <small>${more}</small></span><i></i></button>`,
            )
            .join("")}</div><div class="foot">
          ${button("fixAll", "", "Fix everything", "b")}
          ${button("evAsk", "", "New approval request", "b")}
          ${button("evDone", "", "Finish a session", "b")}
          ${button("reset", "", "Start over", "b")}</div>`,
    );
  };

  /* ---------- clicks ---------- */
  const find = (id) => S().ses.find((s) => s.id === id);
  const DO = {
    app: icon,
    open: (a) => Desk.show(a),
    min: Desk.minimise,
    max: Desk.toggle,
    normal: (a) => Desk.mode(a, "normal"),
    left: (a) => Desk.mode(a, "left"),
    right: (a) => Desk.mode(a, "right"),
    close: Desk.close,
    switch: (a) => {
      turn = null;
      paintSwitch();
      Desk.show(a);
    },
    menu: (a, b) => {
      const r = b.getBoundingClientRect();
      menu(a, ...inDesk({ clientX: r.left - 8, clientY: r.bottom + 2 }));
    },
    view: (v, b) => Desk.view(appOf(b), v),
    send: (_, b) => Desk.send(appOf(b)),
    allow: (id) => allow(id, true),
    deny: (id) => allow(id, false),
    create: (n, b) => {
      const app = appOf(b);
      S().notes[n] = "## Purpose\nWhat this is for.";
      if (S().br) delete S().br.note;
      Desk.host.draw();
      Desk.view(app, n);
    },
    full,
    soon: () => Desk.day.next(),
  };
  function allow(id, yes) {
    const s = find(id);
    if (s?.st !== "pending") return;
    Desk.answer(s, yes);
    Desk.host.answered?.(s);
    Desk.focus();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]");
    if (!e.target.closest(".dk-pop") && b?.dataset.d !== "menu") closeMenu();
    if (!b) return;
    if (b.closest(".dk-pop")) closeMenu();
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

  let hold;
  function listen() {
    desk.addEventListener("contextmenu", (e) => {
      if (menuFor(e.target, ...inDesk(e))) e.preventDefault();
    });
    // iPhone and iPad send no contextmenu event.
    root.addEventListener("touchstart", (e) => {
      const { target, touches: [t] } = e;
      if (!target.closest("[data-d=app]")) return;
      hold = setTimeout(() => {
        menuFor(target, ...inDesk(t));
        hold = "held";
      }, 520);
    }, { passive: true });
    for (const k of ["touchmove", "touchend", "touchcancel"])
      root.addEventListener(k, (e) => {
        if (hold === "held" && k === "touchend") e.preventDefault();
        else clearTimeout(hold);
        hold = 0;
      }, { passive: false });
  }

  /* ---------- start ----------
     The mock gives: S() its data, title(s), tools() the AI tools it follows,
     draw() to redraw everything, create(app, text) for a new session,
     fail(on) to break a connection or bring it back. Optional: windows of its
     own, show(element) to bring one into view on a phone, clear() for where
     the panel ends, noted(name) after writing in a note, and asked(s),
     done(s) and answered(s) when that happens to a session. */
  Desk.start = (host) => {
    Desk.host = host;
    desk = document.querySelector("#desk");
    root = el("div", "desktop", `<canvas class="dk-wall"></canvas>
      <div class="dk-wins"><div class="dk-ghost" hidden></div></div>
      <div class="dk-shell"></div><div class="dk-park" hidden></div>`);
    above = el("div", "dk-above", `<div class="dk-pop" hidden></div>
      <div class="dk-switch" hidden></div>`);
    desk.prepend(root);
    desk.append(above);
    shell = root.querySelector(".dk-shell");
    listen();
    Desk.startWindows(root);
    Desk.reset();
    setInterval(() => document.hidden || Desk.shell(), 15000);
  };
  Desk.reset = () => {
    running.clear();
    Desk.resetApps();
    Desk.day.start();
    Desk.resetWindows(START);
    Desk.shell();
  };
})();
