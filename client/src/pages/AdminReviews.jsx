import React, { useState, useEffect } from 'react';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchReviews = () => {
    setLoading(true);
    fetch('/api/admin/reviews')
      .then((r) => r.json())
      .then((data) => {
        setReviews(data.reviews || []);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleUpdate = async (id, status) => {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.generatedDiscount) {
        alert(`Review approved! Automatically generated voucher reward code: ${data.generatedDiscount}`);
      }
      fetchReviews();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = reviews.filter((r) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      ((r.productId && r.productId.name) || '').toLowerCase().includes(searchLower) ||
      ((r.userId && r.userId.email) || '').toLowerCase().includes(searchLower) ||
      (r.text || '').toLowerCase().includes(searchLower);
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#000000]/10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Moderation &amp; Testimonials
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
            Product Reviews
          </h1>
        </div>
        <span className="text-[13px] text-[#525252] tabular-nums">
          Pending Moderation: <strong className="text-[#000000]">{reviews.filter((r) => r.status === 'pending').length}</strong>
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by product, reviewer email, or review text..."
          className="h-11 px-4 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] flex-1 focus:border-[#000000] focus:outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="h-11 px-4 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none cursor-pointer"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Only</option>
          <option value="approved">Approved Only</option>
          <option value="rejected">Rejected Only</option>
        </select>
      </div>

      {loading ? (
        <div className="p-12 text-center text-[13px] text-[#525252]">Loading customer reviews…</div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((r) => (
            <div
              key={r._id}
              className="p-5 rounded-2xl bg-[#ffffff] border border-[#000000]/10 flex flex-col md:flex-row justify-between md:items-center gap-4"
            >
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <strong className="text-[15px] font-semibold text-[#000000]">
                    {r.productId?.name || 'Archived Kit'}
                  </strong>
                  <span className="text-[12px] text-[#737373]">· {r.userId?.email}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[#000000] text-[13px] tracking-wider">
                    {'★'.repeat(r.rating)}
                    {'☆'.repeat(5 - r.rating)}
                  </span>
                  <span className="text-[11px] text-[#737373] tabular-nums">({r.rating}/5)</span>
                </div>

                <p className="text-[13px] text-[#3f3f46] leading-relaxed italic bg-[#f4f4f2] p-3.5 rounded-xl mt-1">
                  &ldquo;{r.text}&rdquo;
                </p>

                <div className="mt-1">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.08em] ${
                      r.status === 'approved'
                        ? 'bg-[#000000] text-[#ffffff]'
                        : r.status === 'rejected'
                          ? 'bg-[#fef2f2] text-[#991b1b] border border-[#fecaca]'
                          : 'bg-[#f4f4f2] text-[#525252] border border-[#000000]/10'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {r.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleUpdate(r._id, 'approved')}
                    className="h-10 px-4 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    Approve (+₹150 Reward)
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => handleUpdate(r._id, 'rejected')}
                    className="h-10 px-4 rounded-[54px] border border-[#000000]/20 bg-[#ffffff] hover:bg-[#fef2f2] hover:border-[#fecaca] hover:text-[#991b1b] text-[#000000] text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
          {!filtered.length && (
            <div className="p-12 text-center text-[13px] text-[#525252] rounded-2xl bg-[#ffffff] border border-[#000000]/10">
              No reviews found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
