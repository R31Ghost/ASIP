/* Draws HTML into an element and touches only what is different. When the
   HTML is the same as last time, it does nothing at all. */
"use strict";
{
  const last = new WeakMap();
  const usual = {
    childrenOnly: true,
    getNodeKey: (n) => n.id || n.dataset?.k,
    onBeforeElUpdated: (a, b) => !a.isEqualNode(b),
  };
  Kit.$ = (selector) => document.querySelector(selector);
  Kit.drawn = (node, html) => last.get(node) === html;
  /* Someone wrote in it, so what is there isn't what was drawn any more. */
  Kit.forget = (node) => last.delete(node);
  Kit.draw = (node, html, options = usual) => {
    if (Kit.drawn(node, html)) return false;
    last.set(node, html);
    morphdom(node, `<div>${html}</div>`, options);
    return true;
  };
}
