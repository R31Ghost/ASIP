/* The computer's own settings, and those of the panel. */
"use strict";
Desk.apps.perm = {
  name: "Privacy & Security", colours: ["#98a2b1", "#4d5664"], light: true,
  opens: [0.34, 0.34, 0.36, 0.36],
  drawing: '<path d="M12 4l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V7z"/>',
  inside: () => `<div class="dk-page wide"><h2>Accessibility</h2>
      <p class="d">Allow the apps below to control your computer.</p>
      <div class="dk-allow">${Desk.icon("settings", 28)}<span>A SIP</span>
      <button role="switch" aria-checked="${!Desk.S().br?.access}"
        aria-label="Allow A SIP" data-do="grant"><i></i></button></div></div>`,
};
/* A mock with settings in a window gives what is inside. */
Desk.apps.settings = {
  name: "A SIP Settings", colours: ["#98a2b1", "#3e4653"],
  opens: [0.25, 0.22, 0.5, 0.6],
  drawing: '<path d="M4 8h9M18 8h2M4 16h2M11 16h9"/>' +
    '<circle cx="15.5" cy="8" r="2"/><circle cx="8.5" cy="16" r="2"/>',
};
