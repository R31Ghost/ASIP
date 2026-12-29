/* What the pretend AI sessions do: they work, finish and ask by themselves
   while you are busy with something else. All of it is made up. */
"use strict";
(() => {
  const S = () => Desk.host.S();
  const find = (id) => S().ses.find((s) => s.id === id);
  const timers = {};
  let talks = {};
  let turn = 0;

  const later = (id, seconds, what) => {
    clearTimeout(timers[id]);
    timers[id] = setTimeout(what, seconds * 1000);
  };

  /* Everything said in one session: its history, then what happened here. */
  Desk.talk = (s) =>
    (talks[s.id] ||= s.log.map((text, i) => ({ me: !i, text, old: true })));

  Desk.moveTalk = (from, to) => {
    if (talks[from]) talks[to] = talks[from];
  };

  /* ---------- a session changes ---------- */
  Desk.run = (s) => {
    clearTimeout(timers[s.id]);
    Object.assign(s, { st: "busy", mark: "", ago: "now" });
    Desk.host.draw();
  };
  Desk.ask = (s, question) => {
    clearTimeout(timers[s.id]);
    Desk.talk(s);
    Object.assign(s, { st: "pending", mark: "!", ago: "now" });
    s.ask = question;
    s.askd = "";
    if (S().pick) delete S().pick[s.app];
    Desk.host.draw();
    Desk.host.asked?.(s);
  };
  Desk.finish = (s, text) => {
    clearTimeout(timers[s.id]);
    if (text) Desk.talk(s).push({ text });
    Object.assign(s, { st: "idle", mark: "", ago: "now" });
    Desk.host.done?.(s);
    Desk.host.draw();
  };
  Desk.answer = (s, yes) => {
    const post = /^Post/.test(s.ask);
    Desk.talk(s).push(
      { asked: s.ask, yes },
      {
        text: !yes
          ? "Understood. I’ll leave it for now."
          : post
            ? "Posted. I’ll pick up the next step."
            : "Thanks. Carrying on.",
      },
    );
    if (yes && post) Desk.posted();
    s.askd = s.ask;
    if (!yes) return Desk.finish(s);
    Desk.run(s);
    later(s.id, 9, () => Desk.finish(s, "Done. Nothing else is open here."));
  };

  /* ---------- you write to a session ---------- */
  const REPLIES = [
    "Done. I kept it to one change, so it is easy to check.",
    "Short answer: yes, with one condition. Try the narrowest path first.",
    "I compared both. The second one is simpler and costs nothing extra.",
    "That works. I also noted what is still open, so nothing gets lost.",
  ];
  Desk.prompt = (s, text) => {
    if (s.st === "pending") Desk.answer(s, false);
    Desk.talk(s).push({ me: true, text });
    Desk.run(s);
    const reply = REPLIES[turn % REPLIES.length];
    const asks = turn++ % 2 === 1 && /claude|code/.test(s.app);
    later(s.id, 5 + Math.random() * 5, () =>
      asks
        ? Desk.ask(
            s,
            s.app === "code" ? "Run the tests now?" : "Save this to the note?",
          )
        : Desk.finish(s, reply),
    );
  };

  /* ---------- the day: the same events in the same order everywhere ------
     What happens, to which session, and after how many seconds at the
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
    if (what === "down") broke = Desk.host.fail(true);
    else if (what === "up") {
      if (broke) Desk.host.fail(false);
      broke = false;
    } else {
      const s = find(id);
      if (!s) return;
      if (what === "ask" && s.st !== "pending") Desk.ask(s, question || first);
      if (what === "run" && !/busy|pending/.test(s.st)) Desk.run(s);
      if (what === "finish" && s.st === "busy") Desk.finish(s);
    }
  }
  function plan() {
    const [, , from, to] = DAY[at];
    clearTimeout(clock);
    clock = setTimeout(
      () => (document.hidden ? plan() : Desk.day.next()),
      (from + Math.random() * (to - from)) * 1000,
    );
  }
  Desk.day = {
    next() {
      happen(DAY[at]);
      at = at + 1 < DAY.length ? at + 1 : AGAIN;
      if (clock) plan();
    },
    stop() {
      clearTimeout(clock);
      clock = 0;
    },
    /* A calm start: what was waiting is still being worked on. */
    start() {
      Object.values(timers).forEach(clearTimeout);
      talks = {};
      turn = at = 0;
      broke = false;
      for (const s of S().ses.filter((s) => s.st === "pending")) {
        first = s.ask;
        Object.assign(s, { st: "busy", mark: "" });
      }
      plan();
    },
  };
  Desk.waiting = () => S().ses.some((s) => s.st === "pending");
})();
