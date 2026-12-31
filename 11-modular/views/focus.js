/* The instrument shows one task at a time. */
"use strict";
Modular.focus = ({ onStep, onList, onEdit }) => {
  const { $, two } = Kit;
  const prev = $("#prev");
  const next = $("#next");
  const title = $("#focus");
  prev.onclick = () => onStep(-1);
  next.onclick = () => onStep(1);
  $("#todob").onclick = onList;
  return {
    draw(tasks, current) {
      const at = two(tasks.indexOf(current) + 1);
      Kit.draw($("#position"), at + " / " + two(tasks.length));
      prev.disabled = next.disabled = tasks.length < 2;
      const detail = [current?.proj, current?.next]
        .filter(Boolean)
        .join("   /   ");
      Kit.draw($("#focus strong"), Kit.esc(current?.title || "Pick a focus"));
      Kit.draw($("#focus span"), Kit.esc(detail));
      title.onclick = current ? () => onEdit(current.id) : onList;
    },
  };
};
