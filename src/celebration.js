// Canvas show: a rocket lifts off and bursts into the year, followed by
// fireworks, confetti and balloons. Times are in seconds, distances in CSS pixels.

const LIFTOFF = 0.9;
const BURST = 2.8;
const LAST_FIREWORK = 9.5;
const END = 12;
const GRAVITY = 130;
const COLORS = ['#ff8a3d', '#ffd166', '#ff5d8f', '#6ee7ff', '#8affc1', '#b79bff', '#ffffff'];

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Points that spell the text, relative to its centre.
function textPoints(text, width) {
  const c = document.createElement('canvas');
  const size = Math.round(width / 2.4);
  c.width = Math.ceil(width);
  c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `800 ${size}px Inter, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, size / 2, width);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  const step = Math.max(4, Math.round(width / 95));
  const points = [];
  for (let y = 0; y < c.height; y += step) {
    for (let x = 0; x < c.width; x += step) {
      if (data[(y * c.width + x) * 4 + 3] > 128) {
        points.push({ x: x - c.width / 2, y: y - c.height / 2, r: step * 0.36 });
      }
    }
  }
  return points;
}

// Starts the show and returns a function that stops it.
export function startCelebration(canvas, { text, onBurst, onEnd }) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let time = 0;
  let last = null;
  let frame = 0;
  let burst = false;
  let nextShell = BURST + 0.5;
  let smoke = [];
  let sparks = [];
  let shells = [];
  let digits = [];
  let confetti = [];
  let balloons = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const textY = () => h * 0.3;

  function explode(x, y, count, speed) {
    const color = pick(COLORS);
    const accent = pick(COLORS);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
      const v = speed * rand(0.45, 1);
      const life = rand(1, 1.7);
      sparks.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        life, max: life, color: i % 3 ? color : accent,
      });
    }
  }

  function showYear() {
    const width = Math.min(w * 0.86, h * 0.95, 680);
    digits = textPoints(text, width).map((p) => ({
      ...p,
      a: rand(0, Math.PI * 2),
      d: rand(60, 260),
      delay: rand(0, 0.25),
      phase: rand(0, Math.PI * 2),
      hue: 22 + ((p.x + width / 2) / width) * 32,
    }));
    explode(w / 2, textY(), 110, Math.min(w, 700) * 0.6);
    const pieces = Math.round(Math.min(170, 60 + w / 9));
    confetti = Array.from({ length: pieces }, () => ({
      x: rand(0, w), y: rand(-h, -10), vy: rand(90, 190), sway: rand(10, 40),
      phase: rand(0, 6), spin: rand(2, 7), size: rand(5, 10), color: pick(COLORS),
    }));
    const count = w < 640 ? 5 : 10;
    balloons = Array.from({ length: count }, (_, i) => ({
      x: ((i + rand(0.25, 0.75)) / count) * w, y: h + rand(50, h * 0.7), vy: rand(80, 135),
      r: rand(16, 27), phase: rand(0, 6), color: pick(COLORS.slice(0, 6)),
    }));
    onBurst?.();
  }

  function drawRocket(x, y, size, thrust) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    // Flame
    const flame = (34 + rand(0, 14)) * thrust;
    const fire = ctx.createLinearGradient(0, 34, 0, 36 + flame);
    fire.addColorStop(0, '#fff6c9');
    fire.addColorStop(0.4, '#ffb03a');
    fire.addColorStop(1, 'rgba(255, 70, 20, 0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.moveTo(-9, 35);
    ctx.quadraticCurveTo(-10, 40 + flame * 0.5, 0, 36 + flame);
    ctx.quadraticCurveTo(10, 40 + flame * 0.5, 9, 35);
    ctx.fill();
    // Fins
    ctx.fillStyle = '#e2702b';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 13, 6);
      ctx.quadraticCurveTo(side * 29, 20, side * 26, 40);
      ctx.lineTo(side * 11, 30);
      ctx.fill();
    }
    // Nozzle
    ctx.fillStyle = '#5d6275';
    ctx.fillRect(-8, 29, 16, 7);
    // Body
    const shell = ctx.createLinearGradient(-16, 0, 16, 0);
    shell.addColorStop(0, '#ffffff');
    shell.addColorStop(1, '#bfc5de');
    ctx.fillStyle = shell;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.bezierCurveTo(19, -28, 19, 6, 11, 31);
    ctx.lineTo(-11, 31);
    ctx.bezierCurveTo(-19, 6, -19, -28, 0, -48);
    ctx.fill();
    // Nose
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#e2702b';
    ctx.fillRect(-20, -50, 40, 22);
    ctx.restore();
    // Window
    ctx.fillStyle = '#6ee7ff';
    ctx.strokeStyle = '#2b2a6e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -9, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function rocketStep(dt) {
    const size = Math.max(0.9, Math.min(1.5, h / 560));
    const p = Math.max(0, (time - LIFTOFF) / (BURST - LIFTOFF));
    const ground = h - 60 * size;
    const y = ground + (textY() - ground) * p * p;
    const x = w / 2 + (p === 0 ? rand(-1.5, 1.5) : 0);
    // Smoke is emitted per unit of time so it looks alike at any frame rate.
    const puffs = Math.floor(dt * 110 + Math.random());
    for (let i = 0; i < puffs; i++) {
      const life = rand(0.8, 1.6);
      smoke.push({
        x: x + rand(-6, 6), y: y + 48 * size,
        vx: rand(-1, 1) * (p < 0.15 ? 130 : 24), vy: rand(0, 40),
        r: rand(5, 11) * size, life, max: life,
      });
    }
    return () => drawRocket(x, y, size, Math.min(1, 0.4 + time * 0.7));
  }

  function drawBalloon(b) {
    const x = b.x + Math.sin(time * 1.1 + b.phase) * 14;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, b.y + b.r * 1.2);
    ctx.quadraticCurveTo(x + 7, b.y + b.r * 2.1, x, b.y + b.r * 3);
    ctx.stroke();
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.ellipse(x, b.y, b.r, b.r * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x - b.r * 0.35, b.y - b.r * 0.45, b.r * 0.16, b.r * 0.3, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function tick(now) {
    // Clamping keeps the show from jumping ahead after the tab was in the background.
    const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    if (time >= END) {
      onEnd?.();
      return;
    }

    ctx.clearRect(0, 0, w, h);
    canvas.style.opacity = Math.min(1, (END - time) / 0.8);

    const paintRocket = time < BURST ? rocketStep(dt) : null;
    if (!burst && time >= BURST) {
      burst = true;
      showYear();
    }

    smoke = smoke.filter((s) => (s.life -= dt) > 0);
    for (const s of smoke) {
      s.x += s.vx * dt;
      s.y = Math.min(h - 4, s.y + s.vy * dt);
      s.r += 15 * dt;
      ctx.globalAlpha = (s.life / s.max) * 0.3;
      ctx.fillStyle = '#d5d9ea';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    paintRocket?.();

    for (const b of balloons) {
      b.y -= b.vy * dt;
      drawBalloon(b);
    }

    if (burst && time >= nextShell && time < LAST_FIREWORK) {
      nextShell = time + rand(0.35, 0.65);
      // Alternate sides, keeping the bursts mostly clear of the message.
      const left = Math.random() < 0.5;
      shells.push({
        x: left ? rand(0.06, 0.32) * w : rand(0.68, 0.94) * w,
        y: h, target: rand(0.12, 0.6) * h, vy: -h * 0.95, color: pick(COLORS),
      });
    }

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    shells = shells.filter((s) => {
      s.y += s.vy * dt;
      if (s.y <= s.target) {
        explode(s.x, s.y, 54, rand(150, 250));
        return false;
      }
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x, s.y + 24);
      ctx.stroke();
      return true;
    });

    sparks = sparks.filter((s) => (s.life -= dt) > 0);
    const drag = Math.exp(-1.5 * dt);
    for (const s of sparks) {
      s.vx *= drag;
      s.vy = s.vy * drag + GRAVITY * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.globalAlpha = s.life / s.max;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // Sparks fly out from the burst and settle into the digits.
    for (const d of digits) {
      const p = Math.min(1, Math.max(0, (time - BURST - d.delay) / 1.1));
      const ease = 1 - (1 - p) ** 3;
      const out = Math.sin(Math.PI * ease) * d.d;
      ctx.fillStyle = `hsl(${d.hue} 100% ${68 + Math.sin(time * 4 + d.phase) * 9}%)`;
      ctx.beginPath();
      ctx.arc(
        w / 2 + d.x * ease + Math.cos(d.a) * out,
        textY() + d.y * ease + Math.sin(d.a) * out,
        d.r, 0, Math.PI * 2
      );
      ctx.fill();
    }

    for (const c of confetti) {
      c.y += c.vy * dt;
      if (c.y > h + 12 && time < LAST_FIREWORK) c.y = -12;
      ctx.save();
      ctx.translate(c.x + Math.sin(time * 1.6 + c.phase) * c.sway, c.y);
      ctx.rotate(time * c.spin * 0.4 + c.phase);
      ctx.scale(1, Math.cos(time * c.spin + c.phase));
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      ctx.restore();
    }

    frame = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize);
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
  };
}
