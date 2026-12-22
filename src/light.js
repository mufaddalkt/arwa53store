/* ------------------------------------------------------------------ */
/*  The light.                                                         */
/*  One lamp for the whole page: it follows the cursor, a finger, or    */
/*  the tilt of the phone. Every piece of jewellery registers here, and */
/*  its stones flash as the angle to the lamp changes.                  */
/*  One shared rAF loop; only on-screen pieces draw; it sleeps when the */
/*  light is still.                                                     */
/* ------------------------------------------------------------------ */
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => window.matchMedia('(pointer: fine)').matches;

const lamp = { x: 0, y: 0, tx: 0, ty: 0 };
const pieces = new Set();
const seen = new Set();
let glow = null;
let names = []; /* the shop's name, wherever it is written */
let raf = 0;
let dirty = true;
let lastInput = 0;
let started = false;
let introUntil = 0;
let star = null;
let calm = false; /* reduced motion: the lamp only moves when you move it */

function sprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 15);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.3, 'rgba(255,246,222,.7)');
  r.addColorStop(1, 'rgba(255,220,170,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  const ray = (w, h) => {
    g.save();
    g.translate(32, 32);
    g.scale(w, h);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, 'rgba(255,255,255,.95)');
    q.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  ray(31, 1.5);
  ray(1.5, 31);
  return c;
}

function size(p) {
  const w = p.el.clientWidth;
  const h = p.el.clientHeight;
  const d = Math.min(window.devicePixelRatio || 1, p.big ? 2 : 1.5);
  p.w = w; p.h = h; p.d = d;
  p.canvas.width = Math.round(w * d);
  p.canvas.height = Math.round(h * d);
}

function draw(p, r) {
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const dx = (lamp.x - cx) / r.width;
  const dy = (lamp.y - cy) / r.height;
  const dist = Math.hypot(lamp.x - cx, lamp.y - cy);
  const near = Math.exp(-(dist * dist) / (2 * p.reach * p.reach));

  if (p.dim) p.img.style.opacity = (0.52 + 0.48 * near).toFixed(3);
  if (p.depth && !calm) {
    const sway = (lamp.x - window.innerWidth / 2) * p.depth * 0.05;
    p.el.style.transform = `translate3d(${sway.toFixed(1)}px,${(-window.scrollY * p.depth).toFixed(1)}px,0)`;
  }

  const g = p.g;
  g.setTransform(p.d, 0, 0, p.d, 0, 0);
  g.clearRect(0, 0, p.w, p.h);
  g.globalCompositeOperation = 'lighter';
  if (!p.img.complete || !p.img.naturalWidth) return; /* never sparkle before the jewellery itself has arrived */
  const fall = p.dim ? near : 0.35 + 0.65 * near;
  for (let i = 0; i < p.pts.length; i++) {
    const s = p.pts[i];
    const a = Math.cos(dx * s.fx + dy * s.fy + s.ph);
    if (a <= 0.5) continue;
    const k = Math.pow(a, 7) * fall * s.s;
    if (k < 0.05) continue;
    const z = (0.05 + 0.2 * k) * Math.min(p.w, 300) * s.z;
    g.globalAlpha = Math.min(1, k * 1.25);
    g.drawImage(star, s.x * p.w - z / 2, s.y * p.h - z / 2, z, z);
  }
}

