/* Unreal Editor. */
"use strict";
{
  const SCENE = `<svg viewBox="0 0 760 420" aria-hidden="true"
    preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="dk-sky" x2="0" y2="1">
    <stop stop-color="#486a86"/><stop offset="1" stop-color="#e2b596"/>
    </linearGradient><linearGradient id="dk-sea" x2="0" y2="1">
    <stop stop-color="#7b94a0"/><stop offset="1" stop-color="#1c3f55"/>
    </linearGradient></defs><path fill="url(#dk-sky)" d="M0 0h760v190H0z"/>
    <path fill="#5f7a8c" d="M0 190l90-34 70 16 110-44 96 40 120-22 100 26
      174-30v60H0z"/><path fill="url(#dk-sea)" d="M0 186h760v234H0z"/>
    <path fill="#6b7480" d="M0 330l250-62h270l240 66v86H0z"/>
    <path fill="#828c98" d="M0 326l250-62h270l240 66v8L520 274H250L0 336z"/>
    <path fill="#4b5563" d="M120 120h26v150h-26zM614 112h28v168h-28z"/>
    <path fill="#677283" d="M120 120h9v150h-9zM614 112h10v168h-10z"/>
    <path fill="#8d97a5" d="M60 178h640v15H60z"/>
    <path fill="#59636f" d="M60 193h640v9H60z"/>
    <path d="M60 178 133 122 380 172 628 114 700 178" fill="none"
      stroke="#a9b2bf" stroke-width="3"/><path d="M180 178v-44M230 178v-32M280
      178v-22M330 178v-11M430 178v-14M480 178v-26M530 178v-40M580 178v-51"
      stroke="#a9b2bf" stroke-width="1.5"/>
    <path fill="#46d183" fill-opacity=".42" stroke="#7bf0ac" d="M30 352l170-46
      60 20-150 62zM200 306l58-16 60 14-58 22zM470 292l80 6 130 44-90 26-90-40z"
      />
    <path d="M318 304l70-18 82 6 30 36-120 14-122-16z" fill="#ff5d57"
      fill-opacity=".16" stroke="#ff7d77" stroke-width="2"
      stroke-dasharray="7 6"/><g stroke-width="3" fill="none">
    <path stroke="#ff6a5e" d="M392 306h54"/><path stroke="#69e08c"
      d="M392 306v-54"/><path stroke="#62a8ff" d="M392 306l-34 24"/></g></svg>`;
  function inside(w) {
    const { actors } = Desk.world;
    const pick = actors[w.view] ? w.view : "NavBridgeModifier";
    return `<div class="dk-cols"><div class="dk-view">
      <span>Perspective, navigation shown</span>${SCENE}</div>
      <aside class="dk-side r"><h4>Outliner</h4>${Object.keys(actors)
        .map(
          (a) => `<button class="el ${a === pick ? "on" : ""}" data-d="view"
          data-id="${a}">${a}</button>`,
        )
        .join("")}<h4>${pick}</h4>${actors[pick]
        .map((t) => `<div>${t}</div>`)
        .join("")}</aside></div>`;
  }
  Desk.apps.unreal = {
    name: "Unreal Editor", colours: ["#69738a", "#1f232b"], inside,
    opens: [0.045, 0.205, 0.6, 0.67],
    drawing: '<path d="M4 17 9 9l3 4 3-6 5 10z"/>',
  };
}
