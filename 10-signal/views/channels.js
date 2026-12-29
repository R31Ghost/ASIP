/* One channel for each AI tool, and one point for each of its sessions. */
"use strict";
Signal.channels = ({ onTool, onSession }) => {
  const box = Kit.$("#channels");
  const { esc } = Kit;
  box.onclick = (e) => {
    const b = e.target.closest("button");
    if (b?.dataset.tool) onTool(b.dataset.tool);
    else if (b) onSession(b.dataset.session);
  };
  const point = (s, word) => {
    const about = esc(`${s.title} · ${word(s)}`);
    return `<button class="point ${s.st}" data-session="${s.id}"
      title="${about}" aria-label="${s.id} ${about}"><i></i>${s.id}</button>`;
  };
  return {
    draw(tools, sessions) {
      Kit.draw(
        box,
        Object.entries(tools)
          .map(
            ([id, { name }]) => `<section>
              <button data-tool="${id}">${name}</button>${sessions
                .of(id)
                .map((s) => point(s, sessions.word))
                .join("")}</section>`,
          )
          .join(""),
      );
    },
  };
};
