import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Modal from '../components/Modal.jsx';
import ProfileHero from '../components/profile/ProfileHero.jsx';
import ProfileSidebar from '../components/profile/ProfileSidebar.jsx';
import OrderHistory from '../components/profile/OrderHistory.jsx';
import OrderDetail from '../components/profile/OrderDetail.jsx';
import TrackOrder from '../components/profile/TrackOrder.jsx';
import AccountSettings from '../components/profile/AccountSettings.jsx';

export default function Profile() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('orders');

  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTime, setFilterTime] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((order) => {
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchRef = order.orderRef?.toLowerCase().includes(q);
      const matchItem = order.lines?.some((item) => item.name.toLowerCase().includes(q));
      if (!matchRef && !matchItem) return false;
    }
    if (filterTime !== 'all') {
      const orderDate = new Date(order.createdAt);
      const now = new Date();
      if (filterTime === '30days') {
        if (now - orderDate > 30 * 24 * 60 * 60 * 1000) return false;
      } else if (filterTime === '6months') {
        if (now - orderDate > 180 * 24 * 60 * 60 * 1000) return false;
      } else if (['2026', '2025', '2024'].includes(filterTime)) {
        if (orderDate.getFullYear() !== Number(filterTime)) return false;
      }
    }
    return true;
  });

  const totalSpent = orders.reduce(
    (sum, order) => sum + (['paid', 'partially_refunded'].includes(order.paymentStatus) ? order.total || 0 : 0),
    0
  );
  const paidOrders = orders.filter((order) => ['paid', 'partially_refunded'].includes(order.paymentStatus)).length;

  const [page, setPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  useEffect(() => {
    setPage(1);
  }, [filterStatus, filterTime, searchQuery]);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingData, setTrackingData] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [trackingRef, setTrackingRef] = useState('');

  const [user, setUser] = useState({ username: '', email: '' });
  const [accountFormData, setAccountFormData] = useState({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [accountMessage, setAccountMessage] = useState('');
  const [accountError, setAccountError] = useState('');
  const [updatingAccount, setUpdatingAccount] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      fetch('/api/customer/me').then((r) => {
        if (!r.ok) throw new Error('Not authenticated');
        return r.json();
      }),
      fetch('/api/customer/orders').then((r) => {
        if (!r.ok) throw new Error('Failed to load order history.');
        return r.json();
      }),
    ])
      .then(([userData, orderData]) => {
        setUser({ username: userData.username || '', email: userData.email || '' });
        setAccountFormData((prev) => ({
          ...prev,
          username: userData.username || '',
          email: userData.email || '',
        }));
        setOrders(
          orderData.orders
            .map((o) => ({ ...o, status: o.paymentStatus === 'paid' ? o.fulfilmentStatus : o.paymentStatus }))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        );
        setLoading(false);
      })
      .catch((err) => {
        if (err.message === 'Not authenticated') {
          navigate('/login');
        } else {
          setError(err.message);
          setLoading(false);
        }
      });
  }, [navigate]);

  function handleLogout() {
    setLogoutError('');
    setLogoutConfirmOpen(true);
  }

  async function confirmLogout() {
    setLoggingOut(true);
    setLogoutError('');
    try {
      const response = await fetch('/api/customer/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Could not sign out. Please try again.');
      navigate('/');
    } catch (err) {
      setLogoutError(err.message || 'Could not sign out.');
    } finally {
      setLoggingOut(false);
    }
  }

  async function fetchTracking(e) {
    e.preventDefault();
    setTrackingError('');
    setTrackingData(null);
    try {
      const r = await fetch('/api/tracking/' + trackingRef);
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Tracking lookup failed.');
      setTrackingData(data);
    } catch (err) {
      setTrackingError(err.message);
    }
  }

  async function handleUpdateAccount(e) {
    e.preventDefault();
    setAccountMessage('');
    setAccountError('');
    if (accountFormData.newPassword && accountFormData.newPassword !== accountFormData.confirmPassword) {
      return setAccountError('New passwords do not match.');
    }
    setUpdatingAccount(true);
    try {
      const res = await fetch('/api/customer/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: accountFormData.username,
          email: accountFormData.email,
          currentPassword: accountFormData.currentPassword || undefined,
          newPassword: accountFormData.newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');
      setAccountMessage('Account settings updated successfully.');
      setUser({ username: data.username, email: data.email });
      setAccountFormData((prev) => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (err) {
      setAccountError(err.message);
    } finally {
      setUpdatingAccount(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#ffffff] text-[#000000] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-7 h-7 rounded-full border-2 border-[#000000] border-t-transparent animate-spin" />
          <span className="text-[13px] text-[#525252] font-medium">Loading member archive…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f4f2] text-[#000000] flex flex-col selection:bg-[#000000] selection:text-[#ffffff]">
      <Navbar />

      {orders.some((o) => o.paymentStatus === 'review_required') && (
        <div className="bg-[#fffbeb] border-b border-[#fde68a] px-6 py-3 text-center text-[13px] text-[#92400e]">
          A payment was received after its stock reservation ended. Contact support with your order reference for fulfillment or refund review.
        </div>
      )}

      <ProfileHero user={user} orders={orders} paidOrders={paidOrders} totalSpent={totalSpent} />

      <div className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-10 flex flex-col md:flex-row gap-8 items-start">
        <ProfileSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setSelectedOrder={setSelectedOrder}
          setPage={setPage}
          handleLogout={handleLogout}
        />

        <main className="flex-1 w-full rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-6 sm:p-8 min-h-[480px]">
          {activeTab === 'orders' ? (
            <div>
              {error && (
                <div className="p-4 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca] mb-6">
                  {error}
                </div>
              )}

              {orders.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-[#f4f4f2] border border-dashed border-[#000000]/15 flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#ffffff] border border-[#000000]/10 flex items-center justify-center text-lg font-semibold text-[#000000]">
                    0
                  </div>
                  <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[#000000]">
                    No orders placed yet
                  </h3>
                  <p className="text-[13px] text-[#525252] max-w-sm">
                    Explore our current kit releases to find your club or national team match shirt.
                  </p>
                  <Link
                    to="/shop"
                    className="mt-2 h-11 px-7 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] inline-flex items-center justify-center text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors"
                  >
                    Explore Kits →
                  </Link>
                </div>
              ) : selectedOrder ? (
                <OrderDetail selectedOrder={selectedOrder} setSelectedOrder={setSelectedOrder} />
              ) : (
                <OrderHistory
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filterStatus={filterStatus}
                  setFilterStatus={setFilterStatus}
                  filterTime={filterTime}
                  setFilterTime={setFilterTime}
                  filteredOrders={filteredOrders}
                  paginatedOrders={paginatedOrders}
                  page={page}
                  setPage={setPage}
                  totalPages={totalPages}
                  setSelectedOrder={setSelectedOrder}
                />
              )}
            </div>
          ) : activeTab === 'track' ? (
            <TrackOrder
              trackingRef={trackingRef}
              setTrackingRef={setTrackingRef}
              trackingData={trackingData}
              trackingError={trackingError}
              fetchTracking={fetchTracking}
            />
          ) : (
            <AccountSettings
              accountFormData={accountFormData}
              setAccountFormData={setAccountFormData}
              accountMessage={accountMessage}
              accountError={accountError}
              updatingAccount={updatingAccount}
              handleUpdateAccount={handleUpdateAccount}
            />
          )}
        </main>
      </div>

      <Footer />

      {logoutConfirmOpen && (
        <Modal
          label="Confirm logout"
          className="w-[min(420px,92vw)] p-7 sm:p-8 text-center"
          onClose={() => {
            if (!loggingOut) setLogoutConfirmOpen(false);
          }}
        >
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Member Session
          </span>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-[#000000] mt-1">
            Sign out of Kitverse?
          </h2>
          <p className="text-[13px] text-[#525252] leading-relaxed mt-2 mb-5">
            Your orders and saved addresses remain preserved for your next visit.
          </p>
          {logoutError && (
            <div className="p-3 mb-4 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca]">
              {logoutError}
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => setLogoutConfirmOpen(false)}
              className="flex-1 h-11 rounded-[54px] border border-[#000000]/20 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#000000] hover:bg-[#f4f4f2] transition-colors cursor-pointer"
            >
              Stay Signed In
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={confirmLogout}
              className="flex-1 h-11 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-40 cursor-pointer"
            >
              {loggingOut ? 'Signing Out…' : 'Log Out'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
