// The desktop print is static. Redraw it only when its size changes.
function surface(canvas) {
  const ratio = Math.min(2, devicePixelRatio);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  return { ctx, w, h };
}
function printWallpaper() {
  const { ctx, w, h } = surface($("#paper"));
  const { sin, cos, PI } = Math;
  ctx.strokeStyle = "#1f211f";
  for (let row = 0; row < 142; row++) {
    const t = row / 141;
    ctx.beginPath();
    ctx.lineWidth = 0.65 + 1.1 * Math.pow(sin(t * PI), 3);
    for (let x = 0; x <= w + 2; x += 2) {
      const u = x / w;
      const fold =
        sin(8 * u + 1.7 * t) * 0.21 + sin(17 * u + 4 * t) * 0.074;
      const warp = cos(4 * u - 1.5 * t) * 0.09;
      ctx.lineTo(x, h * (0.36 + t * 0.4 + fold + warp));
    }
    ctx.stroke();
  }
}
new ResizeObserver(printWallpaper).observe($("#paper"));

const beat = 60000 / 132;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motion = { trace: true, panel: true };
const moves = (key) => !reduced.matches && motion[key];

// One point travels from the focus and draws a packet of phase-shifted
// sine waves. The trace has no idle loop.
let frame;
function trace(reverse = false) {
  const canvas = $("#trace");
  cancelAnimationFrame(frame);
  canvas.hidden = !moves("trace");
  if (canvas.hidden) return;
  const { ctx, w, h } = surface(canvas);
  const start = performance.now();
  const ink = $("#ask").classList.contains("err") ? "#ff548b" : "#ff6427";
  const source = $("#line").getBoundingClientRect();
  const x0 =
    source.left + source.width / 2 - canvas.getBoundingClientRect().left;
  function draw(now) {
    let p = Math.min(1, (now - start) / (beat * 1.5));
    if (p === 1 || !moves("trace")) {
      canvas.hidden = true;
      return;
    }
    if (reverse) p = 1 - p;
    const mid = 10 + (h / 2 - 3) * p;
    const spread = Math.sin(Math.PI * p);
    const width = Math.min(1, p * 1.5) * w;
    const left = x0 * (1 - width / w);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.globalAlpha = Math.min(1, (1 - p) * 4);
    ctx.beginPath();
    ctx.arc(left + width * p, mid, 3, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalAlpha = spread * 0.66;
    for (let j = 0; j < 12; j++) {
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const u = i / 240;
        const env = Math.sin(Math.PI * u);
        const y = Math.sin(u * 26 - p * 9 + j * 0.26) * env * spread;
        ctx.lineTo(left + u * width, mid + y * 23);
      }
      ctx.stroke();
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}

// Make the open title grow from its exact position in the focus line.
function spreadTitle(reverse) {
  const title = $("#focus .current strong");
  if (!title) return;
  const from = $("#line").getBoundingClientRect();
  const to = title.getBoundingClientRect();
  const x = from.left - to.left;
  const y = from.top - to.top;
  const scale = from.height / to.height;
  const text = title.cloneNode(true);
  const style = getComputedStyle(title);
  Object.assign(text.style, {
    font: style.font,
    fontStretch: style.fontStretch,
    letterSpacing: style.letterSpacing,
    width: to.width + "px",
    left: to.left + "px",
    top: to.top + "px",
  });
  text.className = "flying";
  text.setAttribute("aria-hidden", "true");
  document.body.append(text);
  const flight = text.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(${scale})` },
      { transform: "none" },
    ],
    {
      duration: reverse ? beat * 0.75 : beat,
      direction: reverse ? "reverse" : "normal",
      easing: "ease-in-out",
    },
  );
  flight.onfinish = () => text.remove();
}

const bar = $("#bar");
let opened = false,
  leave,
  hover,
  away;
function openPanel() {
  clearTimeout(leave);
  if (opened || dialog.open) return;
  opened = true;
  bar.hidden = false;
  $("#line").setAttribute("aria-expanded", "true");
  $("#toggle").textContent = "Close panel";
  bar.scrollTop = 0;
  paintTimer();
  if (!moves("panel")) return;
  spreadTitle(false);
  const origin = "inset(0 42% 100% 32%)";
  bar.animate([{ clipPath: origin }, { clipPath: "inset(0)" }], {
    duration: beat,
    easing: "ease-out",
  });
  for (const part of bar.children) {
    part.animate(
      [
        { opacity: 0, transform: "translateY(-12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: beat },
    );
  }
}
function fold() {
  clearTimeout(hover);
  clearTimeout(away);
  if (!opened) return;
  opened = false;
  $("#line").setAttribute("aria-expanded", "false");
  $("#toggle").textContent = "Open panel";
  if (!moves("panel")) {
    bar.hidden = true;
    return;
  }
  spreadTitle(true);
  const anim = bar.animate(
    [{ clipPath: "inset(0)" }, { clipPath: "inset(0 42% 100% 32%)" }],
    { duration: beat * 0.75 },
  );
  anim.onfinish = () => {
    if (!opened) bar.hidden = true;
  };
}
function scheduleFold() {
  clearTimeout(leave);
  leave = setTimeout(() => {
    if (!dialog.open) fold();
  }, 380);
}
$("#line").onpointerenter = (e) => {
  if (e.pointerType === "mouse") hover = setTimeout(openPanel, 140);
};
$("#line").onpointerleave = () => clearTimeout(hover);
$("#line").onclick = openPanel;
$("#sip").onpointerenter = () => clearTimeout(leave);
$("#sip").onpointerleave = (e) => {
  if (e.pointerType === "mouse") scheduleFold();
};
$("#fold").onclick = fold;
$("#toggle").onclick = () => (opened ? fold() : openPanel());
document.addEventListener("pointerdown", (e) => {
  clearTimeout(away);
  if (dialog.open) return;
  if (!e.target.closest("#sip,#toggle")) fold();
  else if (e.pointerType !== "mouse") away = setTimeout(fold, 9000);
});
