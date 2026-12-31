"use strict";
Modular.channels = ({ onTool }) => {
  const marks = {
    claude: Array.from(
      { length: 12 },
      (_, i) =>
        `<path transform="rotate(${30 * i} 12 12)"
 d="M10.8 12 10 1l2.6-.4 1 11.4z"/>`,
    ).join(""),
    code: `<path d="M3 4h18v4h3v8h-3v4h-2v-4h-2v4h-2v-4H9v4H7v-4
 H5v4H3v-4H0V8h3zm2 4v4h2V8zm12 0v4h2V8z"
 fill-rule="evenodd"/>`,
    gpt: Array.from(
      { length: 6 },
      (_, i) =>
        `<path transform="rotate(${60 * i} 12 12)"
 d="M9 13.75V6.6l4.8-2.75a5.6 5.6 0 0 1 8.4 5.8"
 fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    ).join(""),
    gemini:
      '<path d="M12 0Q13 10 24 12 13 13 12 24 10.5 13.5 0 12 10 10 12 0"/>',
  };
  const box = Kit.$("#channels");
  box.onclick = (e) => {
    const key = e.target.closest("[data-tool]");
    if (key) onTool(key.dataset.tool);
  };
  return {
    draw(tools, count) {
      Kit.draw(Kit.$("#todob b"), Kit.two(count));
      Kit.draw(
        box,
        tools
          .map(({ id, name, states }) => {
            const light = states.includes("pending")
              ? "pending"
              : states.includes("busy")
                ? "busy"
                : "";
            return `<button class="key" data-tool="${id}">
          <svg viewBox="0 0 24 24" aria-hidden="true">
          ${marks[id]}</svg>
          <i class="led ${light}"></i>${name}</button>`;
          })
          .join(""),
      );
    },
  };
};
