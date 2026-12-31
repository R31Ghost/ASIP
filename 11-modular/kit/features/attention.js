/* Decides which one thing may ask for attention. Each source gives an alert
   or nothing. The first one that has something wins, so the most urgent
   source comes first. */
"use strict";
Kit.features.attention = (sources) => () => {
  for (const source of sources) {
    const alert = source();
    if (alert) return alert;
  }
  return null;
};
