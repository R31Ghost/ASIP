/* Perforce. */
"use strict";
{
  const { esc } = Kit;
  function inside(w) {
    const { changelists, files } = Desk.world;
    const n = String(w.view || "88123");
    const known = changelists.some((r) => r[0] === n);
    const rows = known
      ? changelists
      : [[n, "Linked from the panel", 1, "today"], ...changelists];
    return `<div class="dk-main"><table><tr><th>Changelist</th>
      <th>Description</th><th>Files</th><th>Changed</th></tr>${rows
        .map(
          (r) => `<tr class="${r[0] === n ? "on" : ""}" data-d="view"
          data-id="${esc(r[0])}">${r
            .map((c) => `<td>${esc(c)}</td>`)
            .join("")}</tr>`,
        )
        .join("")}</table><div class="dk-page wide"><b>${esc(n)}</b>
      <p>${(files[n] || ["Source/Nav/NavBridgeModifier.cpp"])
        .map((f) => "//harbor/main/" + f)
        .join("<br>")}</p></div></div>`;
  }
  Desk.apps.p4 = {
    name: "Perforce", colours: ["#5b9aff", "#1a459b"], inside, light: true,
    opens: [0.36, 0.27, 0.5, 0.52],
    drawing: '<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/>' +
      '<circle cx="17" cy="9" r="2"/><path d="M7 8v8M17 11c0 4-6 3-9 5"/>',
  };
}
