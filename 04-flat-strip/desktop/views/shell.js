/* Around the windows: the taskbar on Windows, the menu bar and Dock on a
   Mac, and full screen. */
"use strict";
Desk.views.shell = (root, windows) => {
  const PINNED = ["claude", "code", "gpt", "unreal", "p4", "slack",
    "obsidian", "browser"];
  const PANEL = '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" ' +
    'height="8" rx="3"/><path d="M7.500 12v.01M11 12h6"/></svg>';
  const SHRINK = '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 ' +
    '20v-5H4M15 20v-5h5"/></svg>';
  const node = root.querySelector(".dk-shell");
  const running = new Set(); // on a Mac an app stays on without a window

  function tray(now) {
    const tools = Desk.host.tools();
    const calls = Desk.S().ses.some(
      (s) => s.st === "pending" && tools.includes(s.app),
    );
    return (
      (document.fullscreenElement
        ? `<button data-k="full" data-d="full" title="Leave full screen"
          aria-label="Leave full screen">${SHRINK}</button>`
        : "") +
      `<button data-k="tray" data-do="tray" class="${calls ? "call" : ""}"
        title="Show or hide A SIP" aria-label="Show or hide A SIP">${PANEL}
      </button>`
    );
  }
  function draw() {
    const { two } = Kit;
    const mac = Desk.mac();
    const wins = windows.all();
    const top = windows.front()?.app;
    for (const w of wins) running.add(w.app);
    const open = (a) => wins.some((w) => w.app === a);
    const alive = (a) => open(a) || (mac && running.has(a));
    const own = Desk.host.own || {};
    const icons = [...PINNED, ...Object.keys(own).filter((a) => own[a].pinned)];
    for (const a of running)
      if (!icons.includes(a) && open(a)) icons.push(a);
    const icon = (a) => {
      const { name } = Desk.apps[a];
      return `<button data-k="i-${a}" data-d="app" data-id="${a}"
      class="${alive(a) ? "run" : ""} ${a === top ? "top" : ""}"
      title="${name}" aria-label="${name}">
      ${Desk.icon(a, mac ? 44 : 27)}</button>`;
    };
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    root.classList.toggle("mac", mac);
    Kit.draw(
      node,
      mac
        ? `<div class="dk-menu" data-k="menu"><b>${
            top ? Desk.apps[top].name : "Finder"
          }</b>${
            top
              ? `<button data-d="menu" data-id="${top}">Window</button>`
              : ""
          }<div class="dk-tray">${tray()}<span>${now.toLocaleDateString("en", {
            weekday: "short", day: "numeric", month: "short",
          })} ${time}</span></div></div>
          <div class="dk-dock" data-k="dock">${icons.map(icon).join("")}</div>`
        : `<div class="dk-task" data-k="task">${icons.map(icon).join("")}
          <div class="dk-tray">${tray()}<span>${time}<br>${now.getFullYear()}/${
            two(now.getMonth() + 1)}/${two(now.getDate())}</span></div></div>`,
    );
  }

  /* ---------- full screen ----------
     It takes the keys of the computer too, where the browser lets it. */
  const KEYS = ["Tab", "AltLeft", "AltRight", "MetaLeft", "MetaRight",
    "Escape"];
  async function full() {
    if (document.fullscreenElement) return document.exitFullscreen();
    await document.documentElement.requestFullscreen();
    await navigator.keyboard?.lock?.(KEYS).catch(() => {});
  }
  document.addEventListener("fullscreenchange", () => {
    document.body.classList.toggle("full", !!document.fullscreenElement);
    if (!document.fullscreenElement) navigator.keyboard?.unlock?.();
    draw();
    dispatchEvent(new Event("resize"));
  });

  /* The middle of an icon, in pixels of the desktop. */
  Desk.iconRect = (a) => {
    const i = node.querySelector(`[data-k="i-${a}"]`);
    if (!i) return null;
    const b = i.getBoundingClientRect();
    const r = root.getBoundingClientRect();
    const k = r.width / root.offsetWidth || 1;
    return {
      x: (b.left + b.width / 2 - r.left) / k,
      y: (b.top + b.height / 2 - r.top) / k,
    };
  };
  return { draw, full, reset: () => running.clear() };
};
