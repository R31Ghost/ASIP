/* The keyboard goes where you are. Text fields keep what you wrote, Enter
   sends it, and a note is saved while you type. */
"use strict";
Desk.views.writing = (root, windows, view) => {
  const { drafts } = windows;
  const winOf = (el) => windows.all().find((w) => view.of(w).el.contains(el));
  const noteOf = (el) => el?.closest?.("[data-note]");
  // On a phone, taking the keyboard would open it every time.
  const touch = matchMedia("(hover: none)");

  function focus(w = windows.front()) {
    const active = document.activeElement;
    if (!w || w.min) {
      if (root.contains(active)) active.blur();
      return;
    }
    if (touch.matches) return;
    const { body } = view.of(w);
    const field =
      (w.field && body.querySelector(`[data-k="${CSS.escape(w.field)}"]`)) ||
      body.querySelector("[data-main]");
    if (!field) return active?.blur?.();
    if (active === field) return;
    field.focus({ preventScroll: true });
    if (field.dataset.note) {
      Desk.note.moveCursor(field, w.cursor || { line: 0, col: 0 });
      Desk.note.activeLine(field);
    }
  }
  function send(w) {
    const f = view.of(w).body.querySelector("textarea[data-draft]");
    const text = f?.value.trim();
    if (!text) return f?.focus();
    const key = f.dataset.draft;
    f.value = drafts[key] = "";
    view.grow([f]);
    Desk.said(w, key, text);
    Desk.draw();
    focus(w);
  }
  function written(f) {
    const text = Desk.note.tidy(f);
    const name = f.dataset.note;
    const { notes } = Desk.S();
    if (notes[name] === text) return;
    notes[name] = text;
    const w = winOf(f);
    if (w) Kit.forget(view.of(w).body);
    Desk.host.noted?.(name);
    if (w) w.cursor = Desk.note.cursor(f) || w.cursor;
    Desk.note.activeLine(f);
  }

  // A click on empty space in a window puts the cursor in its field.
  root.addEventListener("click", (e) => {
    if (!e.target.closest(".dk-body")) return;
    const w = winOf(e.target);
    if (!w) return;
    const busy = "button,a,input,textarea,select,[data-do],[data-note]";
    if (e.target.closest(busy)) return;
    if (getSelection().isCollapsed) focus(w);
  });
  root.addEventListener("focusin", (e) => {
    const w = e.target.dataset.k && winOf(e.target);
    if (w) w.field = e.target.dataset.k;
  });
  root.addEventListener("focusout", (e) => {
    if (noteOf(e.target))
      setTimeout(
        () => e.target.isConnected && Desk.note.activeLine(e.target),
      );
  });
  root.addEventListener("input", (e) => {
    const f = e.target;
    if (f.dataset.draft) {
      drafts[f.dataset.draft] = f.value;
      view.grow([f]);
    }
    if (noteOf(f) && !e.isComposing) written(f);
  });
  // Japanese and Chinese are composed first, so wait until that is done.
  root.addEventListener("compositionend", (e) => {
    if (noteOf(e.target)) written(noteOf(e.target));
  });
  root.addEventListener("keydown", (e) => {
    // 229: Safari still reports the Enter that ends Japanese input.
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key !== "Enter" || e.shiftKey) return;
    if (!e.target.dataset.draft) return;
    e.preventDefault();
    send(winOf(e.target));
  });
  root.addEventListener("paste", (e) => {
    if (!noteOf(e.target)) return;
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
  });
  document.addEventListener("selectionchange", () => {
    const f = document.activeElement;
    if (!noteOf(f) || !root.contains(f)) return;
    const at = Desk.note.cursor(f);
    const w = winOf(f);
    if (at && w) w.cursor = at;
    Desk.note.activeLine(f);
  });
  return { focus, send };
};
