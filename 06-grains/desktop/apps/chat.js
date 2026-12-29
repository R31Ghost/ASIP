/* Claude and GPT. */
"use strict";
{
  const { esc } = Kit;
  const { no, title, composer, asking, list } = Desk.parts;

  const said = (t) =>
    t.asked
      ? `<p class="d">${esc(t.asked)} ${t.yes ? "Allowed" : no}</p>`
      : `<p class="${t.me ? "me" : ""}">${esc(t.text)}</p>`;

  function page(s, view, search) {
    if (search)
      return `<h2>Results for “${esc(search)}”</h2>${Desk.S()
        .ses.filter((x) => x.id === search)
        .map(
          (x) => `<p><span class="dk-wl" data-do="found" data-id="${x.id}">
          ${esc(title(x))}</span></p>`,
        )
        .join("")}`;
    if (view === "new") return '<h2 class="c">What are you working on?</h2>';
    if (!s)
      return `<h2 class="c">This chat can’t be found</h2>
        <p class="c d">The link may be old, or the chat was deleted.</p>`;
    return (
      Desk.talk(s).map(said).join("") +
      asking(s) +
      (s.st === "busy" ? '<p class="d" data-k="busy">Working…</p>' : "")
    );
  }
  function inside(w) {
    const view = String(w.view ?? "");
    const search = view.startsWith("find:") ? view.slice(5) : "";
    const s = search || /^(\?|new)$/.test(view) ? null : Desk.shown(w);
    const rows = list(w.app)
      .map(
        (x) => `<button class="el ${s === x ? "on" : ""}" data-k="r-${x.id}"
        data-d="view" data-id="${x.id}">${esc(title(x))}</button>`,
      )
      .join("");
    return `<div class="dk-cols"><nav class="dk-side">
      <button data-d="view" data-id="new">New chat</button>
      <h4>Recent</h4>${rows}</nav>
      <div class="dk-main"><div class="dk-page" data-k="p-${s?.id || view}"
      data-scroll>${page(s, view, search)}</div>${
        s || view === "new"
          ? composer(s ? s.id : `new-${w.app}`,
            `Reply to ${Desk.apps[w.app].name}`)
          : ""
      }</div></div>`;
  }
  Desk.apps.claude = {
    name: "Claude", colours: ["#2fd0ac", "#0b7a66"], inside,
    opens: [0.26, 0.23, 0.6, 0.64],
    drawing: '<path d="M5 6h14v10h-8l-4 3v-3H5z"/>',
  };
  Desk.apps.gpt = {
    name: "GPT", colours: ["#7db9ff", "#2459bf"], inside, light: true,
    opens: [0.29, 0.26, 0.56, 0.6],
    drawing: '<path d="M12 4 19 8v8l-7 4-7-4V8zM12 12v8M12 12l7-4M12 12 5 8"/>',
  };
}
