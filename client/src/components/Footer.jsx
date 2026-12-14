import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false);
  const [isMobileFooter, setIsMobileFooter] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches
  );

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 760px)');
    const updateViewport = (event) => setIsMobileFooter(event.matches);
    mobileQuery.addEventListener('change', updateViewport);
    return () => mobileQuery.removeEventListener('change', updateViewport);
  }, []);

  return (
    <footer className="bg-ink text-ink-muted pt-16 pb-12 rounded-t-[28px] md:rounded-t-[36px] relative z-30 mt-auto">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-[1.35fr_1.75fr_1fr_1fr_1fr_1fr] gap-8 lg:gap-6 pb-14 border-b border-bone/12">
          <div className="col-span-2 lg:col-span-1 pr-2">
            <Link className="text-2xl font-semibold tracking-[-0.04em] text-bone block mb-4" to="/">
              KITVERSE
            </Link>
            <p className="text-[16px] text-ink-muted leading-relaxed mb-6 max-w-xs">
              Authentic and fan-grade football kits, released in limited drops from the clubs you follow.
            </p>
            <div className="flex items-center gap-2.5 text-[13px] text-ink-muted whitespace-nowrap">
              <span>Est. 2026</span>
              <span>Matchday Archive</span>
            </div>
          </div>

          <div className="col-span-2 lg:col-span-1 pr-2">
            <span className="text-[14px] text-bone font-semibold block mb-2.5">
              Join the Archive
            </span>
            <p className="text-[16px] text-ink-muted leading-relaxed mb-4">
              First-look alerts for limited drops, matchday codes, and prototype restocks.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubscribed(true);
              }}
              className="flex items-center gap-2 w-full"
            >
              <input
                type="email"
                required
                placeholder="Enter email..."
                className="w-full bg-ink border border-bone/25 px-4 h-[44px] rounded-[54px] text-[14px] text-bone placeholder-ink-muted focus:outline-none focus:border-bone transition-colors"
              />
              <button
                className="h-[44px] px-5 bg-paper text-ink text-[13px] font-semibold rounded-[54px] hover:bg-surface transition-colors whitespace-nowrap cursor-pointer"
                type="submit"
              >
                {subscribed ? 'Joined' : 'Join'}
              </button>
            </form>
          </div>

          <details open={!isMobileFooter} className="footer-link-group flex min-w-0 flex-col gap-2.5 text-[14px]">
            <summary className="min-h-11 cursor-pointer list-none font-semibold text-[14px] text-bone flex items-center justify-between">
              Shop <span aria-hidden="true">+</span>
            </summary>
            <div className="flex flex-col gap-2">
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop">New Season</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?quality=sets">First Copy</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?type=shorts">Match Shorts</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?type=track-pants">Track Pants</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?quality=player">Player Version</Link>
            </div>
          </details>

          <details open={!isMobileFooter} className="footer-link-group flex min-w-0 flex-col gap-2.5 text-[14px]">
            <summary className="min-h-11 cursor-pointer list-none font-semibold text-[14px] text-bone flex items-center justify-between">
              Clubs <span aria-hidden="true">+</span>
            </summary>
            <div className="flex flex-col gap-2">
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?search=Premier+League">Premier League</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?search=La+Liga">La Liga</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?search=Serie+A">Serie A</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?search=Bundesliga">Bundesliga</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop?category=national">National Teams</Link>
            </div>
          </details>

          <details open={!isMobileFooter} className="footer-link-group flex min-w-0 flex-col gap-2.5 text-[14px]">
            <summary className="min-h-11 cursor-pointer list-none font-semibold text-[14px] text-bone flex items-center justify-between">
              Quality <span aria-hidden="true">+</span>
            </summary>
            <div className="flex flex-col gap-2">
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/#quality-grades">Grade Guide</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/#quality-grades">Fabric Care</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/#quality-grades">Sizing Guide</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/#quality-grades">Thermo Badging</Link>
            </div>
          </details>

          <details open={!isMobileFooter} className="footer-link-group flex min-w-0 flex-col gap-2.5 text-[14px]">
            <summary className="min-h-11 cursor-pointer list-none font-semibold text-[14px] text-bone flex items-center justify-between">
              Help <span aria-hidden="true">+</span>
            </summary>
            <div className="flex flex-col gap-2">
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/profile">Delivery Info</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/profile">Returns &amp; Swaps</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/profile">Contact Team</Link>
              <Link className="text-ink-muted hover:text-bone transition-colors py-1" to="/shop">Authenticity</Link>
            </div>
          </details>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start justify-between text-[13px] text-ink-muted">
          <p>© 2026 KITVERSE. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 sm:mt-0 text-[13px]">
            <Link className="hover:text-bone transition-colors" to="/shop">Privacy</Link>
            <Link className="hover:text-bone transition-colors" to="/shop">Terms</Link>
            <Link className="hover:text-bone transition-colors" to="/profile">Shipping</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
