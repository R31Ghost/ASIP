/* What the pretend AI sessions do: they work, finish and ask. All of it is
   made up.

   sessions()  the list. Each has id, app, st, log and ask
   on          who hears of it: drawn(), asking(s), asked(s), done(s),
               posted() */
"use strict";
Desk.features.talk = ({
  sessions, on, random = Math.random, set = setTimeout, clear = clearTimeout,
}) => {
  const REPLIES = [
    "Done. I kept it to one change, so it is easy to check.",
    "Short answer: yes, with one condition. Try the narrowest path first.",
    "I compared both. The second one is simpler and costs nothing extra.",
    "That works. I also noted what is still open, so nothing gets lost.",
  ];
  const timers = {};
  let talks = {};
  let turn = 0;

  const stop = (s) => clear(timers[s.id]);
  const later = (s, seconds, what) => {
    stop(s);
    timers[s.id] = set(what, seconds * 1000);
  };
  /* Everything said in one session: its history, then what happened here. */
  const of = (s) =>
    (talks[s.id] ||= s.log.map((text, i) => ({ me: !i, text, old: true })));

  /* ---------- a session changes ---------- */
  function run(s) {
    stop(s);
    Object.assign(s, { st: "busy", mark: "", ago: "now" });
    on.drawn();
  }
  function ask(s, question) {
    stop(s);
    of(s);
    Object.assign(s, { st: "pending", mark: "!", ago: "now" });
    s.ask = question;
    s.askd = "";
    on.asking(s);
    on.drawn();
    on.asked(s);
  }
  function finish(s, text) {
    stop(s);
    if (text) of(s).push({ text });
    Object.assign(s, { st: "idle", mark: "", ago: "now" });
    on.done(s);
    on.drawn();
  }
  function answer(s, yes) {
    const post = /^Post/.test(s.ask);
    const text = !yes
      ? "Understood. I’ll leave it for now."
      : post
        ? "Posted. I’ll pick up the next step."
        : "Thanks. Carrying on.";
    of(s).push({ asked: s.ask, yes }, { text });
    if (yes && post) on.posted();
    s.askd = s.ask;
    if (!yes) return finish(s);
    run(s);
    later(s, 9, () => finish(s, "Done. Nothing else is open here."));
  }
  /* You write to a session. Every second time, a coding one asks back. */
  function prompt(s, text) {
    if (s.st === "pending") answer(s, false);
    of(s).push({ me: true, text });
    run(s);
    const reply = REPLIES[turn % REPLIES.length];
    const asks = turn++ % 2 === 1 && /claude|code/.test(s.app);
    const question =
      s.app === "code" ? "Run the tests now?" : "Save this to the note?";
    later(s, 5 + random() * 5, () =>
      asks ? ask(s, question) : finish(s, reply),
    );
  }
  return {
    of, run, ask, finish, answer, prompt,
    waiting: () => sessions().some((s) => s.st === "pending"),
    rename(from, to) {
      if (talks[from]) talks[to] = talks[from];
    },
    reset() {
      Object.values(timers).forEach(clear);
      talks = {};
      turn = 0;
    },
  };
};
