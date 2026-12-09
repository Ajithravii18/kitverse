import React from 'react';
import { money } from '../../format.js';

export default function OrderHistory({
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  filterTime,
  setFilterTime,
  filteredOrders,
  paginatedOrders,
  page,
  setPage,
  totalPages,
  setSelectedOrder,
}) {
  const getStatusBadge = (status) => {
    const label = status?.replace('_', ' ') || 'active';
    const styles = {
      paid: 'bg-[#f4f4f2] text-[#000000] border-[#000000]/15',
      shipped: 'bg-[#f4f4f2] text-[#000000] border-[#000000]/25',
      delivered: 'bg-[#000000] text-[#ffffff] border-[#000000]',
      review_required: 'bg-[#fffbeb] text-[#92400e] border-[#fde68a]',
      pending: 'bg-[#f4f4f2] text-[#525252] border-[#000000]/10',
    };
    return (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-[0.08em] ${styles[status] || styles.pending}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by Order Ref or Product..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 h-11 px-4 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] text-[#000000] placeholder-[#a3a3a3] focus:border-[#000000] focus:outline-none"
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-11 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] text-[#000000] focus:border-[#000000] focus:outline-none cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="pending_payment">Pending Payment</option>
          <option value="paid">Paid / Processing</option>
          <option value="payment_review">Review Required</option>
          <option value="fulfilled">Fulfilled / Delivered</option>
        </select>

        <select
          value={filterTime}
          onChange={(e) => setFilterTime(e.target.value)}
          className="h-11 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] text-[#000000] focus:border-[#000000] focus:outline-none cursor-pointer"
        >
          <option value="all">All Time</option>
          <option value="30days">Last 30 Days</option>
          <option value="6months">Last 6 Months</option>
          <option value="2026">2026</option>
          <option value="2025">2025</option>
          <option value="2024">2024</option>
        </select>
      </div>

      <div className="flex flex-col gap-3">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#f4f4f2] border border-dashed border-[#000000]/15">
            <span className="text-[13px] text-[#525252]">No orders found matching your filters.</span>
          </div>
        ) : (
          paginatedOrders.map((order) => (
            <div
              key={order._id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedOrder(order)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedOrder(order);
                }
              }}
              className="p-5 rounded-2xl bg-[#ffffff] border border-[#000000]/10 hover:border-[#000000]/35 hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.12)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.1em] text-[#737373] font-semibold block mb-1">
                    Order Ref
                  </span>
                  <strong className="text-[14px] font-semibold text-[#000000] tabular-nums">{order.orderRef}</strong>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-[0.1em] text-[#737373] font-semibold block mb-1">
                    Date
                  </span>
                  <span className="text-[13px] text-[#525252] tabular-nums">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-[0.1em] text-[#737373] font-semibold block mb-1">
                    Total
                  </span>
                  <strong className="text-[16px] font-semibold text-[#000000] tabular-nums">
                    {money(order.total)}
                  </strong>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-[0.1em] text-[#737373] font-semibold block mb-1">
                    Status
                  </span>
                  <div>{getStatusBadge(order.status || order.paymentStatus)}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#000000] shrink-0">
                <span>View Receipt</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-[#000000]/10 text-[12px] text-[#525252]">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="px-4 py-2 rounded-[54px] border border-[#000000]/20 text-[#000000] font-semibold uppercase tracking-[0.06em] hover:bg-[#000000] hover:text-[#ffffff] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            ← Previous
          </button>
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="px-4 py-2 rounded-[54px] border border-[#000000]/20 text-[#000000] font-semibold uppercase tracking-[0.06em] hover:bg-[#000000] hover:text-[#ffffff] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
