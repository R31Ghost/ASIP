/* The menu of a window: right click its icon or its title bar, or hold the
   icon with a finger. */
"use strict";
Desk.views.menu = (root, above, windows) => {
  const box = above.querySelector(".dk-pop");
  const close = () => {
    if (!box.hidden) box.hidden = true;
  };
  function open(app, x, y, up) {
    const w = windows.get(app);
    const narrow = windows.narrow();
    const items = !w
      ? [["open", "Open"]]
      : [
          w.min || w !== windows.front() ? ["open", "Bring to front"] : null,
          w.min ? null : ["min", "Minimise"],
          w.mode === "normal" ? null : ["normal", "Restore"],
          w.mode === "max" ? null : ["max", "Maximise"],
          narrow || w.mode === "left" ? null : ["left", "Left half"],
          narrow || w.mode === "right" ? null : ["right", "Right half"],
          ["close", "Close"],
        ].filter(Boolean);
    box.innerHTML = items
      .map(([d, l]) => `<button data-d="${d}" data-id="${app}">${l}</button>`)
      .join("");
    box.hidden = false;
    const left = Math.min(x, root.offsetWidth - box.offsetWidth - 8);
    const top = up ? y - box.offsetHeight : y;
    box.style.left = Math.max(8, left) + "px";
    box.style.top = top + "px";
  }
  /* Where the pointer is, in pixels of the desktop. */
  const inside = ({ clientX, clientY }) => {
    const r = root.getBoundingClientRect();
    const k = r.width / root.offsetWidth || 1;
    return [(clientX - r.left) / k, (clientY - r.top) / k];
  };
  function openFor(target, x, y) {
    const icon = target.closest("[data-d=app]");
    const cap = target.closest(".dk-cap");
    if (icon) {
      const { id } = icon.dataset;
      const c = Desk.iconRect(id);
      open(id, c.x - 60, c.y - (Desk.mac() ? 34 : 28), true);
    } else if (cap) open(cap.closest(".dk-win").id.slice(2), x, y);
    return icon || cap;
  }

  root.parentNode.addEventListener("contextmenu", (e) => {
    if (openFor(e.target, ...inside(e))) e.preventDefault();
  });
  // iPhone and iPad send no contextmenu event.
  let hold;
  root.addEventListener("touchstart", (e) => {
    const { target, touches: [t] } = e;
    if (!target.closest("[data-d=app]")) return;
    hold = setTimeout(() => {
      openFor(target, ...inside(t));
      hold = "held";
    }, 520);
  }, { passive: true });
  for (const k of ["touchmove", "touchend", "touchcancel"])
    root.addEventListener(k, (e) => {
      if (hold === "held" && k === "touchend") e.preventDefault();
      else clearTimeout(hold);
      hold = 0;
    }, { passive: false });

  return {
    close,
    below(app, button) {
      const r = button.getBoundingClientRect();
      open(app, ...inside({ clientX: r.left - 8, clientY: r.bottom + 2 }));
    },
  };
};
