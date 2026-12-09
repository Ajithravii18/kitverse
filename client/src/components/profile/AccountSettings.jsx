import React from 'react';

const inputClass =
  'w-full h-11 px-4 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[14px] text-[#000000] focus:border-[#000000] focus:outline-none transition-colors';
const labelClass = 'text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold';

export default function AccountSettings({
  accountFormData,
  setAccountFormData,
  accountMessage,
  accountError,
  updatingAccount,
  handleUpdateAccount,
}) {
  return (
    <div className="flex flex-col gap-6 max-w-xl">
      <div className="pb-4 border-b border-[#000000]/10">
        <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
          Security &amp; Profile
        </span>
        <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-[#000000] mt-1">
          Account Settings
        </h2>
        <p className="text-[13px] text-[#525252] mt-1">
          Keep your member profile details up to date and update your security password.
        </p>
      </div>

      <form onSubmit={handleUpdateAccount} className="flex flex-col gap-5">
        {accountMessage && (
          <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-[13px]">
            {accountMessage}
          </div>
        )}
        {accountError && (
          <div className="p-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[13px]">
            {accountError}
          </div>
        )}

        <label className="flex flex-col gap-1.5" htmlFor="accUsername">
          <span className={labelClass}>Member Username *</span>
          <input
            id="accUsername"
            type="text"
            required
            value={accountFormData.username}
            onChange={(e) => setAccountFormData((prev) => ({ ...prev, username: e.target.value }))}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5" htmlFor="accEmail">
          <span className={labelClass}>Registered Email *</span>
          <input
            id="accEmail"
            type="email"
            required
            value={accountFormData.email}
            onChange={(e) => setAccountFormData((prev) => ({ ...prev, email: e.target.value }))}
            className={inputClass}
          />
        </label>

        <div className="pt-4 border-t border-[#000000]/10 flex flex-col gap-4">
          <div>
            <span className="text-[16px] font-semibold text-[#000000] block">Password Update</span>
            <span className="text-[12px] text-[#737373]">Leave blank if you do not wish to change your password.</span>
          </div>

          <label className="flex flex-col gap-1.5" htmlFor="accCurrentPass">
            <span className={labelClass}>Current Password</span>
            <input
              id="accCurrentPass"
              type="password"
              value={accountFormData.currentPassword}
              onChange={(e) => setAccountFormData((prev) => ({ ...prev, currentPassword: e.target.value }))}
              placeholder="••••••••••••"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5" htmlFor="accNewPass">
            <span className={labelClass}>New Password (Min. 8 chars)</span>
            <input
              id="accNewPass"
              type="password"
              minLength={8}
              value={accountFormData.newPassword}
              onChange={(e) => setAccountFormData((prev) => ({ ...prev, newPassword: e.target.value }))}
              placeholder="••••••••••••"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5" htmlFor="accConfirmPass">
            <span className={labelClass}>Confirm New Password</span>
            <input
              id="accConfirmPass"
              type="password"
              minLength={8}
              value={accountFormData.confirmPassword}
              onChange={(e) => setAccountFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
              placeholder="••••••••••••"
              className={inputClass}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={updatingAccount}
          className="h-12 mt-2 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-40"
        >
          {updatingAccount ? 'Saving Changes…' : 'Save Settings →'}
        </button>
      </form>
    </div>
  );
}
