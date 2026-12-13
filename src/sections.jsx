import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, Heart, Menu, X, ArrowRight, ArrowUpRight, MessageCircle, Phone, MapPin, Clock, Copy,
  Navigation, Gem, Sparkles, Gift, Ruler, ChevronLeft, ChevronRight, ChevronDown, Volume2, VolumeX,
  Lock, ArrowUp, Store, Home, SlidersHorizontal,
} from 'lucide-react';
import { Reveal, Img, CountUp, useMagnetic, prefersReducedMotion } from './ui.jsx';
import { CATEGORIES, CATEGORY_COPY, LOGO_SRC, formatINR, storeStatus, waLink, thumbOf, imgSet } from './data.js';

const HERO_VIDEOS = ['video3.mp4', 'video4.mp4', 'video5.mp4', 'video1.mp4', 'video2.mp4'];

/* ------------------------------------------------------------------ */
/*  Announcement ribbon                                                */
/* ------------------------------------------------------------------ */
export function Announcement({ storeInfo }) {
  const items = [
    'Artificial jewellery with a gold look — from ₹150',
    `Visit our boutique · ${storeInfo.shortAddress}`,
    'Try every piece in store before you decide',
    `WhatsApp us · ${storeInfo.phone1}`,
  ];
  const row = (k) => (
    <div className="announce-row" key={k} aria-hidden={k === 'b'}>
      {items.map((t) => (<span key={t}><Sparkles size={12} /> {t}</span>))}
    </div>
  );
  return (
    <div className="announce" role="region" aria-label="Store announcements">
      <div className="announce-track">{row('a')}{row('b')}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */
const NAV = [
  { href: '#shop', label: 'Shop' },
  { href: '#lookbook', label: 'Lookbook' },
  { href: '#promise', label: 'Our promise' },
  { href: '#visit', label: 'Visit us' },
];

export function Header({ wishCount, onSearch, onWish, onLogo, storeInfo }) {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setSolid(y > 24);
      if (y > 420 && y > lastY.current + 6) setHidden(true);
      else if (y < lastY.current - 6 || y < 120) setHidden(false);
      lastY.current = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', menu);
    return () => document.body.classList.remove('no-scroll');
  }, [menu]);

  useEffect(() => {
    document.documentElement.dataset.hdr = hidden ? 'hidden' : 'shown';
  }, [hidden]);

  const cta = useMagnetic(0.2);

  return (
    <>
      <header className={`site-header ${solid ? 'is-solid' : ''} ${hidden && !menu ? 'is-hidden' : ''}`}>
        <div className="site-header-inner">
          <a href="#top" className="brand" onClick={onLogo} aria-label="Arwa 53 Collection — home">
            <span className="brand-seal"><img src={LOGO_SRC} alt="" width="48" height="48" /></span>
            <span className="brand-text">
              <span className="brand-name">Arwa53</span>
              <span className="brand-sub"><i /><em>Collection</em><i /></span>
            </span>
          </a>

          <nav className="nav" aria-label="Primary">
            {NAV.map((n) => (<a key={n.href} href={n.href} className="nav-link">{n.label}</a>))}
          </nav>

          <div className="header-actions">
            <button className="icon-btn" onClick={onSearch} aria-label="Search the collection"><Search size={19} /></button>
            <button className="icon-btn" onClick={onWish} aria-label={`Saved pieces (${wishCount})`}>
              <Heart size={19} fill={wishCount ? 'currentColor' : 'none'} className={wishCount ? 'text-rose' : ''} />
              {wishCount > 0 && <span className="count-dot" key={wishCount}>{wishCount}</span>}
            </button>
            <a
              ref={cta}
              className="btn btn-gold btn-sm header-cta"
              href={storeInfo.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={15} /> <span>WhatsApp</span>
            </a>
            <button className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={22} /></button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu ${menu ? 'is-open' : ''}`} aria-hidden={!menu}>
        <div className="mobile-menu-top">
          <span className="brand-name">Arwa53 <span className="brand-sub inline"><i /><em>Collection</em><i /></span></span>
          <button className="icon-btn" onClick={() => setMenu(false)} aria-label="Close menu"><X size={24} /></button>
        </div>
        <nav className="mobile-menu-links">
          {NAV.map((n, i) => (
            <a key={n.href} href={n.href} onClick={() => setMenu(false)} style={{ '--i': i }}>
              <span>{`0${i + 1}`}</span>{n.label}
            </a>
          ))}
        </nav>
        <div className="mobile-menu-foot">
          <a className="btn btn-gold" href={storeInfo.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> Chat on WhatsApp</a>
          <a className="btn btn-ghost" href={`tel:${storeInfo.phone1}`}><Phone size={17} /> {storeInfo.phone1}</a>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */
function Words({ text, base = 0, className = '' }) {
  return text.split(' ').map((w, i) => (
    <React.Fragment key={w + i}>
      <span className={`w ${className}`}>
        <span style={{ '--wi': base + i }}>{w}</span>
      </span>{' '}
    </React.Fragment>
  ));
}

export function Hero({ products, onOpen, onShop, storeInfo, ready }) {
  const [vi, setVi] = useState(0);
  const heroRef = useRef(null);
  const vidRef = useRef(null);
  const bars = useRef([]);
  const [status, setStatus] = useState(storeStatus());

  useEffect(() => {
    const t = setInterval(() => setStatus(storeStatus()), 60000);
    return () => clearInterval(t);
  }, []);

  /* only play the showreel while the hero is on screen (saves battery + keeps scrolling smooth) */
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(([e]) => {
      const v = vidRef.current;
      if (!v) return;
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else v.pause();
    }, { threshold: 0.05 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* gentle mouse parallax */
  useEffect(() => {
    const el = heroRef.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const move = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    };
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, []);

  const next = () => setVi((v) => (v + 1) % HERO_VIDEOS.length);
  const prev = () => setVi((v) => (v - 1 + HERO_VIDEOS.length) % HERO_VIDEOS.length);

  useEffect(() => {
    bars.current.forEach((b, i) => { if (b) b.style.transform = `scaleX(${i < vi ? 1 : 0})`; });
    const v = vidRef.current;
    if (v) { v.load(); const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  }, [vi]);

  const onTime = () => {
    const v = vidRef.current;
    const b = bars.current[vi];
    if (v && b && v.duration) b.style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
  };

  const picks = useMemo(() => {
    const nb = products.filter((p) => p.category !== 'Bracelets');
    return {
      a: nb.find((p) => p.badge === 'Bestseller') || nb[0],
      b: nb.filter((p) => p.badge === 'New Arrival')[1] || nb[1],
    };
  }, [products]);

  const primary = useMagnetic(0.22);

  return (
    <section id="top" className={`hero ${ready ? 'is-ready' : ''}`} ref={heroRef}>
      <div className="hero-glow hero-glow-a" aria-hidden="true" />
      <div className="hero-glow hero-glow-b" aria-hidden="true" />

      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-pill">
            <span className={`pulse-dot ${status.open ? 'on' : ''}`} />
            <strong>{status.label}</strong>
            <span className="sep" />
            <span>{status.detail}</span>
          </div>

          <h1 className="hero-title">
            <span className="line"><Words text="Wear a little" base={0} /></span>
            <span className="line gold-text"><Words text="sparkle every day." base={3} /></span>
          </h1>

          <p className="hero-sub">
            Artificial jewellery that looks like gold — rings, earrings, chains and bangles with sparkling crystal stones —
            handpicked in Banswara and priced from <strong>₹150</strong>.
          </p>

          <div className="hero-cta">
            <a ref={primary} href="#shop" className="btn btn-gold btn-lg" onClick={onShop}>
              Explore the collection <ArrowRight size={18} />
            </a>
            <a className="btn btn-ghost btn-lg" href={storeInfo.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} /> Chat with us
            </a>
          </div>

          <ul className="hero-trust">
            <li><Gem size={16} /> Try on in store</li>
            <li><Sparkles size={16} /> Looks like gold</li>
            <li><Gift size={16} /> Gift-ready packaging</li>
          </ul>
        </div>

        <div className="hero-visual">
          <div className="arch" style={{ '--tx': 'calc(var(--px, 0) * -14px)', '--ty': 'calc(var(--py, 0) * -10px)' }}>
            <div className="arch-frame">
              <video
                ref={vidRef}
                className="arch-video"
                src={HERO_VIDEOS[vi]}
                muted
                playsInline
                autoPlay
                preload="metadata"
                onEnded={next}
                onTimeUpdate={onTime}
                aria-label="Arwa 53 Collection showreel"
              />
              <div className="arch-shade" />
              <div className="story-bars" aria-hidden="true">
                {HERO_VIDEOS.map((_, i) => (
                  <span key={i}><i ref={(el) => (bars.current[i] = el)} /></span>
                ))}
              </div>
              <button className="story-hit story-prev" onClick={prev} aria-label="Previous video" />
              <button className="story-hit story-next" onClick={next} aria-label="Next video" />
            </div>
          </div>

          <div className="hero-meta">
            <div className="orbit" aria-hidden="true">
            <svg viewBox="0 0 200 200" className="orbit-svg">
              <defs><path id="circ" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
              <text><textPath href="#circ" startOffset="0">ARWA53 COLLECTION ✦ BANSWARA ✦ ARTIFICIAL JEWELLERY ✦</textPath></text>
            </svg>
            <span className="orbit-logo"><img src={LOGO_SRC} alt="" width="84" height="84" /></span>
            </div>

            <div className="hero-picks">
              {[['a', 'Customer favourite'], ['b', 'New arrival']].map(([k, label]) => picks[k] && (
                <button key={k} className="mini-card" onClick={() => onOpen(picks[k])}>
                  <img src={thumbOf(picks[k].image)} alt="" width="44" height="55" />
                  <span>
                    <em>{label}</em>
                    <strong>{picks[k].name}</strong>
                    <b>{formatINR(picks[k].price)}</b>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <a href="#shop" className="scroll-cue" aria-label="Scroll to the collection" onClick={onShop}>
        <span>Scroll</span><i />
      </a>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Big ticker                                                         */
/* ------------------------------------------------------------------ */
export function Ticker() {
  const words = ['Rings', 'Earrings', 'Chains', 'Bangles', 'Bracelets', 'Crystal', 'Gold look'];
  const row = (k) => (
    <div className="ticker-row" key={k} aria-hidden={k === 'b'}>
      {words.map((w, i) => (<span key={w}>{w}<Sparkles size={22} /></span>))}
    </div>
  );
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">{row('a')}{row('b')}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared section heading                                             */
/* ------------------------------------------------------------------ */
export function SectionHead({ eyebrow, title, accent, text, align = 'center', light = false }) {
  return (
    <Reveal className={`section-head ${align} ${light ? 'light' : ''}`}>
      <span className="eyebrow"><i /> {eyebrow} <i /></span>
      <h2 className="section-title">
        {title} {accent && <em className="gold-text">{accent}</em>}
      </h2>
      {text && <p className="section-text">{text}</p>}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/*  Category tiles                                                     */
/* ------------------------------------------------------------------ */
export function CategoryTiles({ products, onPick }) {
  const tiles = ['Rings', 'Earrings', 'Chains', 'Bracelets'].map((cat, i) => {
    const list = products.filter((p) => p.category === cat);
    const cover = list.find((p) => p.badge === 'Signature') || list[0];
    const min = list.length ? Math.min(...list.map((p) => p.price)) : 0;
    return { cat, cover, count: list.length, min, n: i + 1 };
  });
  const label = { Rings: 'Rings', Earrings: 'Earrings', Chains: 'Chains', Bracelets: 'Bangles' };
  return (
    <section className="block" id="collections">
      <SectionHead eyebrow="Shop by category" title="Four ways to" accent="shine" text="Start with what you love most. Every collection is handpicked in-store." />
      <div className="tiles">
        {tiles.map((t, i) => (
          <Reveal key={t.cat} delay={i * 90} variant="scale">
            <button className="tile" onClick={() => onPick(t.cat)} aria-label={`Shop ${label[t.cat]}`}>
              <span className="tile-media">
                {t.cover && <Img src={thumbOf(t.cover.image)} srcSet={imgSet(t.cover.image)} sizes="(max-width: 700px) 50vw, 25vw" alt={`${label[t.cat]} from Arwa53`} />}
                <span className="tile-shade" />
              </span>
              <span className="tile-body">
                <strong>{label[t.cat]}</strong>
                <small>{t.count} designs · from {formatINR(t.min)}</small>
              </span>
              <span className="tile-arrow"><ArrowUpRight size={20} /></span>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Product card                                                       */
/* ------------------------------------------------------------------ */
export function ProductCard({ product, onOpen, wished, onWish, storeInfo, index = 0, compact = false }) {
  const ref = useRef(null);
  const [burst, setBurst] = useState(false);

  const spot = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const heart = (e) => {
    e.stopPropagation();
    onWish(product.id);
    if (!wished) { setBurst(true); setTimeout(() => setBurst(false), 700); }
  };

  const wa = waLink(
    storeInfo.phone1Raw,
    `Hello Arwa 53 Collection, I would like to inquire about "${product.name}" (${formatINR(product.price)}). Is this available at your store?`
  );

  return (
    <Reveal delay={compact ? 0 : (index % 4) * 70} className={compact ? 'pcard-wrap compact' : 'pcard-wrap'}>
      <article
        className="pcard"
        ref={ref}
        onPointerMove={spot}
        onClick={() => onOpen(product)}
        onKeyDown={(e) => { if (e.key === 'Enter') onOpen(product); }}
        tabIndex={0}
        aria-label={`${product.name}, ${formatINR(product.price)}`}
      >
        <div className="pcard-media">
          {product.image
            ? <Img src={thumbOf(product.image)} srcSet={imgSet(product.image)} sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw" alt={product.name} />
            : <div className="pcard-empty"><Gem size={34} /></div>}
          <span className="pcard-spot" />
          {product.badge && product.badge !== 'None' && <span className="badge">{product.badge}</span>}
          <button className={`heart-btn ${wished ? 'on' : ''}`} onClick={heart} aria-label={wished ? 'Remove from saved' : 'Save this piece'} aria-pressed={wished}>
            <Heart size={17} fill={wished ? 'currentColor' : 'none'} />
            {burst && <span className="burst" aria-hidden="true">{Array.from({ length: 7 }).map((_, i) => <i key={i} style={{ '--a': `${i * (360 / 7)}deg` }} />)}</span>}
          </button>
          <span className="pcard-quick">Quick view <ArrowUpRight size={14} /></span>
        </div>
        <div className="pcard-body">
          <small>{product.category === 'Bracelets' ? 'Bangles' : product.category}</small>
          <h3>{product.name}</h3>
          <div className="pcard-foot">
            <b>{formatINR(product.price)}</b>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="wa-mini"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Ask about ${product.name} on WhatsApp`}
            >
              <MessageCircle size={16} />
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/*  Featured rail (most loved)                                         */
/* ------------------------------------------------------------------ */
export function FeaturedRail({ products, onOpen, wishlist, onWish, storeInfo }) {
  const railRef = useRef(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const list = useMemo(() => {
    const feat = products.filter((p) => p.badge && p.badge !== 'None');
    const nb = feat.filter((p) => p.category !== 'Bracelets');
    return [...nb, ...feat.filter((p) => p.category === 'Bracelets')].slice(0, 12);
  }, [products]);

  const scrollBy = (dir) => {
    const el = railRef.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 640), behavior: 'smooth' });
  };

  const onDown = (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = railRef.current;
    drag.current = { down: true, x: e.clientX, left: el.scrollLeft, moved: false };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    railRef.current.scrollLeft = d.left - dx;
  };
  const onUp = () => { drag.current.down = false; };
  const onClickCapture = (e) => {
    if (drag.current.moved) { e.stopPropagation(); e.preventDefault(); drag.current.moved = false; }
  };

  if (!list.length) return null;
  return (
    <section className="block rail-block" id="favourites">
      <div className="rail-head">
        <SectionHead eyebrow="The edit" title="Most-loved" accent="pieces" align="left" text="The designs our customers ask for again and again." />
        <div className="rail-btns">
          <button className="circle-btn" onClick={() => scrollBy(-1)} aria-label="Scroll left"><ChevronLeft size={20} /></button>
          <button className="circle-btn" onClick={() => scrollBy(1)} aria-label="Scroll right"><ChevronRight size={20} /></button>
        </div>
      </div>
      <div
        className="rail"
        ref={railRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        onClickCapture={onClickCapture}
      >
        {list.map((p) => (
          <div className="rail-item" key={p.id}>
            <ProductCard compact product={p} onOpen={onOpen} wished={wishlist.includes(p.id)} onWish={onWish} storeInfo={storeInfo} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Catalogue                                                          */
/* ------------------------------------------------------------------ */
const PAGE = 12;
const SORTS = [
  { v: 'featured', l: 'Featured' },
  { v: 'low', l: 'Price: low to high' },
  { v: 'high', l: 'Price: high to low' },
  { v: 'az', l: 'Name: A to Z' },
];

export function Catalog({ products, category, setCategory, search, setSearch, onOpen, wishlist, onWish, storeInfo }) {
  const [sort, setSort] = useState('featured');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => { setShown(PAGE); }, [category, search, sort]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) =>
      (category === 'All' || p.category === category) &&
      (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.badge || '').toLowerCase().includes(q))
    );
    if (sort === 'featured' && category === 'All') {
      // interleave categories so the first screen shows variety
      const groups = ['Rings', 'Earrings', 'Chains', 'Bracelets'].map((c) => list.filter((p) => p.category === c));
      const rest = list.filter((p) => !['Rings', 'Earrings', 'Chains', 'Bracelets'].includes(p.category));
      const out = [];
      const max = Math.max(...groups.map((g) => g.length));
      for (let i = 0; i < max; i++) groups.forEach((g) => g[i] && out.push(g[i]));
      list = [...out, ...rest];
    }
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, category, search, sort]);

  const visible = filtered.slice(0, shown);
  const copy = CATEGORY_COPY[category] || CATEGORY_COPY.All;
  const countFor = (c) => (c === 'All' ? products.length : products.filter((p) => p.category === c).length);
  const label = (c) => (c === 'Bracelets' ? 'Bangles' : c);

  return (
    <section className="block catalog" id="shop">
      <SectionHead eyebrow={copy.eyebrow} title={copy.title} text={copy.text} key={category} />

      <div className="filter-bar">
        <div className="pills" role="tablist" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={category === c}
              className={`pill ${category === c ? 'on' : ''}`}
              onClick={() => setCategory(c)}
            >
              {label(c)} <em>{countFor(c)}</em>
            </button>
          ))}
        </div>
        <div className="filter-tools">
          <label className="search-field">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search designs…"
              aria-label="Search designs"
            />
            {search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}
          </label>
          <label className="sort-field">
            <SlidersHorizontal size={15} />
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort pieces">
              {SORTS.map((s) => (<option key={s.v} value={s.v}>{s.l}</option>))}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <Search size={30} />
          <h3>No pieces match “{search}”</h3>
          <p>Try a different word, or browse a full collection.</p>
          <button className="btn btn-gold btn-sm" onClick={() => { setSearch(''); setCategory('All'); }}>Show everything</button>
        </div>
      ) : (
        <>
          <div className="grid" key={`${category}-${sort}-${search}`}>
            {visible.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onOpen={onOpen} wished={wishlist.includes(p.id)} onWish={onWish} storeInfo={storeInfo} />
            ))}
          </div>
          <div className="more">
            <p>Showing <b>{visible.length}</b> of <b>{filtered.length}</b> pieces</p>
            <div className="more-bar"><i style={{ width: `${(visible.length / filtered.length) * 100}%` }} /></div>
            {visible.length < filtered.length && (
              <button className="btn btn-ghost" onClick={() => setShown((s) => s + PAGE)}>
                Show {Math.min(PAGE, filtered.length - visible.length)} more <ChevronDown size={16} />
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Lookbook (dark, reels)                                             */
/* ------------------------------------------------------------------ */
function Reel({ src, i }) {
  const vref = useRef(null);
  const wrap = useRef(null);
  const [muted, setMuted] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    const v = vref.current;
    if (!el || !v) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.getAttribute('src')) v.setAttribute('src', src);
        const p = v.play(); if (p && p.catch) p.catch(() => {});
      } else {
        v.pause();
      }
    }, { threshold: 0.55 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [src]);

  return (
    <div className={`reel ${loaded ? 'is-loaded' : ''}`} ref={wrap}>
      <video
        ref={vref}
        muted={muted}
        loop
        playsInline
        preload="none"
        onLoadedData={() => setLoaded(true)}
        aria-label={`Lookbook reel ${i + 1}`}
      />
      <div className="reel-shade" />
      <span className="reel-tag">Reel 0{i + 1}</span>
      <button className="reel-sound" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Turn sound on' : 'Mute'}>
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>
    </div>
  );
}

