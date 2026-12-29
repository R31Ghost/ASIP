/* One dialog for everything that needs more room: a title, a way back, and
   whatever HTML it is given. A click beside it closes it. */
"use strict";
Kit.views.sheet = (dialog, { title, body, back, close }) => {
  const changed = Kit.changes();
  close.onclick = () => dialog.close();
  dialog.onclose = () => changed(false);
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside =
      e.clientX >= r.left && e.clientX <= r.right &&
      e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) dialog.close();
  };
  return {
    changed,
    get open() { return dialog.open; },
    close: () => dialog.close(),
    show(name, html, goBack) {
      title.textContent = name;
      body.innerHTML = html;
      body.scrollTop = 0;
      back.hidden = !goBack;
      back.onclick = goBack || null;
      changed(true);
      if (!dialog.open) dialog.showModal();
      close.focus();
    },
  };
};
