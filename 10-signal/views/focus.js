/* The two or three tasks in focus. The current one is big. */
"use strict";
Signal.focus = ({ onPick, onEdit, onList }) => {
  const box = Kit.$("#focus");
  Kit.$("#todob").onclick = onList;
  box.onclick = (e) => {
    const b = e.target.closest("button");
    if (b) (b.className ? onEdit : onPick)(b.dataset.pick);
  };
  return {
    draw(tasks, current) {
      Kit.draw(
        box,
        tasks
          .map(
            (t, i) => `<button data-pick="${t.id}"
              class="${t === current ? "current" : ""}"
              title="${t === current ? "Edit task" : "Switch focus"}">
              <span class="mono">${Kit.two(i + 1)}</span>
              <strong>${Kit.esc(t.title)}</strong></button>`,
          )
          .join(""),
      );
    },
  };
};
