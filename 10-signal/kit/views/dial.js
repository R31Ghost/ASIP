/* A round dial with a mark for each minute and a ring that runs down. The
   styles say how it looks. It only sets --left, from 1 to 0. */
"use strict";
Kit.views.dial = (svg) => {
  const mark = (i) =>
    `<path d="M50 2v${i % 5 ? 4 : 8}" transform="rotate(${6 * i} 50 50)"/>`;
  svg.innerHTML =
    Array.from({ length: 60 }, (_, i) => mark(i)).join("") +
    '<circle cx="50" cy="50" r="38" pathLength="1"/>';
  return (left) => svg.style.setProperty("--left", left);
};