export function Lookbook() {
  const order = ['video1.mp4', 'video2.mp4', 'video3.mp4', 'video4.mp4', 'video5.mp4'];
  return (
    <section className="lookbook" id="lookbook">
      <div className="lookbook-glow" aria-hidden="true" />
      <SectionHead light eyebrow="The lookbook" title="See it" accent="shimmer" text="Watch the collection catch the light." />
      <div className="reels">
        {order.map((s, i) => (
          <Reveal key={s} delay={i * 80} variant="up" className="reel-wrap"><Reel src={s} i={i} /></Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Promise + steps + FAQ                                              */
/* ------------------------------------------------------------------ */
export function Promise({ productCount, storeInfo }) {
  const cards = [
    { icon: Gem, t: 'Try before you decide', d: 'Visit our Banswara boutique and try on any piece with a styling hand.' },
    { icon: Sparkles, t: 'Honest about what it is', d: 'Artificial jewellery that looks like gold — priced for everyday wear, never passed off as real gold.' },
    { icon: Gift, t: 'Gift-ready packaging', d: 'Every piece can be wrapped beautifully for birthdays, weddings and special days.' },
    { icon: MessageCircle, t: 'Chat-first service', d: 'Message us on WhatsApp for availability, photos and styling advice.' },
  ];
  return (
    <section className="block promise" id="promise">
      <SectionHead eyebrow="Our promise" title="Gold look," accent="friendly prices" text="Artificial jewellery with the look of gold, in a boutique setting, at the price of an everyday treat." />

      <div className="stats">
        <Reveal className="stat"><b><CountUp to={productCount} suffix="+" /></b><span>Designs in the collection</span></Reveal>
        <Reveal className="stat" delay={80}><b><CountUp to={150} prefix="₹" /></b><span>Prices start at</span></Reveal>
        <Reveal className="stat" delay={160}><b><CountUp to={4} /></b><span>Signature collections</span></Reveal>
        <Reveal className="stat" delay={240}><b><CountUp to={7} /></b><span>Days a week we are open</span></Reveal>
      </div>

      <div className="cards4">
        {cards.map((c, i) => (
          <Reveal key={c.t} delay={i * 90} className="pcard4">
            <span className="pcard4-ico"><c.icon size={24} /></span>
            <h3>{c.t}</h3>
            <p>{c.d}</p>
          </Reveal>
        ))}
      </div>

      <div className="steps">
        <Reveal className="step"><span>01</span><h4>Discover</h4><p>Browse the collection and save your favourites with the heart.</p></Reveal>
        <Reveal className="step" delay={100}><span>02</span><h4>Message us</h4><p>Send the pieces to us on WhatsApp and we confirm availability.</p></Reveal>
        <Reveal className="step" delay={200}><span>03</span><h4>Try &amp; take home</h4><p>Visit the store at {storeInfo.shortAddress.split(',')[0]}, try it on and make it yours.</p></Reveal>
      </div>
    </section>
  );
}

const FAQS = [
  { q: 'Is this real gold?', a: 'No. Everything we sell is artificial (imitation) jewellery. It is made to look like gold, with sparkling crystal stones, at an everyday price.' },
  { q: 'How do I order a piece?', a: 'Tap the WhatsApp button on any design (or save several and send your whole wishlist). We confirm availability, and you can visit the store to try it on.' },
  { q: 'Can I try pieces before buying?', a: 'Yes. Drop into the boutique in Najmi Bagh, Nai Abadi, Banswara — try on anything you like with our team.' },
  { q: 'Do you take custom orders or do resizing?', a: 'No — we do not offer custom orders or resizing. Every piece is sold as you see it, so please try it on in the store first.' },
];

export function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section className="block faq" id="faq">
      <SectionHead eyebrow="Good to know" title="Questions," accent="answered" />
      <div className="faq-list">
        {FAQS.map((f, i) => (
          <Reveal key={f.q} delay={i * 60} className={`faq-item ${open === i ? 'open' : ''}`}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <span>{f.q}</span><ChevronDown size={20} />
            </button>
            <div className="faq-a"><div><p>{f.a}</p></div></div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Visit us                                                           */
/* ------------------------------------------------------------------ */
export function Visit({ storeInfo, onToast }) {
  const status = storeStatus();
  const todayIdx = (() => {
    const ist = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
    return ist.getDay() === 0 ? 1 : 0;
  })();

  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); onToast(msg); } catch (e) { onToast(text); }
  };

  return (
    <section className="block visit" id="visit">
      <SectionHead eyebrow="Visit the boutique" title="Come say" accent="hello" text="Pop in, try something on and let us style you. We are right next to Mewad Hospital, opposite Vaibhav Opticals." />
      <div className="visit-grid">
        <Reveal className="visit-card" variant="up">
          <div className={`status-chip ${status.open ? 'open' : ''}`}>
            <span className={`pulse-dot ${status.open ? 'on' : ''}`} />
            <strong>{status.label}</strong> · {status.detail}
          </div>

          <h3>Arwa 53 Collection</h3>
          <p className="addr"><MapPin size={18} /> {storeInfo.address}</p>

          <ul className="hours">
            {storeInfo.hours.map((h, i) => (
              <li key={h.days} className={i === todayIdx ? 'today' : ''}>
                <Clock size={15} /><span>{h.days}</span><b>{h.time}</b>
              </li>
            ))}
          </ul>

          <div className="visit-actions">
            <a className="btn btn-gold" href={storeInfo.googleMapsUrl} target="_blank" rel="noopener noreferrer"><Navigation size={17} /> Get directions</a>
            <a className="btn btn-ghost" href={`tel:${storeInfo.phone1}`}><Phone size={17} /> Call</a>
            <button className="btn btn-ghost" onClick={() => copy(storeInfo.address, 'Store address copied ✓')}><Copy size={16} /> Copy address</button>
          </div>

          <div className="contact-lines">
            {storeInfo.contacts.map((c) => (
              <a key={c.raw} href={`https://wa.me/${c.raw}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} /><span><b>{c.number}</b><small>{c.label}</small></span><ArrowUpRight size={16} />
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal className="map-card" variant="scale" delay={120}>
          <iframe
            title="Arwa 53 Collection on the map"
            src={storeInfo.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a className="map-pin" href={storeInfo.googleMapsUrl} target="_blank" rel="noopener noreferrer">
            <MapPin size={15} /> Open in Google Maps <ArrowUpRight size={14} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */
export function Footer({ storeInfo, onAdmin, onPick }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-mega" aria-hidden="true">Arwa53</div>
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-seal big"><img src={LOGO_SRC} alt="Arwa 53 Collection logo" width="72" height="72" loading="lazy" /></span>
          <p>Artificial jewellery with a gold look, handpicked in Banswara. Made to be worn, gifted and remembered.</p>
          <a className="btn btn-gold btn-sm" href={storeInfo.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> WhatsApp us</a>
        </div>

        <div className="footer-col">
          <h5>Shop</h5>
          {['Rings', 'Earrings', 'Chains', 'Bracelets'].map((c) => (
            <a key={c} href="#shop" onClick={() => onPick(c)}>{c === 'Bracelets' ? 'Bangles & bracelets' : c}</a>
          ))}
        </div>

        <div className="footer-col">
          <h5>Visit</h5>
          <p>{storeInfo.address}</p>
          {storeInfo.hours.map((h) => (<p key={h.days}><b>{h.days}</b><br />{h.time}</p>))}
        </div>

        <div className="footer-col">
          <h5>Talk to us</h5>
          {storeInfo.contacts.map((c) => (<a key={c.raw} href={`tel:${c.number}`}>{c.number}</a>))}
          <a href={storeInfo.googleMapsUrl} target="_blank" rel="noopener noreferrer">Find us on Google Maps</a>
        </div>
      </div>

      <div className="footer-maker">
        <div>
          <strong>Loved this website? Want one for your business?</strong>
          <span>Designed &amp; built by Mufaddal Mustansir Gheewala — fast, beautiful websites for local brands.</span>
        </div>
        <div className="footer-maker-btns">
          <a className="btn btn-gold btn-sm" href="https://wa.me/918619338794?text=Hello%20Mufaddal%2C%20I%20saw%20the%20Arwa%2053%20Collection%20website%20and%20loved%20it!%20I%20would%20like%20to%20inquire%20about%20building%20a%20website%20for%20my%20business." target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> WhatsApp</a>
          <a className="btn btn-ghost btn-sm" href="tel:+918619338794"><Phone size={15} /> Call</a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {year} Arwa 53 Collection · All rights reserved.</span>
        <span className="credit">Designed &amp; built by <b>Mufaddal Mustansir Gheewala</b></span>
        <button onClick={onAdmin} className="staff-btn" title="Staff portal (Ctrl+Shift+A)"><Lock size={11} /> Staff login</button>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating actions                                                   */
/* ------------------------------------------------------------------ */
export function FloatingActions({ storeInfo, showTop }) {
  return (
    <>
      <button
        className={`to-top ${showTop ? 'show' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <ArrowUp size={18} />
      </button>
      <a className={`wa-float ${showTop ? 'compact' : ''}`} href={storeInfo.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
        <MessageCircle size={22} /><span>Chat with us</span>
      </a>
    </>
  );
}

export function MobileDock({ storeInfo, wishCount, onWish }) {
  return (
    <nav className="dock" aria-label="Quick actions">
      <a href="#shop"><Home size={20} /><span>Shop</span></a>
      <button onClick={onWish}>
        <Heart size={20} /><span>Saved</span>
        {wishCount > 0 && <i>{wishCount}</i>}
      </button>
      <a className="dock-main" href={storeInfo.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
        <MessageCircle size={24} />
      </a>
      <a href={`tel:${storeInfo.phone1}`}><Phone size={20} /><span>Call</span></a>
      <a href="#visit"><Store size={20} /><span>Visit</span></a>
    </nav>
  );
}
