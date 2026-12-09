import React, { useState, useEffect } from 'react';
import { money } from '../format.js';

const inputClass =
  'w-full h-11 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] text-[#000000] focus:border-[#000000] focus:outline-none';
const labelClass = 'text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold';

export default function AdminDiscounts() {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  const [code, setCode] = useState('');
  const [type, setType] = useState('fixed');
  const [value, setValue] = useState('');
  const [usageLimit, setUsageLimit] = useState('');
  const [minSpend, setMinSpend] = useState('');
  const [expiry, setExpiry] = useState('');
  const [editingId, setEditingId] = useState(null);

  const fetchDiscounts = () => {
    setLoading(true);
    fetch('/api/admin/discounts')
      .then((r) => r.json())
      .then((data) => {
        setDiscounts(data.discounts || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setCode('');
    setType('fixed');
    setValue('');
    setUsageLimit('');
    setMinSpend('');
    setExpiry('');
  };

  const startEdit = (discount) => {
    setEditingId(discount._id);
    setCode(discount.code || '');
    setType(discount.type || 'fixed');
    setValue(discount.type === 'fixed' ? (discount.value / 100).toString() : (discount.value || '').toString());
    setUsageLimit(discount.usageLimit ? String(discount.usageLimit) : '');
    setMinSpend(discount.minSpend ? (discount.minSpend / 100).toString() : '');
    setExpiry(discount.expiry ? new Date(discount.expiry).toISOString().slice(0, 10) : '');
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete this voucher? It will no longer be usable.')) return;
    try {
      const res=await fetch(`/api/admin/discounts/${id}`,{method:'DELETE'});
      const data=await res.json();
      if(!res.ok) throw new Error(data.error||'Unable to delete voucher.');
      if(editingId===id) resetForm();
      fetchDiscounts();
    } catch(err){setError(err.message);}
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload={
        code: code.trim().toUpperCase(),
        type,
        value: type === 'fixed' ? Number(value) * 100 : Number(value),
        usageLimit: usageLimit ? Number(usageLimit) : undefined,
        minSpend: minSpend ? Number(minSpend) * 100 : 0,
        expiry: expiry ? new Date(`${expiry}T23:59:59.999Z`).toISOString() : undefined,
        active: true,
      };
      const res = await fetch(editingId ? `/api/admin/discounts/${editingId}` : '/api/admin/discounts', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      resetForm();
      fetchDiscounts();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = discounts.filter((d) => (d.code || '').toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#000000]/10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Promotional Campaigns
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
            Discount Vouchers
          </h1>
        </div>
        <span className="text-[13px] text-[#525252] tabular-nums">
          Active Codes: <strong className="text-[#000000]">{discounts.filter((d) => d.active).length}</strong>
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca]">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleCreate} className="lg:col-span-4 rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-6 flex flex-col gap-4">
          <div className="pb-3 border-b border-[#000000]/10">
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
              {editingId ? 'Edit Voucher' : 'Generate New Code'}
            </span>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Discount Code *</span>
            <input
              required
              type="text"
              placeholder="e.g. KV20 or MATCHDAY"
              className={`${inputClass} uppercase font-semibold`}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Type</span>
              <select className={inputClass} value={type} onChange={(e) => setType(e.target.value)}>
                <option value="fixed">Fixed (₹)</option>
                <option value="percentage">Percent (%)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Value *</span>
              <input
                required
                type="number"
                placeholder={type === 'fixed' ? '200' : '15'}
                className={`${inputClass} tabular-nums`}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Usage Limit (Optional)</span>
            <input
              type="number"
              placeholder="e.g. 100"
              className={`${inputClass} tabular-nums`}
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Minimum spend (₹)</span>
              <input type="number" min="0" step="1" value={minSpend} onChange={(e)=>setMinSpend(e.target.value)} placeholder="No minimum" className={inputClass} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Expiry date</span>
              <input type="date" value={expiry} onChange={(e)=>setExpiry(e.target.value)} className={inputClass} />
            </label>
          </div>

          <button
            type="submit"
            className="w-full h-11 mt-1 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            {editingId ? 'Save Voucher Changes' : 'Create Voucher'} →
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="h-10 text-[12px] font-semibold text-[#525252]">
              Cancel editing
            </button>
          )}
        </form>

        <div className="lg:col-span-8 rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-hidden">
          <div className="p-4 border-b border-[#000000]/10 bg-[#f4f4f2]">
            <input
              type="text"
              placeholder="Search active codes..."
              className="w-full h-10 px-4 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#000000] text-[#ffffff] text-[11px] uppercase tracking-[0.1em]">
                  <th className="py-3.5 px-5 font-semibold">Voucher Code</th>
                  <th className="py-3.5 px-4 font-semibold">Discount</th>
                  <th className="py-3.5 px-4 font-semibold">Usage</th>
                  <th className="py-3.5 px-5 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#000000]/[0.08]">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="p-6 text-center text-[#525252]">
                      Loading active discounts…
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-6 text-center text-[#525252]">
                      No voucher codes found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((d) => (
                    <tr key={d._id} className="hover:bg-[#f4f4f2] transition-colors">
                      <td className="py-3.5 px-5">
                        <strong className="font-semibold text-[#000000] block">{d.code}</strong>
                        <span className="text-[11px] text-[#737373] uppercase">{d.type}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#000000] tabular-nums">
                        {d.type === 'fixed' ? money(d.value) : `${d.value}% OFF`}
                      </td>
                      <td className="py-3.5 px-4 text-[#525252] tabular-nums">
                        {d.usedCount} {d.usageLimit ? `/ ${d.usageLimit}` : 'redeemed'}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.08em] ${d.active?'bg-[#000000] text-[#ffffff]':'bg-[#f4f4f2] text-[#737373] border border-[#000000]/10'}`}>
                            {d.active ? 'Active' : 'Expired'}
                          </span>
                          <button type="button" onClick={()=>startEdit(d)} className="h-8 px-3 rounded-md border border-[#deded9] text-[11px] font-semibold">Edit</button>
                          <button type="button" onClick={()=>handleDelete(d._id)} className="h-8 px-3 rounded-md text-[11px] font-semibold text-[#c4242a]">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
