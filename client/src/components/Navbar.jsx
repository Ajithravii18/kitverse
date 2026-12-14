import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import useBag from '../useBag.js';
import CartDrawer from './CartDrawer.jsx';
import '../analogue-theme.css';

export default function Navbar() {
  const { cart, restore } = useBag();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/products')
      .then((res) => {
        if (!res.ok) throw new Error('Catalogue unavailable');
        return res.json();
      })
      .then((data) => {
        const catalog = data.products || data;
        restore(catalog);
      })
      .catch(() => {});
  }, []);

  const cartItemCount = cart.reduce((total, item) => total + item.qty, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      {/* STATIC ANNOUNCEMENT BAR */}
      <div className="relative z-50 flex h-8 items-center bg-ink text-bone/80" role="region" aria-label="Store announcements">
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-4 font-mono text-[10px] uppercase tracking-[0.14em] sm:px-6 lg:px-8">
          <span>Free shipping over ₹1,499</span>
          <span className="hidden sm:inline">Dispatch in 24–48h</span>
          <span>Edition 2026</span>
        </div>
      </div>

      {/* MINIMAL STICKY TOP NAV */}
      <header className="sticky top-0 z-40 flex h-16 items-center border-b border-ink/[0.06] bg-paper/80 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-6">
            <Link className="shrink-0 font-display text-[17px] font-semibold uppercase tracking-[0.02em] text-ink" to="/">
              KITVERSE
            </Link>
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 text-[13px] font-normal text-ink">
              <Link className="hover:text-ink-muted transition-colors py-1 whitespace-nowrap" to="/shop">Shop All</Link>
              <Link className="hover:text-ink-muted transition-colors py-1 whitespace-nowrap" to="/shop?category=club">Club Kits</Link>
              <Link className="hover:text-ink-muted transition-colors py-1 whitespace-nowrap" to="/shop?category=national">National</Link>
              <Link className="hover:text-ink-muted transition-colors py-1 whitespace-nowrap" to="/shop?retro=true">Retro Archive</Link>
              <Link className="hover:text-ink-muted transition-colors py-1 whitespace-nowrap" to="/#quality-grades">Quality</Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-4 md:gap-5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="flex h-10 items-center justify-center rounded-full px-2 text-[13px] font-normal text-ink transition-colors hover:text-ink-muted cursor-pointer sm:px-0"
            >
              <svg className="h-[18px] w-[18px] sm:hidden" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="hidden sm:inline">Search</span>
            </button>

            <Link
              to="/profile"
              aria-label="User Profile"
              className="hidden sm:inline-block text-[13px] font-normal text-ink hover:text-ink-muted transition-colors"
            >
              Account
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Bag with ${cartItemCount} items`}
              className="flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-semibold text-bone transition-opacity hover:opacity-80 sm:h-9 sm:px-[22px] sm:text-[14px] cursor-pointer whitespace-nowrap"
            >
              <span>Bag</span>
              <span className="tabular-nums">({cartItemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-1.5 text-ink cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="storefront-mobile-navigation"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav
            id="storefront-mobile-navigation"
            aria-label="Mobile navigation"
            className="lg:hidden absolute top-16 inset-x-0 bg-paper border-b border-ink/[0.06] px-6 py-4 flex flex-col gap-1 shadow-[0px_24px_24px_-12px_rgba(0,0,0,0.06)] z-40"
          >
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm font-medium text-ink" to="/shop">Shop All</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/shop?category=club">Club Kits</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/shop?category=national">National</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/shop?retro=true">Retro Archive</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/#quality-grades">Quality</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm font-medium text-ink flex items-center justify-between border-t border-ink/[0.06] pt-3 mt-1" to="/profile">
              <span>My Account</span>
              <span className="text-xs text-ink-muted">→</span>
            </Link>
          </nav>
        )}
      </header>

      {/* QUICK SEARCH MODAL */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/85 flex items-start justify-center pt-28 px-4"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="bg-ink text-bone p-6 sm:p-7 rounded-[17.6px] w-full max-w-lg border border-border/15"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <span className="text-[13px] tracking-[-0.02em] text-ink-muted font-medium">Archive Search</span>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="text-ink-muted hover:text-bone transition-colors cursor-pointer p-1"
                  aria-label="Close search"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-border/20 pb-3">
                <svg className="w-5 h-5 text-ink-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search jerseys, clubs, shorts, retro..."
                  className="w-full bg-transparent text-[15px] text-bone placeholder-ink-muted border-none outline-none font-normal tracking-[-0.02em]"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-paper text-ink text-[13px] font-medium tracking-[-0.02em] rounded-full hover:bg-surface transition-colors cursor-pointer"
                >
                  Find
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
