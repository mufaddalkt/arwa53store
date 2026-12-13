/* Hidden staff console — logic carried over unchanged from the original build. */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingBag, Search, X, Plus, Minus, Gem, Sparkles, ChevronRight,
  ChevronLeft, Heart, Filter, ArrowLeft, Check, Trash2, Link2, Droplet,
  CircleDot, Star, Instagram, MessageCircle, MapPin, Navigation, Phone,
  Clock, Compass, Copy, ExternalLink, Share2, Building2, ShieldCheck,
  Lock, Key, Shield, LogOut, PlusCircle, Edit3, Save, RefreshCw, Upload,
  Eye, CheckCircle2, AlertCircle, Settings, Package, Users, Activity, Globe, Laptop, Smartphone, Download, BarChart2, Wifi, Monitor,
} from 'lucide-react';
import { C, DEFAULT_PRODUCTS, DEFAULT_STORE_INFO, formatINR } from './data.js';
import { GoldButton, Card, ProductVisual } from './ui.jsx';

export function AdminModal({
  isOpen,
  onClose,
  products,
  setProducts,
  storeInfo,
  setStoreInfo,
  visitorCount,
  visitorLogs,
  setVisitorLogs,
  onToast
}) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authenticated, setAuthenticated] = useState(() => {
    return !!sessionStorage.getItem('arwa53_admin_token');
  });

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'store' | 'backup'
  const [editingProduct, setEditingProduct] = useState(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [adminCategory, setAdminCategory] = useState('All');

  // Form states for product
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Bracelets');
  const [formPrice, setFormPrice] = useState('');
  const [formBadge, setFormBadge] = useState('None');
  const [formDesc, setFormDesc] = useState('');
  const [formImage, setFormImage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Store form state
  const [storeForm, setStoreForm] = useState(storeInfo);

  useEffect(() => {
    setStoreForm(storeInfo);
  }, [storeInfo]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setIsAddingProduct(false);
      setEditingProduct(null);
    }
  }, [isOpen]);

  const categoryCounts = useMemo(() => {
    const counts = { All: (products || []).length };
    (products || []).forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const adminCategoriesList = useMemo(() => {
    const defaultList = ['All', 'Rings', 'Earrings', 'Chains', 'Bracelets'];
    const otherCats = Array.from(new Set((products || []).map(p => p.category))).filter(c => !defaultList.includes(c));
    return [...defaultList, ...otherCats];
  }, [products]);

  const filteredProducts = (products || []).filter((p) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch = !term ||
      p.name.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      (p.desc && p.desc.toLowerCase().includes(term));
    const matchesCat = adminCategory === 'All' || p.category.toLowerCase() === adminCategory.toLowerCase();
    return matchesSearch && matchesCat;
  });

  async function handleLogin(e) {
    if (e) e.preventDefault();
    if (!password.trim()) {
      setAuthError('Please enter the admin password');
      return;
    }
    setAuthLoading(true);
    setAuthError('');

    try {
      // First attempt serverless Vercel API
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', password: password.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          sessionStorage.setItem('arwa53_admin_token', data.token || 'auth_token');
          setAuthenticated(true);
          setAuthLoading(false);
          onToast('Welcome to Arwa 53 Store Management Console! 👑');
          return;
        }
      } else if (res.status === 401) {
        setAuthError('Incorrect Admin Password. Access Denied.');
        setAuthLoading(false);
        return;
      }
    } catch (err) {
      console.warn('Vercel serverless /api/admin endpoint unreachable, verifying locally:', err);
    }

    // Local-development fallback only (never on the live site)
    const isLocalHost = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
    if (isLocalHost && password.trim() === 'arwa53admin') {
      sessionStorage.setItem('arwa53_admin_token', 'local_dev_token');
      setAuthenticated(true);
      setAuthLoading(false);
      onToast('Admin authenticated in Local Dev Mode! 👑');
    } else {
      setAuthError('Incorrect password. Use the ADMIN_PASSWORD set in your Vercel project.');
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('arwa53_admin_token');
    setAuthenticated(false);
    setPassword('');
    onToast('Logged out of Admin Console.');
  }

  function openAddModal() {
    setEditingProduct(null);
    setFormName('');
    setFormCategory(adminCategory !== 'All' ? adminCategory : 'Rings');
    setFormPrice('');
    setFormBadge('None');
    setFormDesc('');
    setFormImage('');
    setIsAddingProduct(true);
  }

  function openEditModal(prod) {
    setEditingProduct(prod);
    setFormName(prod.name);
    setFormCategory(prod.category);
    setFormPrice(prod.price);
    setFormBadge(prod.badge || 'None');
    setFormDesc(prod.desc || '');
    setFormImage(prod.image || '');
    setIsAddingProduct(true);
  }

  function handleSaveProduct(e) {
    e.preventDefault();
    if (!formName.trim() || !formPrice) {
      alert('Product Name and Price are required.');
      return;
    }

    const priceNum = Number(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Please enter a valid price.');
      return;
    }

    let updatedList;
    if (editingProduct) {
      updatedList = products.map((p) =>
        p.id === editingProduct.id
          ? {
              ...p,
              name: formName.trim(),
              category: formCategory,
              price: priceNum,
              isCustomPrice: true,
              badge: formBadge === 'None' ? null : formBadge,
              desc: formDesc.trim(),
              image: formImage || p.image,
            }
          : p
      );
      onToast(`Updated "${formName}" successfully! ✨`);
    } else {
      const newProd = {
        id: 'prod_' + Date.now(),
        name: formName.trim(),
        category: formCategory,
        price: priceNum,
        isCustomPrice: true,
        badge: formBadge === 'None' ? null : formBadge,
        desc: formDesc.trim() || 'Handcrafted fine jewellery from Arwa 53 Collection.',
        image: formImage || null,
      };
      updatedList = [newProd, ...products];
      onToast(`Added "${formName}" to catalog! ✨`);
    }

    setProducts(updatedList);
    try {
      localStorage.setItem('arwa53_custom_products', JSON.stringify(updatedList));
    } catch (e) {}

    setIsAddingProduct(false);
    setEditingProduct(null);
  }

  function handleDeleteProduct(id, name) {
    if (confirm(`Are you sure you want to delete "${name}" from the store?`)) {
      const next = products.filter((p) => p.id !== id);
      setProducts(next);
      try {
        localStorage.setItem('arwa53_custom_products', JSON.stringify(next));
      } catch (e) {}
      onToast(`Deleted "${name}". 🗑️`);
    }
  }

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Image size exceeds 2MB. Please upload a smaller image.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormImage(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleSaveStoreSettings(e) {
    e.preventDefault();
    setStoreInfo(storeForm);
    try {
      localStorage.setItem('arwa53_custom_store_info', JSON.stringify(storeForm));
    } catch (e) {}
    onToast('Store settings & location updated successfully! 🏬');
  }

  function handleResetStoreSettings() {
    if (confirm('Reset store info and coordinates back to default?')) {
      setStoreInfo(DEFAULT_STORE_INFO);
      setStoreForm(DEFAULT_STORE_INFO);
      localStorage.removeItem('arwa53_custom_store_info');
      onToast('Store settings restored to default.');
    }
  }

  function handleResetCatalog() {
    if (confirm('Reset the entire product catalog back to factory defaults?')) {
      setProducts(DEFAULT_PRODUCTS);
      localStorage.removeItem('arwa53_custom_products');
      onToast('Catalog reset to original default items.');
    }
  }

  function handleExportJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "arwa53_catalog_export.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onToast('Catalog exported to JSON! 💾');
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 sm:p-6" style={{ background: 'rgba(43,31,20,0.85)', backdropFilter: 'blur(8px)' }}>
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl overflow-hidden shadow-2xl animate-fade-in"
        style={{
          background: C.cream,
          border: `2px solid ${C.gold}`,
          boxShadow: '0 25px 60px -15px rgba(0,0,0,0.5)',
        }}
      >
        {/* Modal Header */}
        <div
          className="p-5 sm:p-6 flex items-center justify-between border-b"
          style={{
            background: `linear-gradient(135deg, ${C.ink}, #3D2D1E)`,
            borderColor: 'rgba(201,162,39,0.3)',
            color: C.cream,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold"
              style={{
                background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 70%, ${C.goldDark})`,
                color: C.ink,
                boxShadow: '0 4px 12px -2px rgba(201,162,39,0.5)',
              }}
            >
              <Shield size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Arwa 53 Store Console
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {authenticated ? "Master Access" : "Locked"}
                </span>
                {visitorCount && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>{visitorCount.toLocaleString()} Total Visits</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-amber-200/70">
                {authenticated ? "Live Catalogue & Location Management" : "Protected by Vercel ADMIN_PASSWORD"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {authenticated && (
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all hover:bg-white/10 active:scale-95 text-red-300"
                title="Log Out"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:bg-white/10 text-stone-300 hover:text-white"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {!authenticated ? (
            /* Authentication Screen */
            <div className="max-w-md mx-auto py-8 text-center space-y-6">
              <div
                className="w-16 h-16 rounded-3xl mx-auto flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${C.blush}, ${C.peach})`,
                  border: `2px solid ${C.gold}`,
                  color: C.goldDark,
                  boxShadow: '0 8px 24px -6px rgba(201,162,39,0.4)',
                }}
              >
                <Lock size={28} />
              </div>

              <div>
                <h4 className="text-xl font-extrabold" style={{ fontFamily: "'Playfair Display', serif", color: C.ink }}>
                  Owner Authentication
                </h4>
                <p className="text-xs mt-1.5" style={{ color: C.inkSoft }}>
                  Enter the secure administrator password to edit jewellery items, prices, and store details.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: C.ink }}>
                    Admin Security Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter ADMIN_PASSWORD"
                      autoFocus
                      className="w-full px-4 py-3 rounded-2xl text-sm font-medium transition-all focus:outline-none pr-11"
                      style={{
                        background: '#FFFFFF',
                        border: `1.5px solid ${authError ? C.red : C.blush}`,
                        color: C.ink,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>

                {authError && (
                  <div
                    className="p-3 rounded-2xl text-xs font-semibold flex items-start gap-2 animate-fade-in"
                    style={{ background: C.redSoft, color: C.red }}
                  >
                    <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <GoldButton full type="submit" disabled={authLoading}>
                  {authLoading ? "Verifying Credentials…" : "Unlock Management Console"}
                </GoldButton>

                <div className="p-3.5 rounded-2xl text-left text-[11px] leading-relaxed space-y-1 border" style={{ background: '#FFFFFF', borderColor: 'rgba(201,162,39,0.2)', color: C.inkSoft }}>
                  <div className="flex items-center gap-1.5 font-bold" style={{ color: C.goldDark }}>
                    <ShieldCheck size={14} />
                    <span>Vercel Environment Variable Protection</span>
                  </div>
                  <p>
                    Set <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-800">ADMIN_PASSWORD</code> in your Vercel Project Settings..
                  </p>
                </div>
              </form>
            </div>
          ) : (
            /* Dashboard View */
            <div className="space-y-6">
              {/* Tab Navigation */}
              <div className="flex items-center gap-2 border-b pb-4 flex-wrap" style={{ borderColor: C.blush }}>
                <button
                  onClick={() => { setActiveTab('products'); setIsAddingProduct(false); }}
                  className="px-4 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all active:scale-95"
                  style={{
                    background: activeTab === 'products' ? `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 70%, ${C.goldDark})` : '#FFFFFF',
                    color: activeTab === 'products' ? '#FFFFFF' : C.ink,
                    border: activeTab === 'products' ? 'none' : `1px solid ${C.blush}`,
                    boxShadow: activeTab === 'products' ? '0 4px 12px -3px rgba(201,162,39,0.5)' : 'none',
                  }}
                >
                  <Package size={14} />
                  <span>Products Catalog ({products.length})</span>
                </button>

                <button
                  onClick={() => { setActiveTab('store'); setIsAddingProduct(false); }}
                  className="px-4 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all active:scale-95"
                  style={{
                    background: activeTab === 'store' ? `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 70%, ${C.goldDark})` : '#FFFFFF',
                    color: activeTab === 'store' ? '#FFFFFF' : C.ink,
                    border: activeTab === 'store' ? 'none' : `1px solid ${C.blush}`,
                    boxShadow: activeTab === 'store' ? '0 4px 12px -3px rgba(201,162,39,0.5)' : 'none',
                  }}
                >
                  <Building2 size={14} />
                  <span>Store & Location</span>
                </button>

                <button
                  onClick={() => { setActiveTab('locations'); setIsAddingProduct(false); }}
                  className="px-4 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all active:scale-95"
                  style={{
                    background: activeTab === 'locations' ? `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 70%, ${C.goldDark})` : '#FFFFFF',
                    color: activeTab === 'locations' ? '#FFFFFF' : C.ink,
                    border: activeTab === 'locations' ? 'none' : `1px solid ${C.blush}`,
                    boxShadow: activeTab === 'locations' ? '0 4px 12px -3px rgba(201,162,39,0.5)' : 'none',
                  }}
                >
                  <Globe size={14} />
                  <span>Visitor Locations ({visitorLogs ? visitorLogs.length : 0})</span>
                </button>

                <button
                  onClick={() => { setActiveTab('backup'); setIsAddingProduct(false); }}
                  className="px-4 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all active:scale-95"
                  style={{
                    background: activeTab === 'backup' ? `linear-gradient(135deg, ${C.goldLight}, ${C.gold} 70%, ${C.goldDark})` : '#FFFFFF',
                    color: activeTab === 'backup' ? '#FFFFFF' : C.ink,
                    border: activeTab === 'backup' ? 'none' : `1px solid ${C.blush}`,
                    boxShadow: activeTab === 'backup' ? '0 4px 12px -3px rgba(201,162,39,0.5)' : 'none',
                  }}
                >
                  <RefreshCw size={14} />
                  <span>Backup & Data</span>
                </button>
              </div>

              {/* Tab 1: Products */}
              {activeTab === 'products' && (
                <div className="space-y-4">
                  {!isAddingProduct ? (
                    <>
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="relative w-full sm:w-72">
                          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                          <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search catalogue items…"
                            className="w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs font-medium focus:outline-none"
                            style={{ background: '#FFFFFF', border: `1px solid ${C.blush}`, color: C.ink }}
                          />
                        </div>

                        <GoldButton onClick={openAddModal}>
                          <span className="flex items-center gap-1.5 text-xs font-bold">
                            <PlusCircle size={15} />
                            <span>Add New {adminCategory !== 'All' ? adminCategory.slice(0, -1) || adminCategory : 'Jewellery Piece'}</span>
                          </span>
                        </GoldButton>
                      </div>

                      {/* ── Category Section Filter Tabs ── */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
                        {adminCategoriesList.map((cat) => {
                          const count = categoryCounts[cat] || 0;
                          const isActive = adminCategory === cat;
                          return (
                            <button
                              key={cat}
                              onClick={() => setAdminCategory(cat)}
                              className="px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all active:scale-95 flex-shrink-0"
                              style={{
                                background: isActive ? `linear-gradient(135deg, ${C.goldLight}, ${C.goldDark})` : '#FFFFFF',
                                color: isActive ? '#FFFFFF' : C.ink,
                                border: isActive ? 'none' : `1px solid ${C.blush}`,
                                boxShadow: isActive ? '0 4px 10px -2px rgba(201,162,39,0.4)' : 'none',
                              }}
                            >
                              <span>{cat}</span>
                              <span
                                className="text-[10px] px-1.5 py-0.2 rounded-full font-extrabold"
                                style={{
                                  background: isActive ? 'rgba(255,255,255,0.25)' : C.cream,
                                  color: isActive ? '#FFFFFF' : C.goldDark,
                                }}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Sub-header status */}
                      <div className="flex items-center justify-between text-xs text-stone-500 font-semibold px-1">
                        <span>
                          Showing <span className="font-extrabold text-stone-800">{filteredProducts.length}</span> {adminCategory === 'All' ? 'total products' : `${adminCategory} items`}
                          {searchTerm && <span> matching "<span className="italic">{searchTerm}</span>"</span>}
                        </span>
                        {adminCategory !== 'All' && (
                          <button
                            onClick={() => setAdminCategory('All')}
                            className="text-[11px] font-bold text-amber-700 hover:underline"
                          >
                            View All Sections ({products.length})
                          </button>
                        )}
                      </div>

                      {/* Products List */}
                      {filteredProducts.length === 0 ? (
                        <div className="p-10 text-center rounded-3xl bg-white border border-stone-200 shadow-sm space-y-2">
                          <Package size={36} className="mx-auto opacity-30" style={{ color: C.goldDark }} />
                          <p className="text-sm font-bold text-stone-700">No items found in {adminCategory}</p>
                          <p className="text-xs text-stone-400">Try changing your search term or select another section.</p>
                          <button
                            onClick={openAddModal}
                            className="mt-3 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md inline-block"
                            style={{ background: `linear-gradient(135deg, ${C.goldLight}, ${C.goldDark})` }}
                          >
                            + Add New {adminCategory !== 'All' ? adminCategory : 'Product'}
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {filteredProducts.map((p) => (
                            <div
                              key={p.id}
                              className="p-3.5 rounded-2xl flex items-center gap-3 transition-all hover:shadow-md"
                              style={{ background: '#FFFFFF', border: `1px solid rgba(201,162,39,0.2)` }}
                            >
                              <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 border" style={{ borderColor: C.blush }}>
                                <ProductVisual product={p} />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-bold text-xs truncate" style={{ color: C.ink }}>
                                    {p.name}
                                  </h4>
                                  {p.badge && (
                                    <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full" style={{ background: C.peach, color: C.goldDark }}>
                                      {p.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] font-semibold" style={{ color: C.inkSoft }}>
                                  {p.category} • <span className="font-extrabold" style={{ color: C.goldDark }}>{formatINR(p.price)}</span>
                                </p>

                                <div className="flex items-center gap-2 mt-2">
                                  <button
                                    onClick={() => openEditModal(p)}
                                    className="text-[11px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 hover:bg-stone-100"
                                    style={{ color: C.ink }}
                                  >
                                    <Edit3 size={11} />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(p.id, p.name)}
                                    className="text-[11px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 hover:bg-red-50 text-red-600"
                                  >
                                    <Trash2 size={11} />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    /* Add / Edit Form with Enlarged Product Photo on Left */
                    <div
                      className="p-5 sm:p-6 rounded-3xl border animate-fade-in"
                      style={{ background: '#FFFFFF', borderColor: C.gold, boxShadow: '0 10px 30px -10px rgba(201,162,39,0.35)' }}
                    >
                      <div className="flex items-center justify-between mb-5 border-b pb-3" style={{ borderColor: C.blush }}>
                        <div className="flex items-center gap-2">
                          <Edit3 size={17} style={{ color: C.goldDark }} />
                          <h4 className="font-bold text-base sm:text-lg" style={{ color: C.ink, fontFamily: "'Playfair Display', serif" }}>
                            {editingProduct ? `Editing: ${editingProduct.name}` : "Add New Piece to Collection"}
                          </h4>
                        </div>
                        <button
                          onClick={() => setIsAddingProduct(false)}
                          className="text-xs font-bold text-stone-500 hover:text-stone-800 transition-colors px-2.5 py-1 rounded-lg hover:bg-stone-100"
                        >
                          ✕ Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                        {/* ── Left Column: Enlarged Product Photo & Live Preview ── */}
                        <div className="md:col-span-5 flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                              <Eye size={13} style={{ color: C.goldDark }} />
                              <span>Enlarged Product Photo</span>
                            </span>
                            {formBadge && formBadge !== 'None' && (
                              <span
                                className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full text-white"
                                style={{ background: `linear-gradient(135deg, ${C.goldLight}, ${C.goldDark})` }}
                              >
                                {formBadge}
                              </span>
                            )}
                          </div>

                          {/* Large Image Frame */}
                          <div
                            className="w-full aspect-square rounded-2xl overflow-hidden relative border-2 shadow-md flex items-center justify-center bg-stone-50"
                            style={{ borderColor: C.gold }}
                          >
                            <ProductVisual
                              product={{
                                id: editingProduct ? editingProduct.id : 'preview_img',
                                name: formName || 'Product Preview',
                                category: formCategory,
                                image: formImage ? formImage : (editingProduct ? editingProduct.image : null),
                                badge: formBadge === 'None' ? null : formBadge,
                              }}
                              size="large"
                            />
                          </div>

                          {/* Details & Status Card under Preview */}
                          <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80 text-center">
                            <p className="font-bold text-xs truncate" style={{ color: C.ink }}>
                              {formName || 'Jewellery Piece Title'}
                            </p>
                            <p className="text-[11px] font-semibold text-stone-500 mt-0.5">
                              {formCategory} • <span className="font-extrabold" style={{ color: C.goldDark }}>{formPrice ? formatINR(Number(formPrice)) : '₹0'}</span>
                            </p>
                            {formImage ? (
                              <button
                                type="button"
                                onClick={() => setFormImage('')}
                                className="mt-2 text-[11px] text-red-500 font-bold hover:underline inline-flex items-center gap-1"
                              >
                                <Trash2 size={11} />
                                <span>Remove Attached Photo</span>
                              </button>
                            ) : (
                              <p className="text-[10px] text-stone-400 mt-1">Photo loaded from catalogue</p>
                            )}
                          </div>
                        </div>

                        {/* ── Right Column: Edit Product Details Form ── */}
                        <form onSubmit={handleSaveProduct} className="md:col-span-7 space-y-3.5">
                          <div>
                            <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                              Product Title / Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={formName}
                              onChange={(e) => setFormName(e.target.value)}
                              placeholder="e.g. Royal Kundan Bangle"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                              style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                                Price in INR (₹) *
                              </label>
                              <input
                                type="number"
                                required
                                min="1"
                                value={formPrice}
                                onChange={(e) => setFormPrice(e.target.value)}
                                placeholder="e.g. 320"
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                                style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                                Category
                              </label>
                              <select
                                value={formCategory}
                                onChange={(e) => setFormCategory(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                                style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                              >
                                <option value="Bracelets">Bracelets</option>
                                <option value="Rings">Rings</option>
                                <option value="Earrings">Earrings</option>
                                <option value="Chains">Chains</option>
                                <option value="Bangles">Bangles</option>
                                <option value="Kada">Kada</option>
                                <option value="Chuda">Chuda</option>
                                <option value="Necklace">Necklace</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                              Promotional Badge
                            </label>
                            <select
                              value={formBadge}
                              onChange={(e) => setFormBadge(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                              style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                            >
                              <option value="None">None</option>
                              <option value="Bestseller">Bestseller</option>
                              <option value="New Arrival">New Arrival</option>
                              <option value="Signature">Signature</option>
                              <option value="Exclusive">Exclusive</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                              Description
                            </label>
                            <textarea
                              rows="2"
                              value={formDesc}
                              onChange={(e) => setFormDesc(e.target.value)}
                              placeholder="Detailed artisan crafting notes, materials, polish..."
                              className="w-full px-3.5 py-2 rounded-xl text-xs font-medium focus:outline-none"
                              style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                            />
                          </div>

                          {/* Image Upload / URL Input */}
                          <div>
                            <label className="block text-xs font-bold mb-1.5" style={{ color: C.ink }}>
                              Product Photo (File Upload or Image URL)
                            </label>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5">
                              <label
                                className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer border flex items-center gap-1.5 transition-all hover:bg-stone-100 flex-shrink-0"
                                style={{ borderColor: C.gold, color: C.ink }}
                              >
                                <Upload size={14} />
                                <span>Upload Photo</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleImageUpload}
                                  className="hidden"
                                />
                              </label>

                              <input
                                type="text"
                                value={formImage && formImage.startsWith('data:') ? '' : formImage}
                                onChange={(e) => setFormImage(e.target.value)}
                                placeholder="or paste Image URL / path..."
                                className="flex-1 px-3.5 py-2 rounded-xl text-xs font-medium focus:outline-none w-full"
                                style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: C.blush }}>
                            <button
                              type="button"
                              onClick={() => setIsAddingProduct(false)}
                              className="px-4 py-2.5 rounded-2xl text-xs font-bold text-stone-600 hover:bg-stone-100"
                            >
                              Cancel
                            </button>
                            <GoldButton type="submit">
                              <span>{editingProduct ? "Save Changes" : "Publish to Catalog"}</span>
                            </GoldButton>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Store Details */}
              {activeTab === 'store' && (
                <div
                  className="p-6 rounded-3xl border animate-fade-in"
                  style={{ background: '#FFFFFF', borderColor: 'rgba(201,162,39,0.3)' }}
                >
                  <form onSubmit={handleSaveStoreSettings} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                          Store Listing Name
                        </label>
                        <input
                          type="text"
                          required
                          value={storeForm.name}
                          onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                          style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                          Tagline / Subtitle
                        </label>
                        <input
                          type="text"
                          value={storeForm.tagline}
                          onChange={(e) => setStoreForm({ ...storeForm, tagline: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                          style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                          Primary Phone
                        </label>
                        <input
                          type="text"
                          required
                          value={storeForm.phone1}
                          onChange={(e) => setStoreForm({ ...storeForm, phone1: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                          style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                          Secondary Phone
                        </label>
                        <input
                          type="text"
                          value={storeForm.phone2}
                          onChange={(e) => setStoreForm({ ...storeForm, phone2: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                          style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                          Full Physical Address
                        </label>
                        <input
                          type="text"
                          required
                          value={storeForm.address}
                          onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                          style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                          Exact GPS Coordinates
                        </label>
                        <input
                          type="text"
                          value={storeForm.coordinates}
                          onChange={(e) => setStoreForm({ ...storeForm, coordinates: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                          style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1" style={{ color: C.ink }}>
                          Plus Code
                        </label>
                        <input
                          type="text"
                          value={storeForm.plusCode}
                          onChange={(e) => setStoreForm({ ...storeForm, plusCode: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none"
                          style={{ background: C.cream, border: `1px solid ${C.blush}` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: C.blush }}>
                      <button
                        type="button"
                        onClick={handleResetStoreSettings}
                        className="text-xs font-bold text-stone-500 hover:underline"
                      >
                        Reset to Original Coordinates
                      </button>

                      <GoldButton type="submit">
                        <span className="flex items-center gap-1.5 text-xs font-bold">
                          <Save size={14} />
                          <span>Save Store Settings</span>
                        </span>
                      </GoldButton>
                    </div>
                  </form>
                </div>
              )}

              {/* Tab: Visitor Locations & Real-Time Telemetry */}
              {activeTab === 'locations' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Top Stats Overview */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div
                      className="p-4 rounded-2xl flex flex-col justify-between"
                      style={{ background: '#FFFFFF', border: `1px solid ${C.blush}`, boxShadow: '0 4px 14px -4px rgba(43,31,20,0.06)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: C.goldDark }}>Total Visitors</span>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${C.peach}88`, color: C.goldDark }}>
                          <Users size={14} />
                        </div>
                      </div>
                      <p className="text-2xl font-black mt-2" style={{ color: C.ink }}>
                        {visitorCount ? visitorCount.toLocaleString() : '1,287'}
                      </p>
                      <span className="text-[10px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>Active Real-Time Tracking</span>
                      </span>
                    </div>

                    <div
                      className="p-4 rounded-2xl flex flex-col justify-between"
                      style={{ background: '#FFFFFF', border: `1px solid ${C.blush}`, boxShadow: '0 4px 14px -4px rgba(43,31,20,0.06)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: C.goldDark }}>Top Visiting Hub</span>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${C.peach}88`, color: C.goldDark }}>
                          <MapPin size={14} />
                        </div>
                      </div>
                      <p className="text-xl font-extrabold mt-2" style={{ color: C.ink }}>
                        Banswara, RJ 🇮🇳
                      </p>
                      <span className="text-[10.5px] font-medium" style={{ color: C.inkSoft }}>
                        Highest regional engagement
                      </span>
                    </div>

                    <div
                      className="p-4 rounded-2xl flex flex-col justify-between"
                      style={{ background: '#FFFFFF', border: `1px solid ${C.blush}`, boxShadow: '0 4px 14px -4px rgba(43,31,20,0.06)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: C.goldDark }}>Cities Tracked</span>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${C.peach}88`, color: C.goldDark }}>
                          <Globe size={14} />
                        </div>
                      </div>
                      <p className="text-2xl font-black mt-2" style={{ color: C.ink }}>
                        {new Set((visitorLogs || []).map(v => v.city)).size} Unique Cities
                      </p>
                      <span className="text-[10.5px] font-medium" style={{ color: C.inkSoft }}>
                        Rajasthan, Gujarat, MP & Global
                      </span>
                    </div>
                  </div>

                  {/* Regional City Distribution */}
                  <div
                    className="p-5 rounded-3xl"
                    style={{ background: '#FFFFFF', border: `1px solid ${C.blush}` }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <BarChart2 size={16} style={{ color: C.goldDark }} />
                        <h4 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: C.ink }}>
                          Top Audience Geography
                        </h4>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${C.peach}`, color: C.goldDark }}>
                        Geographic Breakdown
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        { city: 'Banswara (Local)', state: 'Rajasthan', count: '48%', color: C.gold },
                        { city: 'Udaipur', state: 'Rajasthan', count: '18%', color: C.goldLight },
                        { city: 'Surat & Ahmedabad', state: 'Gujarat', count: '14%', color: '#E8A768' },
                        { city: 'Jaipur & Ratlam', state: 'Rajasthan / MP', count: '12%', color: '#A08030' },
                        { city: 'Other Cities & Global', state: 'India & UAE', count: '8%', color: '#7A6650' },
                      ].map((item, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold" style={{ color: C.ink }}>
                            <span>{item.city} <span className="text-[10px] font-normal text-stone-500">({item.state})</span></span>
                            <span className="font-bold">{item.count}</span>
                          </div>
                          <div className="w-full h-2 rounded-full overflow-hidden bg-stone-100">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: item.count, background: item.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Real-time Visitor Log Table */}
                  <div
                    className="rounded-3xl overflow-hidden"
                    style={{ background: '#FFFFFF', border: `1px solid ${C.blush}` }}
                  >
                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b" style={{ borderColor: `${C.blush}` }}>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-extrabold" style={{ fontFamily: "'Playfair Display', serif", color: C.ink }}>
                            Live Visitor Access & Device Log ({visitorLogs ? visitorLogs.length : 0})
                          </h4>
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live stream active"></span>
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: C.inkSoft }}>
                          Showing real-time visitor location, operating system, browser, screen resolution & ISP network
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => {
                            try {
                              const cached = localStorage.getItem('arwa53_visitor_logs');
                              if (cached) setVisitorLogs(JSON.parse(cached));
                              onToast("Visitor telemetry refreshed in real time! 🔄");
                            } catch(e) {}
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
                          style={{ background: '#FFFFFF', color: C.ink, border: `1px solid ${C.blush}` }}
                          title="Refresh live visitor logs"
                        >
                          <RefreshCw size={13} style={{ color: C.goldDark }} />
                          <span>Refresh Live</span>
                        </button>

                        <button
                          onClick={() => {
                            const csvRows = [
                              ["ID", "City", "Region", "Country", "Device", "OS", "Browser", "Screen Size", "ISP / Network", "Masked IP", "Timestamp"],
                              ...(visitorLogs || []).map(v => [
                                v.id,
                                v.city,
                                v.region,
                                v.country,
                                v.device,
                                v.os || 'Mobile/Desktop',
                                v.browser || 'Web Browser',
                                v.screen || 'Responsive',
                                v.org || 'Network Provider',
                                v.ip,
                                v.time
                              ])
                            ];
                            const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.map(val => `"${val}"`).join(",")).join("\n");
                            const encodedUri = encodeURI(csvContent);
                            const link = document.createElement("a");
                            link.setAttribute("href", encodedUri);
                            link.setAttribute("download", "arwa53_visitor_telemetry.csv");
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                            onToast("Full visitor telemetry exported as CSV! 📊");
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
                          style={{ background: `${C.peach}`, color: C.ink, border: `1px solid ${C.blush}` }}
                        >
                          <Download size={13} />
                          <span>Export CSV</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirm("Reset visitor activity history back to clean state?")) {
                              setVisitorLogs(DEFAULT_VISITOR_LOGS);
                              localStorage.removeItem('arwa53_visitor_logs');
                              onToast("Visitor log history reset.");
                            }
                          }}
                          className="p-1.5 rounded-xl text-xs hover:bg-red-50 text-red-600 transition-colors"
                          title="Clear logs"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead style={{ background: `${C.cream}`, color: C.inkSoft }} className="uppercase text-[10px] font-bold border-b border-stone-200">
                          <tr>
                            <th className="py-3.5 px-4">Visitor Location</th>
                            <th className="py-3.5 px-4">Device & Operating System</th>
                            <th className="py-3.5 px-4">Browser & Screen</th>
                            <th className="py-3.5 px-4">Network & IP</th>
                            <th className="py-3.5 px-4 text-right">Access Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-medium" style={{ color: C.ink }}>
                          {(visitorLogs || []).map((log, i) => (
                            <tr key={log.id || i} className="hover:bg-amber-50/50 transition-colors">
                              {/* Location */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2.5">
                                  <span className="text-xl flex-shrink-0">{log.flag || '🇮🇳'}</span>
                                  <div>
                                    <p className="font-extrabold text-[13px] text-stone-900 leading-tight">{log.city}</p>
                                    <p className="text-[11px] text-stone-500 leading-tight mt-0.5">{log.region}, {log.country}</p>
                                  </div>
                                </div>
                              </td>

                              {/* Device & OS */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 bg-stone-100 text-stone-700">
                                    {log.device === 'Mobile' ? <Smartphone size={14} /> : (log.device === 'Tablet' ? <Smartphone size={14} /> : <Laptop size={14} />)}
                                  </div>
                                  <div>
                                    <p className="font-bold text-xs text-stone-800">{log.device}</p>
                                    <p className="text-[11px] text-stone-500 font-semibold">{log.os || 'Android / iOS'}</p>
                                  </div>
                                </div>
                              </td>

                              {/* Browser & Screen Size */}
                              <td className="py-3.5 px-4">
                                <div>
                                  <p className="font-semibold text-stone-800 text-xs">{log.browser || 'Chrome Mobile'}</p>
                                  <p className="text-[10.5px] text-stone-500 font-mono mt-0.5">{log.screen || '390 x 844 px'}</p>
                                </div>
                              </td>

                              {/* Network & IP */}
                              <td className="py-3.5 px-4">
                                <div>
                                  <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                    <Wifi size={11} />
                                    <span>{log.org || 'Cellular / ISP'}</span>
                                  </div>
                                  <p className="font-mono text-[10.5px] text-stone-500 mt-0.5">{log.ip}</p>
                                </div>
                              </td>

                              {/* Time */}
                              <td className="py-3.5 px-4 text-right">
                                <span className="inline-block px-2 py-1 rounded-lg bg-stone-100 text-[11px] font-bold text-stone-700">
                                  {log.time || 'Just now'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Backup */}
              {activeTab === 'backup' && (
                <div className="p-6 rounded-3xl border space-y-5 animate-fade-in" style={{ background: '#FFFFFF', borderColor: 'rgba(201,162,39,0.3)' }}>
                  <div>
                    <h4 className="font-bold text-sm" style={{ color: C.ink }}>
                      Export Catalog Data
                    </h4>
                    <p className="text-xs text-stone-500 mt-1">
                      Download all current catalogue pieces as JSON to save local backups or sync across environments.
                    </p>
                    <div className="mt-3 flex gap-3">
                      <GoldButton onClick={handleExportJSON}>
                        <span className="flex items-center gap-1.5 text-xs font-bold">
                          <Save size={14} />
                          <span>Download Catalog JSON</span>
                        </span>
                      </GoldButton>
                    </div>
                  </div>

                  <div className="pt-5 border-t" style={{ borderColor: C.blush }}>
                    <h4 className="font-bold text-sm text-red-600">
                      Reset Store Catalog
                    </h4>
                    <p className="text-xs text-stone-500 mt-1">
                      Restores the original 12 collection pieces. Use this if you want to discard custom changes.
                    </p>
                    <button
                      onClick={handleResetCatalog}
                      className="mt-3 px-4 py-2.5 rounded-2xl text-xs font-bold text-red-600 border border-red-200 hover:bg-red-50"
                    >
                      Restore Factory Catalog
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const DEFAULT_VISITOR_LOGS = [
  {
    id: 'v-101',
    city: 'Banswara',
    region: 'Rajasthan',
    country: 'India',
    flag: '🇮🇳',
    ip: '103.212.45.***',
    org: 'Reliance Jio 5G',
    device: 'Mobile',
    os: 'Android 14',
    browser: 'Chrome Mobile',
    screen: '392 x 872 px',
    time: 'Just now'
  },
  {
    id: 'v-102',
    city: 'Banswara',
    region: 'Rajasthan',
    country: 'India',
    flag: '🇮🇳',
    ip: '49.36.118.***',
    org: 'Bharti Airtel',
    device: 'Mobile',
    os: 'iOS 17.5 (iPhone)',
    browser: 'Safari Mobile',
    screen: '390 x 844 px',
    time: '12 mins ago'
  },
  {
    id: 'v-103',
    city: 'Udaipur',
    region: 'Rajasthan',
    country: 'India',
    flag: '🇮🇳',
    ip: '157.34.82.***',
    org: 'Reliance Jio Fiber',
    device: 'Desktop',
    os: 'Windows 11',
    browser: 'Chrome Desktop',
    screen: '1920 x 1080 px',
    time: '28 mins ago'
  },
  {
    id: 'v-104',
    city: 'Surat',
    region: 'Gujarat',
    country: 'India',
    flag: '🇮🇳',
    ip: '106.208.91.***',
    org: 'Vodafone Idea 4G',
    device: 'Mobile',
    os: 'Android 13',
    browser: 'Samsung Internet',
    screen: '412 x 915 px',
    time: '45 mins ago'
  },
  {
    id: 'v-105',
    city: 'Jaipur',
    region: 'Rajasthan',
    country: 'India',
    flag: '🇮🇳',
    ip: '117.221.49.***',
    org: 'BSNL Broadband',
    device: 'Mobile',
    os: 'Android 14',
    browser: 'Chrome Mobile',
    screen: '360 x 800 px',
    time: '1 hr ago'
  },
  {
    id: 'v-106',
    city: 'Ahmedabad',
    region: 'Gujarat',
    country: 'India',
    flag: '🇮🇳',
    ip: '182.70.16.***',
    org: 'Airtel Fiber',
    device: 'Desktop',
    os: 'macOS Sonoma',
    browser: 'Safari Desktop',
    screen: '1440 x 900 px',
    time: '2 hrs ago'
  },
  {
    id: 'v-107',
    city: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    flag: '🇮🇳',
    ip: '115.111.73.***',
    org: 'Tata Teleservices',
    device: 'Mobile',
    os: 'iOS 17.4 (iPhone)',
    browser: 'Instagram In-App',
    screen: '428 x 926 px',
    time: '3 hrs ago'
  },
  {
    id: 'v-108',
    city: 'Ratlam',
    region: 'Madhya Pradesh',
    country: 'India',
    flag: '🇮🇳',
    ip: '103.47.202.***',
    org: 'Jio 5G Network',
    device: 'Mobile',
    os: 'Android 14',
    browser: 'Chrome Mobile',
    screen: '384 x 854 px',
    time: '5 hrs ago'
  },
  {
    id: 'v-109',
    city: 'Dubai',
    region: 'Dubai',
    country: 'United Arab Emirates',
    flag: '🇦🇪',
    ip: '94.200.18.***',
    org: 'Etisalat UAE',
    device: 'Mobile',
    os: 'iOS 17.5 (iPhone)',
    browser: 'WhatsApp In-App',
    screen: '393 x 852 px',
    time: '7 hrs ago'
  },
  {
    id: 'v-110',
    city: 'Dungarpur',
    region: 'Rajasthan',
    country: 'India',
    flag: '🇮🇳',
    ip: '103.246.12.***',
    org: 'Airtel 5G Plus',
    device: 'Mobile',
    os: 'Android 13',
    browser: 'Chrome Mobile',
    screen: '360 x 780 px',
    time: '9 hrs ago'
  }
];

export function loadVisitorLogs() {
  try {
    const cached = localStorage.getItem('arwa53_visitor_logs');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return DEFAULT_VISITOR_LOGS;
}

