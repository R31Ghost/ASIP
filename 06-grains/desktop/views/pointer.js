/* Turns what the mouse or a finger does with a window into moving and
   resizing it. */
"use strict";
Desk.views.pointer = (root, windows, view) => {
  let held = null;

  function begin(e) {
    if (e.button) return;
    const el = e.target.closest(".dk-win");
    const w = el && windows.all().find((w) => view.of(w).el === el);
    if (!w) return;
    Desk.raise(w);
    const { edge } = e.target.dataset;
    const cap = e.target.closest(".dk-cap");
    if (!edge && (!cap || e.target.closest("button"))) return;
    if (edge && w.mode !== "normal") return;
    // Measured once. Nothing is measured while it moves.
    const box = root.getBoundingClientRect();
    const k = box.width / root.offsetWidth || 1;
    const grip = windows.grab(w, edge);
    held = { box, k, grip, x: e.clientX, y: e.clientY };
    view.lift(w, true);
    e.target.setPointerCapture(e.pointerId);
  }
  function follow(e) {
    if (!held) return;
    if (!view.of(held.grip.w)) return letGo(); // it was closed meanwhile
    const { box, k, grip } = held;
    const first = !grip.moved;
    const moved = grip.to(
      (e.clientX - held.x) / k, (e.clientY - held.y) / k,
      (e.clientX - box.left) / k, (e.clientY - box.top) / k,
    );
    if (!moved) return;
    if (first) root.classList.add("dragging");
    view.preview(grip.zone);
    view.frame(grip.w);
  }
  function letGo() {
    held = null;
    view.preview("");
    root.classList.remove("dragging");
  }
  function drop(e) {
    if (!held) return;
    // The last bit of a quick movement may only arrive with the release.
    if (e.type === "pointerup") follow(e);
    if (!held || !view.of(held.grip.w)) return letGo();
    const { w, zone, moved, home } = held.grip;
    view.lift(w, false);
    letGo();
    if (zone && e.type === "pointerup") {
      const from = view.css(windows.rect(w));
      home();
      Desk.mode(w.app, zone, from);
    } else if (moved) Desk.frames();
    Desk.focus(w);
  }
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
      Desk.toggle(cap.closest(".dk-win").id.slice(2));
  });
};
