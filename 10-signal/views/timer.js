/* The focus timer: a dial, the time, and three buttons. */
"use strict";
Signal.timer = ({ onStart, onPause, onReset }) => {
  const { $, two } = Kit;
  const dial = Kit.views.dial($("#clock svg"));
  const time = $("time");
  const start = $("#start");
  const pause = $("#pause");
  start.onclick = onStart;
  pause.onclick = onPause;
  $("#reset").onclick = onReset;
  return {
    draw({ seconds, running, left }) {
      time.textContent =
        two(Math.floor(seconds / 60)) + ":" + two(seconds % 60);
      start.disabled = running;
      pause.disabled = !running;
      dial(left);
    },
  };
};
