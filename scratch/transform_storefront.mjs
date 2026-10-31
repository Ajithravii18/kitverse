import fs from 'fs';

const filePath = 'client/src/pages/Storefront.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Change TARGET_HERO_TITLE to 'KITVERSE'
content = content.replace("const TARGET_HERO_TITLE = 'KITVERSE.IN';", "const TARGET_HERO_TITLE = 'KITVERSE';");

// 2. Restyle renderProductCard
const targetOldCardStart = '  const renderProductCard = (item, idx) => {';
const targetOldCardEnd = '  // Dedicated Section Reveal Scroll Animation Observer';

const newRenderProductCard = `  const renderProductCard = (item, idx, isDarkSection = false) => {
    const isWishlisted = wishlist.includes(item.slug);

    return (
      <article
        key={item.slug}
        onClick={() => setSelectedProduct(item)}
        style={{ '--stagger-idx': idx }}
        className={\`stagger-item group border \${
          isDarkSection
            ? 'border-[#444444] bg-[#1d1d1d] text-white hover:border-white'
            : 'border-[#1d1d1d] bg-white text-[#1d1d1d] hover:border-black'
        } rounded-none p-4 flex flex-col justify-between cursor-pointer shadow-none transition-all duration-200 relative select-none\`}
      >
        {/* TOP IMAGE VITRINE WITH 0px RADIUS & 1px BORDER */}
        <div className={\`mb-4 h-64 \${
          isDarkSection ? 'bg-[#252525] border-[#444444]' : 'bg-white border-[#d0d0d0]'
        } rounded-none flex items-center justify-center p-3 overflow-hidden border relative\`}>
          
          {/* Floating Top Pill (Quality Tag + Wishlist Button) */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20 pointer-events-none">
            <span className={\`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none \${
              isDarkSection ? 'bg-white text-[#1d1d1d]' : 'bg-[#1d1d1d] text-white'
            } text-[10px] font-mono font-semibold tracking-wider uppercase shadow-none pointer-events-auto\`}>
              <span className={\`w-1.5 h-1.5 rounded-full \${isDarkSection ? 'bg-[#1d1d1d]' : 'bg-white'}\`}></span>
              <span>{item.quality || 'Player spec'}</span>
            </span>

            <button
              type="button"
              onClick={(e) => handleToggleWishlist(item, e)}
              aria-label="Wishlist"
              className={\`w-8 h-8 rounded-full flex items-center justify-center transition-colors pointer-events-auto cursor-pointer shadow-none \${
                isWishlisted
                  ? 'bg-[#1d1d1d] text-white border border-[#1d1d1d]'
                  : isDarkSection
                  ? 'bg-[#1d1d1d] text-white hover:bg-white hover:text-[#1d1d1d] border border-[#5f5f5f]'
                  : 'bg-white text-[#1d1d1d] hover:bg-[#f7f7f7] border border-[#1d1d1d]'
              }\`}
            >
              <svg
                className="w-4 h-4"
                fill={isWishlisted ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth={isWishlisted ? '0' : '2'}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
          </div>

          {/* Product Image */}
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-contain p-2 vitrine-image filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextSibling.style.display = 'flex';
            }}
          />

          {/* Fallback Monogram */}
          <div className="hidden text-center p-4 w-full h-full items-center justify-center flex-col">
            <div className="w-16 h-16 mx-auto mb-2 border border-[#d0d0d0] rounded-none flex items-center justify-center bg-white shadow-none font-bold text-xl font-mono text-[#1d1d1d]">
              {item.monogram}
            </div>
            <span className="text-[11px] font-mono tracking-widest text-[#5f5f5f] uppercase">{item.tagline}</span>
          </div>
        </div>

        {/* PRODUCT INFO & INTERACTIVE CONTROLS */}
        <div className="flex flex-col gap-2.5">
          <div>
            <h3 className={\`text-lg font-['Barlow_Condensed',sans-serif] font-bold uppercase tracking-tight truncate \${
              isDarkSection ? 'text-white' : 'text-[#1d1d1d]'
            }\`}>{item.name}</h3>
            <p className={\`text-[12px] font-sans font-medium tracking-tight truncate mt-0.5 \${
              isDarkSection ? 'text-[#949494]' : 'text-[#5f5f5f]'
            }\`}>
              {item.subtitle ? item.subtitle.split('//')[0].trim() : ''}
            </p>
            
            {/* Prominent Emphasized Price Display */}
            <div className="flex items-baseline gap-2.5 mt-2.5 mb-1">
              <span className={\`text-lg sm:text-xl font-mono font-bold tracking-tight \${
                isDarkSection ? 'text-white' : 'text-[#1d1d1d]'
              }\`}>{item.priceDisplay}</span>
              {(item.originalPrice || (item.price ? \`₹\${Math.round((item.price / 100) * 2.2).toLocaleString('en-IN')}\` : null)) && (
                <span className="text-xs sm:text-sm font-mono text-[#949494] line-through font-normal">
                  {item.originalPrice || \`₹\${Math.round((item.price / 100) * 2.2).toLocaleString('en-IN')}\`}
                </span>
              )}
              <span className={\`ml-auto text-[10px] font-mono font-semibold px-2 py-0.5 rounded-none uppercase tracking-wider border \${
                isDarkSection
                  ? 'border-white/40 text-white bg-transparent'
                  : 'border-[#1d1d1d] text-[#1d1d1d] bg-white'
              }\`}>
                SALE
              </span>
            </div>

            {/* Live Stock & Dispatch Indicator */}
            <div className={\`flex items-center gap-1.5 text-[10px] font-mono font-semibold tracking-wider uppercase mt-2 \${
              isDarkSection ? 'text-[#949494]' : 'text-[#5f5f5f]'
            }\`}>
              <span className={\`w-1.5 h-1.5 rounded-full \${isDarkSection ? 'bg-white' : 'bg-[#1d1d1d]'}\`}></span>
              <span>IN STOCK • READY TO SHIP</span>
            </div>
          </div>

          {/* 44px Full Pill Action Button */}
          <button
            type="button"
            onClick={(e) => handleQuickAdd(item, 'M', e)}
            className={\`h-[44px] w-full mt-1.5 rounded-full text-[14px] font-semibold uppercase tracking-wider transition-colors shadow-none cursor-pointer flex items-center justify-center gap-2 \${
              isDarkSection
                ? 'bg-white text-[#1d1d1d] hover:bg-[#f0f0f0]'
                : 'bg-[#1d1d1d] text-white hover:bg-black'
            }\`}
          >
            <span>ADD TO CART</span>
          </button>

          {/* Micro Trust Strip */}
          <div className={\`flex items-center justify-between text-[9px] font-mono uppercase tracking-widest pt-2 border-t \${
            isDarkSection ? 'border-[#333333] text-[#949494]' : 'border-[#d0d0d0] text-[#5f5f5f]'
          }\`}>
            <span>100% AUTHENTIC</span>
            <span>48H EXPRESS DISPATCH</span>
          </div>
        </div>
      </article>
    );
  };\n\n  // Dedicated Section Reveal Scroll Animation Observer`;

