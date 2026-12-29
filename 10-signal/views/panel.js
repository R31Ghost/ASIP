/* The panel that opens out of the focus and closes into it again, on a
   beat. */
"use strict";
Signal.panel = ({ line, onClose }) => {
  const bar = Kit.$("#bar");
  const { beat, may } = Kit.motion;
  // The title sits between 32% and 58% of the width.
  const reveal = Kit.effects.reveal(bar, { left: 0.32, right: 0.42 });
  const fly = (back, ms) => {
    const title = Kit.$("#focus .current strong");
    if (title) Kit.effects.fly(line, title, { back, ms });
  };
  Kit.$("#fold").onclick = onClose;
  return {
    show() {
      bar.hidden = false;
      bar.scrollTop = 0;
      if (!may("panel")) return;
      fly(false, beat);
      reveal({ ms: beat, easing: "ease-out" });
      for (const part of bar.children)
        part.animate(
          [
            { opacity: 0, transform: "translateY(-12px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: beat },
        );
    },
    hide() {
      const done = () => (bar.hidden = true);
      if (!may("panel")) return done();
      fly(true, beat * 0.75);
      reveal({ ms: beat * 0.75, close: true, done });
    },
  };
};
