/* The AI sessions, and what can be asked about them. `list` gives them, so
   that whoever owns them may replace the whole list. */
"use strict";
Kit.features.sessions = (list) => {
  const WORDS = { busy: "Working", idle: "Idle", pending: "Waiting",
    done: "Done" };
  const of = (app) => list().filter((s) => !app || s.app === app);
  return {
    find: (id) => list().find((s) => s.id === id),
    of,
    on: (task) => list().filter((s) => s.task === task),
    waiting: () => list().find((s) => s.st === "pending"),
    word: (s) => WORDS[s.st],
    /* The next free ID of an app: its letter and one more than the last. */
    next: (app, letter) =>
      letter + (Math.max(0, ...of(app).map((s) => +s.id.slice(1))) + 1),
  };
};
