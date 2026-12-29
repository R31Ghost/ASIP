/* The bar below the desktop: the way home, the tour, and "Break it". The
   same in every mock. `extras` is what only one mock has. */
"use strict";
Desk.views.bar = ({
  steps, done, breaks, on, open, extras = "", fit = null,
}) => {
  const folder = location.pathname.split("/").at(-2) || "";
  const n = steps.filter((s) => done[s[0]]).length;
  const next = steps.find((s) => !done[s[0]]);
  const soon = next?.[0] === "confirm" && !Desk.waiting();
  const count = Object.keys(on).length;
  const text = soon
    ? "Write something in any window. A request will come by itself."
    : next
      ? next[1]
      : "That’s the whole day. Now try breaking something.";
  const button = (d, id, label, cls = "") =>
    `<button data-do="${d}" data-id="${id}" class="${cls}">${label}</button>`;
  const mac = Desk.mac();
  Kit.draw(
    Kit.$("#demo"),
    `<a class="home" data-k="home" href="../index.html#${folder}">
        <svg viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6"/></svg>
        All mocks</a>
      <button class="tour" data-k="tour" ${
        soon ? 'data-d="soon" title="Make it happen now"' : 'data-do="tour"'
      }><span class="dots" aria-hidden="true">${steps
        .map((s) => `<i class="${done[s[0]] ? "on" : ""}"></i>`)
        .join("")}</span><b class="el">${text}</b>
        <em>${n} of ${steps.length}</em></button>
      ${extras && `<div class="dk-own" data-k="own">${extras}</div>`}
      ${
        fit === null
          ? ""
          : button("fit", "", fit ? "Zoom in" : "Zoom out", "b")
      }${
        document.fullscreenEnabled
          ? `<button data-d="full" class="b full" data-k="full">
            Full screen</button>`
          : ""
      }<div class="pick" data-k="os">${button(
        "os", "win", "Windows", mac ? "" : "on")}${button(
        "os", "mac", "Mac", mac ? "on" : "")}</div>
      ${button("brkP", "", "Break it" + (count ? ` (${count})` : ""),
        "b last " + (open ? "on" : ""))}`,
  );
  Kit.draw(
    Kit.$("#brk"),
    !open
      ? ""
      : `<h2>Break it and watch the panel</h2><div class="grid">${breaks
          .map(
            ([k, label, more]) => `<button role="switch" data-do="brk"
              aria-checked="${!!on[k]}" data-id="${k}"><span><b>${label}</b>
              <small>${more}</small></span><i></i></button>`,
          )
          .join("")}</div><div class="foot">
          ${button("fixAll", "", "Fix everything", "b")}
          ${button("evAsk", "", "New approval request", "b")}
          ${button("evDone", "", "Finish a session", "b")}
          ${button("reset", "", "Start over", "b")}</div>`,
  );
};
