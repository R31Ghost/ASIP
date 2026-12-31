/* Claude Code and Gemini CLI. */
"use strict";
{
  const { esc } = Kit;
  const { no, title, field, asking } = Desk.parts;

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
  const said = (t) =>
    t.asked
      ? `<p class="d">└ ${esc(t.asked)} ${t.yes ? "Allowed" : no}</p>`
      : t.me
        ? `<p><span class="d">&gt;</span> ${esc(t.text)}</p>`
        : `<p><span class="c">●</span> ${esc(t.text)}</p>`;

  function inside(w) {
    const s = Desk.shown(w);
    if (!s)
      return '<div class="dk-term"><p class="d">No session yet.</p></div>';
    const [prompt, ...rest] = Desk.talk(s);
    const old =
      OUTPUT[s.id] ||
      rest.filter((t) => t.old).map((t) => `<p>${esc(t.text)}</p>`).join("");
    const since = rest.filter((t) => !t.old).map(said).join("");
    const folder = (s.proj || "home").toLowerCase().replace(/ /g, "-");
    return `<div class="dk-term" style="--ac:${Desk.apps[w.app].colours[0]}"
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
  Desk.apps.code = {
    name: "Claude Code", colours: ["#ee9a7a", "#ad4c2b"], inside, term: true,
    opens: [0.4, 0.35, 0.52, 0.54],
    drawing: '<path d="m6 8 4 4-4 4M13 16h5"/>',
  };
  Desk.apps.gemini = {
    name: "Gemini CLI", colours: ["#f5a6ca", "#a8437b"], inside, term: true,
    opens: [0.34, 0.32, 0.48, 0.52],
    drawing: '<path d="M12 4c.6 5 3 7.4 8 8-5 .6-7.4 3-8 8-.6-5-3-7.4-8-8 ' +
      '5-.6 7.4-3 8-8z"/>',
  };
}