const idxCardStart = content.indexOf(targetOldCardStart);
const idxCardEnd = content.indexOf(targetOldCardEnd);

if (idxCardStart === -1 || idxCardEnd === -1) {
  console.error('Could not find renderProductCard boundaries');
  process.exit(1);
}

content = content.slice(0, idxCardStart) + newRenderProductCard + content.slice(idxCardEnd + targetOldCardEnd.length);

// 3. Top Announcement Ticker & Header
const promoRibbonAndHeader = `{/* TOP ANNOUNCEMENT TICKER (Under Armour Promo Ribbon) */}
      <div className="bg-[#1d1d1d] text-white py-2 overflow-hidden border-b border-black text-[11px] font-mono tracking-widest uppercase select-none relative z-50">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          <div className="flex items-center gap-8 px-4 font-semibold">
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
          </div>
          <div className="flex items-center gap-8 px-4 font-semibold" aria-hidden="true">
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
          </div>
        </div>
      </div>

      {/* BEGIN: MainHeader */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#d0d0d0] transition-all !p-0 !m-0 h-20 flex items-center">
        <div className="max-w-[1720px] w-full mx-auto px-6 md:px-12 flex items-center justify-between">
          
          {/* Logo & Edition Pill */}
          <div className="flex items-center gap-4">
            <Link className="flex items-center gap-2.5 group" to="/">
              <div className="w-7 h-7 bg-[#1d1d1d] text-white flex items-center justify-center font-mono font-bold text-sm rounded-none">
                K
              </div>
              <span className="font-['Barlow_Condensed',sans-serif] font-bold tracking-tight text-2xl uppercase text-[#1d1d1d]">
                KITVERSE
              </span>
            </Link>
            <span className="hidden sm:inline-block font-mono text-[10px] tracking-widest text-[#5f5f5f] uppercase px-2 py-0.5 border border-[#d0d0d0] rounded-none">
              EDITION // 26
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] font-semibold tracking-wider uppercase text-[#1d1d1d] font-sans">
            <Link className="hover:text-[#5f5f5f] transition-colors py-1" to="/shop">SHOP ALL</Link>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#featured-kits">FEATURED</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#shop-by-category">CATEGORIES</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#choose-by-team">CLUBS</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#quality-grades">QUALITY</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#reviews">REVIEWS</a>
          </nav>

          {/* Action Utilities */}
          <div className="flex items-center gap-3 sm:gap-4 font-sans text-xs">
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="p-2 text-[#1d1d1d] hover:text-[#5f5f5f] transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            <Link
              to="/profile"
              aria-label="User Profile"
              className="p-2 text-[#1d1d1d] hover:text-[#5f5f5f] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="h-[44px] px-5 rounded-full bg-[#1d1d1d] text-white hover:bg-black font-semibold text-xs tracking-wider uppercase transition-all shadow-none flex items-center gap-2 cursor-pointer"
            >
              <span>CART ({cartCount})</span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-[#1d1d1d] cursor-pointer"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-[#d0d0d0] bg-white px-6 py-4 flex flex-col gap-3 font-sans shadow-none">
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" to="/shop">SHOP ALL</Link>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#featured-kits">FEATURED</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#shop-by-category">CATEGORIES</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#choose-by-team">CLUBS</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#quality-grades">QUALITY</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#reviews">REVIEWS</a>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] flex items-center justify-between" to="/profile">
              <span>MY ACCOUNT / PROFILE</span>
              <span className="text-xs text-[#5f5f5f]">→</span>
            </Link>
          </div>
        )}
      </header>`;

