/* The punch card. Punched in, this computer is in charge. Punched out, the
   remote side is. `data` holds { punch }. */
"use strict";
Kit.features.punch = (data) => ({
  get in() { return data.punch === "in"; },
  punchIn: () => (data.punch = "in"),
  punchOut: () => (data.punch = "out"),
});
