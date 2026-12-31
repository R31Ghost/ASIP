/* The smaller things shown in the sheet: a note, all sessions, a broken
   connection, punching out, and the settings. */
"use strict";
Modular.sheets = ({ sheet, onSession }) => {
  const { $, esc } = Kit;
  const press = (selector, what) => ($(selector).onclick = what);
  return {
    note(name, text, onWrite, back) {
      sheet.show(
        name,
        `<textarea id="memo" aria-label="Edit note">${esc(text)}</textarea>`,
        back,
      );
      $("#memo").oninput = (e) => onWrite(e.target.value);
    },
    sessions(title, rows) {
      sheet.show(
        title,
        rows
          .map(
            (s) => `<button class="row task-link" data-session="${s.id}">
              <span class="grow"><small>${s.tool} / ${s.id}</small>
              <br>${esc(s.title)}</span><small>${s.word}</small></button>`,
          )
          .join(""),
      );
      for (const b of document.querySelectorAll("#content [data-session]"))
        b.onclick = () => onSession(b.dataset.session);
    },
    connection(onFix) {
      sheet.show(
        "Google Drive",
        `<p>Claude cannot read files. Other tools are still connected.</p>
        <button id="fix" class="primary">Reconnect</button>`,
      );
      press("#fix", onFix);
    },
    punchOut(onRelease) {
      sheet.show(
        "Punch out",
        `<p>Push changes and release this computer?</p>
        <button id="release" class="primary">Punch out</button>`,
      );
      press("#release", onRelease);
    },
    /* `effects` is { name of the effect: what it is called }. */
    settings(minutes, onMinutes, effects) {
      const { motion } = Kit;
      sheet.show(
        "Settings",
        `<div class="stack">
          <label>Minutes per focus
            <input id="minutes" type="number" min="1" max="60"
              value="${minutes}"></label>
          <p>Changing the duration resets the timer.</p>
          ${Object.entries(effects)
            .map(
              ([id, name]) => `<label><input type="checkbox"
                data-effect="${id}" ${motion.on(id) ? "checked" : ""}>
                ${name}</label>`,
            )
            .join("")}
          <small>Reduced motion on your device overrides both effects.</small>
        </div>`,
      );
      $("#minutes").onchange = (e) =>
        (e.target.value = onMinutes(e.target.value));
      for (const box of document.querySelectorAll("[data-effect]"))
        box.onchange = () => motion.turn(box.dataset.effect, box.checked);
    },
  };
};
