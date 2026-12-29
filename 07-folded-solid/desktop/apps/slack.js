/* Slack. */
"use strict";
{
  const { esc } = Kit;
  const FACES = { Mika: "#e7a15b", Tom: "#5b9be7", Ines: "#c56bb0",
    Claude: "#12a88b", You: "#4b5563" };
  function inside(w) {
    const rooms = Desk.rooms.all();
    const room = rooms[w.view] ? w.view : "sky-harbor";
    return `<div class="dk-cols"><nav class="dk-side"><h4>Channels</h4>${Object
      .keys(rooms)
      .map(
        (r) => `<button class="${r === room ? "on" : ""}" data-d="view"
        data-id="${r}"># ${r}</button>`,
      )
      .join("")}</nav><div class="dk-main">
      <div class="dk-msgs" data-k="p-${room}" data-scroll>${rooms[room]
        .map(
          ([who, when, text]) => `<div class="dk-msg">
          <i style="background:${FACES[who] || "#8a94a5"}"></i>
          <div><b>${who}</b> <small>${when}</small><br>${esc(text)}</div>
          </div>`,
        )
        .join("")}</div>${
          Desk.parts.composer("#" + room, "Message #" + room)}</div>
      </div>`;
  }
  Desk.apps.slack = {
    name: "Slack", colours: ["#9a6fca", "#47276e"], inside, light: true,
    opens: [0.32, 0.24, 0.52, 0.58],
    drawing: '<path d="M9 4v16M15 4v16M4 9h16M4 15h16"/>',
  };
}
