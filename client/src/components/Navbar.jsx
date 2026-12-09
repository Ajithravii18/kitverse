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
      {/* TOP ANNOUNCEMENT TICKER */}
      <div className="bg-[#000000] text-[#ababab] h-8 flex items-center overflow-hidden text-[13px] tracking-[0.01em] font-light select-none relative z-50">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          <div className="flex items-center gap-8 px-4 font-normal">
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
          </div>
          <div className="flex items-center gap-8 px-4 font-normal" aria-hidden="true">
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
          </div>
        </div>
      </div>

      {/* MINIMAL STICKY TOP NAV */}
      <header className="sticky top-0 z-40 bg-[#ffffff]/95 backdrop-blur-md border-b border-[#000000]/[0.08] h-16 flex items-center">
        <div className="w-full px-6 md:px-10 flex items-center justify-between">
          <div className="flex items-center gap-[28px]">
            <Link className="shrink-0 text-[16px] font-medium tracking-[0.01em] text-[#000000]" to="/">
              KITVERSE
            </Link>
            <nav className="hidden lg:flex items-center gap-[26px] text-[14px] font-normal tracking-[0.01em] text-[#000000]">
              <Link className="hover:text-[#ababab] transition-colors py-1 whitespace-nowrap" to="/shop">Shop All</Link>
              <Link className="hover:text-[#ababab] transition-colors py-1 whitespace-nowrap" to="/shop?category=club">Club Kits</Link>
              <Link className="hover:text-[#ababab] transition-colors py-1 whitespace-nowrap" to="/shop?category=national">National</Link>
              <Link className="hover:text-[#ababab] transition-colors py-1 whitespace-nowrap" to="/shop?retro=true">Retro Archive</Link>
              <Link className="hover:text-[#ababab] transition-colors py-1 whitespace-nowrap" to="/#quality-grades">Quality</Link>
            </nav>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="text-[14px] font-normal tracking-[0.01em] text-[#000000] hover:text-[#ababab] transition-colors cursor-pointer"
            >
              Search
            </button>

            <Link
              to="/profile"
              aria-label="User Profile"
              className="hidden sm:inline-block text-[14px] font-normal tracking-[0.01em] text-[#000000] hover:text-[#ababab] transition-colors"
            >
              Account
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Bag with ${cartItemCount} items`}
              className="px-[22px] py-[8px] rounded-[54px] bg-[#000000] text-[#ffffff] hover:opacity-80 font-bold text-[14px] tracking-[0.01em] transition-opacity flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Bag</span>
              <span className="tabular-nums">({cartItemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-[#000000] cursor-pointer"
              aria-label="Toggle menu"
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
          <div className="lg:hidden absolute top-16 inset-x-0 bg-[#ffffff] border-b border-[#000000]/10 px-6 py-4 flex flex-col gap-3 shadow-lg z-40">
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-medium text-[#000000]" to="/shop">Shop All</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm text-[#525252]" to="/shop?category=club">Club Kits</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm text-[#525252]" to="/shop?category=national">National</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm text-[#525252]" to="/shop?retro=true">Retro Archive</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-medium text-[#000000] flex items-center justify-between border-t border-[#000000]/10 pt-3" to="/profile">
              <span>My Account</span>
              <span className="text-xs text-[#737373]">→</span>
            </Link>
          </div>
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
              className="bg-[#0d0d0d] text-[#ffffff] p-6 sm:p-7 rounded-[17.6px] w-full max-w-lg border border-[#e5e7eb]/15"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <span className="text-[13px] tracking-[-0.02em] text-[#999999] font-medium">Archive Search</span>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="text-[#999999] hover:text-[#ffffff] transition-colors cursor-pointer p-1"
                  aria-label="Close search"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-[#e5e7eb]/20 pb-3">
                <svg className="w-5 h-5 text-[#999999] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search jerseys, clubs, shorts, retro..."
                  className="w-full bg-transparent text-[15px] text-[#ffffff] placeholder-[#999999] border-none outline-none font-normal tracking-[-0.02em]"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#ffffff] text-[#000000] text-[13px] font-medium tracking-[-0.02em] rounded-full hover:bg-[#e5e7eb] transition-colors cursor-pointer"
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