const oldHeaderStart = '{/* BEGIN: MainHeader */}';
const oldHeaderEnd = '{/* BEGIN: ScrollZoomHero Section (Powered by motion.dev scroll-zoom-hero pattern) */}';

const idxHStart = content.indexOf(oldHeaderStart);
const idxHEnd = content.indexOf(oldHeaderEnd);

if (idxHStart === -1 || idxHEnd === -1) {
  console.error('Could not find header boundaries');
  process.exit(1);
}

content = content.slice(0, idxHStart) + promoRibbonAndHeader + '\n\n      ' + content.slice(idxHEnd);

// 4. Hero Section: Bottom-left and Bottom-right
const oldHeroBottomStart = '{/* Bottom Editorial Controls & Metas Strip */}';
const oldHeroBottomEnd = '{/* END: ScrollZoomHero Section */}';

const idxHBStart = content.indexOf(oldHeroBottomStart);
const idxHBEnd = content.indexOf(oldHeroBottomEnd);

if (idxHBStart === -1 || idxHBEnd === -1) {
  console.error('Could not find hero bottom strip boundaries');
  process.exit(1);
}

const newHeroBottom = `{/* Bottom Editorial Controls & Metas Strip */}
          <motion.div
            style={{ opacity: metaOpacity, y: metaYBottom }}
            className="absolute bottom-4 sm:bottom-6 inset-x-0 z-30 px-6 md:px-12 pointer-events-auto"
          >
            <div className="max-w-[1720px] mx-auto flex items-end justify-between border-t border-[#d0d0d0] pt-3 sm:pt-4">
              {/* Bottom-left: a small "NEW DROP" label above a large date "01/02.07 2026" in condensed bold */}
              <div className="flex flex-col">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#5f5f5f] font-semibold">
                  NEW DROP
                </span>
                <div className="font-['Barlow_Condensed',sans-serif] text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#1d1d1d] leading-none mt-1">
                  01/02.07 <span className="font-normal text-xl sm:text-3xl text-[#5f5f5f]">2026</span>
                </div>
              </div>

              {/* Bottom-right: a white pill button "SHOP COLLECTION" with an arrow icon */}
              <a
                className="h-[44px] px-6 rounded-full bg-white text-[#1d1d1d] border border-[#1d1d1d] hover:bg-[#f7f7f7] transition-all inline-flex items-center gap-2.5 text-[14px] font-semibold uppercase tracking-wider shadow-none cursor-pointer"
                href="#featured-kits"
              >
                <span>Shop Collection</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
                </svg>
              </a>
            </div>
          </motion.div>

        </div>
      </section>\n      `;

content = content.slice(0, idxHBStart) + newHeroBottom + content.slice(idxHBEnd);

