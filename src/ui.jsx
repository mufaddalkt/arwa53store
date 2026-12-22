import React from 'react';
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
