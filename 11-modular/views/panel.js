/* Move the same request between the screen and the strip. */
"use strict";
Modular.panel = ({ onClose }) => {
  const { $, motion } = Kit;
  const bar = $("#bar");
  const request = $("#ask");
  $("#fold").onclick = () => {
    onClose();
    $("#line").focus({ preventScroll: true });
  };
  return {
    show() {
      bar.hidden = false;
      bar.scrollTop = 0;
      $("#message").append(request);
      if (motion.may("panel"))
        bar.animate(
          [
            { opacity: 0, transform: "translateY(-12px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: motion.beat * 0.5, easing: "ease-out" },
        );
    },
    hide() {
      $("#top").after(request);
      bar.hidden = true;
    },
  };
};