// 5. Featured Kits Section: bg-[#f7f7f7]
content = content.replace(
  /<section className="relative z-20 py-20 bg-white border-b border-\[#e5e5e7\] shadow-\[0_-12px_32px_rgba\(0,0,0,0.04\)\] section-reveal" id="featured-kits">/,
  '<section className="relative z-20 py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] shadow-none section-reveal" id="featured-kits">'
);
content = content.replace(
  /<h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">FEATURED KITS<\/h2>/,
  '<h2 className="text-3xl md:text-5xl font-[\'Barlow_Condensed\',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">FEATURED KITS</h2>'
);
content = content.replace(
  /<span className="text-xs font-mono uppercase tracking-widest text-neutral-400">MOST DEMANDED<\/span>/,
  '<span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">MOST DEMANDED</span>'
);

// 6. Shop by Category: bg-white floor
content = content.replace(
  /<section className="py-24 bg-black text-white border-b border-neutral-800 section-reveal relative z-20 overflow-hidden" id="shop-by-category" data-purpose="shop-by-category">/,
  '<section className="py-24 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal relative z-20 overflow-hidden" id="shop-by-category" data-purpose="shop-by-category">'
);
content = content.replace(
  /<h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-white mt-1 font-sans">SHOP BY CATEGORY<\/h2>/,
  '<h2 className="text-3xl md:text-5xl font-[\'Barlow_Condensed\',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">SHOP BY CATEGORY</h2>'
);
content = content.replace(
  /<span className="text-xs font-mono uppercase tracking-widest text-neutral-400">02 \/\/ ARCHIVE VITRINE \/\/ 8 CATEGORIES<\/span>/,
  '<span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">02 // ARCHIVE VITRINE // 8 CATEGORIES</span>'
);

// Blade card styling inside shop-by-category
content = content.replace(
  /className=\{`vitrine-blade cursor-pointer overflow-hidden transition-all duration-500 ease-\[cubic-bezier\(0\.16,1,0\.3,1\)\] rounded-\[20px\] border \$\{\s*isActive \? 'border-white\/30 bg-neutral-900 shadow-2xl' : 'border-white\/10 bg-neutral-950\/80 hover:border-white\/20 hover:bg-neutral-900\/50'\s*\}`\}/g,
  "className={`vitrine-blade cursor-pointer overflow-hidden transition-all duration-300 rounded-none border ${isActive ? 'border-[#1d1d1d] bg-[#1d1d1d] text-white shadow-none' : 'border-[#1d1d1d] bg-white text-[#1d1d1d] hover:bg-[#f7f7f7] shadow-none'}`}"
);

// Button inside expanded blade: 44px pill white
content = content.replace(
  /className="inline-flex items-center gap-2 sm:gap-3 bg-white text-black hover:bg-neutral-200 text-xs sm:text-sm font-bold uppercase tracking-wider px-6 py-3 rounded-full transition-all duration-300 shadow-lg active:scale-95 cursor-pointer font-sans"/g,
  'className="inline-flex items-center gap-2 sm:gap-3 bg-white text-[#1d1d1d] border border-[#1d1d1d] hover:bg-[#f0f0f0] text-[14px] font-semibold uppercase tracking-wider px-6 h-[44px] rounded-full transition-all shadow-none cursor-pointer"'
);

// 7. 26/27 New Season Kits: bg-[#f7f7f7]
content = content.replace(
  /<section className="py-20 bg-neutral-50 border-b border-\[#e5e5e7\] section-reveal" id="new-season-prototypes">/,
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="new-season-prototypes">'
);
content = content.replace(
  /<h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">26\/27 NEW SEASON KITS<\/h2>/,
  '<h2 className="text-3xl md:text-5xl font-[\'Barlow_Condensed\',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">26/27 NEW SEASON KITS</h2>'
);
content = content.replace(
  /<span className="inline-block text-\[11px\] font-mono font-bold uppercase tracking-widest px-4 py-2 border border-neutral-300 bg-white rounded-full text-black shadow-sm mt-3 md:mt-0">/,
  '<span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-widest px-4 py-2 border border-[#1d1d1d] bg-white text-[#1d1d1d] rounded-none shadow-none mt-3 md:mt-0">'
);

// 8. Choose By Team (Clubs): bg-white floor
content = content.replace(
  /<section className="py-20 bg-black text-white border-b border-neutral-900 section-reveal" id="choose-by-team">/,
  '<section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="choose-by-team">'
);
content = content.replace(
  /<h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-white mt-1 mb-12 font-sans">CHOOSE BY TEAM<\/h2>/,
  '<h2 className="text-3xl md:text-5xl font-[\'Barlow_Condensed\',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 mb-12 font-sans">CHOOSE BY TEAM</h2>'
);
content = content.replace(
  /<span className="text-xs font-mono uppercase tracking-widest text-neutral-400">03 \/\/ FEDERATIONS &amp; LEAGUES<\/span>/,
  '<span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">03 // FEDERATIONS &amp; LEAGUES</span>'
);

