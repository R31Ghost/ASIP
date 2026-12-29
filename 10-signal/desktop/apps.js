/* The apps on the desktop: their icons and what is inside their windows.
   None of this is the panel. */
"use strict";
(() => {
  const S = () => Desk.host.S();
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const find = (id) => S().ses.find((s) => s.id === id);
  const title = (s) => Desk.host.title(s);
  const time = () => new Date().toTimeString().slice(0, 5);

  /* Name, two colours, a drawing, and where the window opens: left, top,
     width and height as shares of the desktop. */
  const APPS = {
    claude: ["Claude", "#2fd0ac", "#0b7a66", [0.26, 0.23, 0.6, 0.64],
      '<path d="M5 6h14v10h-8l-4 3v-3H5z"/>'],
    code: ["Claude Code", "#ee9a7a", "#ad4c2b", [0.4, 0.35, 0.52, 0.54],
      '<path d="m6 8 4 4-4 4M13 16h5"/>'],
    gpt: ["GPT", "#7db9ff", "#2459bf", [0.29, 0.26, 0.56, 0.6],
      '<path d="M12 4 19 8v8l-7 4-7-4V8zM12 12v8M12 12l7-4M12 12 5 8"/>'],
    gemini: ["Gemini CLI", "#f5a6ca", "#a8437b", [0.34, 0.32, 0.48, 0.52],
      '<path d="M12 4c.6 5 3 7.4 8 8-5 .6-7.4 3-8 8-.6-5-3-7.4-8-8 5-.6 ' +
        '7.4-3 8-8z"/>'],
    unreal: ["Unreal Editor", "#69738a", "#1f232b", [0.045, 0.205, 0.6, 0.67],
      '<path d="M4 17 9 9l3 4 3-6 5 10z"/>'],
    p4: ["Perforce", "#5b9aff", "#1a459b", [0.36, 0.27, 0.5, 0.52],
      '<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/>' +
        '<circle cx="17" cy="9" r="2"/><path d="M7 8v8M17 11c0 4-6 3-9 5"/>'],
    slack: ["Slack", "#9a6fca", "#47276e", [0.32, 0.24, 0.52, 0.58],
      '<path d="M9 4v16M15 4v16M4 9h16M4 15h16"/>'],
    obsidian: ["Obsidian", "#a78ff7", "#4e2dab", [0.22, 0.21, 0.58, 0.68],
      '<path d="M12 3 18 8l-1 9-5 4-5-4-1-9zM12 3l-1 9 1 9M6 8l5 4 6 5"/>'],
    browser: ["Browser", "#63cdf0", "#19669b", [0.34, 0.25, 0.52, 0.6],
      '<circle cx="12" cy="12" r="8"/><path d="m15 9-2 4-4 2 2-4z"/>'],
    perm: ["Privacy & Security", "#98a2b1", "#4d5664", [0.34, 0.34, 0.36, 0.36],
      '<path d="M12 4l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V7z"/>'],
    settings: ["A SIP Settings", "#98a2b1", "#3e4653", [0.25, 0.22, 0.5, 0.6],
      '<path d="M4 8h9M18 8h2M4 16h2M11 16h9"/>' +
        '<circle cx="15.5" cy="8" r="2"/><circle cx="8.5" cy="16" r="2"/>'],
  };
  Desk.app = (a) => APPS[a];
  Desk.addApp = (a, ...parts) => (APPS[a] = parts);
  Desk.icon = (a, size) =>
    `<span class="dk-ic" style="width:${size}px;height:${size}px;` +
    `--a:${APPS[a][1]};--b:${APPS[a][2]}"><svg viewBox="0 0 24 24" ` +
    `aria-hidden="true">${APPS[a][4]}</svg></span>`;
  /* Windows on white. The rest are dark. */
  Desk.light = (a) => /p4|slack|gpt|browser|perm/.test(a);

  const no = "Not now";
  const link = (n) => {
    const s = find(n);
    const known = s || n in S().notes;
    return (
      `<span class="dk-wl ${known ? "" : "no"}" data-id="${esc(n)}" ` +
      `data-do="${s ? "jump" : "note"}">${esc(s ? title(s) : n)}</span>`
    );
  };
  const field = (key, name) =>
    `<textarea rows="1" data-k="in-${esc(key)}" data-draft="${esc(key)}" ` +
    `data-main placeholder="${esc(name)}" aria-label="${esc(name)}" ` +
    `autocomplete="off" spellcheck="false"></textarea>`;
  const composer = (key, name) =>
    `<div class="dk-cmp" data-k="c-${esc(key)}">${field(key, name)}` +
    `<button data-d="send" title="Send" aria-label="Send">` +
    `<svg viewBox="0 0 24 24"><path d="M12 19V6m-6 6 6-6 6 6"/></svg>` +
    `</button></div>`;
  const list = (a) => {
    const rank = { pending: 0, busy: 1 };
    return S()
      .ses.filter((s) => s.app === a)
      .sort((x, y) => (rank[x.st] ?? 2) - (rank[y.st] ?? 2));
  };
  /* The session a window shows. New ones take over only when none is open. */
  const shown = (w) => find(w.view) || list(w.app)[0];
  Desk.shown = shown;

  const asking = (s) =>
    s.st !== "pending"
      ? ""
      : `<div class="dk-ask" data-k="ask"><p>${esc(s.ask)}</p>
        <button class="dk-b" data-d="allow" data-id="${s.id}">Allow</button>
        <button class="dk-b g" data-d="deny" data-id="${s.id}">${no}</button>
        ${Desk.pressed === s.id ? '<span class="dk-key">Enter</span>' : ""}
        </div>`;

  /* ---------- Claude and GPT ---------- */
  function chat(w) {
    const view = String(w.view ?? "");
    const search = view.startsWith("find:") ? view.slice(5) : "";
    const s = search || /^(\?|new)$/.test(view) ? null : shown(w);
    const name = APPS[w.app][0];
    const rows = list(w.app)
      .map(
        (x) => `<button class="el ${s === x ? "on" : ""}" data-k="r-${x.id}"
        data-d="view" data-id="${x.id}">${esc(title(x))}</button>`,
      )
      .join("");
    let page;
    if (search) {
      const hits = S().ses.filter((x) => x.id === search);
      page = `<h2>Results for “${esc(search)}”</h2>${hits
        .map(
          (x) => `<p><span class="dk-wl" data-do="found" data-id="${x.id}">
          ${esc(title(x))}</span></p>`,
        )
        .join("")}`;
    } else if (view === "new") {
      page = '<h2 class="c">What are you working on?</h2>';
    } else if (!s) {
      page = `<h2 class="c">This chat can’t be found</h2>
        <p class="c d">The link may be old, or the chat was deleted.</p>`;
    } else {
      page =
        Desk.talk(s)
          .map((t) =>
            t.asked
              ? `<p class="d">${esc(t.asked)} ${t.yes ? "Allowed" : no}</p>`
              : `<p class="${t.me ? "me" : ""}">${esc(t.text)}</p>`,
          )
          .join("") +
        asking(s) +
        (s.st === "busy" ? '<p class="d" data-k="busy">Working…</p>' : "");
    }
    return `<div class="dk-cols"><nav class="dk-side">
      <button data-d="view" data-id="new">New chat</button>
      <h4>Recent</h4>${rows}</nav>
      <div class="dk-main"><div class="dk-page" data-k="p-${s?.id || view}"
      data-scroll>${page}</div>${
        s || view === "new"
          ? composer(s ? s.id : `new-${w.app}`, `Reply to ${name}`)
          : ""
      }</div></div>`;
  }

  /* ---------- Claude Code and Gemini CLI ---------- */
  const OUTPUT = {
    C109: `<p><span class="c">●</span> Update(NavBridgeModifier.cpp)<br>
      <span class="d">42</span> <span class="r">- Area = NavArea_Default;</span>
      <br><span class="d">42</span>
      <span class="g">+ Area = NavArea_Bridge;</span><br>
      <span class="d">43</span>
      <span class="g">+ Extent.Z = FMath::Max(Extent.Z, CellHeight);</span></p>
      <p><span class="c">●</span> Bash(BuildNavMesh -map HarborBridge)<br>
      <span class="d">└ 18 of 24 tiles built, 0 gaps so far</span></p>`,
    C112: `<p><span class="c">●</span> Write(focus_test.swift)<br>
      <span class="d">└ 38 lines</span></p><p>The test is ready. It has to run
      on the MacBook itself, because it needs a real window server.</p>`,
    C98: `<p>The engine update already fixed the stutter: 3 ms on first load,
      down from 410 ms. Dropping this one.</p>`,
    M3: `<p><span class="c">●</span> Clip 4 of 6<br><span class="d">└ Two
      players missed the ladder by the crane</span></p>`,
  };
  function terminal(w) {
    const s = shown(w);
    if (!s)
      return '<div class="dk-term"><p class="d">No session yet.</p></div>';
    const talk = Desk.talk(s);
    const [prompt, ...rest] = talk;
    const old = OUTPUT[s.id]
      ? OUTPUT[s.id]
      : rest.filter((t) => t.old).map((t) => `<p>${esc(t.text)}</p>`).join("");
    const since = rest
      .filter((t) => !t.old)
      .map((t) =>
        t.asked
          ? `<p class="d">└ ${esc(t.asked)} ${t.yes ? "Allowed" : no}</p>`
          : t.me
            ? `<p><span class="d">&gt;</span> ${esc(t.text)}</p>`
            : `<p><span class="c">●</span> ${esc(t.text)}</p>`,
      )
      .join("");
    const folder = (s.proj || "home").toLowerCase().replace(/ /g, "-");
    return `<div class="dk-term" style="--ac:${APPS[w.app][1]}"
      data-k="p-${s.id}" data-scroll>
      <p class="d">${esc(title(s))}<br>~/projects/${esc(folder)}</p>
      <p><span class="d">&gt;</span> ${esc(prompt?.text)}</p>${old}${since}
      ${asking(s)}${
        s.st === "busy"
          ? `<p class="c" data-k="busy">✳ Working…
            <span class="d">(esc to interrupt)</span></p>`
          : ""
      }<label class="dk-line" data-k="c-${s.id}"><span class="d">&gt;</span>
      ${field(s.id, "Write a prompt")}</label></div>`;
  }

  /* ---------- Slack ---------- */
  let rooms;
  const resetRooms = () =>
    (rooms = {
      "sky-harbor": [
        ["Mika", "09:41", "Is the bridge fix going in today? QA wants to " +
          "run the guard path again."],
        ["Tom", "09:44", "It’s waiting on the review summary."],
      ],
      builds: [["Build bot", "08:12", "HarborBridge passed in 14 minutes."]],
      "art-review": [
        ["Ines", "Yesterday", "New crane textures are up for review."],
      ],
      random: [["Tom", "Monday", "Who left the good beans in the kitchen?"]],
    });
  resetRooms();
  const FACES = { Mika: "#e7a15b", Tom: "#5b9be7", Ines: "#c56bb0",
    Claude: "#12a88b", You: "#4b5563" };
  const thanked = new Set();
  Desk.posted = () =>
    rooms["sky-harbor"].push(["Claude", time(), "Option B: a nav modifier on " +
      "the bridge. It closes every gap and the bake time stays flat."]);
  Desk.write = (room, text) => {
    rooms[room].push(["You", time(), text]);
    if (thanked.has(room) || room === "builds") return;
    thanked.add(room);
    const [who] = rooms[room][0];
    setTimeout(() => {
      rooms[room]?.push([who, time(), "Thanks, that helps."]);
      Desk.draw();
    }, 6000);
  };
  function slack(w) {
    const room = rooms[w.view] ? w.view : "sky-harbor";
    return `<div class="dk-cols"><nav class="dk-side"><h4>Channels</h4>${Object
      .keys(rooms)
      .map(
        (r) => `<button class="${r === room ? "on" : ""}" data-d="view"
        data-id="${r}"># ${r}</button>`,
      )
      .join("")}</nav><div class="dk-main">
      <div class="dk-msgs" data-k="p-${room}" data-scroll>${rooms[room]
        .map(
          ([who, when, text]) => `<div class="dk-msg">
          <i style="background:${FACES[who] || "#8a94a5"}"></i>
          <div><b>${who}</b> <small>${when}</small><br>${esc(text)}</div>
          </div>`,
        )
        .join("")}</div>${composer("#" + room, "Message #" + room)}</div>
      </div>`;
  }

  /* ---------- Perforce and the browser ---------- */
  function perforce(w) {
    const rows = [
      ["88123", "Bridge nav modifier", 3, "today"],
      ["88002", "Shelf: lighting test", 11, "3 weeks ago"],
      ["87990", "Shelf: door audio", 2, "5 weeks ago"],
    ];
    const files = {
      88123: ["Source/Nav/NavBridgeModifier.cpp",
        "Source/Nav/NavBridgeModifier.h", "Content/Maps/HarborBridge.umap"],
      88002: ["Content/Maps/HarborNight.umap", "and 10 more"],
      87990: ["Content/Audio/Door_Open.uasset",
        "Content/Audio/Door_Close.uasset"],
    };
    const n = String(w.view || "88123");
    if (!rows.some((r) => r[0] === n))
      rows.unshift([n, "Linked from the panel", 1, "today"]);
    return `<div class="dk-main"><table><tr><th>Changelist</th>
      <th>Description</th><th>Files</th><th>Changed</th></tr>${rows
        .map(
          (r) => `<tr class="${r[0] === n ? "on" : ""}" data-d="view"
          data-id="${esc(r[0])}">${r
            .map((c) => `<td>${esc(c)}</td>`)
            .join("")}</tr>`,
        )
        .join("")}</table><div class="dk-page wide"><b>${esc(n)}</b>
      <p>${(files[n] || ["Source/Nav/NavBridgeModifier.cpp"])
        .map((f) => "//harbor/main/" + f)
        .join("<br>")}</p></div></div>`;
  }
  const TICKETS = {
    "AI-412": ["Guards stop at the harbour bridge",
      "In progress. Assigned to you."],
    "AI-431": ["Bridge navigation, merged ticket",
      "Replaces AI-412 and AI-420, so both reports are tracked in one place."],
    "CORE-77": ["New save header with a version field",
      "In progress. Assigned to you."],
  };
  function browser(w) {
    const t = w.view && w.view !== "board" ? w.view : "";
    const [name, text] = TICKETS[t] || ["Linked from the panel", "Open."];
    return `<div class="dk-main"><div class="dk-url">
      <button data-d="view" data-id="board" ${t ? "" : "disabled"}
        title="Back to the board" aria-label="Back to the board">
        <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
      <span class="el">tickets.example/${esc(t || "board")}</span></div>
      <div class="dk-page">${
        t
          ? `<p class="d">${esc(t)}</p><h2>${name}</h2><p>${text}</p>`
          : `<h2>Board</h2>${Object.keys(TICKETS)
              .map(
                (k) => `<button class="dk-row" data-d="view" data-id="${k}">
                <b>${k}</b> ${TICKETS[k][0]}</button>`,
              )
              .join("")}`
      }</div></div>`;
  }

  /* ---------- Unreal ---------- */
  const ACTORS = {
    HarborBridge: ["Type: Static mesh", "Length: 184 m"],
    NavBridgeModifier: ["Area class: Bridge", "Cell height: 10"],
    NavMeshBounds: ["Type: Volume", "Tiles: 24"],
    Dock_East: ["Type: Static mesh", "Length: 62 m"],
    Crane_02: ["Type: Static mesh", "Height: 41 m"],
    GuardPath_A: ["Type: Spline", "Points: 9"],
    SunLight: ["Type: Light", "Angle: 12°"],
  };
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
  function unreal(w) {
    const pick = ACTORS[w.view] ? w.view : "NavBridgeModifier";
    return `<div class="dk-cols"><div class="dk-view">
      <span>Perspective, navigation shown</span>${SCENE}</div>
      <aside class="dk-side r"><h4>Outliner</h4>${Object.keys(ACTORS)
        .map(
          (a) => `<button class="el ${a === pick ? "on" : ""}" data-d="view"
          data-id="${a}">${a}</button>`,
        )
        .join("")}<h4>${pick}</h4>${ACTORS[pick]
        .map((t) => `<div>${t}</div>`)
        .join("")}</aside></div>`;
  }

  /* ---------- Obsidian ---------- */
  function obsidian(w) {
    const { notes, tasks, br = {}, set } = S();
    const n = w.view || "Panel requirements";
    const gone = !(n in notes) || (br.note && n === "Nav mesh gaps");
    const t = tasks.find((x) => x.note === n && !x.del);
    const tools = set?.harness;
    const props = !t
      ? ""
      : `<div class="dk-props"><span>project</span><span>${esc(t.proj)}</span>
        <span>tags</span>
        <span>${esc((t.attrs || []).join(", ")) || "none"}</span>
        <span>tickets</span><span>${
          esc(
            (t.tk || [])
              .map((k) => (t.rep[k] ? `${t.rep[k]} (was ${k})` : k))
              .join(", "),
          ) || "none"
        }</span><span>sessions</span><span>${
          S()
            .ses.filter(
              (s) => s.task === t.id && (!tools || tools.includes(s.app)),
            )
            .map((s) => link(s.id))
            .join("<br>") || "none"
        }</span></div>`;
    const from = Object.keys(notes).filter(
      (k) => k !== n && notes[k].includes(`[[${n}]]`),
    );
    const names = Object.keys(notes);
    return `<div class="dk-cols"><nav class="dk-side"><h4>Vault</h4>${names
      .map(
        (k) => `<button class="el ${k === n ? "on" : ""}" data-do="note"
        data-id="${esc(k)}">${esc(k)}</button>`,
      )
      .join("")}</nav><div class="dk-main"><div class="dk-page note"
      data-k="p-${esc(n)}" data-scroll><h1>${esc(n)}</h1>${
        gone
          ? `<p class="d">There is no note with this name yet.</p>
            <button class="dk-b" data-d="create" data-id="${esc(n)}">Create it
            </button>`
          : `${props}<div class="dk-note" contenteditable="true" data-main
            spellcheck="false" role="textbox" aria-multiline="true"
            aria-label="${esc(n)}" data-k="note-${esc(n)}"
            data-note="${esc(n)}">${noteLines(notes[n])}</div>${
              from.length
                ? `<h3>Linked from</h3><p>${from.map(link).join(", ")}</p>`
                : ""
            }`
      }</div></div></div>`;
  }

  function permissions() {
    const on = !S().br?.access;
    return `<div class="dk-page wide"><h2>Accessibility</h2>
      <p class="d">Allow the apps below to control your computer.</p>
      <div class="dk-allow">${Desk.icon("settings", 28)}<span>A SIP</span>
      <button role="switch" aria-checked="${on}" aria-label="Allow A SIP"
        data-do="grant"><i></i></button></div></div>`;
  }

  const INSIDE = { claude: chat, gpt: chat, code: terminal, gemini: terminal,
    unreal, p4: perforce, slack, obsidian, browser, perm: permissions };
  Desk.inside = (w) => INSIDE[w.app]?.(w);
  Desk.resetApps = () => {
    resetRooms();
    thanked.clear();
  };

  /* ---------- writing in a note -------------------------------------------
     Every line of the note is one <div>, and its text is exactly the text of
     the note. Marks such as ## are hidden until the cursor is in that line,
     like in Obsidian. */
  const lineKind = (t) =>
    t.startsWith("## ") ? "h" : t.startsWith("- ") ? "li" : "";
  function lineHTML(text) {
    const kind = lineKind(text);
    const mark = kind === "h" ? "## " : kind ? "- " : "";
    const body = esc(text.slice(mark.length)).replace(
      /\[\[(.+?)\]\]/g,
      (_, n) => {
        const name = n.replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c));
        const s = find(name);
        const no = s || name in S().notes ? "" : " no";
        return (
          `<span class="mk">[[</span><span class="dk-wl${no}" ` +
          `data-do="${s ? "jump" : "note"}" data-id="${n}">${n}</span>` +
          `<span class="mk">]]</span>`
        );
      },
    );
    return (mark && `<span class="mk">${mark}</span>`) + body || "<br>";
  }
  const noteLines = (text) =>
    text
      .split("\n")
      .map((l) => `<div class="ln ${lineKind(l)}">${lineHTML(l)}</div>`)
      .join("");
  const textOf = (note) =>
    [...note.childNodes].map((n) => n.textContent).join("\n");
  Desk.noteText = textOf;

  /* Where the cursor is: which line, and how many letters into it. */
  function cursor(note) {
    const sel = getSelection();
    if (!sel.rangeCount || !note.contains(sel.focusNode)) return null;
    let at = sel.focusNode;
    if (at === note)
      return { line: Math.min(sel.focusOffset, note.children.length - 1),
        col: 0 };
    while (at.parentNode !== note) at = at.parentNode;
    const range = document.createRange();
    range.selectNodeContents(at);
    range.setEnd(sel.focusNode, sel.focusOffset);
    return { line: [...note.childNodes].indexOf(at),
      col: range.toString().length };
  }
  function moveCursor(note, { line, col }) {
    const el = note.childNodes[Math.min(line, note.childNodes.length - 1)];
    if (!el) return;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node = el;
    let left = col;
    while (walk.nextNode()) {
      node = walk.currentNode;
      if (left <= node.length) break;
      left -= node.length;
    }
    const inText = node.nodeType === 3;
    getSelection().collapse(node, inText ? Math.min(left, node.length) : 0);
  }
  Desk.cursor = cursor;
  Desk.moveCursor = moveCursor;

  /* After typing: keep one <div> for each line, and redraw a line only when
     its marks changed, so that typing itself is left to the browser. */
  Desk.tidy = (note) => {
    const broken = [...note.childNodes].some(
      (n) =>
        n.nodeName !== "DIV" ||
        n.querySelector("div") ||
        (n.textContent && n.querySelector("br")) ||
        n.textContent.includes("\n"),
    );
    if (broken || !note.firstChild) {
      const at = cursor(note);
      note.innerHTML = noteLines(note.innerText.replace(/\n$/, ""));
      if (at) moveCursor(note, at);
    }
    for (const el of note.children) {
      const text = el.textContent;
      const kind = lineKind(text);
      const on = el.classList.contains("on");
      el.className = `ln ${kind}${on ? " on" : ""}`;
      const want = lineHTML(text);
      const plain = document.createElement("div");
      plain.innerHTML = want;
      if (el.innerHTML === plain.innerHTML) continue;
      const at = cursor(note);
      el.innerHTML = want;
      if (at && note.childNodes[at.line] === el) moveCursor(note, at);
    }
    return textOf(note);
  };
  /* Show the marks in the line the cursor is in. */
  Desk.activeLine = (note) => {
    const at = document.activeElement === note ? cursor(note) : null;
    [...note.children].forEach((el, i) =>
      el.classList.toggle("on", !!at && at.line === i),
    );
  };
})();
