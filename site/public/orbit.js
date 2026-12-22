const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const motion = document.getElementById("motion");
let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let t = 0,
  dx = 0,
  dy = 0,
  x = 0,
  y = 0,
  last = 0,
  frame;
let visible = true;
function draw(now = 0) {
  if (running && visible) frame = requestAnimationFrame(draw);
  if (now && now - last < 32) return;
  if (now && last) t += Math.min(64, now - last) / 1000;
  last = now;
  x += (dx - x) * 0.06;
  y += (dy - y) * 0.06;
  const w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const s = Math.min(w / 660, h / 430);
  ctx.save();
  ctx.translate(w * 0.5, h * 0.53);
  ctx.scale(s, s);
  ctx.rotate(-0.26);
  // Project successive rings along a bending path. A bright band travels inward.
  for (let i = 0; i < 84; i++) {
    const q = i / 84,
      a = q * 4.7 - t * 0.24,
      r = 29 + 188 * q * q;
    const cx = -68 + 105 * q + 38 * Math.sin(q * 4 + t * 0.34) * (1 - q * 0.6) + x * (1 - q) * 54;
    const cy = 5 + 21 * Math.sin(q * 5 + t * 0.54) * (1 - q * 0.6) + y * (1 - q) * 42;
    const pulse = Math.pow(Math.max(0, Math.cos(11 * q + t * 2)), 12);
    const hue = Math.round(231 - 47 * q + 6 * Math.cos(a));
    ctx.fillStyle =
      "hsl(" +
      hue +
      " 96% " +
      (49 - pulse * 9) +
      "% / " +
      (0.21 + 0.68 * Math.sin(Math.PI * q) ** 0.45) +
      ")";
    ctx.beginPath();
    for (let j = 0; j < 128; j++) {
      const u = (j * Math.PI) / 64 + a * 0.25;
      const radius = r * (1 + 0.085 * Math.sin(3 * u + a));
      const px = cx + Math.cos(u) * radius * 1.27;
      const py = cy + Math.sin(u) * radius * 0.76;
      const size = (0.57 + q * 0.98) * (1 + 0.68 * pulse) * (0.78 + 0.27 * Math.cos(u * 3 - a));
      ctx.moveTo(px + size, py);
      ctx.arc(px, py, size, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.restore();
}
new ResizeObserver(() => {
  const scale = Math.min(2, devicePixelRatio);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  cancelAnimationFrame(frame);
  draw();
}).observe(canvas);
canvas.onpointermove = (e) => {
  dx = e.offsetX / canvas.clientWidth - 0.5;
  dy = e.offsetY / canvas.clientHeight - 0.5;
};
canvas.onpointerleave = () => {
  dx = dy = 0;
};
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  cancelAnimationFrame(frame);
  draw();
}).observe(canvas);
function playback() {
  motion.textContent = running ? "Ⅱ" : "▶";
  motion.title = running ? "Pause animation" : "Play animation";
  motion.setAttribute("aria-label", motion.title);
  cancelAnimationFrame(frame);
  draw();
}
motion.onclick = () => {
  running = !running;
  playback();
};
playback();
