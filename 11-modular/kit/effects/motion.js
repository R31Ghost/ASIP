/* When things may move, and on which beat. Every effect asks here first. */
"use strict";
Kit.motion = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const off = new Set();
  return {
    beat: 60000 / 132,
    /* The computer's own setting always wins. */
    may: (effect) => !calm.matches && !off.has(effect),
    on: (effect) => !off.has(effect),
    turn: (effect, on) => (on ? off.delete(effect) : off.add(effect)),
  };
})();
