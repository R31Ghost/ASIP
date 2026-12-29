/* The one thing that asks for attention: a line of text and a button, built
   out of the focus by a waveform. */
"use strict";
Signal.alert = ({ from, trace }) => {
  const box = Kit.$("#ask");
  const text = Kit.$("#question");
  const button = Kit.$("#ok");
  const { beat, may } = Kit.motion;
  let last = "";
  const wave = (back) =>
    trace.play({
      from, back, ms: beat * 1.5,
      ink: box.classList.contains("err") ? "#ff548b" : "#ff6427",
    });
  return {
    /* `alert` is { key, broken, text, button, look(), act() } or nothing. */
    draw(alert) {
      const key = alert?.key || "";
      if (key === last) return;
      last = key;
      box.hidden = !alert;
      if (!alert) return wave(true);
      box.classList.toggle("err", !!alert.broken);
      text.textContent = alert.text;
      text.onclick = alert.look;
      button.textContent = alert.button;
      button.onclick = alert.act;
      wave(false);
      if (may("trace"))
        box.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: beat * 0.5, delay: beat, fill: "backwards",
        });
    },
  };
};
