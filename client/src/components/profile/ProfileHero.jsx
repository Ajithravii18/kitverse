import React from 'react';
import { money } from '../../format.js';

export default function ProfileHero({ user, orders, paidOrders, totalSpent }) {
  return (
    <section className="bg-ink text-bone py-10 sm:py-12 px-6 border-b border-bone/10" aria-labelledby="profile-hero-title">
      <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-paper/10 border border-bone/15 text-xs uppercase tracking-[0.14em] text-border font-semibold mb-3">
            Member Profile
          </span>
          <h1 id="profile-hero-title" className="text-[36px] sm:text-[48px] font-semibold tracking-[-0.04em] leading-[1.02] text-bone">
            My Orders &amp; Account
          </h1>
          <p className="text-[14px] text-ink-muted mt-2 max-w-md">
            Signed in as <strong className="text-bone font-medium">{user.email}</strong>.
          </p>
        </div>

        <div className="rounded-2xl bg-ink border border-bone/12 px-6 py-5 flex items-center gap-6 sm:gap-8 shrink-0">
          <div>
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold block">
              Total Orders
            </span>
            <strong className="text-[28px] font-semibold text-bone tabular-nums leading-none mt-1.5 block">
              {String(orders.length).padStart(2, '0')}
            </strong>
          </div>
          <div className="w-px h-9 bg-paper/12" />
          <div>
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold block">
              Confirmed
            </span>
            <strong className="text-[28px] font-semibold text-bone tabular-nums leading-none mt-1.5 block">
              {String(paidOrders).padStart(2, '0')}
            </strong>
          </div>
          <div className="w-px h-9 bg-paper/12" />
          <div>
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold block">
              Total Spent
            </span>
            <strong className="text-[28px] font-semibold text-bone tabular-nums leading-none mt-1.5 block">
              {money(totalSpent)}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}
