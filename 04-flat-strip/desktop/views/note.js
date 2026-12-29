/* Writing in a note. Every line of the note is one <div>, and its text is
   exactly the text of the note. Marks such as ## are hidden until the cursor
   is in that line, like in Obsidian. */
"use strict";
Desk.views.note = () => {
  const { esc } = Kit;
  const kindOf = (t) =>
    t.startsWith("## ") ? "h" : t.startsWith("- ") ? "li" : "";

  function line(text) {
    const kind = kindOf(text);
    const mark = kind === "h" ? "## " : kind ? "- " : "";
    const body = esc(text.slice(mark.length)).replace(
      /\[\[(.+?)\]\]/g,
      (_, n) => {
        const name = n.replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c));
        const s = Desk.find(name);
        const no = s || name in Desk.S().notes ? "" : " no";
        return (
          `<span class="mk">[[</span><span class="dk-wl${no}" ` +
          `data-do="${s ? "jump" : "note"}" data-id="${n}">${n}</span>` +
          `<span class="mk">]]</span>`
        );
      },
    );
    return (mark && `<span class="mk">${mark}</span>`) + body || "<br>";
  }
  const html = (text) =>
    text
      .split("\n")
      .map((l) => `<div class="ln ${kindOf(l)}">${line(l)}</div>`)
      .join("");
  const text = (note) =>
    [...note.childNodes].map((n) => n.textContent).join("\n");

  /* Where the cursor is: which line, and how many letters into it. */
  function cursor(note) {
    const sel = getSelection();
    if (!sel.rangeCount || !note.contains(sel.focusNode)) return null;
    let at = sel.focusNode;
    if (at === note)
      return {
        line: Math.min(sel.focusOffset, note.children.length - 1), col: 0,
      };
    while (at.parentNode !== note) at = at.parentNode;
    const range = document.createRange();
    range.selectNodeContents(at);
    range.setEnd(sel.focusNode, sel.focusOffset);
    return {
      line: [...note.childNodes].indexOf(at), col: range.toString().length,
    };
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

  /* After typing: keep one <div> for each line, and redraw a line only when
     its marks changed, so that typing itself is left to the browser. A line
     that is as it was the last time isn't looked at again. */
  const seen = new WeakMap();
  const plain = document.createElement("div");
  function tidy(note) {
    const broken = [...note.childNodes].some(
      (n) =>
        n.nodeName !== "DIV" ||
        n.querySelector("div") ||
        (n.textContent && n.querySelector("br")) ||
        n.textContent.includes("\n"),
    );
    if (broken || !note.firstChild) {
      const at = cursor(note);
      note.innerHTML = html(note.innerText.replace(/\n$/, ""));
      if (at) moveCursor(note, at);
    }
    for (const el of note.children) {
      const own = el.textContent;
      const want = line(own);
      const was = seen.get(el);
      if (was && was.want === want && was.html === el.innerHTML) continue;
      const on = el.classList.contains("on") ? " on" : "";
      const name = `ln ${kindOf(own)}${on}`;
      if (el.className !== name) el.className = name;
      plain.innerHTML = want;
      if (el.innerHTML !== plain.innerHTML) {
        const at = cursor(note);
        el.innerHTML = want;
        if (at && note.childNodes[at.line] === el) moveCursor(note, at);
      }
      seen.set(el, { want, html: el.innerHTML });
    }
    return text(note);
  }
  /* Show the marks in the line the cursor is in. */
  function activeLine(note) {
    const at = document.activeElement === note ? cursor(note) : null;
    [...note.children].forEach((el, i) => {
      const on = !!at && at.line === i;
      if (el.classList.contains("on") !== on) el.classList.toggle("on", on);
    });
  }
  return { html, text, cursor, moveCursor, tidy, activeLine };
};