// Team cards inside choose-by-team
content = content.replace(
  /className="group p-5 rounded-\[17\.6px\] bg-neutral-950 border border-neutral-800 hover:border-white transition-all duration-300 flex flex-col items-center justify-between text-left cursor-pointer hover:scale-\[1\.03\]"/g,
  'className="group p-5 rounded-none bg-white border border-[#1d1d1d] hover:bg-[#f7f7f7] transition-all flex flex-col items-center justify-between text-left cursor-pointer shadow-none"'
);
content = content.replace(
  /className="w-16 h-16 rounded-full bg-white\/5 border border-white\/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"/g,
  'className="w-16 h-16 rounded-full bg-[#f7f7f7] border border-[#d0d0d0] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform"'
);
content = content.replace(
  /<span className="text-xs font-extrabold uppercase tracking-wider text-white text-center">\{team\.name\}<\/span>/g,
  '<span className="text-sm font-[\'Barlow_Condensed\',sans-serif] font-bold uppercase tracking-wider text-[#1d1d1d] text-center">{team.name}</span>'
);
content = content.replace(
  /<span className="text-\[11px\] font-mono text-neutral-400 uppercase text-center">\{team\.league\}<\/span>/g,
  '<span className="text-[11px] font-mono text-[#5f5f5f] uppercase text-center">{team.league}</span>'
);
content = content.replace(
  /className="inline-flex items-center gap-3 px-8 py-3\.5 rounded-full bg-white text-black hover:bg-neutral-200 text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md active:scale-95 cursor-pointer group"/g,
  'className="inline-flex items-center gap-3 px-8 h-[44px] rounded-full bg-[#1d1d1d] text-white hover:bg-black text-[14px] font-semibold uppercase tracking-wider transition-colors shadow-none cursor-pointer group"'
);

// 9. Match Shorts: First Copy Section Uses NEAR-BLACK Band!
content = content.replace(
  /<section className="py-20 bg-neutral-50 border-b border-\[#e5e5e7\] section-reveal" id="match-shorts">/,
  '<section className="py-20 bg-[#1d1d1d] text-white border-b border-black section-reveal" id="match-shorts">'
);
content = content.replace(
  /<h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">MATCH SHORTS<\/h2>/,
  '<h2 className="text-3xl md:text-5xl font-[\'Barlow_Condensed\',sans-serif] font-bold tracking-tight uppercase text-white mt-1 font-sans">MATCH SHORTS</h2>'
);
content = content.replace(
  /<span className="text-xs font-mono uppercase tracking-widest text-neutral-500">04 \/\/ ON-PITCH ACCURACY<\/span>/,
  '<span className="text-xs font-mono uppercase tracking-widest text-[#949494]">04 // ON-PITCH ACCURACY (FIRST COPY SETS)</span>'
);
content = content.replace(
  /<span className="inline-block text-\[11px\] font-mono font-bold uppercase tracking-widest px-4 py-2 border border-neutral-300 bg-white rounded-full text-black shadow-sm mt-3 md:mt-0">[\s\S]*?COMPLETE MATCH COMBINATIONS[\s\S]*?<\/span>/,
  '<span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-widest px-4 py-2 border border-[#5f5f5f] bg-[#252525] text-white rounded-none shadow-none mt-3 md:mt-0">COMPLETE MATCH COMBINATIONS</span>'
);
content = content.replace(
  /\{SHORTS\.map\(renderProductCard\)\}/g,
  '{SHORTS.map((item, idx) => renderProductCard(item, idx, true))}'
);

// 10. Track Pants: bg-[#f7f7f7]
content = content.replace(
  /<section className="py-20 bg-white border-b border-\[#e5e5e7\] section-reveal" id="track-pants">/,
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="track-pants">'
);
content = content.replace(
  /<h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">TRACK PANTS<\/h2>/,
  '<h2 className="text-3xl md:text-5xl font-[\'Barlow_Condensed\',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">TRACK PANTS</h2>'
);
content = content.replace(
  /<span className="text-xs font-mono uppercase tracking-widest text-neutral-400">05 \/\/ TRAVEL &amp; RUNNERS<\/span>/,
  '<span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">05 // TRAVEL &amp; RUNNERS</span>'
);
content = content.replace(
  /<span className="inline-block text-\[11px\] font-mono font-bold uppercase tracking-widest px-4 py-2 border border-neutral-300 bg-white rounded-full text-black shadow-sm mt-3 md:mt-0">[\s\S]*?WOVEN ARCHIVE APPAREL[\s\S]*?<\/span>/,
  '<span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-widest px-4 py-2 border border-[#1d1d1d] bg-white text-[#1d1d1d] rounded-none shadow-none mt-3 md:mt-0">WOVEN ARCHIVE APPAREL</span>'
);

