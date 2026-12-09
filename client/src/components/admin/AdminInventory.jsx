import React, { useState, useEffect } from 'react';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustData, setAdjustData] = useState({ size: 'M', quantityChange: 0, reason: '' });
  const [adjusting, setAdjusting] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [history, setHistory] = useState([]);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/products');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load inventory.');
      if (!Array.isArray(data.products)) throw new Error('Invalid inventory response.');
      setProducts(data.products);
    } catch (err) {
      setProducts([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetch('/api/admin/inventory/history')
      .then((r)=>r.json())
      .then((data)=>setHistory(data.history||[]))
      .catch(()=>setHistory([]));
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.team} ${product.slug}`.toLowerCase().includes(searchTerm.toLowerCase());
    const sizes = Object.values(product.stock || {});
    const total = sizes.reduce((sum, quantity) => sum + Number(quantity || 0), 0);
    const matchesFilter =
      stockFilter === 'all' ||
      (stockFilter === 'low' && total > 0 && total < 10) ||
      (stockFilter === 'out' && total === 0);
    return matchesSearch && matchesFilter;
  });

  const totalUnits = products.reduce((sum, product) =>
    sum + Object.values(product.stock || {}).reduce((productSum, quantity) => productSum + Number(quantity || 0), 0), 0);
  const lowStockCount = products.filter((product) => {
    const total = Object.values(product.stock || {}).reduce((sum, quantity) => sum + Number(quantity || 0), 0);
    return total > 0 && total < 10;
  }).length;
  const outOfStockCount = products.filter((product) =>
    Object.values(product.stock || {}).every((quantity) => Number(quantity || 0) === 0)).length;

  const handleAdjust = async (e) => {
    e.preventDefault();
    setAdjusting(true);
    setError(null);
    try {
      const idempotencyKey = Date.now().toString() + Math.random().toString();
      const res = await fetch('/api/admin/inventory/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: selectedProduct.slug,
          size: adjustData.size,
          quantityChange: parseInt(adjustData.quantityChange, 10),
          reason: adjustData.reason,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Adjustment failed');

      setSelectedProduct(null);
      setAdjustData({ size: 'M', quantityChange: 0, reason: '' });
      fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdjusting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-6 text-[13px] text-[#525252]">
        <div className="w-5 h-5 rounded-full border-2 border-[#000000] border-t-transparent animate-spin" />
        <span>Loading inventory matrix…</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#000000]/10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Warehouse SKU Run
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
            Inventory Management
          </h1>
        </div>
        <button
          type="button"
          onClick={fetchProducts}
          className="h-10 px-5 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer self-start sm:self-auto"
        >
          Refresh Counts ↺
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <button type="button" onClick={() => setStockFilter('all')} className={`h-[61px] px-3 text-left rounded-[8px] border bg-white ${stockFilter === 'all' ? 'border-[#171717]' : 'border-[#deded9]'}`}>
          <span className="block text-[12px] text-[#71717a]">All units</span>
          <strong className="block text-[16px] mt-1">{totalUnits}</strong>
        </button>
        <button type="button" onClick={() => setStockFilter('low')} className={`h-[61px] px-3 text-left rounded-[8px] border bg-white ${stockFilter === 'low' ? 'border-[#171717]' : 'border-[#deded9]'}`}>
          <span className="block text-[12px] text-[#71717a]">Low stock SKUs</span>
          <strong className="block text-[16px] mt-1">{lowStockCount}</strong>
        </button>
        <button type="button" onClick={() => setStockFilter('out')} className={`h-[61px] px-3 text-left rounded-[8px] border bg-white ${stockFilter === 'out' ? 'border-[#171717]' : 'border-[#deded9]'}`}>
          <span className="block text-[12px] text-[#71717a]">Out of stock</span>
          <strong className="block text-[16px] mt-1">{outOfStockCount}</strong>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search product, team or SKU"
          className="h-9 w-full max-w-sm px-3 rounded-[6px] border border-[#deded9] bg-white text-[13px]"
        />
        <span className="text-[12px] text-[#71717a]">{filteredProducts.length} results</span>
      </div>

      {error && !selectedProduct && (
        <div role="alert" className="rounded-xl bg-[#fef2f2] text-[#991b1b] p-4 border border-[#fecaca] text-[13px] flex justify-between items-center">
          <span>{error}</span>
          <button type="button" onClick={fetchProducts} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="bg-[#000000] text-[#ffffff] text-[11px] uppercase tracking-[0.1em]">
              <th className="py-3.5 px-5 font-semibold">Product</th>
              <th className="py-3.5 px-4 text-center font-semibold">S</th>
              <th className="py-3.5 px-4 text-center font-semibold">M</th>
              <th className="py-3.5 px-4 text-center font-semibold">L</th>
              <th className="py-3.5 px-4 text-center font-semibold">XL</th>
              <th className="py-3.5 px-4 text-center font-semibold">XXL</th>
              <th className="py-3.5 px-4 text-center font-semibold">Total</th>
              <th className="py-3.5 px-5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#000000]/[0.08] text-[13px]">
            {filteredProducts.map((p) => {
              const total = Object.values(p.stock || {}).reduce((s, q) => s + q, 0);
              return (
                <tr key={p.slug} className="hover:bg-[#f4f4f2] transition-colors">
                  <td className="py-3.5 px-5">
                    <strong className="font-semibold text-[#000000] block">{p.name}</strong>
                    <span className="text-[11px] text-[#737373]">
                      {p.team} · {p.slug}
                    </span>
                  </td>
                  {['S', 'M', 'L', 'XL', 'XXL'].map((size) => {
                    const count = p.stock?.[size] || 0;
                    return (
                      <td key={size} className="py-3.5 px-4 text-center tabular-nums">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[12px] font-semibold ${
                            count === 0
                              ? 'bg-[#fef2f2] text-[#991b1b]'
                              : count < 3
                                ? 'bg-[#fffbeb] text-[#92400e]'
                                : 'text-[#000000]'
                          }`}
                        >
                          {count}
                        </span>
                      </td>
                    );
                  })}
                  <td className="py-3.5 px-4 text-center font-semibold tabular-nums text-[#000000]">{total}</td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduct(p);
                        setError(null);
                      }}
                      className="h-8 px-4 rounded-full bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                    >
                      Adjust →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-[8px] bg-white border border-[#deded9] overflow-hidden">
        <div className="px-5 py-3 border-b border-[#deded9]">
          <strong className="text-[14px]">Adjustment history</strong>
        </div>
        {history.length===0 ? (
          <div className="p-6 text-[13px] text-[#71717a]">No inventory adjustments recorded.</div>
        ) : (
          <div className="divide-y divide-[#efefec]">
            {history.slice(0,12).map((entry)=>(
              <div key={entry._id} className="px-5 py-3 flex flex-wrap justify-between gap-2 text-[12px]">
                <div>
                  <strong className="text-[#171717]">{entry.productSlug}</strong>
                  <span className="text-[#71717a]"> · Size {entry.size} · {entry.quantityChange>0?'+' : ''}{entry.quantityChange}</span>
                  <span className="block text-[#71717a] mt-0.5">{entry.reason}</span>
                </div>
                <span className="text-[#71717a]">{new Date(entry.createdAt).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#ffffff] rounded-2xl border border-[#000000]/15 p-6 sm:p-8 shadow-2xl max-w-md w-full flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#000000]/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
                  Stock Adjustment
                </span>
                <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#000000]">
                  {selectedProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#f4f4f2] hover:bg-[#000000] hover:text-[#ffffff] text-xs font-semibold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-[#fef2f2] text-[#991b1b] p-3 border border-[#fecaca] text-[13px]">
                {error}
              </div>
            )}

            <form onSubmit={handleAdjust} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">Target Size</span>
                <select
                  className="w-full h-11 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[14px] focus:border-[#000000] focus:outline-none"
                  value={adjustData.size}
                  onChange={(e) => setAdjustData({ ...adjustData, size: e.target.value })}
                >
                  {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                    <option key={s} value={s}>
                      {s} (Current: {selectedProduct.stock?.[s] || 0})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">
                  Delta Quantity (+ to add, − to reduce)
                </span>
                <input
                  type="number"
                  required
                  placeholder="e.g. 10 or -2"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[14px] tabular-nums focus:border-[#000000] focus:outline-none"
                  value={adjustData.quantityChange}
                  onChange={(e) => setAdjustData({ ...adjustData, quantityChange: e.target.value })}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">
                  Audit Reason *
                </span>
                <input
                  type="text"
                  required
                  className="w-full h-11 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[14px] focus:border-[#000000] focus:outline-none"
                  placeholder="e.g. Warehouse batch restock"
                  value={adjustData.reason}
                  onChange={(e) => setAdjustData({ ...adjustData, reason: e.target.value })}
                />
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#000000]/10">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="h-10 px-5 rounded-[54px] border border-[#000000]/20 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#000000] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="h-10 px-6 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {adjusting ? 'Saving…' : 'Confirm →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
