/* The browser, with a board of tickets. */
"use strict";
{
  const { esc } = Kit;
  function inside(w) {
    const { tickets } = Desk.world;
    const t = w.view && w.view !== "board" ? w.view : "";
    const [name, text] = tickets[t] || ["Linked from the panel", "Open."];
    return `<div class="dk-main"><div class="dk-url">
      <button data-d="view" data-id="board" ${t ? "" : "disabled"}
        title="Back to the board" aria-label="Back to the board">
        <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
      <span class="el">tickets.example/${esc(t || "board")}</span></div>
      <div class="dk-page">${
        t
          ? `<p class="d">${esc(t)}</p><h2>${name}</h2><p>${text}</p>`
          : `<h2>Board</h2>${Object.keys(tickets)
              .map(
                (k) => `<button class="dk-row" data-d="view" data-id="${k}">
                <b>${k}</b> ${tickets[k][0]}</button>`,
              )
              .join("")}`
      }</div></div>`;
  }
  Desk.apps.browser = {
    name: "Browser", colours: ["#63cdf0", "#19669b"], inside, light: true,
    opens: [0.34, 0.25, 0.52, 0.6],
    drawing: '<circle cx="12" cy="12" r="8"/><path d="m15 9-2 4-4 2 2-4z"/>',
  };
}
