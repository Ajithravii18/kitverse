import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import { ProductCard } from '../components/shop/ProductCard.jsx';
import { addItem } from '../../../shared/inventory.js';
import { sizes } from '../../../shared/catalog.js';
import useBag from '../useBag.js';

const productTypes = ['jersey', 'shorts', 'track-pants', 'collar-tshirt'];
const typeLabels = {
  jersey: 'Jerseys',
  shorts: 'Match Shorts',
  'track-pants': 'Track Pants',
  'collar-tshirt': 'Collar Tees',
};

function resolveProductType(product) {
  if (product.productType && productTypes.includes(product.productType)) {
    return product.productType;
  }
  const nameLower = product.name?.toLowerCase() || '';
  const slugLower = product.slug?.toLowerCase() || '';
  const qualLower = product.quality?.toLowerCase() || '';

  if (nameLower.includes('pant') || nameLower.includes('track') || slugLower.includes('pant') || slugLower.includes('track')) {
    return 'track-pants';
  }
  if (nameLower.includes('polo') || nameLower.includes('collar') || slugLower.includes('polo')) {
    return 'collar-tshirt';
  }
  if (nameLower.includes('short') || slugLower.includes('short') || qualLower.includes('shorts')) {
    return 'shorts';
  }
  return 'jersey';
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 1023px)').matches);

  const category = ['club', 'national'].includes(searchParams.get('category'))
    ? searchParams.get('category')
    : 'all';
  const productType = productTypes.includes(searchParams.get('type'))
    ? searchParams.get('type')
    : 'all';
  const season = searchParams.get('season') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const [query, setQuery] = useState(searchParams.get('search') || searchParams.get('q') || '');
  const [team, setTeam] = useState(searchParams.get('team') || 'all');
  const [quality, setQuality] = useState(searchParams.get('quality') || 'all');
  const [size, setSize] = useState(searchParams.get('size') || 'all');
  const [retroOnly, setRetroOnly] = useState(searchParams.get('retro') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const filterDialog = useRef(null);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [notice, setNotice] = useState('');
  const { cart, setCart, restore, storageWarning } = useBag();

  useEffect(() => {
    setQuery(searchParams.get('search') || searchParams.get('q') || '');
    setSort(searchParams.get('sort') || 'featured');
    setTeam(searchParams.get('team') || 'all');
    setQuality(searchParams.get('quality') || 'all');
    setSize(searchParams.get('size') || 'all');
    setRetroOnly(searchParams.get('retro') === 'true');
  }, [searchParams]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const updateViewport = () => {
      const mobile = window.matchMedia('(max-width: 1023px)').matches;
      setIsMobile(mobile);
      if (!mobile) setMobileFiltersOpen(false);
    };
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    if (!mobileFiltersOpen || !isMobile) return;
    const dialog = filterDialog.current;
    if (!dialog) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [mobileFiltersOpen, isMobile]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/products', { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'The archive could not be loaded.');
        if (!Array.isArray(data.products)) throw new Error('The archive returned an invalid catalogue.');
        setProducts(data.products);
        setDemo(Boolean(data.demo));
        restore(data.products);
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') setError(fetchError.message || 'Could not connect to the archive.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const updateParam = (key, value) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (key === 'search') next.delete('q');
        if (value === 'all' || value === '' || value === 'false') next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: key === 'search' }
    );
  };

  const teamMap = new Map();
  products.forEach((product) => {
    const value = product.team?.trim();
    if (!value) return;
    const key = value.toLowerCase();
    if (!teamMap.has(key) || value !== value.toLowerCase()) teamMap.set(key, value);
  });
  if (team !== 'all' && !teamMap.has(team.toLowerCase())) teamMap.set(team.toLowerCase(), team);
  const teams = [...teamMap.values()].sort((a, b) => a.localeCompare(b));
  const qualities = [...new Set(products.map((product) => product.quality).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );

  const baseFiltered = products.filter((product) => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchesQuery =
      !normalizedQuery ||
      [product.name, product.team, product.quality, product.season].some((value) =>
        value?.toLowerCase().includes(normalizedQuery)
      );
    const targetQual = quality?.trim().toLowerCase();
    const prodQual = product.quality?.trim().toLowerCase() || '';
    const matchesQuality =
      quality === 'all' ||
      product.quality === quality ||
      prodQual === targetQual ||
      (targetQual === 'player' && prodQual.includes('player')) ||
      (targetQual === 'master' && prodQual.includes('master')) ||
      (targetQual === 'fan' && (prodQual.includes('fan') || prodQual.includes('embroidery'))) ||
      ((targetQual === 'sets' || targetQual.includes('first copy')) && prodQual.includes('first copy'));

    return (
      matchesQuery &&
      (category === 'all' || product.category === category) &&
      (team === 'all' || product.team?.toLowerCase() === team.toLowerCase()) &&
      matchesQuality &&
      (size === 'all' || product.stock?.[size] > 0) &&
      (!retroOnly || product.retro) &&
      (!season || (product.season || product.name || '').includes(season))
    );
  });

  const typeCounts = Object.fromEntries(
    productTypes.map((typeName) => [
      typeName,
      baseFiltered.filter((p) => resolveProductType(p) === typeName).length,
    ])
  );

  const filteredProducts =
    productType === 'all'
      ? baseFiltered
      : baseFiltered.filter((p) => resolveProductType(p) === productType);

  const sortedProducts = filteredProducts.slice().sort((a, b) => {
    if (sort === 'price-low') return a.price - b.price;
    if (sort === 'price-high') return b.price - a.price;
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'newest') return (b.season || '').localeCompare(a.season || '');
    return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.name.localeCompare(b.name);
  });

  const activeFilterCount = [
    category !== 'all',
    productType !== 'all',
    team !== 'all',
    quality !== 'all',
    size !== 'all',
    retroOnly,
    Boolean(season),
    Boolean(query.trim()),
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
    setQuery('');
    setTeam('all');
    setQuality('all');
    setSize('all');
    setRetroOnly(false);
    setSort('featured');
    setMobileFiltersOpen(false);
  };

  const handleAdd = (product, chosenSize, quantity = 1) => {
    setCart(addItem(cart, product, chosenSize, quantity));
    setSelectedProduct(null);
    setNotice(`${product.name} · size ${chosenSize}${quantity > 1 ? ` × ${quantity}` : ''} added to bag`);
  };

  const categorySections =
    productType === 'all'
      ? productTypes
          .map((t) => ({
            type: t,
            label: typeLabels[t],
            items: sortedProducts.filter((p) => resolveProductType(p) === t),
          }))
          .filter((sec) => sec.items.length > 0)
      : [
          {
            type: productType,
            label: typeLabels[productType],
            items: sortedProducts,
          },
        ];

  const sidebarContent = (
    <div className="flex flex-col gap-3.5">
      {/* Search */}
      <div className="relative">
        <input
          aria-label="Search the archive"
          type="search"
          value={query}
          onChange={(e) => updateParam('search', e.target.value)}
          placeholder="Search kits, clubs..."
          className="w-full h-9 pl-3.5 pr-8 rounded-[54px] bg-[#ffffff] border border-[#000000]/15 text-[12.5px] text-[#000000] placeholder-[#737373] focus:border-[#000000] focus:outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => updateParam('search', '')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#000000] text-base cursor-pointer"
          >
            ×
          </button>
        )}
      </div>

      {/* Item Categories (SaaS Vertical Nav) */}
      <div className="flex flex-col gap-0.5" role="group" aria-label="Item categories">
        <span className="text-[10px] uppercase tracking-[0.14em] text-[#737373] font-semibold px-2 mb-1">
          Item Category
        </span>
        <button
          type="button"
          aria-pressed={productType === 'all'}
          onClick={() => updateParam('type', 'all')}
          className={`w-full px-3 py-1.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
            productType === 'all'
              ? 'bg-[#000000] text-[#ffffff]'
              : 'text-[#000000] hover:bg-[#ffffff]/80'
          }`}
        >
          <span>All Items</span>
          <span className={`text-[11px] tabular-nums ${productType === 'all' ? 'text-[#a3a3a3]' : 'text-[#737373]'}`}>
            {baseFiltered.length}
          </span>
        </button>
        {productTypes.map((typeKey) => {
          const active = productType === typeKey;
          return (
            <button
              key={typeKey}
              type="button"
              aria-pressed={active}
              onClick={() => updateParam('type', typeKey)}
              className={`w-full px-3 py-1.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                active ? 'bg-[#000000] text-[#ffffff]' : 'text-[#000000] hover:bg-[#ffffff]/80'
              }`}
            >
              <span>{typeLabels[typeKey]}</span>
              <span className={`text-[11px] tabular-nums ${active ? 'text-[#a3a3a3]' : 'text-[#737373]'}`}>
                {typeCounts[typeKey] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Team Type */}
      <div className="flex flex-col gap-1.5 pt-2.5 border-t border-[#000000]/10" role="group" aria-label="Team category">
        <span className="text-[10px] uppercase tracking-[0.14em] text-[#737373] font-semibold px-1">
          Team Type
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {['all', 'club', 'national'].map((val) => (
            <button
              key={val}
              type="button"
              aria-pressed={category === val}
              onClick={() => updateParam('category', val)}
              className={`h-8 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer border ${
                category === val
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-[#ffffff] text-[#000000] border-[#000000]/12 hover:border-[#000000]'
              }`}
            >
              {val === 'all' ? 'All' : val === 'club' ? 'Clubs' : 'National'}
            </button>
          ))}
        </div>
      </div>

      {/* Attributes */}
      <div className="flex flex-col gap-2.5 pt-2.5 border-t border-[#000000]/10">
        <label className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.12em] text-[#737373] font-semibold px-1">
            Club / Nation
          </span>
          <select
            value={team}
            onChange={(e) => updateParam('team', e.target.value)}
            aria-label="Filter by team"
            className="h-8 px-2.5 rounded-lg bg-[#ffffff] border border-[#000000]/15 text-[12.5px] text-[#000000] focus:border-[#000000] focus:outline-none cursor-pointer"
          >
            <option value="all">All Teams</option>
            {teams.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 min-w-0">
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#737373] font-semibold px-1">
              Quality
            </span>
            <select
              value={quality}
              onChange={(e) => updateParam('quality', e.target.value)}
              aria-label="Filter by quality"
              className="h-8 px-2 rounded-lg bg-[#ffffff] border border-[#000000]/15 text-[12px] text-[#000000] focus:border-[#000000] focus:outline-none cursor-pointer w-full"
            >
              <option value="all">All</option>
              {qualities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 min-w-0">
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#737373] font-semibold px-1">Size</span>
            <select
              value={size}
              onChange={(e) => updateParam('size', e.target.value)}
              aria-label="Filter by available size"
              className="h-8 px-2 rounded-lg bg-[#ffffff] border border-[#000000]/15 text-[12px] text-[#000000] focus:border-[#000000] focus:outline-none cursor-pointer w-full"
            >
              <option value="all">Any</option>
              {sizes.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#ffffff] border border-[#000000]/12 cursor-pointer hover:border-[#000000]/30 transition-colors">
          <span className="text-[12.5px] font-medium text-[#000000]">Retro Archive Only</span>
          <input
            type="checkbox"
            checked={retroOnly}
            onChange={(e) => updateParam('retro', String(e.target.checked))}
            className="w-3.5 h-3.5 accent-[#000000] cursor-pointer"
          />
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full h-9 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11.5px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
        >
          Reset Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#ffffff] text-[#000000] selection:bg-[#000000] selection:text-[#ffffff]">
      <Navbar />

      {notice && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-[#000000] text-[#ffffff] px-6 py-3.5 rounded-full shadow-lg flex items-center gap-2.5 text-[14px] font-medium"
        >
          <span>✓</span>
          <span>{notice}</span>
        </div>
      )}

      {/* SaaS Workspace Layout: Sticky Left Sidebar + Single-Page Main Catalogue */}
      <div className="flex-1 flex flex-col lg:flex-row items-stretch">
        {/* LEFT SAAS SIDEBAR (Desktop) */}
        <aside
          aria-label="Catalogue filters"
          className="hidden lg:block w-[264px] shrink-0 bg-[#f4f4f2] border-r border-[#000000]/10"
        >
          <div className="sticky top-16 h-[calc(100dvh-64px)] overflow-y-auto px-4 py-3.5 flex flex-col">
            <div className="mb-3 pb-2.5 border-b border-[#000000]/10 shrink-0">
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#737373] font-semibold block">
                Archive Index
              </span>
              <span className="text-[14px] font-semibold text-[#000000]">Filter &amp; Surf</span>
            </div>
            {sidebarContent}
          </div>
        </aside>

        {/* MOBILE FILTER DRAWER */}
        {isMobile && (
          <dialog
            ref={filterDialog}
            className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none bg-[#f4f4f2] text-[#000000] z-50 p-6 overflow-y-auto"
            aria-label="Catalogue filters"
            onCancel={(event) => {
              event.preventDefault();
              setMobileFiltersOpen(false);
            }}
          >
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#000000]/10">
              <span className="text-[16px] font-semibold text-[#000000]">Filter Archive</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-9 px-4 rounded-[54px] bg-[#000000] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.06em] cursor-pointer"
              >
                Done ({sortedProducts.length})
              </button>
            </div>
            {sidebarContent}
          </dialog>
        )}

        {/* RIGHT MAIN CATALOGUE */}
        <main className="flex-1 min-w-0 px-6 md:px-10 py-5 lg:py-6 flex flex-col gap-6">
          {/* Compact Top Toolbar */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12px] text-[#737373] font-medium tabular-nums">
              {sortedProducts.length} {sortedProducts.length === 1 ? 'item' : 'items'}
            </span>

            <div className="flex items-center gap-2.5">
              {isMobile && (
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="h-9 px-4 rounded-[54px] bg-[#000000] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.06em] cursor-pointer"
                >
                  Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>
              )}
              <label className="flex items-center gap-2 bg-[#f4f4f2] border border-[#000000]/12 rounded-[54px] px-3.5 h-9">
                <span className="text-[11px] uppercase tracking-[0.1em] text-[#737373] font-semibold">Sort</span>
                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  aria-label="Sort products"
                  className="bg-transparent text-[12.5px] font-medium text-[#000000] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Season</option>
                  <option value="price-low">Price: Low → High</option>
                  <option value="price-high">Price: High → Low</option>
                  <option value="name">Name: A → Z</option>
                </select>
              </label>
            </div>
          </div>

          {storageWarning && (
            <p className="px-4 py-2.5 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px]" role="status">
              {storageWarning}
            </p>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3" role="status">
              <div className="w-7 h-7 rounded-full border-2 border-[#000000] border-t-transparent animate-spin" />
              <p className="text-[14px] text-[#525252]">Syncing archive…</p>
            </div>
          ) : error ? (
            <div className="py-24 flex flex-col items-center justify-center gap-4 text-center" role="alert">
              <p className="text-[16px] font-semibold text-[#000000]">{error}</p>
              <button
                type="button"
                onClick={() => setRetryKey((v) => v + 1)}
                className="px-6 py-2.5 rounded-[54px] bg-[#000000] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
              >
                Retry Connection ↗
              </button>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="py-24 flex flex-col items-center justify-center gap-4 text-center rounded-2xl bg-[#f4f4f2] border border-[#000000]/[0.08] p-8">
              <p className="text-[18px] font-semibold text-[#000000]">No matches in this edition</p>
              <p className="text-[14px] text-[#525252]">Try adjusting or clearing your active filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-6 py-2.5 rounded-[54px] bg-[#000000] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-12">
              {categorySections.map((section, sIdx) => (
                <section key={section.type} aria-label={section.label} className="flex flex-col gap-5">
                  <div className="flex items-end justify-between pb-3 border-b border-[#000000]/10">
                    <div>
                      <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold block mb-1">
                        {String(sIdx + 1).padStart(2, '0')} — Category
                      </span>
                      <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] text-[#000000] leading-none">
                        {section.label}
                      </h2>
                    </div>
                    <span className="text-[13px] font-medium text-[#525252] tabular-nums">
                      {section.items.length} {section.items.length === 1 ? 'piece' : 'pieces'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
                    {section.items.map((product, idx) => (
                      <ProductCard key={product.slug} p={product} pIdx={idx} onOpen={setSelectedProduct} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </main>
      </div>

      <Footer />

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          products={products}
          onSelectRelated={setSelectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={handleAdd}
          demo={demo}
          cart={cart}
        />
      )}
    </div>
  );
}
