/* The scratchpad: a window with the note of the current focus. */
"use strict";
Modular.scratchpad = ({ onStep, onTitle, onWrite, onSession }) => {
  const { $, esc } = Kit;
  const notes = $("#notes");
  const links = $("#links");
  const [before, after] = [$("#before"), $("#after")];
  before.onclick = () => onStep(-1);
  after.onclick = () => onStep(1);
  $("#title").onclick = onTitle;
  notes.oninput = () => onWrite(notes.value);
  links.onclick = (e) => {
    const b = e.target.closest("button");
    if (b) onSession(b.dataset.session);
  };
  /* Only when the text is different, or the cursor would jump to the end. */
  function write(text) {
    if (notes.value !== text) notes.value = text;
  }
  return {
    el: $("#pad"),
    write,
    draw(t, { note, several, sessions }) {
      $("#title").textContent = t?.title || "Pick a focus";
      $("#project").textContent = t?.proj || "Personal";
      before.disabled = after.disabled = !several;
      notes.disabled = !t;
      write(note);
      notes.placeholder = t ? "Start a note…" : "Choose a task from To do.";
      Kit.draw(
        links,
        sessions
          .map(
            (s) => `<button data-session="${s.id}">${esc(s.tool)} / ${s.id} →
              </button>`,
          )
          .join(""),
      );
    },
  };
};
