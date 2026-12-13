import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './ui.jsx';

/* Thin gold bar at the very top that fills as you scroll. */
export function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    let max = 0, stamp = 0;
    const update = () => {
      raf = 0;
      const now = performance.now();
      if (!max || now - stamp > 800) { max = document.documentElement.scrollHeight - window.innerHeight; stamp = now; }
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return <div className="scroll-progress" aria-hidden="true"><i ref={ref} /></div>;
}

/* Soft gold dust drifting slowly behind everything. One canvas, pre-rendered sprites,
   capped at ~30fps, and switched off on phones / low-power devices / while scrolling fast. */
export function AmbientGold() {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    if (coarse || lowPower || window.innerWidth < 900) { if (ref.current) ref.current.style.display = 'none'; return; }
    const canvas = ref.current;
    const ctx = canvas.getContext('2d', { alpha: true });
    let w = 0, h = 0, raf = 0, running = true, last = 0;
    const dpr = 1;
    const N = 22;
    const parts = [];

    const sprite = (star) => {
      const s = 48, c = document.createElement('canvas');
      c.width = c.height = s;
      const g = c.getContext('2d');
      if (star) {
        g.translate(s / 2, s / 2); g.fillStyle = '#E8C468';
        g.beginPath(); const r = s * 0.42;
        g.moveTo(0, -r); g.quadraticCurveTo(0, 0, r, 0); g.quadraticCurveTo(0, 0, 0, r);
        g.quadraticCurveTo(0, 0, -r, 0); g.quadraticCurveTo(0, 0, 0, -r); g.fill();
      } else {
        const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        gr.addColorStop(0, 'rgba(232,196,104,1)'); gr.addColorStop(1, 'rgba(232,196,104,0)');
        g.fillStyle = gr; g.fillRect(0, 0, s, s);
      }
      return c;
    };
    const dot = sprite(false), star = sprite(true);

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
    };
    const make = (initial) => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 20,
      r: 5 + Math.random() * 11,
      vy: -(0.12 + Math.random() * 0.34),
      vx: (Math.random() - 0.5) * 0.14,
      tw: Math.random() * Math.PI * 2,
      ts: 0.02 + Math.random() * 0.04,
      star: Math.random() < 0.22,
    });
    resize();
    for (let i = 0; i < N; i++) parts.push(make(true));

    const frame = (t) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (t - last < 33) return;
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx * 2; p.y += p.vy * 2; p.tw += p.ts;
        if (p.y < -24) { parts[i] = make(false); continue; }
        ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.tw));
        const d = p.r * 2;
        ctx.drawImage(p.star ? star : dot, p.x - p.r, p.y - p.r, d, d);
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);

    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; raf = requestAnimationFrame(frame); }
    };
    let rz = 0;
    const onResize = () => { clearTimeout(rz); rz = setTimeout(resize, 150); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);
    return () => {
      running = false; cancelAnimationFrame(raf); clearTimeout(rz);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return <canvas ref={ref} className="ambient-gold" aria-hidden="true" />;
}

/* A little trail of sparkles that follows the mouse (desktop only). */
export function CursorSparkle() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    let last = 0;
    const onMove = (e) => {
      const now = performance.now();
      if (now - last < 55) return;
      last = now;
      const s = document.createElement('i');
      s.className = 'cursor-spark';
      const size = 6 + Math.random() * 9;
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${size}px;height:${size}px;--dx:${(Math.random() - 0.5) * 34}px;--dy:${14 + Math.random() * 26}px;`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return null;
}
