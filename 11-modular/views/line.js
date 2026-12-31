/* The line that is always there: the focus and the quick keys. */
"use strict";
Modular.line = ({ onRest, onPass, onOpen, onKey }) => {
  const line = Kit.$("#line");
  line.onpointerenter = (e) => e.pointerType === "mouse" && onRest();
  line.onpointerleave = onPass;
  line.onclick = onOpen;
  for (const key of ["write", "list", "all"])
    Kit.$("#" + key).onclick = () => onKey(key);
  return {
    el: line,
    draw(t) {
      const text = t?.title || "Pick a focus";
      if (line.textContent !== text) line.textContent = text;
    },
    open: (on) => line.setAttribute("aria-expanded", String(on)),
  };
};
