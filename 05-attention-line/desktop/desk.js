/* The pretend desktop. Every module adds itself here, and desktop.js puts
   them together.

   features/  decide: windows, sessions, the day. They never touch the page.
   views/     draw: windows, taskbar, menus. They ask the features.
   apps/      what is inside the windows, one file per app. */
"use strict";
const Desk = { features: {}, views: {}, apps: {} };

/* What the mock gives. S() is its data, and may be a new one after a reset. */
Desk.S = () => Desk.host.S();
Desk.mac = () => Desk.S().os === "mac";
Desk.find = (id) => Desk.S().ses.find((s) => s.id === id);
