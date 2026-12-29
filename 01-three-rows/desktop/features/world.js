/* What there is in the made-up project: tickets, changelists and the things
   in the level. Only data. */
"use strict";
Desk.world = {
  tickets: {
    "AI-412": ["Guards stop at the harbour bridge",
      "In progress. Assigned to you."],
    "AI-431": ["Bridge navigation, merged ticket",
      "Replaces AI-412 and AI-420, so both reports are tracked in one place."],
    "CORE-77": ["New save header with a version field",
      "In progress. Assigned to you."],
  },
  /* Number, description, how many files, and when. */
  changelists: [
    ["88123", "Bridge nav modifier", 3, "today"],
    ["88002", "Shelf: lighting test", 11, "3 weeks ago"],
    ["87990", "Shelf: door audio", 2, "5 weeks ago"],
  ],
  files: {
    88123: ["Source/Nav/NavBridgeModifier.cpp",
      "Source/Nav/NavBridgeModifier.h", "Content/Maps/HarborBridge.umap"],
    88002: ["Content/Maps/HarborNight.umap", "and 10 more"],
    87990: ["Content/Audio/Door_Open.uasset",
      "Content/Audio/Door_Close.uasset"],
  },
  actors: {
    HarborBridge: ["Type: Static mesh", "Length: 184 m"],
    NavBridgeModifier: ["Area class: Bridge", "Cell height: 10"],
    NavMeshBounds: ["Type: Volume", "Tiles: 24"],
    Dock_East: ["Type: Static mesh", "Length: 62 m"],
    Crane_02: ["Type: Static mesh", "Height: 41 m"],
    GuardPath_A: ["Type: Spline", "Points: 9"],
    SunLight: ["Type: Light", "Angle: 12°"],
  },
};
