/* The windows as data: which ones are open, in what order, where they are,
   and how they come back to exactly where they were.

   size()      the desktop, { w, h }
   bars()      what the taskbar or menu bar and Dock take, { top, bottom }
   opens(app)  where a window opens, as shares: left, top, width, height
   clear()     where the panel ends, on a narrow desktop */
"use strict";
Desk.features.windows = ({ size, bars, opens, clear }) => {
  const KEEP = 90; // how much of a title bar always stays on screen
  const LEAST = { w: 320, h: 200 };
  let list = []; // the last one is in front
  let places = {}; // where a closed window was, for when it comes back
  const drafts = {}; // half-written text, by field

  const get = (app) => list.find((w) => w.app === app);
  const front = () => list.filter((w) => !w.min).at(-1);
  const narrow = () => size().w < 760;
  const area = () => {
    const { w, h } = size();
    const { top, bottom } = bars();
    return { x: 0, y: top, w, h: h - top - bottom };
  };

  /* ---------- size and place ---------- */
  function place(w) {
    const a = area();
    if (narrow()) {
      const top = Math.min(clear(), a.h - LEAST.h) + 8;
      return Object.assign(w, {
        x: 6, y: a.y + top, w: a.w - 12, h: a.h - top - 6,
      });
    }
    const all = size();
    const [x, y, wide, high] = opens(w.app);
    const top = y * all.h;
    return Object.assign(w, {
      x: Math.round(x * all.w),
      y: Math.round(top),
      w: Math.round(wide * all.w),
      h: Math.round(Math.min(high * all.h, a.y + a.h - top - 8)),
    });
  }
  function clamp(w) {
    const a = area();
    w.w = Math.max(Math.min(LEAST.w, a.w), Math.min(w.w, a.w));
    w.h = Math.max(Math.min(LEAST.h, a.h), Math.min(w.h, a.h));
    w.x = Math.max(KEEP - w.w, Math.min(w.x, a.w - KEEP));
    w.y = Math.max(a.y, Math.min(w.y, a.y + a.h - 36));
  }
  function rect(w) {
    const a = area();
    const half = Math.round(a.w / 2);
    if (w.mode === "max") return a;
    if (w.mode === "left") return { ...a, w: half };
    if (w.mode === "right") return { ...a, x: half, w: a.w - half };
    clamp(w);
    return { x: w.x, y: w.y, w: w.w, h: w.h };
  }

  /* ---------- the operations ---------- */
  const raise = (w) => {
    if (list.at(-1) === w) return false;
    list = [...list.filter((x) => x !== w), w];
    return true;
  };
  /* Tells where it came from: "new", "icon", or "" if it was open. */
  function open(app, view) {
    let w = get(app);
    const from = !w ? "new" : w.min ? "icon" : "";
    if (!w) {
      w = { app, mode: "normal", view: null, ...places[app], min: false };
      if (w.x === undefined) place(w);
      list.push(w);
    }
    if (view !== undefined && view !== null && view !== w.view)
      Object.assign(w, { view, field: "", cursor: null });
    w.min = false;
    raise(w);
    return { w, from };
  }
  function minimise(w) {
    w.min = true;
    list = [w, ...list.filter((x) => x !== w)];
  }
  function close(w) {
    places[w.app] = { ...w };
    list = list.filter((x) => x !== w);
  }
  /* normal, max, left or right. The size from before is kept for the way
     back. */
  function mode(w, to) {
    w.mode = to;
    w.min = false;
    raise(w);
  }

  /* ---------- dragging ---------- */
  function zone(x, y) {
    if (narrow()) return "";
    const a = area();
    if (x <= 8) return "left";
    if (x >= a.w - 8) return "right";
    return y <= a.y + 5 ? "max" : "";
  }
  function resize(w, edge, from, dx, dy) {
    const a = area();
    if (edge.includes("e")) w.w = Math.max(LEAST.w, from.w + dx);
    if (edge.includes("s"))
      w.h = Math.max(LEAST.h, Math.min(from.h + dy, a.y + a.h - from.y));
    if (edge.includes("w")) {
      w.w = Math.max(LEAST.w, from.w - dx);
      w.x = from.x + from.w - w.w;
    }
    if (edge.includes("n")) {
      const y = Math.max(a.y, from.y + dy);
      w.h = Math.max(LEAST.h, from.y + from.h - y);
      w.y = from.y + from.h - w.h;
    }
  }
  /* Takes hold of a window by its title bar, or by an edge. */
  function grab(w, edge) {
    const from = { ...w };
    const home = { x: w.x, y: w.y };
    const held = {
      w, edge, moved: false, zone: "",
      /* How far the pointer went, and where it is. A few pixels are a click
         and not a drag. */
      to(dx, dy, x, y) {
        if (!held.moved) {
          if (Math.hypot(dx, dy) < 4) return false;
          held.moved = w.touched = true;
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
          held.zone = zone(x, y);
        }
        return true;
      },
      /* Before it snaps to a zone: where it goes back to later. */
      home: () => Object.assign(w, home),
    };
    return held;
  }

  return {
    get, front, narrow, area, rect, raise, open, minimise, close, mode, grab,
    drafts,
    all: () => list,
    /* The desktop has another size: windows nobody moved are placed again. */
    resized() {
      for (const w of list) if (!w.touched && w.mode === "normal") place(w);
    },
    /* A session got its ID later: windows that show it follow along. */
    rename(from, to) {
      for (const w of list) if (w.view === from) w.view = to;
    },
    reset() {
      list = [];
      places = {};
      for (const k in drafts) delete drafts[k];
    },
  };
};
