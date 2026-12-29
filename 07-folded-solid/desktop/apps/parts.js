/* What several apps have in common: icons, links, a field to write in, and a
   question with two buttons.

   An app is { name, colours, drawing, opens, inside(w) }. `opens` is where
   its window opens: left, top, width and height as shares of the desktop.
   `light` is a window on white, `term` a terminal. */
"use strict";
Desk.icon = (app, size) => {
  const { colours: [a, b], drawing } = Desk.apps[app];
  return (
    `<span class="dk-ic" style="width:${size}px;height:${size}px;` +
    `--a:${a};--b:${b}"><svg viewBox="0 0 24 24" aria-hidden="true">` +
    `${drawing}</svg></span>`
  );
};

Desk.parts = (() => {
  const { esc } = Kit;
  const no = "Not now";
  const field = (key, name) =>
    `<textarea rows="1" data-k="in-${esc(key)}" data-draft="${esc(key)}" ` +
    `data-main placeholder="${esc(name)}" aria-label="${esc(name)}" ` +
    `autocomplete="off" spellcheck="false"></textarea>`;
  return {
    no,
    field,
    title: (s) => Desk.host.title(s),
    composer: (key, name) =>
      `<div class="dk-cmp" data-k="c-${esc(key)}">${field(key, name)}` +
      `<button data-d="send" title="Send" aria-label="Send">` +
      `<svg viewBox="0 0 24 24"><path d="M12 19V6m-6 6 6-6 6 6"/></svg>` +
      `</button></div>`,
    asking: (s) =>
      s.st !== "pending"
        ? ""
        : `<div class="dk-ask" data-k="ask"><p>${esc(s.ask)}</p>
        <button class="dk-b" data-d="allow" data-id="${s.id}">Allow</button>
        <button class="dk-b g" data-d="deny" data-id="${s.id}">${no}</button>
        ${Desk.pressed === s.id ? '<span class="dk-key">Enter</span>' : ""}
        </div>`,
    /* What waits comes first, then what is being worked on. */
    list(app) {
      const rank = { pending: 0, busy: 1 };
      return Desk.S()
        .ses.filter((s) => s.app === app)
        .sort((x, y) => (rank[x.st] ?? 2) - (rank[y.st] ?? 2));
    },
  };
})();
/* The session a window shows. New ones take over only when none is open. */
Desk.shown = (w) => Desk.find(w.view) || Desk.parts.list(w.app)[0];