// 11. Quality Grades: Athletic is the only near-black card in its row
const oldQualityStart = '{/* BEGIN: QualityGradesSection (ENGINEERING SPECS) */}';
const oldQualityEnd = '{/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}';

const idxQStart = content.indexOf(oldQualityStart);
const idxQEnd = content.indexOf(oldQualityEnd);

if (idxQStart === -1 || idxQEnd === -1) {
  console.error('Could not find quality grades section boundaries');
  process.exit(1);
}

const newQualitySection = `{/* BEGIN: QualityGradesSection (ENGINEERING SPECS) */}
      <section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="quality-grades">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="mb-12 pb-4 border-b border-[#d0d0d0]">
            <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">ENGINEERING SPECS // 3 TIERS</span>
            <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">CHOOSE YOUR GRADE</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Grade 01 - Fan Version (White Card) */}
            <div style={{ '--stagger-idx': 0 }} className="stagger-item p-8 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <div className="pb-6 border-b border-[#d0d0d0] flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-[#f0f0f0] border border-[#d0d0d0] flex items-center justify-center font-mono text-xs font-bold text-[#1d1d1d]">01</div>
                <span className="text-[11px] font-mono tracking-widest uppercase text-[#5f5f5f] font-semibold">FAN VERSION</span>
              </div>
              <div className="py-8">
                <h3 className="text-2xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d]">STADIUM</h3>
                <span className="text-xs font-mono uppercase tracking-wider text-[#5f5f5f] block mb-6">EMBROIDERED // REGULAR FIT</span>
                <ul className="space-y-3 text-xs sm:text-[13px] text-[#5f5f5f] font-sans leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Stitched/embroidered crests and manufacturer logos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Standard, comfortable, relaxed regular fit for everyday wear</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Durable polyester build optimized for machine wash</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Best value tier for supporters and terrace wear</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => navigate('/shop?quality=fan')}
                className="h-[44px] w-full rounded-full bg-[#1d1d1d] text-white hover:bg-black font-semibold text-[14px] uppercase tracking-wider transition-colors mt-4 cursor-pointer font-sans"
              >
                CHOOSE FAN VERSION
              </button>
            </div>

            {/* Grade 02 - Athletic / Player Version (THE ONLY NEAR-BLACK CARD IN ITS ROW) */}
            <div style={{ '--stagger-idx': 1 }} className="stagger-item p-8 rounded-none bg-[#1d1d1d] text-white border border-[#1d1d1d] shadow-none flex flex-col justify-between relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white text-[#1d1d1d] font-mono text-[10px] font-semibold uppercase tracking-widest px-4 py-1 rounded-full border border-[#1d1d1d]">
                ATHLETIC PRO GRADE
              </div>
              <div className="pb-6 border-b border-[#444444] flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-white text-[#1d1d1d] flex items-center justify-center font-mono text-xs font-bold">02</div>
                <span className="text-[11px] font-mono tracking-widest uppercase text-white font-semibold">ATHLETIC // PLAYER</span>
              </div>
              <div className="py-8">
                <h3 className="text-2xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-white">ATHLETIC MATCH-ISSUE</h3>
                <span className="text-xs font-mono uppercase tracking-wider text-[#949494] block mb-6">HEAT-APPLIED // SLIM ATHLETIC FIT</span>
                <ul className="space-y-3 text-xs sm:text-[13px] text-[#f7f7f7] font-sans leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Heat-pressed rubberized crests and logos (exact pro match specs)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Textured, lightweight, and more breathable fabric</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Athletic, slim fit (same cut as worn by pro athletes)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Highest performance tier • Complete authentic packaging</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => navigate('/shop?quality=player')}
                className="h-[44px] w-full rounded-full bg-white text-[#1d1d1d] hover:bg-[#f0f0f0] border border-[#1d1d1d] font-semibold text-[14px] uppercase tracking-wider transition-colors mt-4 cursor-pointer font-sans"
              >
                CHOOSE ATHLETIC VERSION
              </button>
            </div>

            {/* Grade 03 - Master Version (White Card) */}
            <div style={{ '--stagger-idx': 2 }} className="stagger-item p-8 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <div className="pb-6 border-b border-[#d0d0d0] flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-[#f0f0f0] border border-[#d0d0d0] flex items-center justify-center font-mono text-xs font-bold text-[#1d1d1d]">03</div>
                <span className="text-[11px] font-mono tracking-widest uppercase text-[#5f5f5f] font-semibold">MASTER VERSION</span>
              </div>
              <div className="py-8">
                <h3 className="text-2xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d]">SHOWROOM</h3>
                <span className="text-xs font-mono uppercase tracking-wider text-[#5f5f5f] block mb-6">EMBROIDERED // PREMIUM STITCHING</span>
                <ul className="space-y-3 text-xs sm:text-[13px] text-[#5f5f5f] font-sans leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Embroidered logos (premium stitching, sharper detailing)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Better FABRIC QUALITY than fan version</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Closest to showroom originals</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Flawless collector-grade finish and tags</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => navigate('/shop?quality=master')}
                className="h-[44px] w-full rounded-full bg-[#1d1d1d] text-white hover:bg-black font-semibold text-[14px] uppercase tracking-wider transition-colors mt-4 cursor-pointer font-sans"
              >
                CHOOSE MASTER VERSION
              </button>
            </div>
          </div>
        </div>
      </section>\n\n      `;

