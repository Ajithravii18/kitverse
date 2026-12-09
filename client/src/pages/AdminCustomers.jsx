import React, { useState, useEffect } from 'react';
import { money } from '../format.js';

const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const fetchCustomers = () => {
    setLoading(true);
    fetch(`/api/admin/customers?page=${page}&search=${search}&verified=${verifiedFilter}`)
      .then((r) => r.json())
      .then((data) => {
        setCustomers(data.customers || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCustomers();
  }, [page, verifiedFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  const handleSelect = (c) => {
    fetch(`/api/admin/customers/${c._id}`)
      .then((r) => r.json())
      .then((data) => {
        setSelectedCustomer(data.customer);
        setOrders(data.orders || []);
        setNotes(data.customer.supportNotes || '');
      })
      .catch((err) => setError(err.message));
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/admin/customers/${selectedCustomer._id}/notes`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSelectedCustomer(data.customer);
      fetchCustomers();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleStatus=async()=>{
    if(!selectedCustomer) return;
    if(!window.confirm(selectedCustomer.isSuspended?'Restore this customer account?':'Suspend this customer account?')) return;
    try {
      const res=await fetch(`/api/admin/customers/${selectedCustomer._id}/status`,{
        method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({isSuspended:!selectedCustomer.isSuspended})
      });
      const data=await res.json();
      if(!res.ok) throw new Error(data.error||'Unable to update customer.');
      setSelectedCustomer(data.customer);
      fetchCustomers();
    } catch(err){setError(err.message);}
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#000000]/10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Client Directory &amp; CRM
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
            Customer Profiles
          </h1>
        </div>
        <span className="text-[13px] text-[#525252] tabular-nums">
          Total Members: <strong className="text-[#000000]">{total}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-hidden flex flex-col">
          <form onSubmit={handleSearch} className="p-4 border-b border-[#000000]/10 bg-[#f4f4f2] flex flex-col gap-2.5">
            <input
              type="text"
              placeholder="Search by customer email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 px-4 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                value={verifiedFilter}
                onChange={(e) => setVerifiedFilter(e.target.value)}
                className="h-9 px-3 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[12px] focus:border-[#000000] focus:outline-none flex-1 cursor-pointer"
              >
                <option value="">All Members</option>
                <option value="true">Verified Only</option>
                <option value="false">Unverified Only</option>
              </select>
              <button
                type="submit"
                className="h-9 px-5 rounded-full bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Filter
              </button>
            </div>
          </form>

          {error && (
            <div className="p-3 bg-[#fef2f2] text-[#991b1b] text-[13px] border-b border-[#fecaca]">{error}</div>
          )}

          <div className="divide-y divide-[#000000]/[0.08] max-h-[calc(100vh-320px)] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-[13px] text-[#525252]">Loading customer records…</div>
            ) : customers.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#525252]">No customers found.</div>
            ) : (
              customers.map((c) => {
                const isSelected = selectedCustomer?._id === c._id;
                return (
                  <div
                    key={c._id}
                    onClick={() => handleSelect(c)}
                    className={`p-4 cursor-pointer transition-colors flex flex-col gap-2 ${
                      isSelected ? 'bg-[#000000] text-[#ffffff]' : 'bg-[#ffffff] hover:bg-[#f4f4f2] text-[#000000]'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <strong className="text-[13px] font-semibold truncate max-w-[230px]">{c.email}</strong>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          isSelected
                            ? 'bg-[#ffffff]/15 text-[#ffffff]'
                            : c.isVerified
                              ? 'bg-[#000000] text-[#ffffff]'
                              : 'bg-[#f4f4f2] text-[#737373]'
                        }`}
                      >
                        {c.isVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[12px]">
                      <span className={isSelected ? 'text-[#a3a3a3]' : 'text-[#525252]'}>
                        Orders: <strong className={isSelected ? 'text-[#ffffff]' : 'text-[#000000]'}>{c.orderCount || 0}</strong>
                      </span>
                      <span className="font-semibold tabular-nums">Spend: {money(c.lifetimeSpend || 0)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {totalPages > 1 && (
            <div className="p-3 border-t border-[#000000]/10 bg-[#f4f4f2] flex justify-between items-center text-[12px] text-[#525252]">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3.5 py-1.5 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[#000000] font-semibold disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <span className="tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3.5 py-1.5 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[#000000] font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Right Details */}
        <div className="lg:col-span-7">
          {selectedCustomer ? (
            <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-6 sm:p-8 flex flex-col gap-6">
              <div className="pb-4 border-b border-[#000000]/10">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
                  Client Account Dossier
                </span>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-[#000000] mt-1">
                    {selectedCustomer.username ? `${selectedCustomer.username} (${selectedCustomer.email})` : selectedCustomer.email}
                  </h2>
                  <button type="button" onClick={handleStatus} className={`h-9 px-4 rounded-md border text-[12px] font-semibold ${selectedCustomer.isSuspended?'border-[#1d5fbf] text-[#1d5fbf]':'border-[#fecaca] text-[#991b1b]'}`}>
                    {selectedCustomer.isSuspended?'Restore account':'Suspend account'}
                  </button>
                </div>
                <span className="text-[12px] text-[#737373]">Registered on {date(selectedCustomer.createdAt)}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-[#f4f4f2] border border-[#000000]/[0.08] flex flex-col gap-2 text-[13px]">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
                    Account Summary
                  </span>
                  <div className="flex justify-between">
                    <span className="text-[#525252]">Status</span>
                    <strong className="text-[#000000]">
                      {selectedCustomer.isVerified ? 'Verified Member' : 'Unconfirmed'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#525252]">Orders</span>
                    <strong className="tabular-nums">{orders.length}</strong>
                  </div>
                  {orders.length > 0 && orders[0].customer && (
                    <div className="mt-2 pt-2 border-t border-[#000000]/10 flex flex-col gap-0.5 text-[12px] text-[#525252]">
                      <span className="text-[10px] uppercase tracking-[0.1em] font-semibold text-[#737373]">
                        Primary Shipping
                      </span>
                      <div className="text-[#000000] font-medium">
                        {orders[0].customer.firstName} {orders[0].customer.lastName}
                      </div>
                      <div>
                        {orders[0].customer.streetAddress}, {orders[0].customer.city}
                      </div>
                      <div>Tel: {orders[0].customer.phone}</div>
                    </div>
                  )}
                </div>

                <div className="p-5 rounded-2xl bg-[#ffffff] border border-[#000000]/10 flex flex-col gap-2.5">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
                    Private Support Notes
                  </span>
                  <textarea
                    className="w-full h-28 p-3 rounded-xl border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none resize-none"
                    placeholder="Add internal notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="h-9 px-5 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors self-end disabled:opacity-40 cursor-pointer"
                  >
                    {savingNotes ? 'Saving…' : 'Save Notes →'}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#000000]/10 overflow-hidden">
                <div className="px-5 py-3 bg-[#000000] text-[#ffffff] text-[11px] uppercase tracking-[0.1em] font-semibold flex justify-between">
                  <span>Order History ({orders.length})</span>
                  <span>Status &amp; Amount</span>
                </div>
                <div className="divide-y divide-[#000000]/[0.08]">
                  {orders.length === 0 ? (
                    <div className="p-6 text-center text-[13px] text-[#525252]">No orders placed by this customer yet.</div>
                  ) : (
                    orders.map((o) => (
                      <div key={o._id} className="px-5 py-3.5 flex justify-between items-center text-[13px] hover:bg-[#f4f4f2]">
                        <div>
                          <strong className="font-semibold text-[#000000] block tabular-nums">{o.orderRef}</strong>
                          <span className="text-[#737373] text-[12px]">{date(o.createdAt)}</span>
                        </div>
                        <div className="text-right flex items-center gap-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#f4f4f2] border border-[#000000]/10 text-[10px] font-semibold uppercase">
                            {o.fulfilmentStatus || o.paymentStatus}
                          </span>
                          <span className="text-[15px] font-semibold text-[#000000] tabular-nums">
                            {money(o.total)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-16 text-center text-[13px] text-[#525252]">
              ← Select a customer from the directory to view their profile and order history.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
