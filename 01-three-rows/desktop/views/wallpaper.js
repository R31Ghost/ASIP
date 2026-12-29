/* The wallpaper, drawn for the exact screen, so it is always sharp.

   It is drawn on a canvas nobody sees, and only the finished picture is put
   on the page. A canvas you can still draw on is handed to the graphics chip
   again with every frame, even when nothing on it changed. */
"use strict";
Desk.views.wallpaper = (canvas) => async () => {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(3, devicePixelRatio || 1);
  const sheet = document.createElement("canvas");
  sheet.width = Math.round(w * ratio);
  sheet.height = Math.round(h * ratio);
  const c = sheet.getContext("2d");
  c.scale(ratio, ratio);
  Desk.views.wallpaper.draw(c, w, h);
  const picture = await createImageBitmap(sheet);
  canvas.width = picture.width;
  canvas.height = picture.height;
  canvas.getContext("bitmaprenderer").transferFromImageBitmap(picture);
};
Desk.views.wallpaper.draw = (c, w, h) => {
  const sky = c.createLinearGradient(0, 0, w * 0.75, h);
  sky.addColorStop(0, "#e6eaeb");
  sky.addColorStop(0.5, "#d3d9db");
  sky.addColorStop(1, "#bcc4c7");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // A ball made of dots, lit from the top left. Half of it is off the screen,
  // and those dots are left out.
  const size = Math.max(w, h * 1.5);
  const x0 = w * 0.7;
  const y0 = h * 0.8;
  const r = size * 0.37;
  const gap = Math.max(5, size / 190);
  const row = gap * 0.866;
  const last = Math.ceil(r / row);
  for (let j = -last; j <= last; j++) {
    const y = j * row;
    if (y0 + y < -gap || y0 + y > h + gap) continue;
    for (let x = -r + (j & 1 ? gap / 2 : 0); x <= r; x += gap) {
      if (x0 + x < -gap || x0 + x > w + gap) continue;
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
