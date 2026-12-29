/* The windows: open, move, resize, place, minimise, maximise, close, and
   coming back to exactly where you were. */
"use strict";
(() => {
  const BAR = 48; // the taskbar
  const MENU = 28; // the menu bar on a Mac
  const DOCK = 78;
  const KEEP = 90; // how much of a title bar always stays on screen
  const MIN = { w: 320, h: 200 };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let wins = []; // the last one is in front
  const places = {}; // where a closed window was, for when it comes back
  const drafts = {}; // half-written text, by field
  let root;
  let layer;
  Desk.pressed = "";

  const mac = () => Desk.host.S().os === "mac";
  const width = () => root.offsetWidth;
  const height = () => root.offsetHeight;
  const zoom = () => root.getBoundingClientRect().width / width() || 1;
  const narrow = () => width() < 760;
  const area = () =>
    mac()
      ? { x: 0, y: MENU, w: width(), h: height() - MENU - DOCK }
      : { x: 0, y: 0, w: width(), h: height() - BAR };
  /* A window's content that belongs to the panel waits here when closed. */
  const park = () => {
    for (const { el } of Object.values(Desk.host.own || {}))
      if (el) root.querySelector(".dk-park").append(el);
  };
  const get = (a) => wins.find((w) => w.app === a);
  const front = () => wins.filter((w) => !w.min).at(-1);
  Desk.wins = () => wins;
  Desk.front = front;
  Desk.narrow = narrow;

  /* ---------- size and place ---------- */
  function place(w) {
    const own = Desk.host.own?.[w.app]?.place?.();
    const [x, y, sw, sh] = own || Desk.app(w.app)[3];
    const a = area();
    if (narrow()) {
      const top = Math.min(Desk.host.clear?.() ?? 150, a.h - MIN.h) + 8;
      return Object.assign(w, {
        x: 6, y: a.y + top, w: a.w - 12, h: a.h - top - 6,
      });
    }
    Object.assign(w, {
      x: Math.round(x * width()),
      y: Math.round(y * height()),
      w: Math.round(sw * width()),
      h: Math.round(Math.min(sh * height(), a.y + a.h - y * height() - 8)),
    });
  }
  function rect(w) {
    const a = area();
    const half = Math.round(a.w / 2);
    if (w.mode === "max") return a;
    if (w.mode === "left") return { ...a, w: half };
    if (w.mode === "right") return { ...a, x: half, w: a.w - half };
    return w;
  }
  function clamp(w) {
    const a = area();
    w.w = Math.max(Math.min(MIN.w, a.w), Math.min(w.w, a.w));
    w.h = Math.max(Math.min(MIN.h, a.h), Math.min(w.h, a.h));
    w.x = Math.max(KEEP - w.w, Math.min(w.x, a.w - KEEP));
    w.y = Math.max(a.y, Math.min(w.y, a.y + a.h - 36));
  }
  const css = (r) => ({
    left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px",
  });
  function frame(w) {
    const top = w === front();
    if (w.mode === "normal") clamp(w);
    Object.assign(w.el.style, css(rect(w)));
    w.el.style.zIndex = wins.indexOf(w) + 1;
    w.el.className = `dk-win ${Desk.light(w.app) ? "light" : ""} ${
      top ? "top" : ""} ${w.min ? "min" : ""} ${w.mode} ${
      /code|gemini/.test(w.app) ? "term" : ""} a-${w.app}`;
    w.el.inert = w.min;
    const max = w.el.querySelector("[data-d=max]");
    const label = w.mode === "max" ? "Restore" : "Maximise";
    max.title = max.ariaLabel = label;
  }
  function frames() {
    wins.forEach(frame);
    root.querySelectorAll("textarea[data-draft]").forEach(grow);
    Desk.shell();
  }

  /* ---------- what a window is made of ---------- */
  const SIGN = {
    min: "M2 6h8",
    max: "M2.500 2.500h7v7h-7z",
    back: "M2.500 4.500h5v5h-5zM4.500 4.500v-2h5v5h-2",
    close: "m2.500 2.500 7 7m0-7-7 7",
  };
  const sign = (n) =>
    `<svg class="s-${n}" viewBox="0 0 12 12"><path d="${SIGN[n]}"/></svg>`;
  function make(w) {
    const name = Desk.app(w.app)[0];
    const button = (d, label, signs) =>
      `<button data-d="${d}" data-id="${w.app}" title="${label}"
        aria-label="${label}" class="b-${d}">${signs.map(sign).join("")}
      </button>`;
    const el = document.createElement("section");
    el.id = "w-" + w.app;
    el.setAttribute("aria-label", name + " window");
    el.innerHTML = `<header class="dk-cap">${Desk.icon(w.app, 17)}
      <span class="el">${name}</span><span class="dk-btns">
      ${button("min", "Minimise", ["min"])}
      ${button("max", "Maximise", ["max", "back"])}
      ${button("close", "Close", ["close"])}</span></header>
      <div class="dk-body"></div>${["n", "e", "s", "w", "ne", "se", "sw", "nw"]
        .map((d) => `<i class="dk-edge ${d}" data-edge="${d}"></i>`)
        .join("")}`;
    w.el = el;
    w.body = el.querySelector(".dk-body");
    const own = Desk.host.own?.[w.app];
    if (own) w.body.className += " dk-own " + (own.className || "");
    if (own?.el) w.body.append(own.el);
    layer.append(el);
  }

  /* Text fields belong to whoever writes in them: a redraw never touches
     them, and a field that comes back gets its text back. */
  const options = {
    childrenOnly: true,
    getNodeKey: (n) => n.id || n.dataset?.k,
    onNodeAdded(n) {
      const all = n.querySelectorAll
        ? [n, ...n.querySelectorAll("[data-draft]")]
        : [];
      for (const f of all)
        if (f.dataset?.draft) {
          f.value = drafts[f.dataset.draft] || "";
          grow(f);
        }
      return n;
    },
    onBeforeElUpdated(from, to) {
      if (from.dataset.draft) return false;
      if (from.dataset.note)
        return Desk.noteText(from) !== Desk.host.S().notes[from.dataset.note];
      return !from.isEqualNode(to);
    },
  };
  function fill(w) {
    const own = Desk.host.own?.[w.app];
    if (own?.el) return;
    if (own) w.body.classList.toggle("slim", !!own.place?.());
    const pages = [...w.body.querySelectorAll("[data-scroll]")];
    const low = pages.filter(
      (p) => p.scrollTop + p.clientHeight > p.scrollHeight - 30,
    );
    const html = own ? own.html() : Desk.inside(w);
    if (own?.patch) own.patch(w.body, html);
    else morphdom(w.body, `<div>${html}</div>`, options);
    for (const page of w.body.querySelectorAll("[data-scroll]:not(.note)"))
      if (low.includes(page) || !pages.includes(page))
        page.scrollTop = page.scrollHeight;
  }
  Desk.draw = () => {
    if (!root) return;
    wins.forEach(fill);
    frames();
  };
  Desk.press = (id) => {
    Desk.pressed = id;
    Desk.draw();
  };
  function grow(f) {
    if (!f.isConnected) return;
    f.style.height = "auto";
    f.style.height = Math.min(f.scrollHeight, 140) + "px";
  }

  /* ---------- the keyboard goes where you are ---------- */
  function focus(w = front()) {
    if (!w || w.min) {
      if (root.contains(document.activeElement)) document.activeElement.blur();
      return;
    }
    // On a phone this would open the keyboard every time.
    if (matchMedia("(hover: none)").matches) return;
    const field =
      (w.field && w.body.querySelector(`[data-k="${CSS.escape(w.field)}"]`)) ||
      w.body.querySelector("[data-main]");
    if (!field) return document.activeElement?.blur?.();
    if (document.activeElement === field) return;
    field.focus({ preventScroll: true });
    if (field.dataset.note) {
      Desk.moveCursor(field, w.cursor || { line: 0, col: 0 });
      Desk.activeLine(field);
    }
  }
  Desk.focus = focus;

  /* ---------- the operations ---------- */
  const move = (w, frames, ms = 170) =>
    calm.matches
      ? null
      : w.el.animate(frames, {
          duration: ms, easing: "cubic-bezier(.2,.8,.2,1)",
        });
  const small = (w) => {
    const icon = Desk.iconRect(w.app);
    const r = rect(w);
    if (!icon) return "scale(.9)";
    return `translate(${icon.x - r.x - r.w / 2}px,${icon.y - r.y - r.h / 2}px)
      scale(.06)`;
  };
  function raise(w) {
    if (wins.at(-1) === w) return;
    wins = [...wins.filter((x) => x !== w), w];
    frames();
  }
  Desk.raise = raise;

  Desk.show = (a, view, pan = true) => {
    let w = get(a);
    const old = w;
    const hidden = w?.min;
    if (!w) {
      w = { app: a, mode: "normal", view: null, ...places[a], min: false };
      if (w.x === undefined) place(w);
      wins.push(w);
      make(w);
    }
    if (view !== undefined && view !== null && view !== w.view)
      Object.assign(w, { view, field: "", cursor: null });
    w.min = false;
    raise(w);
    fill(w);
    frames();
    if (hidden)
      move(w, [{ transform: small(w), opacity: 0 }, { transform: "none" }]);
    else if (!old)
      move(w, [
        { transform: "translateY(14px) scale(.97)", opacity: 0 },
        { transform: "none" },
      ]);
    focus(w);
    if (pan) Desk.host.show?.(w.el);
  };
  Desk.minimise = (a) => {
    const w = get(a);
    if (!w || w.min) return;
    const to = small(w);
    w.min = true;
    wins = [w, ...wins.filter((x) => x !== w)];
    frames();
    move(w, [
      { transform: "none", opacity: 1, visibility: "visible" },
      { transform: to, opacity: 0, visibility: "visible" },
    ]);
    focus();
  };
  Desk.close = (a) => {
    const w = get(a);
    if (!w) return;
    const { x, y, w: ww, h, mode, view, field, cursor } = w;
    const { touched } = w;
    places[a] = { x, y, w: ww, h, mode, view, field, cursor, touched };
    wins = wins.filter((x) => x !== w);
    const own = Desk.host.own?.[a];
    const end = () => w.el.remove();
    if (own?.el) root.querySelector(".dk-park").append(own.el);
    const gone = move(
      w,
      [{ opacity: 1 }, { transform: "scale(.96)", opacity: 0 }],
      110,
    );
    w.el.inert = true;
    w.el.removeAttribute("id");
    if (gone) gone.onfinish = end;
    else end();
    frames();
    focus();
  };
  /* normal, max, left or right. The size from before is kept for the way
     back. */
  Desk.mode = (a, mode, start) => {
    const w = get(a);
    if (!w) return;
    const from = start || css(rect(w));
    w.mode = mode;
    w.min = false;
    raise(w);
    frames();
    move(w, [from, css(rect(w))]);
    focus(w);
  };
  Desk.toggle = (a) =>
    Desk.mode(a, get(a)?.mode === "max" ? "normal" : "max");

  /* ---------- dragging ---------- */
  let drag = null;
  let ghost;
  function zone(x, y) {
    if (narrow()) return "";
    const a = area();
    if (x <= 8) return "left";
    if (x >= a.w - 8) return "right";
    return y <= a.y + 5 ? "max" : "";
  }
  function preview(z) {
    ghost.hidden = !z;
    if (z) Object.assign(ghost.style, css(rect({ mode: z })));
    ghost.style.zIndex = wins.length;
  }
  function begin(e) {
    if (e.button) return;
    const el = e.target.closest(".dk-win");
    if (!el) return;
    const w = wins.find((w) => w.el === el);
    if (!w) return;
    raise(w);
    const edge = e.target.dataset.edge;
    const cap = e.target.closest(".dk-cap");
    if (!edge && (!cap || e.target.closest("button"))) return;
    if (edge && w.mode !== "normal") return;
    const k = zoom();
    const box = root.getBoundingClientRect();
    drag = { w, edge, k, box, x: e.clientX, y: e.clientY, from: { ...w },
      home: { x: w.x, y: w.y }, zone: "", on: false };
    e.target.setPointerCapture(e.pointerId);
  }
  function follow(e) {
    if (!drag) return;
    const { w, edge, k, box, from } = drag;
    const dx = (e.clientX - drag.x) / k;
    const dy = (e.clientY - drag.y) / k;
    const x = (e.clientX - box.left) / k;
    const y = (e.clientY - box.top) / k;
    if (!drag.on) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.on = w.touched = true;
      root.classList.add("dragging");
      if (!edge && w.mode !== "normal") {
        // Pulling a maximised window loose: keep it under the cursor.
        const r = rect(w);
        w.mode = "normal";
        from.x = x - dx - ((x - dx - r.x) / r.w) * w.w;
        from.y = r.y;
      }
    }
    if (edge) resize(w, edge, from, dx, dy);
    else {
      w.x = from.x + dx;
      w.y = from.y + dy;
      drag.zone = zone(x, y);
      preview(drag.zone);
    }
    frame(w);
  }
  function resize(w, edge, from, dx, dy) {
    const a = area();
    if (edge.includes("e")) w.w = Math.max(MIN.w, from.w + dx);
    if (edge.includes("s"))
      w.h = Math.max(MIN.h, Math.min(from.h + dy, a.y + a.h - from.y));
    if (edge.includes("w")) {
      w.w = Math.max(MIN.w, from.w - dx);
      w.x = from.x + from.w - w.w;
    }
    if (edge.includes("n")) {
      const y = Math.max(a.y, from.y + dy);
      w.h = Math.max(MIN.h, from.y + from.h - y);
      w.y = from.y + from.h - w.h;
    }
  }
  function drop(e) {
    if (!drag) return;
    // The last bit of a quick movement may only arrive with the release.
    if (e.type === "pointerup") follow(e);
    const { w, zone: z, on, home } = drag;
    drag = null;
    preview("");
    root.classList.remove("dragging");
    if (z && e.type === "pointerup") {
      const from = css(rect(w));
      Object.assign(w, home); // where it goes back to later
      Desk.mode(w.app, z, from);
    } else if (on) frames();
    focus(w);
  }

  /* ---------- typing ---------- */
  function send(w) {
    const f = w.body.querySelector("textarea[data-draft]");
    const text = f?.value.trim();
    if (!text) return f?.focus();
    const key = f.dataset.draft;
    f.value = drafts[key] = "";
    grow(f);
    if (key[0] === "#") Desk.write(key.slice(1), text);
    else if (key.startsWith("new-")) {
      const s = Desk.host.create(w.app, text);
      w.view = s.id;
      Desk.prompt(s, text);
    } else {
      w.view = key;
      Desk.prompt(Desk.shown(w), text);
    }
    Desk.draw();
    focus(w);
  }
  const winOf = (el) => wins.find((w) => w.el.contains(el));
  const note = (el) => el?.closest?.("[data-note]");

  function listen() {
    root.addEventListener("pointerdown", begin);
    root.addEventListener("pointermove", follow);
    root.addEventListener("pointerup", drop);
    root.addEventListener("pointercancel", drop);
    // Frames and icons don't take the keyboard away from what you write.
    root.addEventListener("mousedown", (e) => {
      if (!e.target.closest(".dk-body")) e.preventDefault();
    });
    root.addEventListener("dblclick", (e) => {
      const cap = e.target.closest(".dk-cap");
      if (cap && !e.target.closest("button"))
        Desk.toggle(winOf(cap).app);
    });
    // A click on empty space in a window puts the cursor in its field.
    root.addEventListener("click", (e) => {
      const w = winOf(e.target);
      if (!w || !e.target.closest(".dk-body")) return;
      const busy = "button,a,input,textarea,select,[data-do],[data-note]";
      if (e.target.closest(busy)) return;
      if (getSelection().isCollapsed) focus(w);
    });
    root.addEventListener("focusin", (e) => {
      const w = winOf(e.target);
      if (w && e.target.dataset.k) w.field = e.target.dataset.k;
    });
    root.addEventListener("focusout", (e) => {
      if (note(e.target))
        setTimeout(() => e.target.isConnected && Desk.activeLine(e.target));
    });
    root.addEventListener("input", (e) => {
      const f = e.target;
      if (f.dataset.draft) {
        drafts[f.dataset.draft] = f.value;
        grow(f);
      }
      if (note(f) && !e.isComposing) written(f);
    });
    // Japanese and Chinese are composed first, so wait until that is done.
    root.addEventListener("compositionend", (e) => {
      if (note(e.target)) written(note(e.target));
    });
    root.addEventListener("keydown", (e) => {
      // 229: Safari still reports the Enter that ends Japanese input.
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key !== "Enter" || e.shiftKey) return;
      if (!e.target.dataset.draft) return;
      e.preventDefault();
      send(winOf(e.target));
    });
    root.addEventListener("paste", (e) => {
      if (!note(e.target)) return;
      e.preventDefault();
      const text = e.clipboardData.getData("text/plain");
      document.execCommand("insertText", false, text);
    });
    document.addEventListener("selectionchange", () => {
      const f = document.activeElement;
      if (!note(f) || !root.contains(f)) return;
      const at = Desk.cursor(f);
      const w = winOf(f);
      if (at && w) w.cursor = at;
      Desk.activeLine(f);
    });
  }
  function written(f) {
    const text = Desk.tidy(f);
    const name = f.dataset.note;
    if (Desk.host.S().notes[name] === text) return;
    Desk.host.S().notes[name] = text;
    Desk.host.noted?.(name);
    const w = winOf(f);
    if (w) w.cursor = Desk.cursor(f) || w.cursor;
    Desk.activeLine(f);
  }
  Desk.send = (a) => send(get(a));
  Desk.view = (a, view) => {
    const w = get(a);
    w.view = view;
    w.field = "";
    w.cursor = null;
    Desk.draw();
    const page = w.body.querySelector("[data-scroll]");
    if (page?.classList.contains("note")) page.scrollTop = 0;
    focus(w);
  };
  /* A session got its ID later: windows that show it follow along. */
  Desk.rename = (from, to) => {
    for (const w of wins) if (w.view === from) w.view = to;
    Desk.moveTalk(from, to);
  };

  Desk.startWindows = (el) => {
    root = el;
    layer = el.querySelector(".dk-wins");
    ghost = el.querySelector(".dk-ghost");
    listen();
    new ResizeObserver(() => {
      Desk.paint(root.querySelector(".dk-wall"));
      for (const w of wins)
        if (!w.touched && w.mode === "normal") place(w);
      frames();
    }).observe(root);
  };
  Desk.resetWindows = (open) => {
    park();
    for (const w of wins) w.el.remove();
    wins = [];
    for (const k in places) delete places[k];
    for (const k in drafts) delete drafts[k];
    open.forEach(([a, view]) => Desk.show(a, view, false));
  };
})();
