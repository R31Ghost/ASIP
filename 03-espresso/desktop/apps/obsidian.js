/* Obsidian: the vault, and a note you can write in. */
"use strict";
{
  const { esc } = Kit;
  const link = (n) => {
    const s = Desk.find(n);
    const known = s || n in Desk.S().notes;
    return (
      `<span class="dk-wl ${known ? "" : "no"}" data-id="${esc(n)}" ` +
      `data-do="${s ? "jump" : "note"}">` +
      `${esc(s ? Desk.parts.title(s) : n)}</span>`
    );
  };
  /* What the note's task is linked to. */
  function props(t) {
    const tools = Desk.S().set?.harness;
    const tickets = (t.tk || []).map((k) =>
      t.rep[k] ? `${t.rep[k]} (was ${k})` : k,
    );
    const sessions = Desk.S()
      .ses.filter((s) => s.task === t.id && (!tools || tools.includes(s.app)))
      .map((s) => link(s.id));
    return `<div class="dk-props">
        <span>project</span><span>${esc(t.proj)}</span><span>tags</span>
        <span>${esc((t.attrs || []).join(", ")) || "none"}</span>
        <span>tickets</span><span>${esc(tickets.join(", ")) || "none"
        }</span><span>sessions</span><span>${sessions.join("<br>") || "none"
        }</span></div>`;
  }
  function inside(w) {
    const { notes, tasks, br = {} } = Desk.S();
    const n = w.view || "Panel requirements";
    const gone = !(n in notes) || (br.note && n === "Nav mesh gaps");
    const t = tasks.find((x) => x.note === n && !x.del);
    const names = Object.keys(notes);
    const from = names.filter((k) => k !== n && notes[k].includes(`[[${n}]]`));
    return `<div class="dk-cols"><nav class="dk-side"><h4>Vault</h4>${names
      .map(
        (k) => `<button class="el ${k === n ? "on" : ""}" data-do="note"
        data-id="${esc(k)}">${esc(k)}</button>`,
      )
      .join("")}</nav><div class="dk-main"><div class="dk-page note"
      data-k="p-${esc(n)}" data-scroll><h1>${esc(n)}</h1>${
        gone
          ? `<p class="d">There is no note with this name yet.</p>
            <button class="dk-b" data-d="create" data-id="${esc(n)}">Create it
            </button>`
          : `${t ? props(t) : ""}<div class="dk-note" contenteditable="true"
            data-main spellcheck="false" role="textbox" aria-multiline="true"
            aria-label="${esc(n)}" data-k="note-${esc(n)}"
            data-note="${esc(n)}">${Desk.note.html(notes[n])}</div>${
              from.length
                ? `<h3>Linked from</h3><p>${from.map(link).join(", ")}</p>`
                : ""
            }`
      }</div></div></div>`;
  }
  Desk.apps.obsidian = {
    name: "Obsidian", colours: ["#a78ff7", "#4e2dab"], inside,
    opens: [0.22, 0.21, 0.58, 0.68],
    drawing: '<path d="M12 3 18 8l-1 9-5 4-5-4-1-9zM12 3l-1 9 1 9M6 8l5 4 ' +
      '6 5"/>',
  };
}
