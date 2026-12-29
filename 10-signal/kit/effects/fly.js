/* A text flies from one place to another and grows into its new size. Both
   places stay as they are. A copy does the flying. */
"use strict";
Kit.effects.fly = (from, to, { ms, back = false, className = "flying" }) => {
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const { font, fontStretch, letterSpacing } = getComputedStyle(to);
  const copy = to.cloneNode(true);
  copy.className = className;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, {
    font, fontStretch, letterSpacing,
    width: b.width + "px", left: b.left + "px", top: b.top + "px",
  });
  document.body.append(copy);
  const move = `translate(${a.left - b.left}px,${a.top - b.top}px)`;
  copy.animate(
    [
      { transform: `${move} scale(${a.height / b.height})` },
      { transform: "translate(0px,0px) scale(1)" },
    ],
    {
      duration: ms, easing: "ease-in-out", fill: "both",
      direction: back ? "reverse" : "normal",
    },
  ).onfinish = () => copy.remove();
};
