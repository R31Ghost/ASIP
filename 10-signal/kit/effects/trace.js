/* A point travels from `x` and draws a packet of phase-shifted waves, then
   is gone. Backwards, the waves go back into the point. No idle loop. */
"use strict";
Kit.effects.trace = (canvas, { waves = 12, steps = 240, high = 23 } = {}) => {
  /* The shape of the waves never changes, only how far they have run. So the
     slow part, 2,892 sines, is worked out once and not on every frame. */
  const across = Float32Array.from({ length: steps + 1 }, (_, i) => i / steps);
  const shapes = Array.from({ length: waves }, (_, j) => {
    const at = (u) => u * 26 + j * 0.26;
    const size = (u) => Math.sin(Math.PI * u) * high;
    return [
      across.map((u) => Math.sin(at(u)) * size(u)),
      across.map((u) => Math.cos(at(u)) * size(u)),
    ];
  });
  const ctx = canvas.getContext("2d");
  let frame = 0;
  let w = 0;
  let h = 0;

  /* The picture behind the canvas is only made anew when its size is. */
  function fit() {
    const ratio = Math.min(2, devicePixelRatio);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const [wide, tall] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== wide) canvas.width = wide;
    if (canvas.height !== tall) canvas.height = tall;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function draw(p, x, ink) {
    const middle = 10 + (h / 2 - 3) * p;
    const spread = Math.sin(Math.PI * p);
    const width = Math.min(1, p * 1.5) * w;
    const left = x * (1 - width / w);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.globalAlpha = Math.min(1, (1 - p) * 4);
    ctx.beginPath();
    ctx.arc(left + width * p, middle, 3, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalAlpha = spread * 0.66;
    // sin(a - b) = sin(a) cos(b) - cos(a) sin(b)
    const cos = Math.cos(p * 9) * spread;
    const sin = Math.sin(p * 9) * spread;
    for (const [a, b] of shapes) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++)
        ctx.lineTo(left + across[i] * width, middle + a[i] * cos - b[i] * sin);
      ctx.stroke();
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    canvas.hidden = true;
  }
  return {
    stop,
    /* `from` is the element the point comes out of. */
    play({ from, ink, ms, back = false }) {
      if (!Kit.motion.may("trace")) return stop();
      cancelAnimationFrame(frame);
      canvas.hidden = false;
      fit();
      const source = from.getBoundingClientRect();
      const x = source.left + source.width / 2 -
        canvas.getBoundingClientRect().left;
      const start = performance.now();
      const next = (now) => {
        const p = Math.min(1, (now - start) / ms);
        if (p === 1 || !Kit.motion.may("trace")) return stop();
        draw(back ? 1 - p : p, x, ink);
        frame = requestAnimationFrame(next);
      };
      frame = requestAnimationFrame(next);
    },
  };
};
