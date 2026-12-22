import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, MessageCircle, Share2, Search, Plus, Check, Camera, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { Piece, cutOf } from './piece.jsx';
import { catName } from './sections.jsx';
import { formatINR, waLink, pieceUrl, storeStatus, LOGO_SRC } from './data.js';

/* Scroll lock, Escape, focus kept inside, focus given back on close. */
let locks = 0;
function useDialog(open, onClose) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const back = document.activeElement;
    locks += 1;
    document.documentElement.classList.add('locked');
    const box = ref.current;
    const first = box && box.querySelector('[data-first]');
    if (first) first.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current(); return; }
      if (e.key !== 'Tab' || !box) return;
      const f = [...box.querySelectorAll('a[href],button:not([disabled]),input,select')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const a = f[0];
      const z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      locks -= 1;
      if (!locks) document.documentElement.classList.remove('locked');
      if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}

/* ------------------------------------------------------------------ */
export function ProductView({ product, products, onClose, onOpen, inTray, onTray, storeInfo, onToast }) {
  const open = !!product;
  const ref = useDialog(open, onClose);
  const [photo, setPhoto] = useState(false);
  const touch = useRef(null);
  useEffect(() => { setPhoto(false); if (ref.current) ref.current.scrollTop = 0; }, [product && product.id]);
  const same = useMemo(() => (product ? products.filter((p) => p.category === product.category) : []), [product, products]);
  const at = product ? same.findIndex((p) => p.id === product.id) : -1;
  const go = (d) => { if (same.length > 1) onOpen(same[(at + d + same.length) % same.length]); };
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  if (!product) return null;

  const cut = cutOf(product);
  const status = storeStatus();
  const near = [1, 2, 3, 4].map((d) => same[(at + d) % same.length]).filter((p, i, a) => p && p.id !== product.id && a.indexOf(p) === i);
  const wa = waLink(storeInfo.phone1Raw, `Hello Arwa 53 Collection, I am interested in "${product.name}" (${formatINR(product.price)}). Is it available?\n${pieceUrl(product.id)}`);
  const share = async () => {
    const url = pieceUrl(product.id);
    try {
      if (navigator.share) { await navigator.share({ title: product.name, text: `${product.name}, ${formatINR(product.price)}`, url }); return; }
      await navigator.clipboard.writeText(url);
      onToast('Link copied');
    } catch (e) { /* cancelled */ }
  };
  return (
    <div className="view" role="dialog" aria-modal="true" aria-label={product.name} ref={ref}>
      <div
        className="view-stage"
        onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY, Date.now()]; }}
        onTouchEnd={(e) => {
          const s = touch.current; touch.current = null;
          if (!s) return;
          const dx = e.changedTouches[0].clientX - s[0];
          if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(e.changedTouches[0].clientY - s[1]) && Date.now() - s[2] < 350) go(dx < 0 ? 1 : -1);
        }}
      >
        {photo && cut
          ? <img className="view-photo" src={product.image} alt={`${product.name}, photo taken in the shop`} />
          : <Piece key={product.id} product={product} big eager reach={700} className={`hero-piece is-${product.category.toLowerCase()}`} />}
        {!photo && cut && <img className="stamp big" src={LOGO_SRC} alt="" width="48" height="48" />}
        {same.length > 1 && (
          <>
            <button className="view-nav prev" onClick={() => go(-1)} aria-label="Previous piece"><ChevronLeft /></button>
            <button className="view-nav next" onClick={() => go(1)} aria-label="Next piece"><ChevronRight /></button>
          </>
        )}
      </div>
      <div className="view-info">
        <h2>{product.name}</h2>
        <p className="view-price">{formatINR(product.price)}</p>
        <p className="view-desc">{product.desc}</p>
        <p className="view-desc">Sold as you see it. No resizing or custom changes.</p>
        <div className="view-cta">
          <a className="btn btn-gold" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Ask about it on WhatsApp</a>
          <button className="btn btn-line" onClick={() => onTray(product.id)} aria-pressed={inTray}>{inTray ? <><Check size={18} /> In your tray</> : <><Plus size={18} /> Put in my tray</>}</button>
        </div>
        <div className="view-links">
          {cut && <button className="btn-text" onClick={() => setPhoto((v) => !v)}><Camera size={16} /> {photo ? 'Back to the velvet' : 'See the shop photo'}</button>}
          <button className="btn-text" onClick={share}><Share2 size={16} /> Share</button>
        </div>
        <p className="view-shop">Try it on in our Banswara shop. {status.label}. {status.detail}.</p>
        {near.length > 0 && (
          <div className="view-near">
            <h3>More {catName(product.category).toLowerCase()}</h3>
            <div>{near.map((p) => <button key={p.id} onClick={() => onOpen(p)} aria-label={`${p.name}, ${formatINR(p.price)}`}><Piece product={p} alt="" /></button>)}</div>
          </div>
        )}
      </div>
      <button className="view-close" onClick={onClose} aria-label="Close" data-first><X size={22} /></button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function TrayDrawer({ open, onClose, products, tray, onTray, onOpen, storeInfo }) {
  const ref = useDialog(open, onClose);
  if (!open) return null;
  const items = tray.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const total = items.reduce((s, p) => s + (p.price || 0), 0);
  const wa = waLink(storeInfo.phone1Raw,
    `Hello Arwa 53 Collection, I would like these pieces:\n${items.map((p, i) => `${i + 1}. ${p.name} (${formatINR(p.price)})`).join('\n')}\nTotal: ${formatINR(total)}\nAre they available?`);
  return (
    <div className="shade" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Your tray" onClick={(e) => e.stopPropagation()} ref={ref}>
        <div className="drawer-head"><h2>Your tray</h2><button onClick={onClose} aria-label="Close" data-first><X size={22} /></button></div>
        {items.length === 0 ? (
          <div className="drawer-none">
            <Layers size={34} />
            <p>Your tray is empty. Press + on any piece and it will be laid out here, with the total.</p>
            <button className="btn btn-gold" onClick={() => { onClose(); setTimeout(() => document.getElementById('shop')?.scrollIntoView(), 30); }}>Go to the counter</button>
          </div>
        ) : (
          <>
            <div className="drawer-tray">
              {items.map((p) => (
                <div className="drawer-slot" key={p.id}>
                  <button onClick={() => { onClose(); onOpen(p); }} aria-label={`See ${p.name}`}><Piece product={p} alt="" /></button>
                  <span>{p.name}</span><b>{formatINR(p.price)}</b>
                  <button className="drawer-out" onClick={() => onTray(p.id)} aria-label={`Take out ${p.name}`}><X size={15} /></button>
                </div>
              ))}
            </div>
            <div className="drawer-foot">
              <p><span>{items.length} {items.length === 1 ? 'piece' : 'pieces'}</span><b>{formatINR(total)}</b></p>
              <a className="btn btn-gold" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Send my tray on WhatsApp</a>
              <small>Nothing is charged here. We reply with what is available.</small>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* people type colours and everyday words, not our product names */
const ALSO = [['emerald', 'green'], ['ruby', 'red pink'], ['sapphire', 'blue'], ['blossom', 'flower'], ['floral', 'flower'], ['petal', 'flower'], ['lotus', 'flower'], ['rosette', 'flower'], ['clover', 'flower black'], ['regal square', 'rectangle'], ['chains', 'necklace'], ['bangles', 'kada bracelet'], ['earrings', 'earring']];
const alsoCalled = (t) => t + ALSO.filter(([a]) => t.includes(a)).map(([, b]) => ` ${b}`).join('');

export function SearchBox({ open, onClose, products, onOpen, onCategory }) {
  const ref = useDialog(open, onClose);
  const [q, setQ] = useState('');
  useEffect(() => { if (open) setQ(''); }, [open]);
  const hits = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return products.filter((p) => { const t = alsoCalled(`${p.name} ${p.category} ${catName(p.category)} ${p.price}`.toLowerCase()); return words.every((w) => t.includes(w)); }).slice(0, 12);
  }, [q, products]);
  if (!open) return null;
  return (
    <div className="shade" onClick={onClose}>
      <div className="find" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()} ref={ref}>
        <div className="find-bar"><Search size={20} /><input data-first value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try flower, green or 170" aria-label="Search the collection" enterKeyHint="search" /><button onClick={onClose} aria-label="Close search"><X size={20} /></button></div>
        {!q.trim() ? (
          <div className="find-cats">{['Rings', 'Earrings', 'Chains', 'Bracelets'].map((c) => <button key={c} onClick={() => { onClose(); onCategory(c); }}>{catName(c)}</button>)}</div>
        ) : hits.length === 0 ? <p className="find-none">Nothing matches “{q.trim()}”. Try a shape like flower, star or square.</p> : (
          <ul>{hits.map((p) => <li key={p.id}><button onClick={() => { onClose(); onOpen(p); }}><Piece product={p} alt="" /><span>{p.name}</span><b>{formatINR(p.price)}</b></button></li>)}</ul>
        )}
      </div>
    </div>
  );
}
