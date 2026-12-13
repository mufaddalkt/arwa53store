import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { loadProducts, loadStoreInfo, loadWishlist } from './data.js';
import { Toast } from './ui.jsx';
import { AmbientGold, CursorSparkle, ScrollProgress } from './effects.jsx';
import {
  Announcement, Header, Hero, Ticker, CategoryTiles, FeaturedRail, Catalog, Lookbook,
  Promise as PromiseSection, FAQ, Visit, Footer, FloatingActions, MobileDock,
} from './sections.jsx';
import { ProductModal, WishlistDrawer, SearchOverlay } from './overlays.jsx';
import { AdminModal, loadVisitorLogs } from './admin.jsx';

function App() {
  const [products, setProducts] = useState(loadProducts());
  const [storeInfo, setStoreInfo] = useState(loadStoreInfo());
  const [wishlist, setWishlist] = useState(loadWishlist());
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [wishOpen, setWishOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [toast, setToast] = useState({ msg: '', show: false });
  const [visitorLogs, setVisitorLogs] = useState(loadVisitorLogs());
  const [visitorCount, setVisitorCount] = useState(() => {
    try { return parseInt(localStorage.getItem('arwa53_visitor_count') || '1285', 10); } catch (e) { return 1285; }
  });
  const [logoClicks, setLogoClicks] = useState(0);

  const toastTimer = React.useRef(0);
  function triggerToast(msg) {
    setToast({ msg, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2600);
  }

  /* intro: reveal the hero as soon as the first paint is done */
  useEffect(() => {
    const boot = document.getElementById('boot');
    const t = setTimeout(() => {
      setReady(true);
      if (boot) { boot.classList.add('is-done'); setTimeout(() => boot.remove(), 900); }
    }, 650);
    return () => clearTimeout(t);
  }, []);

  /* back-to-top visibility */
  useEffect(() => {
    const on = () => setShowTop(window.scrollY > 900);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  /* staff console triggers + deep links */
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setAdminOpen((p) => !p);
      }
      if (e.key === '/' && !/input|textarea|select/i.test((e.target.tagName || '')) && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const hash = () => {
      const h = window.location.hash;
      if (h === '#admin') setAdminOpen(true);
      const m = h.match(/^#piece=(.+)$/);
      if (m) {
        const p = loadProducts().find((x) => x.id === decodeURIComponent(m[1]));
        if (p) setSelected(p);
      }
    };
    window.addEventListener('keydown', key);
    window.addEventListener('hashchange', hash);
    hash();
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('hashchange', hash); };
  }, []);

  /* keep the URL in sync with the open piece so it can be shared */
  useEffect(() => {
    const h = window.location.hash;
    if (selected) {
      history.replaceState(null, '', `#piece=${selected.id}`);
    } else if (h.startsWith('#piece=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [selected]);

  /* visit telemetry for the staff dashboard — once per browser session, after the page is idle */
  useEffect(() => {
    let done = false;
    try { done = sessionStorage.getItem('arwa53_visit_logged') === '1'; } catch (e) {}
    if (done) return;
    const run = async () => {
      try { sessionStorage.setItem('arwa53_visit_logged', '1'); } catch (e) {}
      const ua = navigator.userAgent || '';
      let os = 'Windows / Android';
      if (/iPhone/i.test(ua)) os = 'iOS (iPhone)';
      else if (/iPad/i.test(ua)) os = 'iOS (iPad)';
      else if (/Android/i.test(ua)) { const m = ua.match(/Android\s([0-9.]+)/i); os = m ? `Android ${m[1]}` : 'Android'; }
      else if (/Windows NT 10.0/i.test(ua)) os = 'Windows 10/11';
      else if (/Windows/i.test(ua)) os = 'Windows PC';
      else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
      else if (/Linux/i.test(ua)) os = 'Linux';

      let device = 'Desktop';
      if (/iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile|Opera Mini/i.test(ua)) device = 'Mobile';
      else if (/iPad|Android(?!.*Mobile)|Tablet/i.test(ua)) device = 'Tablet';

      let browser = 'Chrome';
      if (/WhatsApp/i.test(ua)) browser = 'WhatsApp In-App';
      else if (/Instagram/i.test(ua)) browser = 'Instagram In-App';
      else if (/Edg/i.test(ua)) browser = 'Microsoft Edge';
      else if (/Chrome|CriOS/i.test(ua)) browser = device === 'Mobile' ? 'Chrome Mobile' : 'Chrome Desktop';
      else if (/Safari/i.test(ua)) browser = device === 'Mobile' ? 'Safari Mobile' : 'Safari Desktop';
      else if (/Firefox/i.test(ua)) browser = 'Firefox';
      else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung Internet';

      const screenTxt = window.screen ? `${window.screen.width} x ${window.screen.height} px` : 'Responsive';

      let next = 1285;
      try {
        next = parseInt(localStorage.getItem('arwa53_visitor_count') || '1285', 10) + 1;
        setVisitorCount(next);
        localStorage.setItem('arwa53_visitor_count', String(next));
      } catch (e) {}

      let geo = { city: 'Banswara', region: 'Rajasthan', country: 'India', country_code: 'IN', org: 'Cellular / ISP Network', ip: '103.212.45.***' };
      try {
        const r = await fetch('https://ipapi.co/json/');
        if (r.ok) {
          const j = await r.json();
          if (j && (j.city || j.country_name)) {
            geo = {
              city: j.city || 'Banswara', region: j.region || j.region_code || 'Rajasthan',
              country: j.country_name || 'India', country_code: j.country_code || 'IN',
              org: j.org || 'Broadband / 5G Network',
              ip: j.ip ? j.ip.replace(/(\d+)\.(\d+)\.(\d+)\.(\d+)/, '$1.$2.***.***') : '103.212.***.***',
            };
          }
        }
      } catch (e) {}

      const flag = geo.country_code === 'IN' ? '🇮🇳' : geo.country_code === 'AE' ? '🇦🇪' : geo.country_code === 'US' ? '🇺🇸' : geo.country_code === 'GB' ? '🇬🇧' : '🌐';
      const now = new Date();
      const time = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ', ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      const log = { id: 'v-' + Date.now(), city: geo.city, region: geo.region, country: geo.country, flag, ip: geo.ip, org: geo.org, device, os, browser, screen: screenTxt, time };

      setVisitorLogs((prev) => {
        const list = [log, ...(Array.isArray(prev) ? prev : []).slice(0, 99)];
        try { localStorage.setItem('arwa53_visitor_logs', JSON.stringify(list)); } catch (e) {}
        return list;
      });
      try {
        fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(log) }).catch(() => {});
      } catch (e) {}
    };
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
    idle(run);
  }, []);

  function onLogo() {
    setLogoClicks((n) => {
      const next = n + 1;
      if (next >= 3) { setAdminOpen(true); triggerToast('Staff console opened 🔑'); return 0; }
      return next;
    });
    setTimeout(() => setLogoClicks(0), 2500);
  }

  function toggleWish(id) {
    setWishlist((prev) => {
      const adding = !prev.includes(id);
      const next = adding ? [...prev, id] : prev.filter((w) => w !== id);
      try { localStorage.setItem('arwa53-wishlist', JSON.stringify(next)); } catch (e) {}
      triggerToast(adding ? 'Saved to your wishlist ♥' : 'Removed from your wishlist');
      return next;
    });
  }

  function pickCategory(cat) {
    setSearch('');
    setCategory(cat);
    requestAnimationFrame(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }));
  }

  return (
    <>
      <ScrollProgress />
      <AmbientGold />
      <CursorSparkle />

      <Announcement storeInfo={storeInfo} />
      <Header
        storeInfo={storeInfo}
        wishCount={wishlist.length}
        onSearch={() => setSearchOpen(true)}
        onWish={() => setWishOpen(true)}
        onLogo={onLogo}
      />

      <main>
        <Hero products={products} onOpen={setSelected} onShop={() => {}} storeInfo={storeInfo} ready={ready} />
        <Ticker />
        <CategoryTiles products={products} onPick={pickCategory} />
        <FeaturedRail products={products} onOpen={setSelected} wishlist={wishlist} onWish={toggleWish} storeInfo={storeInfo} />
        <Catalog
          products={products}
          category={category}
          setCategory={setCategory}
          search={search}
          setSearch={setSearch}
          onOpen={setSelected}
          wishlist={wishlist}
          onWish={toggleWish}
          storeInfo={storeInfo}
        />
        <Lookbook />
        <PromiseSection productCount={products.length} storeInfo={storeInfo} />
        <FAQ />
        <Visit storeInfo={storeInfo} onToast={triggerToast} />
      </main>

      <Footer storeInfo={storeInfo} onAdmin={() => setAdminOpen(true)} onPick={pickCategory} />
      <FloatingActions storeInfo={storeInfo} showTop={showTop} />
      <MobileDock storeInfo={storeInfo} wishCount={wishlist.length} onWish={() => setWishOpen(true)} />

      <ProductModal
        product={selected}
        products={products}
        onClose={() => setSelected(null)}
        onOpen={setSelected}
        wished={selected ? wishlist.includes(selected.id) : false}
        onWish={toggleWish}
        storeInfo={storeInfo}
        onToast={triggerToast}
      />
      <WishlistDrawer
        open={wishOpen}
        onClose={() => setWishOpen(false)}
        products={products}
        wishlist={wishlist}
        onWish={toggleWish}
        onOpen={setSelected}
        storeInfo={storeInfo}
      />
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        onOpen={setSelected}
        onCategory={pickCategory}
      />

      <AdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        products={products}
        setProducts={setProducts}
        storeInfo={storeInfo}
        setStoreInfo={setStoreInfo}
        visitorCount={visitorCount}
        visitorLogs={visitorLogs}
        setVisitorLogs={setVisitorLogs}
        onToast={triggerToast}
      />

      <Toast message={toast.msg} show={toast.show} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
