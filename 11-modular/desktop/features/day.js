/* The day: the same events in the same order in every mock, while you are
   busy with something else. Only the moment varies. */
"use strict";
Desk.features.day = ({
  talk, sessions, fail, hidden = () => false, random = Math.random,
  set = setTimeout, clear = clearTimeout,
}) => {
  /* What happens, to which session, and after how many seconds at the
     earliest and at the latest. */
  const DAY = [
    ["ask", "Q42", 20, 60],
    ["finish", "Q39", 12, 30],
    ["ask", "C109", 25, 60, "Submit changelist 88123?"],
    ["finish", "M3", 15, 35],
    ["down", "", 30, 70],
    ["up", "", 40, 60],
    ["run", "Q45", 10, 25],
    ["ask", "Q45", 25, 60, "Add this decision to the requirements note?"],
    ["run", "C112", 10, 25],
    ["ask", "C112", 25, 60, "Run the focus test on this computer?"],
    ["run", "Q39", 10, 25],
    ["finish", "Q39", 20, 40],
  ];
  const AGAIN = 6; // where it goes on after the last one
  let at = 0;
  let clock;
  let broke = false;
  let first = "";

  function happen([what, id, , , question]) {
    if (what === "down") broke = fail(true);
    else if (what === "up") {
      if (broke) fail(false);
      broke = false;
    } else {
      const s = sessions().find((s) => s.id === id);
      if (!s) return;
      if (what === "ask" && s.st !== "pending") talk.ask(s, question || first);
      if (what === "run" && !/busy|pending/.test(s.st)) talk.run(s);
      if (what === "finish" && s.st === "busy") talk.finish(s);
    }
  }
  function next() {
    happen(DAY[at]);
    at = at + 1 < DAY.length ? at + 1 : AGAIN;
    if (clock) plan();
  }
  function plan() {
    const [, , from, to] = DAY[at];
    clear(clock);
    clock = set(
      () => (hidden() ? plan() : next()),
      (from + random() * (to - from)) * 1000,
    );
  }
  return {
    next,
    stop() {
      clear(clock);
      clock = 0;
    },
    /* A calm start: what was waiting is still being worked on. */
    start() {
      talk.reset();
      at = 0;
      broke = false;
      for (const s of sessions().filter((s) => s.st === "pending")) {
        first = s.ask;
        Object.assign(s, { st: "busy", mark: "" });
      }
      plan();
    },
  };
};