content = content.slice(0, idxQStart) + newQualitySection + content.slice(idxQEnd);

// 12. Reviews & Footer
const oldReviewsStart = '{/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}';
const oldFooterEnd = '{/* END: MinimalFooter */}';

const idxRStart = content.indexOf(oldReviewsStart);
const idxFEnd = content.indexOf(oldFooterEnd);

if (idxRStart === -1 || idxFEnd === -1) {
  console.error('Could not find reviews and footer boundaries');
  process.exit(1);
}

const newReviewsAndFooter = `{/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}
      <section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="reviews">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-[#d0d0d0]">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">VERIFIED FOOTBALL COLLECTORS</span>
              <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">COMMUNITY DISPATCH &amp; REVIEWS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-widest px-4 py-2 border border-[#1d1d1d] bg-white text-[#1d1d1d] rounded-none shadow-none mt-3 md:mt-0">
                4.9 / 5.0 RATING (2,840+ ORDERS)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Review 1 */}
            <div style={{ '--stagger-idx': 0 }} className="stagger-item p-6 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <div className="flex items-center justify-between pb-4 border-b border-[#d0d0d0]">
                <div className="flex text-[#1d1d1d] text-sm">
                  {'★'.repeat(5)}
                </div>
                <span className="text-[11px] font-mono text-[#5f5f5f]">VERIFIED DISPATCH</span>
              </div>
              <p className="py-6 text-sm md:text-[15px] text-[#5f5f5f] leading-relaxed font-sans font-normal">
                "Received the Arsenal away kit within 3 days in Mumbai. The stitching on the badge and texture of the material exceeded my expectations. Identical to original terrace gear."
              </p>
              <div className="pt-4 border-t border-[#d0d0d0] text-[11px] font-mono text-[#5f5f5f] uppercase tracking-wider font-semibold">
                <span className="text-[#1d1d1d] font-bold">ROHIT S.</span> — MUMBAI, IN • MASTER COPY
              </div>
            </div>

            {/* Review 2 */}
            <div style={{ '--stagger-idx': 1 }} className="stagger-item p-6 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <div className="flex items-center justify-between pb-4 border-b border-[#d0d0d0]">
                <div className="flex text-[#1d1d1d] text-sm">
                  {'★'.repeat(5)}
                </div>
                <span className="text-[11px] font-mono text-[#5f5f5f]">VERIFIED DISPATCH</span>
              </div>
              <p className="py-6 text-sm md:text-[15px] text-[#5f5f5f] leading-relaxed font-sans font-normal">
                "Ordered the Barcelona 26/27 Prototype. The obsidian finish and woven details are genuinely immaculate. Will definitely be picking up the shorts next."
              </p>
              <div className="pt-4 border-t border-[#d0d0d0] text-[11px] font-mono text-[#5f5f5f] uppercase tracking-wider font-semibold">
                <span className="text-[#1d1d1d] font-bold">ANANYA D.</span> — BENGALURU, IN • PLAYER PROTOTYPE
              </div>
            </div>

            {/* Review 3 */}
            <div style={{ '--stagger-idx': 2 }} className="stagger-item p-6 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <div className="flex items-center justify-between pb-4 border-b border-[#d0d0d0]">
                <div className="flex text-[#1d1d1d] text-sm">
                  {'★'.repeat(5)}
                </div>
                <span className="text-[11px] font-mono text-[#5f5f5f]">VERIFIED DISPATCH</span>
              </div>
              <p className="py-6 text-sm md:text-[15px] text-[#5f5f5f] leading-relaxed font-sans font-normal">
                "The Player Version of the Real Madrid 24/25 is completely 1:1 with genuine match shirts. Heat-pressed thermo-crest adhesion and featherweight textile are sublime."
              </p>
              <div className="pt-4 border-t border-[#d0d0d0] text-[11px] font-mono text-[#5f5f5f] uppercase tracking-wider font-semibold">
                <span className="text-[#1d1d1d] font-bold">MARCUS K.</span> — LONDON, UK • PLAYER VERSION
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: MinimalFooter */}
      <footer className="bg-white text-[#5f5f5f] pt-16 pb-12 border-t border-[#d0d0d0] relative z-30" data-purpose="site-footer">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 pb-16 border-b border-[#d0d0d0]">
            <div className="lg:col-span-2 pr-6">
              <Link className="text-2xl font-['Barlow_Condensed',sans-serif] font-extrabold tracking-tight uppercase text-[#1d1d1d] block mb-4" to="/">KITVERSE</Link>
              <p className="text-xs sm:text-sm text-[#5f5f5f] font-sans font-normal leading-relaxed mb-8 max-w-sm">
                Curated football heritage, tournament icons, and player-grade garments engineered for pitch and street.
              </p>
              <div className="flex items-center gap-4 text-xs font-mono text-[#5f5f5f]">
                <span>EST. 2026</span>
                <span>•</span>
                <span>AUTHENTIC VINTAGE &amp; MODERN</span>
              </div>
            </div>

            <div className="lg:col-span-2 pr-6">
              <span className="font-mono text-xs uppercase tracking-widest text-[#1d1d1d] font-semibold block mb-4">
                JOIN THE ARCHIVE
              </span>
              <p className="text-xs text-[#5f5f5f] font-sans leading-relaxed mb-4">
                Get first-look alerts for limited drops, secret matchday codes, and prototype restocks.
              </p>
              <div className="flex gap-2">
                <form onSubmit={(e) => { e.preventDefault(); showToast('Subscribed to drop dispatches'); }} className="flex items-center gap-2 w-full max-w-md">
                  <input
                    type="email"
                    required
                    placeholder="Enter email for private drops..."
                    className="w-full bg-[#f7f7f7] border border-[#d0d0d0] px-4 h-[44px] rounded-none text-xs text-[#1d1d1d] placeholder-[#5f5f5f] focus:outline-none focus:border-[#1d1d1d] transition-colors"
                  />
                  <button className="h-[44px] px-6 bg-[#1d1d1d] text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-black transition-colors whitespace-nowrap shadow-none cursor-pointer" type="submit">
                    JOIN
                  </button>
                </form>
              </div>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[11px] mb-2">SHOP</span>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#featured-kits">New Arrivals</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Player Version</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Master Copy</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Fan Edition</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#track-pants">Matchday Pants</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#match-shorts">Match Shorts</a>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[11px] mb-2">CLUBS</span>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop?q=Premier+League">Premier League</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop?q=La+Liga">La Liga</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop?q=Serie+A">Serie A</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop?q=Bundesliga">Bundesliga</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop?q=Ligue+1">Ligue 1</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop?q=National">National Teams</Link>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[11px] mb-2">QUALITY</span>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Fabric Spec</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Thermo Badging</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Embroidery Guide</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Washing Care</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" href="#quality-grades">Aeroready 26 Tech</a>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[11px] mb-2">HELP</span>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop">Size Guide</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/profile">Track Dispatch</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/profile">Returns &amp; Swaps</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/profile">Concierge Service</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] transition-colors py-0.5" to="/shop">Authenticity FAQ</Link>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#5f5f5f]">
            <p>© 2026 KITVERSE. ALL RIGHTS RESERVED. UNDER ARMOUR RESTYLED EDITION.</p>
            <div className="flex gap-8 mt-4 sm:mt-0 uppercase tracking-wider text-xs">
              <a className="hover:text-[#1d1d1d] transition-colors" href="#">PRIVACY</a>
              <a className="hover:text-[#1d1d1d] transition-colors" href="#">TERMS</a>
              <a className="hover:text-[#1d1d1d] transition-colors" href="#">DISPATCH</a>
              <a className="hover:text-[#1d1d1d] transition-colors" href="#">INDEX</a>
            </div>
          </div>
        </div>
      </footer>`;

content = content.slice(0, idxRStart) + newReviewsAndFooter + content.slice(idxFEnd + oldFooterEnd.length);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Transformed Storefront.jsx successfully!');
