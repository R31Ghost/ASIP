"use strict";
Modular.timer = ({ onStart, onPause, onReset, onMinutes }) => {
  const { $, two } = Kit;
  const dial = $("#dial");
  const angle = (m) => m * 4.5 - 135;
  for (let m = 0; m <= 60; m++) {
    const a = angle(m),
      major = m % 5 === 0;
    const number = `<text text-anchor="middle" dominant-baseline="central"
 transform="rotate(${-a} 110 8)" x="110" y="8">${m}</text>`;
    $("#dial svg").insertAdjacentHTML(
      "beforeend",
      `
 <g transform="rotate(${a} 110 110)">
 <path d="M110 29v${major ? -10 : -5}"
 stroke="#363732" stroke-width="${major ? 2 : 1}"/>
 ${m % 10 === 0 ? number : ""}</g>`,
    );
  }
  const minutes = () => Number(dial.getAttribute("aria-valuenow"));
  dial.onpointerdown = (e) => {
    if (!e.isPrimary || e.button) return;
    dial.setPointerCapture(e.pointerId);
    const rect = dial.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2;
    const dy = e.clientY - rect.top - rect.height / 2;
    if (Math.hypot(dx, dy) > rect.width * 0.33)
      onMinutes(((Math.atan2(dx, -dy) * 180) / Math.PI + 135) / 4.5);
    const start = minutes();
    dial.onpointermove = (move) => {
      if (move.pointerId !== e.pointerId || !move.buttons) return;
      const delta =
        (e.clientY - move.clientY + move.clientX - e.clientX) / 3;
      if (Math.round(start + delta) !== minutes())
        onMinutes(start + delta);
    };
  };
  dial.onlostpointercapture = () => (dial.onpointermove = null);
  dial.onkeydown = (e) => {
    const jumps = {
      ArrowUp: 1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowLeft: -1,
      PageUp: 5,
      PageDown: -5,
      Home: -60,
      End: 60,
    };
    if (!Object.hasOwn(jumps, e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    onMinutes(minutes() + jumps[e.key]);
  };
  $("#start").onclick = onStart;
  $("#pause").onclick = onPause;
  $("#reset").onclick = onReset;
  return {
    draw({ seconds, minutes, running }) {
      $("time").textContent =
        two(Math.floor(seconds / 60)) + ":" + two(seconds % 60);
      dial.setAttribute("aria-valuenow", minutes);
      dial.setAttribute("aria-valuetext", minutes + " minutes");
      dial.style.setProperty("--angle", angle(minutes) + "deg");
      $("#start").hidden = running;
      $("#pause").hidden = !running;
    },
  };
};
