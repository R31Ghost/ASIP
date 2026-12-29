/* The wallpaper, drawn for the exact screen, so it is always sharp.
   It is drawn once, and again only when the size changes. */
"use strict";
const Desk = {};

Desk.paint = (canvas) => {
  const ratio = Math.min(3, devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const c = canvas.getContext("2d");
  c.scale(ratio, ratio);

  const sky = c.createLinearGradient(0, 0, w * 0.75, h);
  sky.addColorStop(0, "#e6eaeb");
  sky.addColorStop(0.5, "#d3d9db");
  sky.addColorStop(1, "#bcc4c7");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // A ball made of dots, lit from the top left.
  const size = Math.max(w, h * 1.5);
  const x0 = w * 0.7;
  const y0 = h * 0.8;
  const r = size * 0.37;
  const gap = Math.max(5, size / 190);
  const row = gap * 0.866;
  const last = Math.ceil(r / row);
  for (let j = -last; j <= last; j++) {
    const y = j * row;
    for (let x = -r + (j & 1 ? gap / 2 : 0); x <= r; x += gap) {
      const far = (x * x + y * y) / (r * r);
      if (far >= 1) continue;
      const z = Math.sqrt(1 - far);
      const light = (-0.5 * x - 0.62 * y) / r + 0.6 * z;
      const dark = Math.min(1, Math.max(0, 0.72 - 0.78 * light));
      const dot = gap * 0.54 * Math.pow(dark, 0.7);
      if (dot < 0.25) continue;
      c.fillStyle = `rgba(${104 - 40 * dark},${118 - 40 * dark},${
        125 - 38 * dark
      },${0.25 + 0.5 * dark})`;
      c.beginPath();
      c.arc(x0 + x, y0 + y, dot, 0, 7);
      c.fill();
    }
  }
};
