import React from 'react';
import ProductImage from '../ProductImage.jsx';
import { stockFor } from '../../../../shared/inventory.js';
import { money } from '../../format.js';

export default function OrderSummary({
  cart,
  setCart,
  products,
  submitting,
  updateQuantity,
  subtotal,
  shipping = null,
  postcode = '',
  checkingShipping = false,
  shippingMethod = 'standard',
  setShippingMethod,
  shippingOptions = [],
  shippingZone = '',
  shippingCheckError = '',
  paymentMethod = 'prepaid',
  setPaymentMethod,
  codAvailable = true,
  codFee = 0,
  codFeeOption = 4900,
  finalTotal,
  discountCode,
  setDiscountCode,
  discountResult,
  discountError,
  applyingDiscount,
  handleApplyDiscount,
  authenticated,
  requireLogin,
}) {
  const displayTotal = finalTotal !== undefined ? finalTotal : subtotal;
  const totalItems = cart.reduce((n, i) => n + i.qty, 0);

  return (
    <div className="w-full lg:w-[390px] shrink-0">
      <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-hidden sticky top-20 shadow-[0_8px_30px_-15px_rgba(0,0,0,0.08)]">
        {/* Compact Header */}
        <div className="bg-[#000000] px-5 py-3.5 text-[#ffffff] flex items-center justify-between">
          <h2 className="text-[16px] font-semibold tracking-[-0.02em]">Order Summary</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#ffffff]/15 text-[10px] font-semibold uppercase tracking-[0.1em] tabular-nums">
            {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* Compact Items List */}
        <div className="p-3.5 flex flex-col gap-2 max-h-[22vh] overflow-y-auto border-b border-[#000000]/10">
          {cart.map((item) => (
            <div key={item.key} className="flex gap-2.5 bg-[#f4f4f2] p-2 rounded-xl border border-[#000000]/[0.06]">
              <div className="w-12 h-14 rounded-lg bg-[#ffffff] border border-[#000000]/[0.06] flex items-center justify-center shrink-0 p-1">
                <ProductImage src={item.image} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
              </div>

              <div className="flex flex-col justify-between flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <span className="text-[12px] font-semibold text-[#000000] leading-tight truncate block">
                      {item.name}
                    </span>
                    <span className="text-[10px] text-[#525252] block">
                      Size <strong className="text-[#000000]">{item.size}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setCart((current) => current.filter((row) => row.key !== item.key))}
                    className="text-[#737373] hover:text-[#000000] text-xs leading-none cursor-pointer px-1"
                    title="Remove item"
                  >
                    ×
                  </button>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <div className="inline-flex items-center rounded-full border border-[#000000]/15 bg-[#ffffff] px-1 py-0.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => updateQuantity(item.key, -1)}
                      className="w-4 h-4 flex items-center justify-center text-[#525252] hover:text-[#000000] text-[11px] cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-4 text-center text-[11px] font-semibold tabular-nums">{item.qty}</span>
                    <button
                      type="button"
                      disabled={submitting || item.qty >= stockFor(products.find((p) => p.slug === item.slug), item.size)}
                      onClick={() => updateQuantity(item.key, 1)}
                      className="w-4 h-4 flex items-center justify-center text-[#525252] hover:text-[#000000] text-[11px] cursor-pointer disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-[12px] font-semibold tabular-nums text-[#000000]">
                    {money(item.price * item.qty)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Delivery Method */}
        {setShippingMethod && (
          <div className="px-4 py-3 border-b border-[#000000]/10 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.12em] text-[#525252] font-semibold">
                Delivery Method
              </span>
              {shippingZone && <span className="text-[10px] text-[#737373]">{shippingZone}</span>}
            </div>

            {checkingShipping ? (
              <div className="px-3 py-2 rounded-lg bg-[#f4f4f2] text-[11px] text-[#525252]">
                Checking pincode serviceability…
              </div>
            ) : shippingCheckError ? (
              <div className="px-3 py-2 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[11px] text-[#991b1b]">
                {shippingCheckError}
              </div>
            ) : shippingOptions.length === 0 ? (
              <div className="px-3 py-2 rounded-lg bg-[#f4f4f2] text-[11px] text-[#525252]">
                {String(postcode || '').trim().length > 0
                  ? 'Enter all 6 digits of your pincode to check delivery rates.'
                  : 'Enter your 6-digit pincode to calculate live shipping rates.'}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {shippingOptions.map((opt) => {
                  const active = shippingMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setShippingMethod(opt.id)}
                      className={`text-left px-3 py-2 rounded-xl border transition-colors flex flex-col justify-between gap-1 cursor-pointer ${
                        active
                          ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                          : 'bg-[#f4f4f2] text-[#000000] border-[#000000]/10 hover:border-[#000000]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold truncate">
                          {opt.id === 'express' ? 'Express' : 'Standard'}
                        </span>
                        <span className="text-[11px] font-semibold tabular-nums shrink-0">
                          {opt.fee === 0 ? 'Free' : money(opt.fee)}
                        </span>
                      </div>
                      <span className={`text-[10px] truncate ${active ? 'text-[#a3a3a3]' : 'text-[#525252]'}`}>
                        {opt.eta}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Payment Method Selector */}
        {setPaymentMethod && (
          <div className="px-4 py-3 border-b border-[#000000]/10 flex flex-col gap-2">
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#525252] font-semibold">
              Payment Method
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('prepaid')}
                className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                  paymentMethod === 'prepaid'
                    ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                    : 'bg-[#f4f4f2] text-[#000000] border-[#000000]/10 hover:border-[#000000]'
                }`}
              >
                <span className="text-[11px] font-semibold block">Pay Online</span>
                <span className={`text-[10px] ${paymentMethod === 'prepaid' ? 'text-[#a3a3a3]' : 'text-[#525252]'}`}>
                  Razorpay
                </span>
              </button>
              <button
                type="button"
                disabled={!codAvailable}
                onClick={() => setPaymentMethod('cod')}
                className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  paymentMethod === 'cod'
                    ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                    : 'bg-[#f4f4f2] text-[#000000] border-[#000000]/10 hover:border-[#000000]'
                }`}
              >
                <span className="text-[11px] font-semibold block">Cash on Delivery</span>
                <span className={`text-[10px] ${paymentMethod === 'cod' ? 'text-[#a3a3a3]' : 'text-[#525252]'}`}>
                  {codAvailable ? `+${money(codFeeOption)} COD fee` : 'Unavailable'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Promo Code */}
        {handleApplyDiscount && (
          <div className="px-4 py-3 border-b border-[#000000]/10 flex flex-col gap-1.5">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Promo code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                className="flex-1 h-9 px-3 rounded-full bg-[#f4f4f2] border border-[#000000]/12 text-[11px] uppercase focus:bg-[#ffffff] focus:border-[#000000] focus:outline-none"
              />
              <button
                type="button"
                disabled={applyingDiscount || !discountCode.trim()}
                onClick={handleApplyDiscount}
                className="h-9 px-4 rounded-full bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-40 cursor-pointer"
              >
                {applyingDiscount ? '…' : 'Apply'}
              </button>
            </div>
            {discountError && <span className="text-[11px] text-[#b91c1c]">{discountError}</span>}
            {discountResult && (
              <span className="text-[11px] text-[#166534] font-medium">
                ✓ {discountResult.code} applied (−{money(discountResult.discountAmount)})
              </span>
            )}
          </div>
        )}

        {/* Totals */}
        <div className="p-4 flex flex-col gap-1.5">
          <div className="flex justify-between items-center text-[12px] text-[#525252]">
            <span>Subtotal</span>
            <span className="font-medium text-[#000000] tabular-nums">{money(subtotal)}</span>
          </div>

          {discountResult && (
            <div className="flex justify-between items-center text-[12px] text-[#166534]">
              <span>Discount</span>
              <span className="font-medium tabular-nums">−{money(discountResult.discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between items-center text-[12px] text-[#525252]">
            <span>Shipping</span>
            <span className="font-medium text-[#000000] tabular-nums">
              {shippingCheckError
                ? 'Unavailable'
                : shipping === null
                  ? 'Enter pincode'
                  : shipping === 0
                    ? 'Free Delivery'
                    : money(shipping)}
            </span>
          </div>

          {codFee > 0 && (
            <div className="flex justify-between items-center text-[12px] text-[#525252]">
              <span>COD Handling Fee</span>
              <span className="font-medium text-[#000000] tabular-nums">+{money(codFee)}</span>
            </div>
          )}

          <div className="flex justify-between items-baseline pt-2 mt-1 border-t border-[#000000]/10">
            <span className="text-[14px] font-semibold text-[#000000]">Total</span>
            <span className="text-[22px] font-semibold tracking-[-0.03em] text-[#000000] tabular-nums">
              {money(displayTotal)}
            </span>
          </div>

          <button
            type="submit"
            form="checkout-form"
            onClick={() => {
              if (!authenticated) {
                requireLogin();
                return;
              }
              const form = document.getElementById('checkout-form');
              if (form) {
                if (form.requestSubmit) form.requestSubmit();
                else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
              }
            }}
            disabled={submitting}
            className="w-full h-11 mt-1.5 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
          >
            {submitting ? (
              <span>Processing Order…</span>
            ) : !authenticated ? (
              <span>Sign In to Complete →</span>
            ) : paymentMethod === 'cod' ? (
              <span>Place COD Order →</span>
            ) : (
              <span>Pay with Razorpay →</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
