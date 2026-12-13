import React, { useEffect, useRef, useState } from 'react';
import { Gem, Sparkles, Link2, CircleDot, Check } from 'lucide-react';
import { C } from './data.js';

export const CATEGORY_ICON = {
  Rings: Sparkles,
  Earrings: Gem,
  Chains: Link2,
  Bracelets: CircleDot,
};

/* ------------------------------------------------------------------ */
/*  Shared bits (also used by the staff console)                       */
/* ------------------------------------------------------------------ */
export function GoldButton({ children, onClick, style, type = 'button', full, disabled }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl font-semibold px-5 py-3 transition-all active:scale-[0.97] ${full ? 'w-full' : ''}`}
      style={{
        background: disabled ? C.inkFaint : `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 60%, ${C.goldDark})`,
        color: C.cream,
        boxShadow: disabled ? 'none' : '0 6px 16px -6px rgba(156,122,28,0.55)',
        border: `1px solid ${disabled ? C.inkFaint : C.goldDark}`,
        opacity: disabled ? 0.6 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function Card({ children, style, className = '', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-3xl ${className}`}
      style={{
        background: C.cream,
        border: '1px solid rgba(201,162,39,0.18)',
        boxShadow: '0 10px 30px -18px rgba(43,31,20,0.35)',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function ProductVisual({ product }) {
  const Icon = CATEGORY_ICON[product.category] || Gem;
  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${C.blush}, ${C.peach} 60%, ${C.cream})` }}
    >
      {product.image ? (
        <img src={product.image} alt={product.name} loading="lazy" className="relative w-full h-full object-cover" />
      ) : (
        <Icon size={30} strokeWidth={1.3} style={{ color: C.goldDark, opacity: 0.75 }} className="relative" />
      )}
    </div>
  );
}

export function Toast({ message, show }) {
  return (
    <div className={`toast ${show ? 'toast-in' : ''}`} role="status" aria-live="polite">
      <Check size={16} />
      <span>{message}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Motion helpers                                                     */
/* ------------------------------------------------------------------ */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Fades + lifts its children in the first time they scroll into view. */
export function Reveal({ children, delay = 0, as: Tag = 'div', className = '', variant = 'up', ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) { setShown(true); return; }
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); obs.disconnect(); } },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${variant} ${shown ? 'is-in' : ''} ${className}`}
      style={{ '--d': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* Counts a number up once it scrolls into view. */
export function CountUp({ to, duration = 1400, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) { setVal(to); return; }
    let raf;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / duration);
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => { obs.disconnect(); cancelAnimationFrame(raf); };
  }, [to, duration]);
  return <span ref={ref}>{prefix}{val.toLocaleString('en-IN')}{suffix}</span>;
}

/* Image that fades in once decoded and never shifts the layout. */
export function Img({ src, alt, className = '', eager = false, ...rest }) {
  const [ok, setOk] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && ref.current.complete && ref.current.naturalWidth) setOk(true);
  }, [src]);
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setOk(true)}
      onError={() => setOk(true)}
      className={`img-fade ${ok ? 'is-loaded' : ''} ${className}`}
      {...rest}
    />
  );
}

/* Pulls an element slightly towards the cursor (fine pointers only). */
export function useMagnetic(strength = 0.25) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const leave = () => { el.style.transform = ''; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [strength]);
  return ref;
}
