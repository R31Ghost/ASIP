// All conversations, projects and notes are fictional.
const $ = (selector) => document.querySelector(selector);
function esc(text) {
  return String(text).replace(
    /[&<>"']/g,
    (c) => "&#" + c.charCodeAt(0) + ";",
  );
}
const H = {
  claude: { name: "Claude" },
  code: { name: "Claude Code" },
  gpt: { name: "GPT" },
  gemini: { name: "Gemini CLI" },
};
function makeTask(
  id,
  title,
  proj = "",
  next = "",
  note = "",
  b = "today",
) {
  return { id, title, proj, next, note, b };
}
function session(id, app, task, title, log, st = "idle", ask = "") {
  return { id, app, task, title, log, st, ask };
}
const S = {
  os: "win",
  done: {},
  br: {},
  punch: "out",
  focus: ["t1", "t2"],
  tasks: [
    makeTask(
      "t1",
      "Close the nav mesh gaps",
      "Sky Harbor",
      "Approve the plan, then rebuild",
      "Nav mesh gaps",
    ),
    makeTask(
      "t2",
      "Settle the panel requirements",
      "A SIP",
      "Decide how to show a lost connection",
      "Panel requirements",
    ),
    makeTask("t3", "Test window focus", "A SIP", "Run the Mac test"),
    makeTask("t4", "Pick the new save format", "Sky Harbor"),
    makeTask(
      "t5",
      "Review playtest clips",
      "Sky Harbor",
      "",
      "",
      "backlog",
    ),
    makeTask(
      "t6",
      "Finish the lighting pass",
      "Sky Harbor",
      "",
      "",
      "archive",
    ),
  ],
  notes: {
    "Nav mesh gaps": `The guards stop under the bridge. The collision mesh is
thinner than one navigation cell.

01   Add a navigation modifier to the bridge.
02   Rebuild the mesh and check the narrowest path.
03   Compare bake times before and after the fix.`,
    "Panel requirements": `Leave the focus visible all day.
When a connection breaks, name it and offer one way back.`,
  },
  ses: [
    session(
      "Q42",
      "claude",
      "t1",
      "Review the bridge fix",
      [
        "Which of the two fixes should we ship?",
        "The modifier closes every gap without adding to bake time.",
        "I drafted a short summary for the team.",
      ],
      "pending",
      "Post the summary to #sky-harbor?",
    ),
    session("Q45", "claude", "t2", "Attention levels", [
      "What belongs in the focus line?",
      "Show only the current task and quick keys while work continues.",
    ]),
    session(
      "Q39",
      "claude",
      "t4",
      "Save file migration",
      [
        "What breaks if we change the save header?",
        "Checking three older saves against the new header.",
      ],
      "busy",
    ),
    session(
      "C109",
      "code",
      "t1",
      "Rebuild the nav mesh",
      [
        "Apply the modifier and rebuild.",
        "18 of 24 tiles built. No gaps so far.",
      ],
      "busy",
    ),
    session("C112", "code", "t3", "Window focus on Mac", [
      "Write a small focus test for the Mac.",
      "The test needs a real window server.",
    ]),
    session("G7", "gpt", "t4", "Compare save formats", [
      "Binary or JSON for the save header?",
      "Use a binary header and include a version field.",
    ]),
    session("G9", "gpt", "t6", "Harbor lighting", [
      "Which lights matter most at night?",
      "Keep the landing lights visible from the bridge.",
    ]),
    session(
      "M3",
      "gemini",
      "t5",
      "Summarise the playtest clips",
      ["Summarise the six clips.", "Reviewing six clips from the bridge test."],
      "busy",
    ),
  ],
};
const ses = (id) => S.ses.find((s) => s.id === id);
const task = (id) => S.tasks.find((t) => t.id === id);
for (const s of S.ses) s.proj = task(s.task).proj;
const active = () => task(S.lead || S.focus[0]);
const word = (s) =>
  ({
    busy: "Working",
    idle: "Idle",
    pending: "Waiting",
    done: "Done",
  })[s.st];
