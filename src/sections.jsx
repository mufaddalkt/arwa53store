import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, MessageCircle, MapPin, Phone, Navigation, Copy, Lock, Shuffle, Plus, Check, ArrowRight, X, Menu, Layers, Store, Grid3x3, Play, Pause,
} from 'lucide-react';
import { Piece } from './piece.jsx';
import { prefersReducedMotion } from './ui.jsx';
import { formatINR, storeStatus, waLink, LOGO_SRC } from './data.js';

export const catName = (c) => (c === 'Bracelets' ? 'Bangles' : c);
const CATS = ['Rings', 'Earrings', 'Chains', 'Bracelets'];

/* mixes categories evenly, so the counter never shows eight of the same thing in a row */
function mixed(products) {
  const n = {};
  products.forEach((p) => { n[p.category] = (n[p.category] || 0) + 1; });
  const at = {};
  return products
    .map((p) => { at[p.category] = (at[p.category] || 0) + 1; return [(at[p.category] - 0.5) / n[p.category], p]; })
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
}
/* near-identical designs sit next to each other in the list; spread them out */
const spread = (list) => [0, 1, 2].flatMap((k) => list.filter((_, i) => i % 3 === k));

export function Wordmark({ as: Tag = 'span' }) {
  return <Tag className="wordmark"><b>Arwa53</b><i>Collection</i></Tag>;
}

