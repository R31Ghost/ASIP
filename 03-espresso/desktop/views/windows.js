/* Draws the windows. What is open and where is in features/windows.js.

   Two things keep it fast. It writes only what is different from what is
   there. And a window is moved by the graphics chip, with `translate`, so
   nothing inside it or behind it is drawn again while it moves. */
"use strict";
Desk.views.windows = (root, windows) => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const layer = root.querySelector(".dk-wins");
  const ghost = root.querySelector(".dk-ghost");
  const park = root.querySelector(".dk-park");
  const made = new Map(); // window: { el, body, now, leaving }
  const own = (app) => Desk.host.own?.[app];
  const of = (w) => made.get(w);

  /* Remembers what it wrote, and says whether it had to write. */
  function put(m, what, value, write) {
    if (m.now[what] === value) return false;
    m.now[what] = value;
    write(value);
    return true;
  }

  /* ---------- size and place ---------- */
  const css = ({ x, y, w, h }) => ({
    translate: `${Math.round(x)}px ${Math.round(y)}px`,
    width: w + "px",
    height: h + "px",
  });
  function frame(w) {
    const m = of(w);
    const { el, now } = m;
    const list = windows.all();
    const { translate, width, height } = css(windows.rect(w));
    put(m, "at", translate, (v) => (el.style.translate = v));
    put(m, "height", height, (v) => (el.style.height = v));
    const wider = put(m, "width", width, (v) => (el.style.width = v));
    put(m, "z", list.indexOf(w) + 1, (v) => (el.style.zIndex = v));
    const { light, term } = Desk.apps[w.app];
    put(
      m,
      "class",
      `dk-win ${light ? "light" : ""} ${w === windows.front() ? "top" : ""} ${
        w.min ? "min" : ""} ${m.leaving ? "leaving" : ""} ${w.mode} ${
        term ? "term" : ""} a-${w.app}`,
      (v) => (el.className = v),
    );
    put(m, "inert", w.min, (v) => (el.inert = v));
    put(m, "label", w.mode === "max" ? "Restore" : "Maximise", (v) => {
      const button = el.querySelector("[data-d=max]");
      button.title = button.ariaLabel = v;
    });
    // While you drag an edge, the fields wait until you let go.
    if (wider) now.fit = false;
  }
  function frames() {
    for (const w of windows.all()) frame(w);
    const loose = windows.all().filter((w) => !of(w).now.fit);
    grow(loose.flatMap((w) => [...of(w).body.querySelectorAll(FIELD)]));
    for (const w of loose) of(w).now.fit = true;
  }
  /* A field is as high as its text. Most browsers do that by themselves. For
     the others, all are read before any is written, so the page is measured
     once and not once for each. */
  const FIELD = "textarea[data-draft]";
  const alone = CSS.supports("field-sizing", "content");
  function grow(fields) {
    if (alone || !fields.length) return;
    for (const f of fields) f.style.height = "auto";
    const high = fields.map((f) => f.scrollHeight);
    fields.forEach((f, i) => (f.style.height = Math.min(high[i], 140) + "px"));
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
    const { name } = Desk.apps[w.app];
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
    const body = el.querySelector(".dk-body");
    const mine = own(w.app);
    if (mine) body.className += " dk-own " + (mine.className || "");
    if (mine?.el) body.append(mine.el);
    made.set(w, { el, body, now: {}, leaving: false });
    layer.append(el);
  }

  /* Text fields belong to whoever writes in them: a redraw never touches
     them, and a field that comes back gets its text back. */
  const options = {
    childrenOnly: true,
    getNodeKey: (n) => n.id || n.dataset?.k,
    onNodeAdded(n) {
      if (n.querySelectorAll)
        for (const f of [n, ...n.querySelectorAll("[data-draft]")])
          if (f.dataset?.draft)
            f.value = windows.drafts[f.dataset.draft] || "";
      return n;
    },
    onBeforeElUpdated(from, to) {
      if (from.dataset.draft) return false;
      if (from.dataset.note)
        return Desk.note.text(from) !== Desk.S().notes[from.dataset.note];
      return !from.isEqualNode(to);
    },
  };
  const PAGE = "[data-scroll]";
  function fill(w) {
    const { body } = of(w);
    const mine = own(w.app);
    if (mine?.el) return;
    if (mine) {
      body.classList.toggle("slim", !!mine.place?.());
      if (mine.patch) return mine.patch(body, mine.html());
    }
    const html = mine ? mine.html() : Desk.apps[w.app].inside?.(w) || "";
    if (Kit.drawn(body, html)) return;
    // A page that is at its end stays there when something is added.
    const pages = [...body.querySelectorAll(PAGE)];
    const low = pages.filter(
      (p) => p.scrollTop + p.clientHeight > p.scrollHeight - 30,
    );
    Kit.draw(body, html, options);
    grow([...body.querySelectorAll(FIELD)]);
    for (const page of body.querySelectorAll(PAGE + ":not(.note)"))
      if (low.includes(page) || !pages.includes(page))
        page.scrollTop = page.scrollHeight;
  }

  /* ---------- coming and going ---------- */
  const move = (w, frames, ms = 170) =>
    calm.matches
      ? null
      : of(w).el.animate(frames, {
          duration: ms, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both",
        });
  /* Runs it and lets go of it, after `end` made it stay that way. */
  const run = (w, frames, ms, end = () => {}) => {
    const going = move(w, frames, ms);
    if (!going) return end();
    going.onfinish = () => {
      end();
      going.cancel();
    };
  };
  const STILL = { transform: "none", opacity: 1 };
  const small = (w) => {
    const icon = Desk.iconRect(w.app);
    const r = windows.rect(w);
    if (!icon) return "scale(.9)";
    return `translate(${icon.x - r.x - r.w / 2}px,${icon.y - r.y - r.h / 2}px)
      scale(.06)`;
  };
  return {
    of, css, frame, frames, grow, make, fill,
    draw() {
      // A minimised window is filled when it comes back.
      for (const w of windows.all()) if (!w.min) fill(w);
      frames();
    },
    came(w, from) {
      if (from === "icon") {
        of(w).leaving = false;
        frame(w);
        run(w, [{ transform: small(w), opacity: 0 }, STILL]);
      } else if (from === "new")
        run(w, [
          { transform: "translateY(14px) scale(.97)", opacity: 0 }, STILL,
        ]);
    },
    /* It stays visible on its way to the icon. */
    minimised(w) {
      const m = of(w);
      const icon = { transform: small(w), opacity: 0 };
      m.leaving = !calm.matches;
      frame(w);
      run(w, [STILL, icon], 170, () => {
        m.leaving = false;
        if (made.has(w)) frame(w);
      });
    },
    closed(w) {
      const { el } = of(w);
      const mine = own(w.app);
      if (mine?.el) park.append(mine.el);
      el.inert = true;
      el.removeAttribute("id");
      run(w, [STILL, { transform: "scale(.96)", opacity: 0 }], 110, () =>
        el.remove(),
      );
      made.delete(w);
    },
    /* From one size and place to another. */
    changed: (w, from) => run(w, [from, css(windows.rect(w))]),
    /* The window that is being dragged gets a picture of its own. */
    lift: (w, on) =>
      (of(w).el.style.willChange = on ? "translate, transform" : ""),
    /* Where it would snap to. */
    preview(zone) {
      if (ghost.dataset.zone === zone) return;
      ghost.dataset.zone = zone;
      ghost.hidden = !zone;
      if (!zone) return;
      Object.assign(ghost.style, css(windows.rect({ mode: zone })));
      ghost.style.zIndex = windows.all().length;
    },
    clear() {
      for (const { el } of Object.values(Desk.host.own || {}))
        if (el) park.append(el);
      for (const { el } of made.values()) el.remove();
      made.clear();
    },
  };
};
