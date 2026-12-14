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
          className="w-full h-9 pl-3.5 pr-8 rounded-[54px] bg-paper border border-ink/15 text-[12.5px] text-ink placeholder-ink-muted focus:border-ink focus:outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => updateParam('search', '')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink text-base cursor-pointer"
          >
            ×
          </button>
        )}
      </div>

      {/* Item Categories (SaaS Vertical Nav) */}
      <div className="flex flex-col gap-0.5" role="group" aria-label="Item categories">
        <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold px-2 mb-1 font-mono">
          Item Category
        </span>
        <button
          type="button"
          aria-pressed={productType === 'all'}
          onClick={() => updateParam('type', 'all')}
          className={`w-full px-3 py-1.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
            productType === 'all'
              ? 'bg-ink text-bone'
              : 'text-ink hover:bg-paper/80'
          }`}
        >
          <span>All Items</span>
          <span className={`text-xs tabular-nums ${productType === 'all' ? 'text-bone/60' : 'text-ink-muted'}`}>
            {baseFiltered.length}
          </span>
        </button>
        {productTypes.filter((typeKey) => (typeCounts[typeKey] || 0) > 0).map((typeKey) => {
          const active = productType === typeKey;
          return (
            <button
              key={typeKey}
              type="button"
              aria-pressed={active}
              onClick={() => updateParam('type', typeKey)}
              className={`w-full px-3 py-1.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                active ? 'bg-ink text-bone' : 'text-ink hover:bg-paper/80'
              }`}
            >
              <span>{typeLabels[typeKey]}</span>
              <span className={`text-xs tabular-nums ${active ? 'text-bone/60' : 'text-ink-muted'}`}>
                {typeCounts[typeKey] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Team Type */}
      <div className="flex flex-col gap-1.5 pt-2.5 border-t border-ink/10" role="group" aria-label="Team category">
        <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold px-1 font-mono">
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
                  ? 'bg-ink text-bone border-ink'
                  : 'bg-paper text-ink border-ink/12 hover:border-ink'
              }`}
            >
              {val === 'all' ? 'All' : val === 'club' ? 'Clubs' : 'National'}
            </button>
          ))}
        </div>
      </div>

      {/* Attributes */}
      <div className="flex flex-col gap-2.5 pt-2.5 border-t border-ink/10">
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold px-1">
            Club / Nation
          </span>
          <select
            value={team}
            onChange={(e) => updateParam('team', e.target.value)}
            aria-label="Filter by team"
            className="h-8 px-2.5 rounded-lg bg-paper border border-ink/15 text-[12.5px] text-ink focus:border-ink focus:outline-none cursor-pointer"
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
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold px-1">
              Quality
            </span>
            <select
              value={quality}
              onChange={(e) => updateParam('quality', e.target.value)}
              aria-label="Filter by quality"
              className="h-8 px-2 rounded-lg bg-paper border border-ink/15 text-[12px] text-ink focus:border-ink focus:outline-none cursor-pointer w-full"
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
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold px-1">Size</span>
            <select
              value={size}
              onChange={(e) => updateParam('size', e.target.value)}
              aria-label="Filter by available size"
              className="h-8 px-2 rounded-lg bg-paper border border-ink/15 text-[12px] text-ink focus:border-ink focus:outline-none cursor-pointer w-full"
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

        <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-paper border border-ink/12 cursor-pointer hover:border-ink/30 transition-colors">
          <span className="text-[12.5px] font-medium text-ink">Retro Archive Only</span>
          <input
            type="checkbox"
            checked={retroOnly}
            onChange={(e) => updateParam('retro', String(e.target.checked))}
            className="w-3.5 h-3.5 accent-ink cursor-pointer"
          />
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full h-9 rounded-[54px] bg-ink hover:bg-ink text-bone text-[11.5px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
        >
          Reset Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink selection:bg-ink selection:text-bone">
      <Navbar />

      {notice && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-ink text-bone px-6 py-3.5 rounded-full shadow-lg flex items-center gap-2.5 text-[14px] font-medium"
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
          className="hidden lg:block w-[248px] xl:w-[264px] shrink-0 bg-stone border-r border-ink/10"
        >
          <div className="sticky top-16 h-[calc(100dvh-64px)] overflow-y-auto px-4 py-5 flex flex-col">
            <div className="mb-3 pb-2.5 border-b border-ink/10 shrink-0">
              <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold block font-mono">
                Archive Index
              </span>
              <span className="text-[14px] font-semibold text-ink">Filter &amp; Surf</span>
            </div>
            {sidebarContent}
          </div>
        </aside>

        {/* MOBILE FILTER DRAWER */}
        {isMobile && (
          <dialog
            ref={filterDialog}
            className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none bg-stone text-ink z-50 p-6 overflow-y-auto"
            aria-label="Catalogue filters"
            onCancel={(event) => {
              event.preventDefault();
              setMobileFiltersOpen(false);
            }}
          >
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-ink/10">
              <span className="text-[16px] font-semibold text-ink">Filter Archive</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-9 px-4 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.06em] cursor-pointer"
              >
                Done ({sortedProducts.length})
              </button>
            </div>
            {sidebarContent}
          </dialog>
        )}

        {/* RIGHT MAIN CATALOGUE */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-6">
          {/* Editorial masthead */}
          <header className="flex flex-col gap-2 border-b border-ink/10 pb-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
              Archive Index — Edition 2026
            </span>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h1 className="font-display text-[32px] font-medium leading-none tracking-[-0.03em] text-ink md:text-[40px]">
                {productType === 'all' ? 'The full collection' : typeLabels[productType]}
              </h1>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] tabular-nums text-ink-muted">
                {sortedProducts.length} {sortedProducts.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <p className="max-w-[56ch] text-[13px] leading-relaxed text-ink-muted">
              Match-issue jerseys, shorts and track pieces from the current archive. Filter by silhouette, club or grade.
            </p>
          </header>

          {/* Compact Top Toolbar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                Filter &amp; sort
              </span>
              {isMobile && (
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex h-9 items-center justify-center rounded-full bg-ink px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-bone transition-colors hover:bg-ink/85 cursor-pointer"
                >
                  Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>
              )}
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-9 items-center justify-center rounded-full border border-ink/15 bg-paper px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:border-ink/40 cursor-pointer"
                >
                  Clear ({activeFilterCount})
                </button>
              )}
            </div>

            <label className="flex h-9 items-center gap-2 rounded-full border border-ink/15 bg-stone px-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">Sort</span>
              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                aria-label="Sort products"
                className="cursor-pointer bg-transparent text-[12.5px] font-medium text-ink focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="newest">Season</option>
                <option value="price-low">Price: Low → High</option>
                <option value="price-high">Price: High → Low</option>
                <option value="name">Name: A → Z</option>
              </select>
            </label>
          </div>

          {storageWarning && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900" role="status">
              {storageWarning}
            </p>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3" role="status">
              <div className="w-7 h-7 rounded-full border-2 border-ink border-t-transparent animate-spin" />
              <p className="text-[14px] text-ink-muted">Syncing archive…</p>
            </div>
          ) : error ? (
            <div className="py-24 flex flex-col items-center justify-center gap-4 text-center" role="alert">
              <p className="text-[16px] font-semibold text-ink">{error}</p>
              <button
                type="button"
                onClick={() => setRetryKey((v) => v + 1)}
                className="px-6 py-2.5 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
              >
                Retry Connection ↗
              </button>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-stone p-8 py-24 flex flex-col items-center justify-center gap-4 text-center">
              <p className="font-display text-[20px] font-semibold text-ink">No matches in this edition</p>
              <p className="text-[13px] text-ink-muted">Try adjusting or clearing your active filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-9 items-center justify-center rounded-full bg-ink px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-bone transition-colors hover:bg-ink/85 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-12">
              {categorySections.map((section, sIdx) => (
                <section key={section.type} aria-label={section.label} className="flex flex-col gap-5">
                  <div className="flex items-end justify-between gap-4 border-b border-ink/10 pb-3">
                    <div>
                      <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                        {String(sIdx + 1).padStart(2, '0')} — Category
                      </span>
                      <h2 className="font-display text-[26px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[30px]">
                        {section.label}
                      </h2>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                      {section.items.length} {section.items.length === 1 ? 'piece' : 'pieces'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 xl:grid-cols-4">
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
