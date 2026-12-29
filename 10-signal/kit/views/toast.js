/* A short message that goes away by itself. `into` says where it has to be to
   be seen, such as inside an open dialog. */
"use strict";
Kit.views.toast = (node, { ms = 2200, into = () => document.body } = {}) => {
  let timer;
  const clear = () => (node.textContent = "");
  return {
    clear,
    show(text) {
      const place = into();
      if (node.parentNode !== place) place.append(node);
      node.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(clear, ms);
    },
  };
};
