import React, { useState, useEffect } from 'react';
import { money } from '../format.js';

const QUALITIES = ['Embroidery', 'First copy + shorts', 'Master copy', 'Player version'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

const inputClass =
  'w-full h-11 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] text-[#000000] focus:border-[#000000] focus:outline-none';
const labelClass = 'text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');

  async function loadProducts() {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/products');
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Could not load products.');
      setProducts(data.products || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function handleEdit(product) {
    const images =
      product?.images?.length === 3
        ? product.images
        : [
            { url: product?.images?.[0]?.url || product?.image || '', label: 'Front view' },
            { url: product?.images?.[1]?.url || '', label: 'Back view' },
            { url: product?.images?.[2]?.url || '', label: 'Detail (Crest/Quality)' },
          ];

    setEditing(
      product
        ? { ...product, price: product.price / 100, images }
        : {
            name: '',
            slug: '',
            team: '',
            category: 'club',
            quality: 'Embroidery',
            price: 1299,
            image: '',
            images,
            season: '24/25',
            featured: false,
            published: true,
            retro: false,
            stock: { S: 5, M: 5, L: 5, XL: 5, XXL: 2 },
          }
    );
    setError('');
  }

  async function handleArchive(product) {
    if(!window.confirm(product.published===false?'Restore this product to the store?':'Archive this product? It will be removed from the storefront.')) return;
    try {
      if(product.published===false) {
        const res=await fetch(`/api/admin/products/${encodeURIComponent(product.slug)}`,{
          method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({published:true})
        });
        const data=await res.json();
        if(!res.ok) throw new Error(data.error||'Unable to restore product');
      } else {
        const res=await fetch(`/api/admin/products/${encodeURIComponent(product.slug)}`,{method:'DELETE'});
        const data=await res.json();
        if(!res.ok) throw new Error(data.error||'Unable to archive product');
      }
      await loadProducts();
    } catch(err){setError(err.message);}
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');

    const validImages = editing.images.filter((img) => img.url && img.url.trim() !== '');
    const payload = {
      ...editing,
      price: Math.round(Number(editing.price) * 100),
      image: validImages[0]?.url || '',
      images: validImages,
    };

    if (payload.category === '') delete payload.category;
    if (payload.quality === '') delete payload.quality;
    if (payload.team === '') delete payload.team;

    const isNew = !products.find((p) => p._id === editing._id);
    const url = isNew ? '/api/admin/products' : `/api/admin/products/${editing.slug}`;
    const method = isNew ? 'POST' : 'PUT';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      setEditing(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between pb-5 border-b border-[#000000]/10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
              Catalogue Manager
            </span>
            <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
              {editing._id ? `Edit: ${editing.name}` : 'Add New Product'}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="h-10 px-5 rounded-[54px] border border-[#000000]/20 bg-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.06em] text-[#000000] hover:bg-[#f4f4f2] transition-colors cursor-pointer"
          >
            ← Back to List
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca]">{error}</div>
        )}

        <form onSubmit={handleSave} className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-6 sm:p-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Product Name *</span>
              <input
                required
                type="text"
                placeholder="e.g. Real Madrid 24/25 Home"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Slug / Identifier *</span>
              <input
                required
                type="text"
                placeholder="e.g. real-madrid-24-25-home"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Club / Team *</span>
              <input
                required
                type="text"
                placeholder="e.g. Real Madrid"
                value={editing.team}
                onChange={(e) => setEditing({ ...editing, team: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Category</span>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className={inputClass}
              >
                <option value="club">Club Team</option>
                <option value="national">National Team</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Quality Grade</span>
              <select
                value={editing.quality}
                onChange={(e) => setEditing({ ...editing, quality: e.target.value })}
                className={inputClass}
              >
                {QUALITIES.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Price (INR ₹) *</span>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Cost price (INR ₹)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={editing.costPrice===undefined||editing.costPrice===null?'':(editing.costPrice/100)}
                onChange={(e)=>setEditing({...editing,costPrice:e.target.value===''?undefined:Math.round(Number(e.target.value)*100)})}
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Season Badge</span>
              <input
                type="text"
                placeholder="e.g. 24/25"
                value={editing.season || ''}
                onChange={(e) => setEditing({ ...editing, season: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="flex items-center gap-6 pt-6">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editing.retro}
                  onChange={(e) => setEditing({ ...editing, retro: e.target.checked })}
                  className="w-4 h-4 accent-[#000000]"
                />
                <span className="text-[12px] font-semibold uppercase text-[#000000]">Retro</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#000000]"
                />
                <span className="text-[12px] font-semibold uppercase text-[#000000]">Featured</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editing.published !== false}
                  onChange={(e)=>setEditing({...editing,published:e.target.checked})}
                  className="w-4 h-4 accent-[#000000]"
                />
                <span className="text-[12px] font-semibold uppercase text-[#000000]">Published</span>
              </label>
            </div>
          </div>

          {!editing._id && (
          <div className="p-5 rounded-2xl bg-[#f4f4f2] border border-[#000000]/[0.08] flex flex-col gap-3">
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">
              Product Photography (URLs or Relative Paths)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {editing.images.map((img, idx) => (
                <label key={idx} className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#737373] font-semibold">{img.label}</span>
                  <input
                    type="text"
                    placeholder={`Image ${idx + 1} path`}
                    value={img.url}
                    onChange={(e) => {
                      const newImgs = [...editing.images];
                      newImgs[idx].url = e.target.value;
                      setEditing({ ...editing, images: newImgs });
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[12px] focus:border-[#000000] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
          )}
          {editing._id && (
            <div className="p-4 rounded-lg border border-[#deded9] bg-white text-[12px] text-[#71717a]">
              Stock is protected from direct catalogue edits. Use <strong className="text-[#171717]">Inventory</strong> for audited size adjustments.
            </div>
          )}

          <div className="p-5 rounded-2xl bg-[#f4f4f2] border border-[#000000]/[0.08] flex flex-col gap-3">
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">
              Inventory Stock by Size
            </span>
            <div className="grid grid-cols-5 gap-3">
              {SIZES.map((s) => (
                <div key={s} className="flex flex-col gap-1 items-center bg-[#ffffff] p-3 rounded-xl border border-[#000000]/10">
                  <span className="text-[12px] font-semibold text-[#000000]">{s}</span>
                  <input
                    type="number"
                    min="0"
                    value={editing.stock[s] || 0}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        stock: { ...editing.stock, [s]: parseInt(e.target.value, 10) || 0 },
                      })
                    }
                    className="w-full h-9 text-center rounded-lg bg-[#f4f4f2] border border-[#000000]/12 text-[13px] font-semibold tabular-nums focus:bg-[#ffffff] focus:border-[#000000] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="h-11 px-7 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Save Product →
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-11 px-6 rounded-[54px] border border-[#000000]/20 bg-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.06em] text-[#525252] hover:text-[#000000] transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#000000]/10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Archive Catalogue
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
            Products
          </h1>
        </div>
        <button
          type="button"
          onClick={() => handleEdit(null)}
          className="h-10 px-5 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <span>+ Add Product</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search products by name, team, or SKU..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 h-11 px-4 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[13px] text-[#000000] focus:border-[#000000] focus:outline-none"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="h-11 px-4 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[13px] text-[#000000] focus:border-[#000000] focus:outline-none cursor-pointer"
        >
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="price-asc">Price (Low to High)</option>
          <option value="price-desc">Price (High to Low)</option>
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca] flex justify-between items-center">
          <span>{error}</span>
          <button type="button" onClick={loadProducts} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-[#000000] text-[#ffffff] text-[11px] uppercase tracking-[0.1em]">
              <th className="py-3.5 px-5 font-semibold">Photo</th>
              <th className="py-3.5 px-4 font-semibold">Product / Team</th>
              <th className="py-3.5 px-4 font-semibold">Slug</th>
              <th className="py-3.5 px-4 font-semibold">Quality</th>
              <th className="py-3.5 px-4 font-semibold">Price</th>
              <th className="py-3.5 px-4 font-semibold">Stock</th>
              <th className="py-3.5 px-5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#000000]/[0.08] text-[13px]">
            {loading ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-[#525252]">
                  Loading products…
                </td>
              </tr>
            ) : (
              products
                .filter(
                  (p) =>
                    (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (p.slug || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (p.team || '').toLowerCase().includes(searchTerm.toLowerCase())
                )
                .sort((a, b) => {
                  if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
                  if (sortBy === 'name-desc') return (b.name || '').localeCompare(a.name || '');
                  if (sortBy === 'price-asc') return a.price - b.price;
                  if (sortBy === 'price-desc') return b.price - a.price;
                  return 0;
                })
                .map((p) => {
                  const totalStock = Object.values(p.stock || {}).reduce((s, q) => s + q, 0);
                  return (
                    <tr key={p._id || p.slug} className="hover:bg-[#f4f4f2] transition-colors">
                      <td className="py-3 px-5">
                        <div className="w-12 h-14 rounded-lg bg-[#f7f7f5] border border-[#000000]/[0.08] p-1 flex items-center justify-center">
                          <img
                            src={p.image || p.images?.[0]?.url}
                            alt=""
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <strong className="font-semibold text-[#000000] block">{p.name}</strong>
                        <span className="text-[11px] text-[#737373]">
                          {p.team} · {p.category?.toUpperCase() || 'CLUB'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[12px] text-[#525252]">{p.slug}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#f4f4f2] border border-[#000000]/10 text-[11px] font-medium text-[#000000]">
                          {p.quality || 'Standard'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#000000] tabular-nums">{money(p.price)}</td>
                      <td className="py-3 px-4 tabular-nums">
                        <span className={`font-semibold ${totalStock < 5 ? 'text-[#b91c1c]' : 'text-[#000000]'}`}>
                          {totalStock} units
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex justify-end gap-2">
                          <button type="button" onClick={()=>handleEdit(p)} className="h-8 px-4 rounded-md bg-[#171717] text-white text-[11px] font-semibold">Edit</button>
                          <button type="button" onClick={()=>handleArchive(p)} className={`h-8 px-3 rounded-md border text-[11px] font-semibold ${p.published===false?'border-[#1d5fbf] text-[#1d5fbf]':'border-[#deded9] text-[#71717a]'}`}>
                            {p.published===false?'Restore':'Archive'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
