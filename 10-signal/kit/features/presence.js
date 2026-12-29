/* When the panel is there: rest on it and it opens, leave and it closes, and
   on a touch screen it closes by itself. The times are those of the table
   "Sizes and timing" in the spec. `may` says no while something else, such
   as a dialog, has the attention. */
"use strict";
Kit.features.presence = ({
  rest = 140, leave = 380, touch = 9000, may = () => true,
  set = setTimeout, clear = clearTimeout,
} = {}) => {
  const changed = Kit.changes();
  const timers = {};
  let open = false;
  const stop = (name) => clear(timers[name]);
  const after = (name, ms, what) => {
    stop(name);
    timers[name] = set(what, ms);
  };
  function show() {
    stop("leave");
    if (open || !may()) return;
    open = true;
    changed(true);
  }
  function hide() {
    stop("rest");
    stop("touch");
    if (!open) return;
    open = false;
    changed(false);
  }
  return {
    changed,
    show,
    hide,
    get open() { return open; },
    rest: () => after("rest", rest, show),
    pass: () => stop("rest"), // it was only passing by
    stay: () => stop("leave"),
    leave: () => after("leave", leave, () => may() && hide()),
    /* A press somewhere: on the panel or not, with a finger or not. */
    press(inside, finger) {
      stop("touch");
      if (!may()) return;
      if (!inside) hide();
      else if (finger) after("touch", touch, hide);
    },
  };
};
