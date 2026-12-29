/* Switching between windows, like Alt+Tab. A page only gets the real keys in
   full screen, in Chrome and Edge. Alt+Q does the same everywhere. */
"use strict";
Desk.views.switcher = (above, windows) => {
  const box = above.querySelector(".dk-switch");
  let turn = null;
  function draw() {
    box.hidden = !turn;
    if (!turn) return;
    box.innerHTML = turn.list
      .map(
        (a, i) => `<button data-d="switch" data-id="${a}"
        class="${i === turn.at ? "on" : ""}">${Desk.icon(a, 52)}
        <span class="el">${Desk.apps[a].name}</span></button>`,
      )
      .join("");
  }
  function step(back) {
    const list = windows.all().map((w) => w.app).reverse();
    if (!list.length) return;
    turn ||= { list, at: windows.front() ? 0 : -1 };
    const n = turn.list.length;
    turn.at = (turn.at + (back ? -1 : 1) + n) % n;
    draw();
  }
  function end(go) {
    const app = turn?.list[turn.at];
    turn = null;
    draw();
    if (go && app) Desk.show(app);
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
        end(false);
      }
    },
    true,
  );
  addEventListener(
    "keyup",
    (e) => {
      if (!turn || !/^(Alt|Meta|AltGraph)$/.test(e.key)) return;
      e.preventDefault(); // or the browser would open its own menu
      end(true);
    },
    true,
  );
  addEventListener("blur", () => turn && end(false));
  return {
    pick(app) {
      end(false);
      Desk.show(app);
    },
  };
};
