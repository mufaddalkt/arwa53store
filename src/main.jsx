import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import './styles.css';
import { loadProducts, loadStoreInfo, loadWishlist } from './data.js';
import { Toast, prefersReducedMotion } from './ui.jsx';
import { startLight } from './light.js';
import { Header, Hero, Alcoves, Shop, Budget, Films, GoodToKnow, Visit, Footer, Dock } from './sections.jsx';
import { ProductView, TrayDrawer, SearchBox } from './overlays.jsx';
import { AdminModal } from './admin.jsx';

const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

function App() {
  const [products, setProducts] = useState(loadProducts);
  const [storeInfo, setStoreInfo] = useState(loadStoreInfo);
  const [tray, setTray] = useState(loadWishlist);
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const [trayOpen, setTrayOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toast, setToast] = useState({ msg: '', show: false });
  const glow = useRef(null);
  const toastTimer = useRef(0);
  const taps = useRef([]);

  function say(msg) {
    setToast({ msg, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2400);
  }

  useEffect(() => {
    startLight(glow.current);
    /* older versions stored invented visitor records in this browser; clear them */
    try { ['arwa53_visitor_logs', 'arwa53_visitor_count'].forEach((k) => localStorage.removeItem(k)); } catch (e) {}
  }, []);

  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'a' || e.key === 'A')) { e.preventDefault(); setAdminOpen((p) => !p); }
      if (e.key === '/' && !/input|textarea|select/i.test(e.target.tagName || '') && !e.ctrlKey && !e.metaKey && !document.documentElement.classList.contains('locked')) { e.preventDefault(); setSearchOpen(true); }
    };
    const hash = () => {
      const h = window.location.hash;
      if (h === '#admin') setAdminOpen(true);
      const m = h.match(/^#piece=(.+)$/);
      let p = null;
      if (m) { let id = m[1]; try { id = decodeURIComponent(id); } catch (e) {} p = loadProducts().find((x) => x.id === id) || null; }
      setSelected(p);
      setTrayOpen(!!(history.state && history.state.tray));
    };
    window.addEventListener('keydown', key);
    window.addEventListener('hashchange', hash);
    window.addEventListener('popstate', hash);
    hash();
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('hashchange', hash); window.removeEventListener('popstate', hash); };
  }, []);

  /* Back closes the open piece or tray instead of leaving the site, and the address can be shared.
     One history entry per visit to a view: next/previous replaces it. */
  const inView = () => { const h = history.state; return !!(h && (h.piece || h.tray)); };
  function showPiece(p) {
    const url = `#piece=${encodeURIComponent(p.id)}`;
    if (selected && !inView()) history.replaceState(null, '', url);
    else history[inView() ? 'replaceState' : 'pushState']({ piece: 1 }, '', url);
    setTrayOpen(false);
    setSelected(p);
  }
  function closePiece() {
    if (inView()) { history.back(); return; }
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setSelected(null);
  }
  function showTray() {
    if (!inView()) history.pushState({ tray: 1 }, '');
    setTrayOpen(true);
  }
  function closeTray() {
    if (inView()) history.back(); else setTrayOpen(false);
  }

  /* the piece you tap travels from its compartment to the large view */
  function openPiece(p, e) {
    const img = e && e.currentTarget && e.currentTarget.querySelector('.piece img');
    if (!img || !document.startViewTransition || prefersReducedMotion()) { showPiece(p); return; }
    img.style.viewTransitionName = 'piece';
    const t = document.startViewTransition(() => { img.style.viewTransitionName = ''; flushSync(() => showPiece(p)); });
    t.ready.catch(() => {});
    t.finished.catch(() => {});
  }

  function onLogo() {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1500), now];
    if (taps.current.length >= 3) { taps.current = []; setAdminOpen(true); }
  }

  function saveTray(next) { setTray(next); store('arwa53-wishlist', JSON.stringify(next)); }
  function toggleTray(id) {
    const has = tray.includes(id);
    saveTray(has ? tray.filter((x) => x !== id) : [...tray, id]);
    say(has ? 'Taken out of your tray' : 'Added to your tray');
  }
  function keepAll(ids) {
    saveTray([...tray, ...ids.filter((id) => !tray.includes(id))]);
    say('All of these are in your tray');
  }

  function pickCategory(cat) {
    setCategory(cat);
    requestAnimationFrame(() => document.getElementById('shop')?.scrollIntoView());
  }

  /* the console can delete products; do not count ones that are gone */
  const live = tray.filter((id) => products.some((p) => p.id === id));

  return (
    <>
      <div className="lamp" ref={glow} aria-hidden="true" />
      <div className="page">
        <a className="skip" href="#shop">Skip to the jewellery</a>
        <Header storeInfo={storeInfo} trayCount={live.length} onSearch={() => setSearchOpen(true)} onTray={showTray} onLogo={onLogo} />
        <main>
          <Hero products={products} onOpen={openPiece} storeInfo={storeInfo} />
          <Alcoves products={products} onPick={pickCategory} />
          <Shop products={products} category={category} setCategory={setCategory} onOpen={openPiece} tray={live} onTray={toggleTray} onSearch={() => setSearchOpen(true)} />
          <Budget products={products} onOpen={openPiece} tray={live} onKeep={keepAll} storeInfo={storeInfo} />
          <Films onPick={pickCategory} />
          <GoodToKnow products={products} />
          <Visit storeInfo={storeInfo} onToast={say} />
        </main>
        <Footer storeInfo={storeInfo} onAdmin={() => setAdminOpen(true)} onPick={pickCategory} />
      </div>
      <Dock storeInfo={storeInfo} trayCount={live.length} onTray={showTray} />
      <ProductView product={selected} products={products} onClose={closePiece} onOpen={showPiece} inTray={selected ? live.includes(selected.id) : false} onTray={toggleTray} storeInfo={storeInfo} onToast={say} />
      <TrayDrawer open={trayOpen} onClose={closeTray} products={products} tray={live} onTray={toggleTray} onOpen={showPiece} storeInfo={storeInfo} />
      <SearchBox open={searchOpen} onClose={() => setSearchOpen(false)} products={products} onOpen={showPiece} onCategory={pickCategory} />
      <AdminModal isOpen={adminOpen} onClose={() => setAdminOpen(false)} products={products} setProducts={setProducts} storeInfo={storeInfo} setStoreInfo={setStoreInfo} onToast={say} />
      <Toast message={toast.msg} show={toast.show} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
