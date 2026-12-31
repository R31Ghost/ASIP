/* What every module starts from. It needs no page, so features can use it.

   features/  decide. They never touch the page.
   effects/   move things. They don't know what they move.
   views/     draw what they are given. They hold no rules. */
"use strict";
const Kit = { features: {}, effects: {}, views: {} };

Kit.esc = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
Kit.two = (n) => String(n).padStart(2, "0");

/* A feature says that something changed. It doesn't know who listens. */
Kit.changes = () => {
  const all = new Set();
  const tell = (...what) => {
    for (const f of [...all]) f(...what);
  };
  tell.on = (f) => {
    all.add(f);
    return () => all.delete(f);
  };
  return tell;
};