function frame(t) {
  raf = 0;
  const heroOn = !calm && [...seen].some((p) => p.dim);
  if (t < introUntil) {
    /* opening move: the lamp crosses the velvet once */
    const k = 1 - (introUntil - t) / 2400;
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    lamp.tx = window.innerWidth * (-0.1 + 0.82 * e);
    lamp.ty = window.innerHeight * (0.75 - 0.3 * e);
  } else if (heroOn && t - lastInput > 2600) {
    /* nobody is moving it: let it sway gently, only while the hero is on screen */
    const s = t / 2600;
    lamp.tx = window.innerWidth * (0.6 + 0.3 * Math.sin(s));
    lamp.ty = window.innerHeight * (0.5 + 0.24 * Math.sin(s * 0.7 + 1));
  }
  const ex = lamp.tx - lamp.x;
  const ey = lamp.ty - lamp.y;
  const moving = Math.abs(ex) + Math.abs(ey) > 0.5;
  if (moving) { lamp.x += ex * 0.13; lamp.y += ey * 0.13; }
  if (moving || dirty) {
    dirty = false;
    const list = [...seen];
    const rects = list.map((p) => p.el.getBoundingClientRect());
    if (glow) glow.style.transform = `translate3d(${lamp.x.toFixed(1)}px,${lamp.y.toFixed(1)}px,0)`;
    names.forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const k = (lamp.x - r.left - r.width / 2) / (window.innerWidth * 0.9);
      n.style.backgroundPositionX = `${(50 - Math.max(-0.5, Math.min(0.5, k)) * 70).toFixed(1)}%`;
    });
    for (let i = 0; i < list.length; i++) if (rects[i].width) draw(list[i], rects[i]);
  }
  if (!document.hidden && (moving || dirty || heroOn || t < introUntil)) raf = requestAnimationFrame(frame);
}

export function wake() {
  dirty = true;
  if (!started) return;
  if (!raf) raf = requestAnimationFrame(frame);
}

const aim = (x, y) => {
  lastInput = performance.now();
  if (lastInput < introUntil) introUntil = 0;
  lamp.tx = x;
  lamp.ty = y;
  wake();
};

export function startLight(glowEl) {
  glow = glowEl;
  if (started) return;
  started = true;
  calm = reduced();
  star = sprite();
  names = [...document.querySelectorAll('.wordmark b')];
  lamp.x = lamp.tx = window.innerWidth * 0.6;
  lamp.y = lamp.ty = window.innerHeight * 0.45;
  if (window.scrollY < 80 && !calm) {
    introUntil = performance.now() + 2400;
    lamp.x = -window.innerWidth * 0.2;
    lamp.y = window.innerHeight * 0.8;
  }
  if (fine()) window.addEventListener('pointermove', (e) => aim(e.clientX, e.clientY), { passive: true });
  const finger = (e) => aim(e.touches[0].clientX, e.touches[0].clientY);
  window.addEventListener('touchstart', finger, { passive: true });
  window.addEventListener('touchmove', finger, { passive: true });
  /* tilt, only where the browser allows it without asking */
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission !== 'function' && !fine() && !calm) {
    let base = null;
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      if (!base) base = { g: e.gamma, b: e.beta };
      const x = window.innerWidth * (0.5 + (e.gamma - base.g) / 50);
      const y = window.innerHeight * (0.45 + (e.beta - base.b) / 60);
      if (Math.abs(x - lamp.tx) + Math.abs(y - lamp.ty) > 6) aim(x, y);
    }, { passive: true });
  }
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', () => { seen.forEach(size); wake(); });
  document.addEventListener('visibilitychange', wake);
  wake();
}

/* repeatable pseudo-random facets, so a stone always behaves like itself */
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export function addPiece(el, img, canvas, flat, opts = {}) {
  const pts = [];
  for (let i = 0; i < flat.length; i += 3) {
    const n = i + flat[i] * 0.37;
    const ang = rnd(n) * Math.PI * 2;
    const f = 3 + rnd(n + 3) * 4;
    pts.push({
      x: flat[i] / 1000, y: flat[i + 1] / 1000, s: 0.6 + flat[i + 2] / 20,
      fx: Math.cos(ang) * f, fy: Math.sin(ang) * f, ph: rnd(n + 7) * Math.PI * 2, z: 0.6 + rnd(n + 11) * 0.8,
    });
  }
  const p = { el, img, canvas, g: canvas.getContext('2d'), pts, dim: !!opts.dim, depth: opts.depth || 0, big: !!opts.big, reach: opts.reach || 420 };
  pieces.add(p);
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { seen.add(p); size(p); wake(); }
    else { seen.delete(p); canvas.width = canvas.height = 0; }
  }, { rootMargin: '60px' });
  img.addEventListener('load', wake);
  io.observe(el);
  return () => { io.disconnect(); img.removeEventListener('load', wake); seen.delete(p); pieces.delete(p); };
}