/* ------------------------------------------------------------------ */
export function Header({ trayCount, onSearch, onTray, onLogo, storeInfo }) {
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!menu) return undefined;
    const k = (e) => { if (e.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [menu]);
  const links = [['#shop', 'Shop'], ['#budget', 'Shop by budget'], ['#good-to-know', 'Good to know'], ['#visit', 'Visit us']];
  return (
    <header className={`hdr ${solid || menu ? 'is-solid' : ''}`}>
      <a className="hdr-brand" href="#top" onClick={onLogo} aria-label="Arwa53 Collection, back to top">
        <img src={LOGO_SRC} alt="" width="46" height="46" />
        <Wordmark />
      </a>
      <nav className={`hdr-nav ${menu ? 'is-open' : ''}`} aria-label="Main">
        {links.map(([h, t]) => <a key={h} href={h} onClick={() => setMenu(false)}>{t}</a>)}
        <a className="only-menu" href={`tel:${storeInfo.phone1}`}>Call {storeInfo.phone1}</a>
      </nav>
      <div className="hdr-tools">
        <button onClick={onSearch} aria-label="Search"><Search size={20} /></button>
        <button className="hdr-tray" onClick={onTray} aria-label={`Your tray, ${trayCount} pieces`}>
          <Layers size={19} /><span>Your tray</span><em key={trayCount}>{trayCount}</em>
        </button>
        <button className="hdr-menu" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>{menu ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  The mirror: five short films, one after another, never a gap.      */
/*  Nothing is ever placed on top of it.                               */
/* ------------------------------------------------------------------ */
const FILMS = [
  { f: 'star', cat: 'Earrings', label: 'Star drop earrings' },
  { f: 'ring', cat: 'Rings', label: 'Square crystal ring' },
  { f: 'drops', cat: 'Earrings', label: 'Flower drop earrings' },
  { f: 'bangle', cat: 'Bracelets', label: 'Crystal flower bangle' },
  { f: 'cuff', cat: 'Bracelets', label: 'Link row bangle' },
];
const film = (f) => `media/films/${f}.mp4?v=1`;
const poster = (f) => `media/films/${f}.webp?v=1`;

function Mirror() {
  const box = useRef(null);
  const vids = [useRef(null), useRef(null)];
  const st = useRef({ i: 0, slot: 0, vis: true, started: false });
  const [slot, setSlot] = useState(0);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const hold = useRef(paused);

  const queue = useCallback((s, i) => {
    const v = vids[s].current;
    if (v) { v.src = film(FILMS[i % FILMS.length].f); v.load(); }
  }, []);

  const start = useCallback(() => {
    const s = st.current;
    if (s.started) return;
    s.started = true;
    queue(0, 0);
    vids[0].current.play().then(() => { setLive(true); queue(1, 1); }).catch(() => { s.started = false; hold.current = true; setPaused(true); });
  }, []);

  const toggle = () => {
    const go = hold.current;
    hold.current = !go;
    setPaused(!go);
    const s = st.current;
    if (!go) vids[s.slot].current.pause();
    else if (!s.started) start();
    else vids[s.slot].current.play().catch(() => {});
  };

  useEffect(() => {
    const s = st.current;
    const t = setTimeout(() => { if (!hold.current) start(); }, 500);
    const io = new IntersectionObserver(([e]) => {
      s.vis = e.isIntersecting;
      const v = vids[s.slot].current;
      if (!s.started || !v) return;
      if (s.vis && !hold.current) v.play().catch(() => {}); else v.pause();
    }, { threshold: 0.08 });
    io.observe(box.current);
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);

  const next = () => {
    const s = st.current;
    const other = 1 - s.slot;
    const v = vids[other].current;
    const old = s.slot;
    v.play().then(() => {
      s.i += 1; s.slot = other;
      setSlot(other);
      if (!s.vis) v.pause();
      setTimeout(() => queue(old, s.i + 1), 900);
    }).catch(() => { const o = vids[old].current; o.currentTime = 0; o.play().catch(() => {}); });
  };

  return (
    <div className="mirror-box">
    <div className="mirror" ref={box} role="img" aria-label="Short films of artificial gold-look jewellery catching the light">
      <span className="mirror-shine" aria-hidden="true" />
      <div className="mirror-glass">
        <img src={poster(FILMS[0].f)} alt="" width="600" height="1066" fetchpriority="high" />
        {[0, 1].map((k) => (
          <video key={k} ref={vids[k]} muted playsInline preload="none" onEnded={next} className={live && slot === k ? 'on' : ''} aria-hidden="true" tabIndex={-1} />
        ))}
      </div>
    </div>
      <button className="mirror-btn" onClick={toggle}>{paused ? <Play size={14} /> : <Pause size={14} />}{paused ? 'Play films' : 'Pause films'}</button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function Hero({ products, onOpen, storeInfo }) {
  const by = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const prices = products.map((p) => p.price).filter(Boolean);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const status = storeStatus();
  const put = (id, cls, depth) => {
    const p = by.get(id);
    return p ? (
      <button className={`lay ${cls}`} onClick={(e) => onOpen(p, e)} aria-label={`${p.name}, ${formatINR(p.price)}`}>
        <Piece product={p} dim depth={depth} eager alt="" big />
      </button>
    ) : null;
  };
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <h1><span>Hold it</span> <span>to the light.</span></h1>
        <p className="hero-sub">
          Artificial jewellery that looks like gold. Rings, earrings, chains and bangles set with crystal stones, {formatINR(lo)} to {formatINR(hi)}, from our shop in Banswara.
        </p>
        <div className="hero-cta">
          <a className="btn btn-gold" href="#shop">See all {products.length} pieces <ArrowRight size={18} /></a>
          <a className="btn btn-line" href="#visit">Visit the shop</a>
        </div>
        <p className="hero-status"><i className={status.open ? 'on' : ''} />{status.label}. {status.detail}. Najmi Bagh, Banswara.</p>
      </div>
      <div className="stage">
        <div className="stage-side left">
          {put('ring_3', 'l1', 0.05)}
          {put('earring_8', 'l2', 0.12)}
          {put('img4', 'l3', 0.08)}
        </div>
        <Mirror />
        <div className="stage-side right">
          {put('img21', 'r1', 0.1)}
          {put('img15', 'r2', 0.04)}
          {put('ring_7', 'r3', 0.13)}
        </div>
      </div>
      <p className="hero-hint"><span className="for-mouse">Move your cursor. The stones answer it.</span><span className="for-touch">Drag a finger across. The stones answer it.</span></p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
const FACE = { Rings: 'ring_1', Earrings: 'earring_7', Chains: 'chain_8', Bracelets: 'img9' };

export function Alcoves({ products, onPick }) {
  return (
    <section className="alcoves" aria-label="Shop by type">
      {CATS.map((c) => {
        const list = products.filter((p) => p.category === c);
        if (!list.length) return null;
        const face = list.find((p) => p.id === FACE[c]) || list[0];
        return (
          <button key={c} className="alcove" onClick={() => onPick(c)}>
            <span className="alcove-arch"><Piece product={face} alt="" /></span>
            <span className="alcove-name">{catName(c)}</span>
            <span className="alcove-info">{list.length} designs from {formatINR(Math.min(...list.map((p) => p.price)))}</span>
          </button>
        );
      })}
    </section>
  );
}

/* ------------------------------------------------------------------ */
export function Cell({ product, onOpen, inTray, onTray }) {
  return (
    <article className="cell">
      <button className="cell-open" onClick={(e) => onOpen(product, e)} aria-label={`${product.name}, ${formatINR(product.price)}`}>
        <Piece product={product} alt="" />
        <img className="stamp" src={LOGO_SRC} alt="" width="26" height="26" loading="lazy" />
      </button>
      <div className="cell-foot">
        <h3>{product.name}</h3>
        <b>{formatINR(product.price)}</b>
        <button className={`cell-add ${inTray ? 'is-in' : ''}`} onClick={() => onTray(product.id)} aria-pressed={inTray} aria-label={inTray ? `Take ${product.name} out of your tray` : `Put ${product.name} in your tray`}>
          {inTray ? <Check size={18} /> : <Plus size={18} />}
        </button>
      </div>
    </article>
  );
}

const SORTS = [['mix', 'Mixed'], ['low', 'Price, low to high'], ['high', 'Price, high to low'], ['az', 'Name, A to Z']];
const PAGE = 20;

export function Shop({ products, category, setCategory, onOpen, tray, onTray, onSearch }) {
  const [sort, setSort] = useState('mix');
  const [count, setCount] = useState(PAGE);
  useEffect(() => setCount(PAGE), [category, sort]);
  const list = useMemo(() => {
    const l = category === 'All' ? mixed(products) : spread(products.filter((p) => p.category === category));
    if (sort === 'low') l.sort((a, b) => a.price - b.price);
    if (sort === 'high') l.sort((a, b) => b.price - a.price);
    if (sort === 'az') l.sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }, [products, category, sort]);
  const left = list.length - count;
  return (
    <section className="shop" id="shop">
      <div className="shop-head">
        <h2>{category === 'All' ? 'Everything on the counter' : `All our ${catName(category).toLowerCase()}`}</h2>
        <p>Tap a piece to see it large. Press + to put it in your tray, then send the tray to us on WhatsApp.</p>
      </div>
      <div className="shop-bar">
        <div className="tabs" role="group" aria-label="Filter by type">
          {['All', ...CATS].map((c) => (
            <button key={c} className={category === c ? 'on' : ''} aria-pressed={category === c} onClick={() => setCategory(c)}>
              {catName(c)}<sup>{c === 'All' ? products.length : products.filter((p) => p.category === c).length}</sup>
            </button>
          ))}
        </div>
        <div className="shop-tools">
          <button className="btn-text" onClick={onSearch}><Search size={16} /> Search</button>
          <label><span className="sr">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          </label>
        </div>
      </div>
      <div className="counter" key={category + sort}>
        {list.slice(0, count).map((p) => <Cell key={p.id} product={p} onOpen={onOpen} inTray={tray.includes(p.id)} onTray={onTray} />)}
      </div>
      {left > 0 && <div className="shop-more"><button className="btn btn-line" onClick={() => setCount(list.length)}>Show the other {left}</button></div>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Budget tray                                                        */
/* ------------------------------------------------------------------ */
/* these two show another brand's name, so we never feature them automatically */
const NOT_FEATURED = ['img6', 'img26'];
function fillTray(products, budget) {
  const pool = products.filter((p) => p.price > 0 && !NOT_FEATURED.includes(p.id)).map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const out = [];
  const used = {};
  let rest = budget;
  for (let guard = 0; guard < 8; guard++) {
    const can = pool.filter((p) => p.price <= rest && !out.includes(p));
    if (!can.length) break;
    const least = Math.min(...can.map((p) => used[p.category] || 0));
    const p = can.find((x) => (used[x.category] || 0) === least);
    out.push(p);
    used[p.category] = (used[p.category] || 0) + 1;
    rest -= p.price;
  }
  return out;
}

export function Budget({ products, onOpen, tray, onKeep, storeInfo }) {
  const [budget, setBudget] = useState(500);
  const [turn, setTurn] = useState(0);
  const picks = useMemo(() => fillTray(products, budget), [products, budget, turn]);
  const total = picks.reduce((s, p) => s + p.price, 0);
  const wa = waLink(storeInfo.phone1Raw,
    `Hello Arwa 53 Collection, my budget is ${formatINR(budget)}. Are these available?\n${picks.map((p, i) => `${i + 1}. ${p.name} (${formatINR(p.price)})`).join('\n')}\nTotal: ${formatINR(total)}`);
  const kept = picks.length > 0 && picks.every((p) => tray.includes(p.id));
  return (
    <section className="budget" id="budget">
      <div className="budget-side">
        <h2>What does <output htmlFor="budget-range">{formatINR(budget)}</output> get you?</h2>
        <p>Slide to your budget and we lay out pieces that fit it. Shuffle until you like the tray.</p>
        <input id="budget-range" type="range" min="150" max="1500" step="50" value={budget} onChange={(e) => setBudget(Number(e.target.value))} style={{ '--at': `${((budget - 150) / 1350) * 100}%` }} aria-label="Your budget in rupees" aria-valuetext={formatINR(budget)} />
        <div className="budget-ends"><span>₹150</span><span>₹1,500</span></div>
        <p className="budget-sum"><b>{picks.length} {picks.length === 1 ? 'piece' : 'pieces'}, {formatINR(total)}</b>{budget > total ? ` and ${formatINR(budget - total)} left over` : ' exactly'}</p>
        <div className="budget-cta">
          <a className="btn btn-gold" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Ask for these on WhatsApp</a>
          <button className="btn btn-line" onClick={() => setTurn((t) => t + 1)}><Shuffle size={17} /> Shuffle</button>
          <button className="btn-text" onClick={() => onKeep(picks.map((p) => p.id))} disabled={kept}>{kept ? 'In your tray' : 'Keep these in my tray'}</button>
        </div>
      </div>
      <div className={`velvet-tray n${picks.length}`}>
        {picks.map((p, i) => (
          <button key={`${turn}-${p.id}`} className="slot" style={{ '--i': i }} onClick={(e) => onOpen(p, e)} aria-label={`${p.name}, ${formatINR(p.price)}`}>
            <Piece product={p} alt="" /><b>{formatINR(p.price)}</b>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Film({ f, label, cat, onPick }) {
  const v = useRef(null);
  const [on, setOn] = useState(false);
  const [held, setHeld] = useState(prefersReducedMotion);
  const hold = useRef(held);
  const play = () => {
    const el = v.current;
    if (!el.getAttribute('src')) el.src = film(f);
    el.play().then(() => setOn(true)).catch((e) => { if (e.name === 'NotAllowedError') { hold.current = true; setHeld(true); } });
  };
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.current.pause();
      else if (!hold.current) play();
    }, { threshold: 0.6 });
    io.observe(v.current);
    return () => io.disconnect();
  }, [f]);
  const toggle = () => {
    hold.current = !hold.current;
    setHeld(hold.current);
    if (hold.current) v.current.pause(); else play();
  };
  return (
    <figure className="film">
      <div className="film-glass">
        <img src={poster(f)} alt="" loading="lazy" width="600" height="1066" />
        <video ref={v} muted loop playsInline preload="none" className={on ? 'on' : ''} aria-label={label} />
      </div>
      <figcaption><b>{label}</b><button className="film-btn" onClick={toggle} aria-label={`${held ? 'Play' : 'Pause'} ${label}`}>{held ? <Play size={16} /> : <Pause size={16} />}</button><button className="btn-text" onClick={() => onPick(cat)}>See {catName(cat).toLowerCase()} <ArrowRight size={15} /></button></figcaption>
    </figure>
  );
}

export function Films({ onPick }) {
  return (
    <section className="films">
      <h2>In motion</h2>
      <div className="film-row" tabIndex={0} role="group" aria-label="Short films, scroll sideways">{FILMS.map((x) => <Film key={x.f} {...x} onPick={onPick} />)}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
const FAQS = [
  ['How do I buy a piece?', 'Add what you like to your tray and send it to us on WhatsApp. We reply with what is available, and you can come to the shop to try it on.'],
  ['Can I try things on first?', 'Yes. Come to the shop in Najmi Bagh, Nai Abadi, and try on anything you like.'],
  ['Do you resize or make custom pieces?', 'No. We do not resize and we do not take custom orders. Every piece is sold exactly as you see it, so please try it on first.'],
  ['Are the stones real?', 'No. They are artificial stones. Names like Emerald-Tone, Ruby-Tone and Sapphire-Tone describe the colour, not the gem.'],
];

export function GoodToKnow({ products }) {
  const from = Math.min(...products.map((p) => p.price).filter(Boolean));
  return (
    <section className="know" id="good-to-know">
      <div className="know-in">
        <div>
          <h2>It looks like gold.<br />It starts at {formatINR(from)}.</h2>
          <p>Everything we sell is artificial jewellery with a gold-look finish. It is not gold and we will never tell you it is. You get the shine for a wedding, a festival or a Tuesday, without worrying about it.</p>
        </div>
        <div className="faq">
          {FAQS.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}<Plus size={20} /></summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
export function Visit({ storeInfo, onToast }) {
  const status = storeStatus();
  const [map, setMap] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    /* the map is someone else's page and heavy: load it once the visitor has arrived and stopped scrolling */
    let t = 0;
    let near = false;
    const wait = () => { clearTimeout(t); if (near) t = setTimeout(() => { setMap(true); stop(); }, 260); };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; wait(); });
    const stop = () => { clearTimeout(t); io.disconnect(); window.removeEventListener('scroll', wait); };
    io.observe(ref.current);
    window.addEventListener('scroll', wait, { passive: true });
    return stop;
  }, []);
  const ist = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
  const today = ist.getDay() === 0 ? 1 : 0;
  const copy = async () => {
    try { await navigator.clipboard.writeText(storeInfo.address); onToast('Address copied'); } catch (e) { onToast('Could not copy. Press and hold the address instead.'); }
  };
  return (
    <section className="visit" id="visit" ref={ref}>
      <div className="visit-in">
        <div className="visit-copy">
          <h2>Come and try it on</h2>
          <p className="visit-status"><i className={status.open ? 'on' : ''} /><b>{status.label}.</b> {status.detail}.</p>
          <address>{storeInfo.address}</address>
          <dl>{storeInfo.hours.map((h, i) => <div key={h.days} className={i === today ? 'today' : ''}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>
          <div className="visit-cta">
            <a className="btn btn-dark" href={storeInfo.googleMapsUrl} target="_blank" rel="noopener noreferrer"><Navigation size={17} /> Get directions</a>
            <button className="btn btn-line dark" onClick={copy}><Copy size={16} /> Copy address</button>
          </div>
          <ul className="phones">
            {storeInfo.contacts.map((c) => (
              <li key={c.raw}><b>{c.number}</b><a href={`tel:${c.number.replace(/\s/g, '')}`}><Phone size={16} /> Call</a><a href={`https://wa.me/${c.raw}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp</a></li>
            ))}
          </ul>
        </div>
        <div className="map">{map && <iframe title="Map showing Arwa 53 Collection in Banswara" src={storeInfo.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}</div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
export function Footer({ storeInfo, onAdmin, onPick }) {
  return (
    <footer className="foot">
      <img src={LOGO_SRC} alt="Arwa 53 Collection logo" width="96" height="96" loading="lazy" />
      <Wordmark />
      <p>Artificial jewellery with a gold-look finish. Banswara, Rajasthan.</p>
      <nav aria-label="Footer">
        {CATS.map((c) => <a key={c} href="#shop" onClick={(e) => { e.preventDefault(); onPick(c); }}>{catName(c)}</a>)}
        <a href="#visit">Visit</a>
        <a href={storeInfo.whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </nav>
      <div className="maker">
        <div><b>Want a website for your business?</b><span>Designed &amp; built by Mufaddal Mustansir Gheewala</span></div>
        <div>
          <a className="btn btn-line" href="https://wa.me/918619338794?text=Hello%20Mufaddal%2C%20I%20saw%20the%20Arwa%2053%20Collection%20website%20and%20loved%20it!%20I%20would%20like%20to%20inquire%20about%20building%20a%20website%20for%20my%20business." target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp</a>
          <a className="btn btn-line" href="tel:+918619338794"><Phone size={16} /> Call</a>
        </div>
      </div>
      <div className="foot-end">
        <span>© {new Date().getFullYear()} Arwa 53 Collection</span>
        <button onClick={onAdmin}><Lock size={12} /> Staff login</button>
      </div>
    </footer>
  );
}

export function Dock({ trayCount, onTray, storeInfo }) {
  return (
    <nav className="dock" aria-label="Quick actions">
      <a href="#shop"><Grid3x3 size={20} />Shop</a>
      <button onClick={onTray}><Layers size={20} />Tray{trayCount > 0 && <em key={trayCount}>{trayCount}</em>}</button>
      <a href={storeInfo.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} />WhatsApp</a>
      <a href="#visit"><Store size={20} />Visit</a>
    </nav>
  );
}
