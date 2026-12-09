import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../Navbar.jsx';
import Footer from '../Footer.jsx';
import { money } from '../../format.js';

export default function Confirmation({ confirmation, submitting, retryPaymentVerification }) {
  const isCod = confirmation.paymentMethod === 'cod' || confirmation.paymentStatus === 'cod_pending';
  const paymentVerified = isCod || ['paid', 'partially_refunded', 'refunded'].includes(confirmation.paymentStatus);
  const paymentReview = confirmation.paymentStatus === 'review_required';
  const verificationPending = confirmation.status === 'verification_pending';

  return (
    <div className="min-h-screen bg-[#f4f4f2] text-[#000000] flex flex-col selection:bg-[#000000] selection:text-[#ffffff]">
      <Navbar />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Status Column */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-[#ffffff] border border-[#000000]/10 text-[11px] uppercase tracking-[0.14em] text-[#3f3f46] font-semibold">
            {paymentReview
              ? 'Payment Received · Review Required'
              : paymentVerified
                ? 'Payment Verified & Confirmed'
                : verificationPending
                  ? 'Gateway Confirmation'
                  : 'Verifying Transaction'}
          </span>

          <div className="w-14 h-14 rounded-full bg-[#000000] text-[#ffffff] flex items-center justify-center text-2xl font-semibold">
            {paymentVerified ? '✓' : '⧗'}
          </div>

          <h1 className="text-[36px] sm:text-[46px] font-semibold tracking-[-0.04em] leading-[1.02] text-[#000000]">
            {paymentReview
              ? 'Payment under review'
              : paymentVerified
                ? 'Order confirmed & in production'
                : 'Verifying payment status'}
          </h1>

          <p className="text-[15px] text-[#525252] leading-relaxed max-w-xl">
            {paymentReview
              ? 'Payment was received after your reservation ended. Do not pay again. Contact our support team with your order reference for fulfillment or refund review.'
              : paymentVerified
                ? 'Thank you for your order. Your matchday apparel is reserved and being prepared for dispatch. Tracking updates will arrive by email.'
                : verificationPending
                  ? 'Your payment provider returned a successful response, but confirmation is taking slightly longer than expected. Do not pay again; retry below.'
                  : 'We are securely confirming your transaction with Razorpay. Please keep this window open for your receipt.'}
          </p>

          {verificationPending && (
            <button
              type="button"
              disabled={submitting}
              onClick={retryPaymentVerification}
              className="self-start h-12 px-7 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-40"
            >
              {submitting ? 'Checking Payment…' : 'Retry Payment Check →'}
            </button>
          )}

          {confirmation.error && (
            <div className="p-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[13px]">
              {confirmation.error}
            </div>
          )}

          <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-6 max-w-xl mt-2">
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold block mb-1.5">
              Need Assistance?
            </span>
            <p className="text-[13px] text-[#525252] leading-relaxed">
              Questions about sizing, custom namesets, or dispatch times? Check your account dashboard or reach our team at support@kitverse.com.
            </p>
          </div>
        </section>

        {/* Receipt Column */}
        <aside className="lg:col-span-5 rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-hidden shadow-sm">
          <div className="bg-[#000000] px-6 py-5 text-[#ffffff] flex items-center justify-between">
            <span className="text-[18px] font-semibold tracking-[-0.02em]">Matchday Receipt</span>
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#a3a3a3]">Official</span>
          </div>

          <div className="p-6 flex flex-col gap-4">
            <div className="pb-4 border-b border-[#000000]/10">
              <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold block">
                Order Reference
              </span>
              <strong className="text-[20px] font-semibold text-[#000000] tabular-nums mt-0.5 block">
                {confirmation.orderRef}
              </strong>
            </div>

            <div className="flex flex-col gap-3 text-[13px]">
              <div className="flex justify-between items-center py-1.5 border-b border-[#000000]/[0.06]">
                <span className="text-[#525252]">Payment Status</span>
                <span className="font-semibold text-[#000000]">
                  {paymentReview ? 'Review Required' : paymentVerified ? 'Paid & Confirmed' : 'Pending'}
                </span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-[#000000]/[0.06]">
                <span className="text-[#525252]">Gateway Ref</span>
                <span className="font-medium text-[#000000] truncate max-w-[180px] tabular-nums">
                  {confirmation.paymentId || 'Online Gateway'}
                </span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-[#000000]/[0.06]">
                <span className="text-[#525252]">Total Amount</span>
                <span className="text-[22px] font-semibold text-[#000000] tabular-nums">
                  {money(confirmation.total)}
                </span>
              </div>

              {confirmation.confirmedAt && (
                <div className="flex justify-between items-center py-1.5 border-b border-[#000000]/[0.06]">
                  <span className="text-[#525252]">Confirmed At</span>
                  <span className="text-[#525252] tabular-nums">
                    {new Date(confirmation.confirmedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              {paymentVerified && (
                <Link
                  to="/profile"
                  className="flex-1 h-11 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] flex items-center justify-center text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors"
                >
                  View in Account →
                </Link>
              )}
              <Link
                to="/shop"
                className="flex-1 h-11 rounded-[54px] border border-[#000000]/20 hover:bg-[#f4f4f2] text-[#000000] flex items-center justify-center text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors"
              >
                Back to Shop
              </Link>
            </div>
          </div>
        </aside>
      </main>

      <Footer />
    </div>
  );
}
