import React from 'react';
import { money } from '../../format.js';

export default function TrackOrder({
  trackingRef,
  setTrackingRef,
  trackingData,
  trackingError,
  fetchTracking,
}) {
  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="pb-4 border-b border-[#000000]/10">
        <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
          Courier Status Lookup
        </span>
        <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-[#000000] mt-1">
          Track your package
        </h2>
        <p className="text-[13px] text-[#525252] mt-1">
          Enter your order reference code to check live payment and courier transit milestones.
        </p>
      </div>

      <form onSubmit={fetchTracking} className="flex gap-2.5">
        <input
          required
          type="text"
          placeholder="e.g. KV482910"
          value={trackingRef}
          onChange={(e) => setTrackingRef(e.target.value.toUpperCase())}
          className="flex-1 h-12 px-4 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[14px] uppercase text-[#000000] focus:border-[#000000] focus:outline-none"
        />
        <button
          type="submit"
          className="h-12 px-7 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
        >
          Track →
        </button>
      </form>

      {trackingError && (
        <div className="p-4 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca]">
          {trackingError}
        </div>
      )}

      {trackingData && (
        <div className="rounded-2xl bg-[#f4f4f2] border border-[#000000]/10 p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#000000]/10">
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
              Current Status
            </span>
            <span className="px-3 py-1 rounded-full bg-[#000000] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.08em]">
              {(trackingData.currentStatus || trackingData.fulfilmentStatus || trackingData.paymentStatus || 'confirmed').replace(/_/g, ' ').toUpperCase()}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-[#000000]/10">
            <span className="text-[13px] text-[#525252]">Total Amount</span>
            <span className="text-[20px] font-semibold text-[#000000] tabular-nums">
              {money(trackingData.total)}
            </span>
          </div>

          {trackingData.shipping?.trackingNumber && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/10 text-[13px]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#737373] font-semibold block">
                  Courier
                </span>
                <strong className="text-[#000000]">{trackingData.shipping.courier}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#737373] font-semibold block">
                  AWB / Tracking ID
                </span>
                <strong className="text-[#000000] tabular-nums">{trackingData.shipping.trackingNumber}</strong>
              </div>
              {trackingData.etd && (
                <div>
                  <span className="text-[10px] uppercase tracking-[0.1em] text-[#737373] font-semibold block">
                    Estimated Delivery
                  </span>
                  <strong className="text-[#000000]">{trackingData.etd}</strong>
                </div>
              )}
              {trackingData.shipping.trackingUrl?.startsWith('http') && (
                <div className="flex items-end">
                  <a
                    href={trackingData.shipping.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#000000] underline underline-offset-4"
                  >
                    Open Courier Tracking →
                  </a>
                </div>
              )}
            </div>
          )}

          {Array.isArray(trackingData.milestones) && trackingData.milestones.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
                Shipment Milestones
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {trackingData.milestones.map((m) => (
                  <div
                    key={m.key}
                    className={`p-3 rounded-xl border text-[12px] ${
                      m.done
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                        : 'bg-[#ffffff] text-[#737373] border-[#000000]/10'
                    }`}
                  >
                    <span className="font-semibold block">{m.done ? '✓ ' : ''}{m.label}</span>
                    {m.at && (
                      <span className={`text-[10px] mt-1 block tabular-nums ${m.done ? 'text-[#a3a3a3]' : 'text-[#a3a3a3]'}`}>
                        {new Date(m.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {Array.isArray(trackingData.scans) && trackingData.scans.length > 0 && (
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
                Live Courier Scan History
              </span>
              <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                {trackingData.scans.slice(0, 8).map((scan, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#ffffff] border border-[#000000]/10 text-[12px] flex flex-col gap-0.5">
                    <span className="font-semibold text-[#000000]">{scan.activity}</span>
                    <span className="text-[11px] text-[#737373]">
                      {[scan.location, scan.date].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
              Latest Dispatch Updates
            </span>
            <div className="text-[13px] text-[#000000] leading-relaxed bg-[#ffffff] p-4 rounded-xl border border-[#000000]/10">
              {trackingData.trackingDetails || 'Order is confirmed. Awaiting courier consignment barcode scan.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
