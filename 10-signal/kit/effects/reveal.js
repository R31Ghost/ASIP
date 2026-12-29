/* Opens an element out of a spot on its top edge, and closes it into that
   spot again.

   It looks like clip-path going from inset(0 right bottom left) to inset(0),
   but a browser redraws a clip-path on every frame. Here three boxes slide
   against each other: the outer one hides what is right and below, the next
   one what is left, and the content slides back by just as much, so that it
   stands still. The graphics chip does that alone, at the speed of the
   screen, even while the page is busy. */
"use strict";
Kit.effects.reveal = (el, { left, right, bottom = 1 }) => {
  const outer = document.createElement("div");
  const inner = document.createElement("div");
  el.replaceWith(outer);
  outer.append(inner);
  inner.append(el);
  const boxes = [outer, inner, el];
  const shut = [
    [-right, -bottom],
    [left + right, bottom],
    [-left, 0],
  ].map(([x, y]) => `translate(${x * 100}%, ${y * 100}%)`);
  let running = [];

  const clip = (on) => {
    for (const box of [outer, inner]) box.style.overflow = on ? "clip" : "";
  };
  const end = () => {
    running.forEach((a) => a.cancel());
    running = [];
    clip(false);
  };
  /* Runs once. `done` comes before the last frame is let go, so nothing
     flashes up in between. */
  return ({ ms, easing = "linear", close = false, done }) => {
    end();
    clip(true);
    running = boxes.map((box, i) => {
      const way = [{ transform: shut[i] }, { transform: "translate(0%, 0%)" }];
      return box.animate(close ? way.reverse() : way, {
        duration: ms, easing, fill: "forwards",
      });
    });
    const mine = running;
    mine[0].onfinish = () => {
      if (mine !== running) return;
      done?.();
      end();
    };
  };
};
