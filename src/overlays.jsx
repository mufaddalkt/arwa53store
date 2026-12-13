import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Heart, MessageCircle, Share2, Trash2, Search, ArrowRight, Gem, MapPin, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Img } from './ui.jsx';
import { formatINR, waLink, pieceUrl, storeStatus, thumbOf } from './data.js';

function useLock(active) {
  useEffect(() => {
    document.body.classList.toggle('no-scroll', active);
    return () => document.body.classList.remove('no-scroll');
  }, [active]);
}

function useEsc(active, fn) {
  useEffect(() => {
    if (!active) return;
    const h = (e) => { if (e.key === 'Escape') fn(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active, fn]);
}

/* ------------------------------------------------------------------ */
/*  Product quick view                                                 */
/* ------------------------------------------------------------------ */
export function ProductModal({ product, products, onClose, onOpen, wished, onWish, storeInfo, onToast }) {
  const open = !!product;
  useLock(open);
  useEsc(open, onClose);
  const closeRef = useRef(null);
  const zoomRef = useRef(null);

  useEffect(() => { if (open && closeRef.current) closeRef.current.focus(); }, [open, product && product.id]);

  const related = useMemo(() => {
    if (!product) return [];
    return products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  }, [product, products]);

  const siblings = useMemo(() => (product ? products.filter((p) => p.category === product.category) : []), [product, products]);
  const idx = product ? siblings.findIndex((p) => p.id === product.id) : -1;
  const go = (d) => {
    if (!siblings.length) return;
    onOpen(siblings[(idx + d + siblings.length) % siblings.length]);
  };

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  if (!product) return null;

  const status = storeStatus();
  const wa = waLink(
    storeInfo.phone1Raw,
    `Hello Arwa 53 Collection, I am interested in "${product.name}" (${formatINR(product.price)}). Is it available for try-on at your Banswara store?\n${pieceUrl(product.id)}`
  );

  const share = async () => {
    const url = pieceUrl(product.id);
    const data = { title: `${product.name} · Arwa 53 Collection`, text: `${product.name} — ${formatINR(product.price)}`, url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(url);
      onToast('Link copied ✓');
    } catch (e) { /* user cancelled */ }
  };

  const zoom = (e) => {
    const el = zoomRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="modal" onClick={(e) => e.stopPropagation()} key={product.id}>
        <button className="modal-close" onClick={onClose} ref={closeRef} aria-label="Close"><X size={20} /></button>

        <div className="modal-media" ref={zoomRef} onPointerMove={zoom}>
          {product.image ? <Img src={product.image} alt={product.name} eager /> : <div className="pcard-empty"><Gem size={48} /></div>}
          {product.badge && product.badge !== 'None' && <span className="badge">{product.badge}</span>}
          {siblings.length > 1 && (
            <>
              <button className="modal-nav prev" onClick={() => go(-1)} aria-label="Previous piece"><ChevronLeft size={20} /></button>
              <button className="modal-nav next" onClick={() => go(1)} aria-label="Next piece"><ChevronRight size={20} /></button>
            </>
          )}
        </div>

        <div className="modal-body">
          <span className="eyebrow left">{product.category === 'Bracelets' ? 'Bangles & bracelets' : product.category}</span>
          <h2>{product.name}</h2>
          <div className="modal-price">
            <b>{formatINR(product.price)}</b>
            <small>Boutique price</small>
          </div>
          <p className="modal-desc">{product.desc}</p>

          <ul className="chips">
            <li><Gem size={14} /> Artificial jewellery</li>
            <li><Gem size={14} /> Gold-look finish</li>
            <li><Check size={14} /> Try on in store</li>
          </ul>

          <div className="modal-cta">
            <a className="btn btn-wa btn-lg" href={wa} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={19} /> Ask about this piece
            </a>
            <div className="modal-cta-row">
              <button className={`btn btn-ghost ${wished ? 'is-wished' : ''}`} onClick={() => onWish(product.id)}>
                <Heart size={17} fill={wished ? 'currentColor' : 'none'} /> {wished ? 'Saved' : 'Save'}
              </button>
              <button className="btn btn-ghost" onClick={share}><Share2 size={17} /> Share</button>
            </div>
          </div>

          <div className="modal-store">
            <MapPin size={16} />
            <span>
              Try it at <b>our Banswara boutique</b> — <i className={status.open ? 'open' : ''}>{status.label}</i>, {status.detail.toLowerCase()}.
            </span>
          </div>

          {related.length > 0 && (
            <div className="related">
              <h4>You may also love</h4>
              <div className="related-row">
                {related.map((r) => (
                  <button key={r.id} onClick={() => onOpen(r)} aria-label={r.name}>
                    <Img src={thumbOf(r.image)} alt={r.name} />
                    <span>{formatINR(r.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Wishlist drawer                                                    */
/* ------------------------------------------------------------------ */
export function WishlistDrawer({ open, onClose, products, wishlist, onWish, onOpen, storeInfo }) {
  useLock(open);
  useEsc(open, onClose);
  const items = products.filter((p) => wishlist.includes(p.id));
  const total = items.reduce((s, p) => s + (p.price || 0), 0);
  const wa = waLink(
    storeInfo.phone1Raw,
    `Hello Arwa 53 Collection, I would like to inquire about these saved pieces:\n` +
      items.map((p, i) => `${i + 1}. ${p.name} — ${formatINR(p.price)}`).join('\n') +
      `\n\nEstimated total: ${formatINR(total)}\nAre these available at your Banswara store?`
  );
  return (
    <div className={`overlay drawer-overlay ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden={!open}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Saved pieces">
        <div className="drawer-head">
          <h3><Heart size={19} fill="currentColor" /> Saved pieces <em>{items.length}</em></h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={22} /></button>
        </div>

        <div className="drawer-list">
          {items.length === 0 ? (
            <div className="drawer-empty">
              <Heart size={40} />
              <h4>Nothing saved yet</h4>
              <p>Tap the heart on any piece you love and it will wait for you here.</p>
              <button className="btn btn-gold btn-sm" onClick={() => { onClose(); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }}>
                Browse the collection
              </button>
            </div>
          ) : items.map((p) => (
            <div className="drawer-item" key={p.id}>
              <button className="drawer-thumb" onClick={() => { onClose(); onOpen(p); }} aria-label={`View ${p.name}`}>
                <Img src={thumbOf(p.image)} alt={p.name} />
              </button>
              <div className="drawer-info">
                <small>{p.category === 'Bracelets' ? 'Bangles' : p.category}</small>
                <b>{p.name}</b>
                <span>{formatINR(p.price)}</span>
              </div>
              <button className="icon-btn danger" onClick={() => onWish(p.id)} aria-label={`Remove ${p.name}`}><Trash2 size={17} /></button>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="drawer-total"><span>Estimated total</span><b>{formatINR(total)}</b></div>
            <a className="btn btn-wa btn-lg" href={wa} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={19} /> Send my list on WhatsApp
            </a>
            <small>We will confirm availability and help you try them on in store.</small>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Search overlay                                                     */
/* ------------------------------------------------------------------ */
export function SearchOverlay({ open, onClose, products, onOpen, onCategory }) {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  useLock(open);
  useEsc(open, onClose);
  useEffect(() => {
    if (open) { setQ(''); setTimeout(() => inputRef.current && inputRef.current.focus(), 60); }
  }, [open]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return products
      .filter((p) => p.name.toLowerCase().includes(s) || p.category.toLowerCase().includes(s))
      .slice(0, 8);
  }, [q, products]);

  if (!open) return null;
  const quick = ['Rings', 'Earrings', 'Chains', 'Bracelets'];
  return (
    <div className="overlay search-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search">
      <div className="search-box" onClick={(e) => e.stopPropagation()}>
        <div className="search-input">
          <Search size={20} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search rings, earrings, chains, bangles…"
            aria-label="Search the collection"
          />
          <button onClick={onClose} aria-label="Close search"><X size={20} /></button>
        </div>

        {q.trim() === '' ? (
          <div className="search-quick">
            <small>Popular collections</small>
            <div>
              {quick.map((c) => (
                <button key={c} onClick={() => { onCategory(c); onClose(); }}>
                  {c === 'Bracelets' ? 'Bangles' : c} <ArrowRight size={14} />
                </button>
              ))}
            </div>
          </div>
        ) : results.length === 0 ? (
          <p className="search-none">No matches for “{q}”. Try “ring”, “drop” or “chain”.</p>
        ) : (
          <ul className="search-results">
            {results.map((p) => (
              <li key={p.id}>
                <button onClick={() => { onClose(); onOpen(p); }}>
                  <Img src={thumbOf(p.image)} alt="" />
                  <span><b>{p.name}</b><small>{p.category === 'Bracelets' ? 'Bangles' : p.category}</small></span>
                  <em>{formatINR(p.price)}</em>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
