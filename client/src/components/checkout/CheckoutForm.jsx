import React from 'react';
import { useNavigate } from 'react-router-dom';

const indianStates = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const inputClass =
  'w-full h-9 px-3 rounded-lg bg-paper border border-ink/15 text-[13px] text-ink placeholder-ink-muted focus:border-ink focus:outline-none transition-colors';
const labelClass = 'text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold';

export default function CheckoutForm({
  authenticated,
  requireLogin,
  error,
  savedAddresses,
  formData,
  setFormData,
  handleUpdate,
  submit,
}) {
  const navigate = useNavigate();

  if (!authenticated) {
    return (
      <div className="flex-1 w-full rounded-2xl bg-paper border border-ink/10 p-8 text-center flex flex-col items-center justify-center">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-stone border border-ink/[0.08] text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold mb-3">
          Secure Checkout
        </span>
        <h2 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.04em] text-ink leading-tight">
          Member sign in required
        </h2>
        <p className="text-[13px] text-ink-muted max-w-md mt-1.5 mb-5 leading-relaxed">
          Sign in to complete your order, apply saved delivery addresses, and track real-time dispatch updates.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
          <button
            type="button"
            onClick={requireLogin}
            className="flex-1 h-11 rounded-[54px] bg-ink hover:bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            Sign In →
          </button>
          <button
            type="button"
            onClick={() => navigate('/signup?redirect=/checkout')}
            className="flex-1 h-11 rounded-[54px] border border-ink/20 text-ink hover:bg-ink hover:text-bone text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full rounded-2xl bg-paper border border-ink/10 overflow-hidden flex flex-col">
      {/* Compact Header Strip */}
      <div className="bg-ink text-bone px-5 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.02em] text-bone leading-none">
            Shipping &amp; Billing
          </h1>
          <span className="text-xs text-ink-muted hidden sm:inline">Step 1 of 2</span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-paper/10 text-xs uppercase tracking-[0.1em] text-border">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          SSL Encrypted
        </span>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        {error && (
          <div className="rounded-xl bg-red-50 text-red-800 px-3.5 py-2.5 border border-red-200 text-[12px] flex items-center gap-2" role="alert">
            <span className="font-semibold">!</span>
            <span>{error}</span>
          </div>
        )}

        {savedAddresses && savedAddresses.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-ink/[0.08]">
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold mr-1">
              Saved:
            </span>
            {savedAddresses.map((addr, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, ...addr }))}
                className="px-3 py-1.5 rounded-full border border-ink/15 bg-stone hover:border-ink text-[12px] text-ink font-medium transition-colors cursor-pointer"
              >
                {addr.firstName} · {addr.city} ({addr.postcode})
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  firstName: '',
                  lastName: '',
                  streetAddress: '',
                  apartment: '',
                  city: '',
                  state: '',
                  postcode: '',
                  phone: '',
                  altPhone: '',
                }))
              }
              className="px-3 py-1.5 rounded-full border border-dashed border-ink/20 hover:border-ink text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
            >
              + New
            </button>
          </div>
        )}

        <form id="checkout-form" onSubmit={submit} className="flex-1 flex flex-col justify-between gap-4">
          {/* Contact Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1" htmlFor="checkout-firstName">
              <span className={labelClass}>First Name *</span>
              <input
                id="checkout-firstName"
                required
                type="text"
                value={formData.firstName}
                onChange={(e) => handleUpdate('firstName', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-lastName">
              <span className={labelClass}>Last Name *</span>
              <input
                id="checkout-lastName"
                required
                type="text"
                value={formData.lastName}
                onChange={(e) => handleUpdate('lastName', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-phone">
              <span className={labelClass}>Mobile *</span>
              <input
                id="checkout-phone"
                required
                type="tel"
                inputMode="numeric"
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                title="Enter a valid 10-digit mobile number"
                value={formData.phone}
                onChange={(e) => handleUpdate('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile"
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-email">
              <span className={labelClass}>Email *</span>
              <input
                id="checkout-email"
                required
                type="email"
                value={formData.email}
                onChange={(e) => handleUpdate('email', e.target.value)}
                placeholder="name@domain.com"
                className={inputClass}
              />
            </label>
          </div>

          {/* Address Row */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <label className="sm:col-span-8 flex flex-col gap-1" htmlFor="checkout-streetAddress">
              <span className={labelClass}>Street Address *</span>
              <input
                id="checkout-streetAddress"
                required
                type="text"
                placeholder="House no., building, street name"
                value={formData.streetAddress}
                onChange={(e) => handleUpdate('streetAddress', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="sm:col-span-4 flex flex-col gap-1" htmlFor="checkout-apartment">
              <span className={labelClass}>Apt / Suite (Opt.)</span>
              <input
                id="checkout-apartment"
                type="text"
                placeholder="Unit, floor"
                value={formData.apartment}
                onChange={(e) => handleUpdate('apartment', e.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          {/* City / State / Pincode / Country */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1" htmlFor="checkout-city">
              <span className={labelClass}>City *</span>
              <input
                id="checkout-city"
                required
                type="text"
                value={formData.city}
                onChange={(e) => handleUpdate('city', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-state">
              <span className={labelClass}>State *</span>
              <select
                id="checkout-state"
                required
                value={formData.state}
                onChange={(e) => handleUpdate('state', e.target.value)}
                className={inputClass}
              >
                <option value="">Select state</option>
                {indianStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-postcode">
              <span className={labelClass}>Pincode *</span>
              <input
                id="checkout-postcode"
                required
                type="text"
                maxLength={6}
                placeholder="6-digit PIN"
                value={formData.postcode}
                onChange={(e) => handleUpdate('postcode', e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-country">
              <span className={labelClass}>Country</span>
              <input
                id="checkout-country"
                readOnly
                type="text"
                value={formData.country}
                className="w-full h-9 px-3 rounded-lg bg-stone border border-ink/10 text-[13px] text-ink-muted cursor-not-allowed"
              />
            </label>
          </div>

          {/* Notes */}
          <label className="flex flex-col gap-1" htmlFor="checkout-notes">
            <span className={labelClass}>Delivery Instructions (Optional)</span>
            <input
              id="checkout-notes"
              type="text"
              value={formData.notes}
              onChange={(e) => handleUpdate('notes', e.target.value)}
              placeholder="Gate code, landmark, preferred timing..."
              className={inputClass}
            />
          </label>

          <div className="pt-3 border-t border-ink/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>Dispatched via Shiprocket · Real-time AWB tracking</span>
            <span>Razorpay Online or Cash on Delivery</span>
          </div>
        </form>
      </div>
    </div>
  );
}
