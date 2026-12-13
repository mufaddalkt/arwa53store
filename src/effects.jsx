import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './ui.jsx';

/* Thin gold bar at the very top that fills as you scroll. */
export function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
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

/* Soft gold dust drifting slowly behind everything (one canvas, ~30 particles). */
export function AmbientGold() {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const small = window.innerWidth < 700;
    const N = small ? 16 : 32;
    const parts = [];

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const make = (initial) => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10,
      r: 0.8 + Math.random() * 2.2,
      vy: -(0.08 + Math.random() * 0.28),
      vx: (Math.random() - 0.5) * 0.12,
      tw: Math.random() * Math.PI * 2,
      ts: 0.01 + Math.random() * 0.025,
      star: Math.random() < 0.22,
    });
    resize();
    for (let i = 0; i < N; i++) parts.push(make(true));

    const drawStar = (x, y, r, a) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#E8C468';
      ctx.beginPath();
      const s = r * 3.2;
      ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0);
      ctx.quadraticCurveTo(0, 0, 0, s); ctx.quadraticCurveTo(0, 0, -s, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.fill();
      ctx.restore();
    };

    const frame = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.tw += p.ts;
        if (p.y < -12) parts[i] = make(false);
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.tw));
        if (p.star) { drawStar(p.x, p.y, p.r, a); continue; }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, `rgba(232,196,104,${a})`);
        g.addColorStop(1, 'rgba(232,196,104,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; raf = requestAnimationFrame(frame); }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', resize);
    return () => {
      running = false; cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', resize);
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
