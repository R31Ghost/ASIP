/* Print one still trace on the glass. No animation loop at rest. */
"use strict";
Modular.scope = async (screen) => {
  const canvas = document.createElement("canvas");
  canvas.width = screen.width;
  canvas.height = screen.height;
  const { width, height } = canvas;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  const w = width / 2,
    h = height / 2;
  const phase = 0.65,
    depth = 0.94;
  const mid = h / 2;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < w; x += (w - 2) / 20) {
    ctx.moveTo(x, 3);
    ctx.lineTo(x, h - 3);
  }
  for (let y = mid; y > 0; y -= 21) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.moveTo(0, h - y);
    ctx.lineTo(w, h - y);
  }
  ctx.strokeStyle = "#b9c1ae18";
  ctx.stroke();
  ctx.fillStyle = "#a2a89d70";
  for (let i = 0; i <= 100; i++) {
    const size = i % 5 ? 2 : 6;
    ctx.fillRect(1 + (i * (w - 2)) / 100, mid - size / 2, 1, size);
  }

  ctx.globalCompositeOperation = "lighter";
  const t = phase;
  for (let j = 0; j < 28; j++) {
    const k = j / 27;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 1.5) {
      const u = x / w;
      const a = 21 * u - 2.8 * k + 0.55 * Math.sin(t + u * 5);
      const envelope = Math.sin(Math.PI * u) ** 0.7;
      const carrier =
        Math.sin(a) * 0.56 +
        Math.sin(1.86 * a + 1.5 * k - t) * 0.23 +
        Math.sin(7 * u + 4 * k + t * 0.7) * 0.26;
      const ripple = Math.sin(u * 52 + t * 2 + k * 6) * 0.085;
      ctx.lineTo(x, mid + mid * envelope * (carrier + ripple) * depth);
    }
    ctx.strokeStyle = j % 9 === 0 ? "#ff5b14" : "#e13605b0";
    ctx.lineWidth = j % 9 === 0 ? 1.35 : 0.8;
    ctx.stroke();
  }
  // As on the desktop, only the final bitmap goes to the compositor.
  const image = await createImageBitmap(canvas);
  screen.getContext("bitmaprenderer").transferFromImageBitmap(image);
};
