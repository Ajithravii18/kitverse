import React from 'react';
import { money } from '../../format.js';

export default function ProfileHero({ user, orders, paidOrders, totalSpent }) {
  return (
    <section className="bg-[#000000] text-[#ffffff] py-10 sm:py-12 px-6 border-b border-[#ffffff]/10" aria-labelledby="profile-hero-title">
      <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#ffffff]/10 border border-[#ffffff]/15 text-[11px] uppercase tracking-[0.14em] text-[#d4d4d4] font-semibold mb-3">
            Member Profile
          </span>
          <h1 id="profile-hero-title" className="text-[36px] sm:text-[48px] font-semibold tracking-[-0.04em] leading-[1.02] text-[#ffffff]">
            My Orders &amp; Account
          </h1>
          <p className="text-[14px] text-[#a3a3a3] mt-2 max-w-md">
            Signed in as <strong className="text-[#ffffff] font-medium">{user.email}</strong>.
          </p>
        </div>

        <div className="rounded-2xl bg-[#141414] border border-[#ffffff]/12 px-6 py-5 flex items-center gap-6 sm:gap-8 shrink-0">
          <div>
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#a3a3a3] font-semibold block">
              Total Orders
            </span>
            <strong className="text-[28px] font-semibold text-[#ffffff] tabular-nums leading-none mt-1.5 block">
              {String(orders.length).padStart(2, '0')}
            </strong>
          </div>
          <div className="w-px h-9 bg-[#ffffff]/12" />
          <div>
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#a3a3a3] font-semibold block">
              Confirmed
            </span>
            <strong className="text-[28px] font-semibold text-[#ffffff] tabular-nums leading-none mt-1.5 block">
              {String(paidOrders).padStart(2, '0')}
            </strong>
          </div>
          <div className="w-px h-9 bg-[#ffffff]/12" />
          <div>
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#a3a3a3] font-semibold block">
              Total Spent
            </span>
            <strong className="text-[28px] font-semibold text-[#ffffff] tabular-nums leading-none mt-1.5 block">
              {money(totalSpent)}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}
