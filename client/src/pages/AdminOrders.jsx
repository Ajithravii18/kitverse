import React, { useState, useEffect, useMemo } from 'react';
import { money } from '../format.js';

const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const datetime = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const generateIdempotency = () => 'ref-' + Date.now() + Math.random().toString(36).slice(2);

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [shipData, setShipData] = useState({ courier: '', trackingNumber: '', trackingUrl: '' });
  const [refundData, setRefundData] = useState({ amount: '', reason: '' });
  const [refundKey, setRefundKey] = useState(generateIdempotency());
  const [returnData,setReturnData]=useState({slug:'',size:'',qty:'1',reason:'',exchangeForSize:''});

  const fetchOrders = () => {
    setLoading(true);
    return fetch('/api/admin/orders')
      .then((r) => {
        if (!r.ok) throw new Error('Data refresh failed');
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data.orders)) throw new Error('Invalid orders response');
        setOrders(data.orders);
        setSelectedOrder((current) => {
          if (!current) return null;
          return data.orders.find((o) => o._id === current._id) || null;
        });
        setLoading(false);
        setError(null);
      })
      .catch((err) => {
        setError('Lost connection to server. Controls locked to prevent stale actions.');
        setOrders([]);
        setSelectedOrder(null);
        setLoading(false);
        throw err;
      });
  };

  useEffect(() => {
    fetchOrders().catch(() => {});
  }, []);

  const getSavedKey = (orderId) => {
    if (!orderId) return generateIdempotency();
    let key = sessionStorage.getItem(`refundKey_${orderId}`);
    if (!key) {
      key = generateIdempotency();
      sessionStorage.setItem(`refundKey_${orderId}`, key);
    }
    return key;
  };

  useEffect(() => {
    setShipData({ courier: '', trackingNumber: '', trackingUrl: '' });
    setRefundData({ amount: '', reason: '' });
    if (selectedOrder?._id) {
      setRefundKey(getSavedKey(selectedOrder._id));
    }
  }, [selectedOrder?._id]);

  const handleAction = async (action, payload, onSuccess) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder._id}/${action}`, {
        method: action.includes('/return/') ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');
      if (onSuccess) onSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      try {
        await fetchOrders();
      } catch (err) {}
      setBusy(false);
    }
  };

  const handleShip = (e) => {
    e.preventDefault();
    handleAction('ship', shipData, () => setShipData({ courier: '', trackingNumber: '', trackingUrl: '' }));
  };

  const handleDeliver = () => {
    if (confirm('Mark this order as delivered?')) {
      handleAction('deliver', {});
    }
  };

  const handleRefund = (e) => {
    e.preventDefault();
    if (confirm(`Confirm refund of ₹${refundData.amount}?`)) {
      handleAction(
        'refund',
        {
          amount: Math.round(parseFloat(refundData.amount) * 100),
          reason: refundData.reason,
          idempotencyKey: refundKey,
        },
        () => {
          setRefundData({ amount: '', reason: '' });
          const newKey = generateIdempotency();
          setRefundKey(newKey);
          sessionStorage.setItem(`refundKey_${selectedOrder._id}`, newKey);
        }
      );
    }
  };

  const handleReconcile = () => {
    handleAction('reconcile', {});
  };

  const handleAutoDispatch = () => {
    handleAction('dispatch-auto', {});
  };

  const handlePack=()=>handleAction('pack',{},()=>{});
  const handleCancel=()=>{
    if(window.confirm('Cancel this unpaid reservation and restore its stock?')) handleAction('cancel',{});
  };
  const handleReturnRequest=(e)=>{
    e.preventDefault();
    handleAction('return',{
      slug:returnData.slug,
      size:returnData.size,
      qty:Number(returnData.qty),
      reason:returnData.reason,
      exchangeForSize:returnData.exchangeForSize||undefined,
    },()=>setReturnData({slug:'',size:'',qty:'1',reason:'',exchangeForSize:''}));
  };
  const handleReturnProcess=(returnId,status)=>{
    handleAction(`return/${returnId}`,{status},{});
  };

  const filteredOrders = useMemo(() => orders.filter((o) => {
    const matchesSearch =
      (o.orderRef || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      ((o.customer && o.customer.email) || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || o.fulfilmentStatus === statusFilter || o.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  }), [orders, searchTerm, statusFilter]);

  const statusCounts = useMemo(() => ({
    all: orders.length,
    paid: orders.filter((o) => o.paymentStatus === 'paid' || o.paymentStatus === 'cod_pending').length,
    shipped: orders.filter((o) => o.fulfilmentStatus === 'shipped').length,
    delivered: orders.filter((o) => o.fulfilmentStatus === 'delivered').length,
  }), [orders]);

  const exportOrders = () => {
    const rows = [
      ['Order', 'Date', 'Customer', 'Email', 'Payment', 'Fulfilment', 'Total'],
      ...filteredOrders.map((o) => [
        o.orderRef,
        date(o.createdAt),
        `${o.customer?.firstName || ''} ${o.customer?.lastName || ''}`.trim(),
        o.customer?.email || '',
        o.paymentStatus,
        o.fulfilmentStatus,
        (o.total / 100).toFixed(2),
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `kitverse-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#000000]/10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Fulfilment &amp; Logistics
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
            Order Operations
          </h1>
        </div>
        <div className="flex gap-2 self-start sm:self-auto">
          <button type="button" onClick={exportOrders} disabled={filteredOrders.length === 0} className="h-9 px-4 rounded-md border border-[#deded9] bg-white text-[12px] font-semibold text-[#171717] disabled:opacity-40">
            Export CSV
          </button>
          <button type="button" onClick={fetchOrders} className="h-9 px-4 rounded-md bg-[#171717] text-white text-[12px] font-semibold">
            Sync queue
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['all', 'All orders', statusCounts.all],
          ['paid', 'Ready to dispatch', statusCounts.paid],
          ['shipped', 'In transit', statusCounts.shipped],
          ['delivered', 'Delivered', statusCounts.delivered],
        ].map(([value, label, count]) => (
          <button
            type="button"
            key={value}
            onClick={() => setStatusFilter(value)}
            className={`text-left h-[61px] px-3 py-2 rounded-[8px] border bg-white ${statusFilter === value ? 'border-[#171717]' : 'border-[#deded9]'}`}
          >
            <span className="block text-[12px] text-[#71717a]">{label}</span>
            <strong className="block text-[16px] mt-1">{count}</strong>
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca] flex justify-between items-center">
          <span>{error}</span>
          <button type="button" onClick={fetchOrders} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Queue */}
        <div className="lg:col-span-5 rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[#000000]/10 bg-[#f4f4f2] flex flex-col gap-2.5">
            <input
              type="text"
              placeholder="Search by order ref or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 px-4 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.1em] text-[#525252] font-semibold">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-8 px-3 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[12px] focus:border-[#000000] focus:outline-none cursor-pointer"
              >
                <option value="all">All</option>
                <option value="paid">Paid</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-[#000000]/[0.08] max-h-[calc(100vh-280px)] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-[13px] text-[#525252]">Loading orders…</div>
            ) : (
              filteredOrders
                .map((o) => {
                  const isSelected = selectedOrder?._id === o._id;
                  return (
                    <div
                      key={o._id}
                      onClick={() => {
                        if (!busy) setSelectedOrder(o);
                      }}
                      className={`p-4 cursor-pointer transition-colors flex flex-col gap-1.5 ${
                        isSelected ? 'bg-[#000000] text-[#ffffff]' : 'bg-[#ffffff] hover:bg-[#f4f4f2] text-[#000000]'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <strong className="text-[14px] font-semibold tabular-nums">{o.orderRef}</strong>
                        <span className="text-[15px] font-semibold tabular-nums">{money(o.total)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[12px]">
                        <span className={isSelected ? 'text-[#a3a3a3]' : 'text-[#525252]'}>
                          {date(o.createdAt)} · {o.customer?.city || 'India'}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            isSelected
                              ? 'bg-[#ffffff]/15 text-[#ffffff]'
                              : 'bg-[#f4f4f2] text-[#000000] border border-[#000000]/10'
                          }`}
                        >
                          {o.fulfilmentStatus || o.paymentStatus}
                        </span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Right Details */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#000000]/10">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
                    Active Selection
                  </span>
                  <h2 className="text-[26px] font-semibold tracking-[-0.03em] text-[#000000] tabular-nums mt-0.5">
                    Order {selectedOrder.orderRef}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReconcile}
                  disabled={busy}
                  className="h-9 px-4 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-40 cursor-pointer"
                >
                  Reconcile Sync ↺
                </button>
                {selectedOrder.paymentStatus==='pending' && (
                  <button type="button" onClick={handleCancel} disabled={busy} className="h-9 px-4 rounded-md border border-[#fecaca] text-[#991b1b] text-[12px] font-semibold">
                    Cancel reservation
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#f4f4f2] border border-[#000000]/[0.08] flex flex-col gap-1 text-[13px]">
                  <span className="text-[10px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
                    Recipient
                  </span>
                  <strong className="text-[14px] text-[#000000]">
                    {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}
                  </strong>
                  <span className="text-[#525252]">{selectedOrder.customer.email}</span>
                  <span className="text-[#525252] tabular-nums">Tel: {selectedOrder.customer.phone}</span>
                  <span className="text-[#525252] mt-1">
                    {selectedOrder.customer.streetAddress}, {selectedOrder.customer.city}, {selectedOrder.customer.state}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#f4f4f2] border border-[#000000]/[0.08] flex flex-col gap-1.5 text-[13px]">
                  <span className="text-[10px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
                    Financial Summary
                  </span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-[#525252]">Total</span>
                    <strong className="text-[22px] font-semibold text-[#000000] tabular-nums">
                      {money(selectedOrder.total)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#525252]">Payment</span>
                    <strong className="uppercase text-[#000000]">{selectedOrder.paymentStatus}</strong>
                  </div>
                  <div className="flex justify-between text-[#525252]">
                    <span>Provider ID</span>
                    <span className="truncate max-w-[150px] tabular-nums">{selectedOrder.paymentId || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#000000]/10 overflow-hidden">
                <div className="px-5 py-3 bg-[#000000] text-[#ffffff] text-[11px] uppercase tracking-[0.1em] font-semibold flex justify-between">
                  <span>Items</span>
                  <span>Qty &amp; Total</span>
                </div>
                <div className="divide-y divide-[#000000]/[0.08]">
                  {selectedOrder.lines.map((l, i) => (
                    <div key={i} className="px-5 py-3.5 flex justify-between items-center text-[13px]">
                      <div>
                        <strong className="font-semibold text-[#000000] block">{l.name}</strong>
                        <span className="text-[#525252]">Size: {l.size}</span>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className="text-[12px] block text-[#525252]">Qty: {l.qty}</span>
                        <span className="font-semibold text-[#000000]">{money(l.price * l.qty)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {['paid', 'cod_pending'].includes(selectedOrder.paymentStatus) &&
                selectedOrder.fulfilmentStatus !== 'shipped' &&
                selectedOrder.fulfilmentStatus !== 'delivered' && (
                  <form
                    onSubmit={handleShip}
                    className="p-5 rounded-2xl bg-[#f4f4f2] border border-[#000000]/10 flex flex-col gap-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-[#000000] font-semibold">
                        Fulfill &amp; Dispatch Package
                      </span>
                      <div className="flex gap-2">
                        {selectedOrder.fulfilmentStatus==='unfulfilled' && (
                          <button type="button" disabled={busy} onClick={handlePack} className="h-9 px-4 rounded-md border border-[#deded9] text-[11px] font-semibold">
                            Mark packed
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleAutoDispatch}
                          className="h-9 px-4 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-40 cursor-pointer self-start sm:self-auto"
                        >
                          {busy ? 'Creating AWB…' : 'Auto-Create Shipment (API) →'}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Courier Name (e.g. Blue Dart)"
                        required
                        value={shipData.courier}
                        onChange={(e) => setShipData({ ...shipData, courier: e.target.value })}
                        className="h-10 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="AWB / Tracking Number"
                        required
                        value={shipData.trackingNumber}
                        onChange={(e) => setShipData({ ...shipData, trackingNumber: e.target.value })}
                        className="h-10 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
                      />
                    </div>
                    <input
                      type="url"
                      placeholder="Courier Tracking URL (Optional)"
                      value={shipData.trackingUrl}
                      onChange={(e) => setShipData({ ...shipData, trackingUrl: e.target.value })}
                      className="h-10 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
                    />
                    <button
                      disabled={busy}
                      type="submit"
                      className="h-11 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      {busy ? 'Processing…' : 'Mark as Shipped →'}
                    </button>
                  </form>
                )}

              {selectedOrder.shipping?.trackingNumber && (
                <div className="p-5 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] flex flex-col gap-2 text-[13px]">
                  <div className="flex justify-between items-center pb-2 border-b border-[#bbf7d0]">
                    <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#166534]">
                      Dispatched Consignment
                    </span>
                    {selectedOrder.fulfilmentStatus === 'shipped' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleAction('sync-tracking', {})}
                          className="h-8 px-3.5 rounded-full border border-[#166534] text-[#166534] hover:bg-[#166534]/10 text-[11px] font-semibold uppercase cursor-pointer"
                        >
                          Sync Shiprocket ↻
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleDeliver}
                          className="h-8 px-3.5 rounded-full bg-[#166534] hover:bg-[#14532d] text-[#ffffff] text-[11px] font-semibold uppercase cursor-pointer"
                        >
                          Manual Deliver ✓
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#166534]">Courier:</span>
                    <strong className="text-[#14532d]">{selectedOrder.shipping.courier}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#166534]">AWB:</span>
                    <a
                      href={selectedOrder.shipping.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#166534] underline font-semibold"
                    >
                      {selectedOrder.shipping.trackingNumber} ↗
                    </a>
                  </div>
                  <span className="text-[11px] text-[#15803d]">
                    Dispatched at {datetime(selectedOrder.shipping.dispatchedAt)}
                  </span>
                </div>
              )}

              {Array.isArray(selectedOrder.activityHistory) && selectedOrder.activityHistory.length>0 && (
                <div className="rounded-[8px] border border-[#deded9] bg-white p-5">
                  <strong className="block text-[12px] uppercase text-[#71717a] mb-3">Order timeline</strong>
                  <div className="flex flex-col gap-2">
                    {[...selectedOrder.activityHistory].reverse().slice(0,8).map((event,i)=>(
                      <div key={i} className="flex justify-between gap-3 text-[12px]">
                        <span className="font-semibold text-[#171717]">{event.action.replaceAll('_',' ')}</span>
                        <span className="text-[#71717a]">{datetime(event.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {['shipped','delivered','legacy_fulfilled'].includes(selectedOrder.fulfilmentStatus) && (
                <div className="rounded-[8px] border border-[#deded9] bg-white p-5 flex flex-col gap-3">
                  <strong className="text-[12px] uppercase text-[#71717a]">Returns & exchanges</strong>
                  {selectedOrder.lines?.map((line,i)=>(
                    <form key={`${line.slug}-${line.size}-${i}`} onSubmit={handleReturnRequest} className="grid grid-cols-2 lg:grid-cols-5 gap-2 items-end">
                      <input type="hidden" value={returnData.slug} />
                      <label className="text-[12px]"><span>Item</span><select required value={returnData.slug} onChange={(e)=>setReturnData({...returnData,slug:e.target.value,size:selectedOrder.lines.find(l=>l.slug===e.target.value)?.size||''})} className="h-9 w-full border border-[#deded9] rounded-md"><option value="">Choose</option>{selectedOrder.lines.map((l,j)=><option key={j} value={l.slug}>{l.name} — {l.size}</option>)}</select></label>
                      <label className="text-[12px]"><span>Size</span><select required value={returnData.size} onChange={(e)=>setReturnData({...returnData,size:e.target.value})} className="h-9 w-full border border-[#deded9] rounded-md"><option value="">Size</option>{selectedOrder.lines.filter(l=>l.slug===returnData.slug).map(l=><option key={l.size} value={l.size}>{l.size}</option>)}</select></label>
                      <label className="text-[12px]"><span>Qty</span><input type="number" min="1" value={returnData.qty} onChange={(e)=>setReturnData({...returnData,qty:e.target.value})} className="h-9 w-full border border-[#deded9] rounded-md px-2"/></label>
                      <label className="text-[12px] lg:col-span-1"><span>Reason</span><input required value={returnData.reason} onChange={(e)=>setReturnData({...returnData,reason:e.target.value})} className="h-9 w-full border border-[#deded9] rounded-md px-2"/></label>
                      <button type="submit" disabled={busy} className="h-9 rounded-md bg-[#171717] text-white text-[12px] font-semibold">Request return</button>
                    </form>
                  ))}
                  {(selectedOrder.returns||[]).map((ret)=>(
                    <div key={ret._id} className="border-t border-[#efefec] pt-3 flex flex-wrap justify-between gap-2 text-[12px]">
                      <div><strong>{ret.slug} · {ret.size}</strong><span className="block text-[#71717a]">{ret.reason} · Qty {ret.qty}</span></div>
                      {ret.status==='requested' && <div className="flex gap-2"><button onClick={()=>handleReturnProcess(ret._id,'approved')} className="h-8 px-3 border border-[#deded9] rounded-md">Approve</button><button onClick={()=>handleReturnProcess(ret._id,'rejected')} className="h-8 px-3 rounded-md text-[#c4242a]">Reject</button></div>}
                      {ret.status==='approved' && <button onClick={()=>handleReturnProcess(ret._id,'inspected')} className="h-8 px-3 border border-[#deded9] rounded-md">Mark inspected</button>}
                      {ret.status==='inspected' && <button onClick={()=>handleReturnProcess(ret._id,'restocked')} className="h-8 px-3 bg-[#171717] text-white rounded-md">Restock</button>}
                      {['rejected','restocked'].includes(ret.status) && <strong>{ret.status}</strong>}
                    </div>
                  ))}
                </div>
              )}

              {['paid', 'review_required', 'partially_refunded'].includes(selectedOrder.paymentStatus) && (
                <div className="p-5 rounded-2xl bg-[#fef2f2]/60 border border-[#fecaca] flex flex-col gap-3">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#991b1b] font-semibold">
                    Refund Console
                  </span>

                  {selectedOrder.refunds && selectedOrder.refunds.length > 0 && (
                    <div className="divide-y divide-[#fecaca]">
                      {selectedOrder.refunds.map((r, i) => (
                        <div key={i} className="py-2 flex justify-between items-center text-[13px]">
                          <div>
                            <strong className="text-[#991b1b] tabular-nums">{money(r.amount)}</strong> — {r.reason}
                            <span className="text-[11px] text-[#737373] block">
                              Ref: {r.providerRefundId || 'Processing…'}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#fee2e2] text-[#991b1b] text-[10px] font-semibold uppercase">
                            {r.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleRefund} className="flex flex-col sm:flex-row gap-2.5 items-end pt-2 border-t border-[#fecaca]">
                    <label className="w-full sm:w-1/3 flex flex-col gap-1">
                      <span className="text-[10px] uppercase tracking-wider text-[#525252] font-semibold">
                        Amount (₹)
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        max={selectedOrder.total / 100}
                        required
                        placeholder="0.00"
                        value={refundData.amount}
                        onChange={(e) => setRefundData({ ...refundData, amount: e.target.value })}
                        className="h-10 px-3 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] tabular-nums"
                      />
                    </label>
                    <label className="w-full sm:flex-1 flex flex-col gap-1">
                      <span className="text-[10px] uppercase tracking-wider text-[#525252] font-semibold">
                        Reason
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Customer cancelled"
                        value={refundData.reason}
                        onChange={(e) => setRefundData({ ...refundData, reason: e.target.value })}
                        className="h-10 px-3 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px]"
                      />
                    </label>
                    <button
                      disabled={busy}
                      type="submit"
                      className="h-10 px-5 rounded-[54px] bg-[#b91c1c] hover:bg-[#991b1b] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors shrink-0 cursor-pointer"
                    >
                      Issue Refund
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-16 text-center text-[13px] text-[#525252]">
              ← Select an order from the queue to view details and execute dispatch actions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
