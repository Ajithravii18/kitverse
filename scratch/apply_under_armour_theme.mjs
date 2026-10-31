import fs from 'fs';

const storefrontPath = 'client/src/pages/Storefront.jsx';
let sf = fs.readFileSync(storefrontPath, 'utf8');

// 1. Change TARGET_HERO_TITLE to 'KITVERSE'
sf = sf.replace("const TARGET_HERO_TITLE = 'KITVERSE.IN';", "const TARGET_HERO_TITLE = 'KITVERSE';");

// 2. Add Top Announcement Ticker above header if not present
const promoRibbon = `{/* TOP ANNOUNCEMENT TICKER (Under Armour Promo Ribbon) */}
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
      </div>\n\n      {/* BEGIN: MainHeader */}`;

if (!sf.includes('TOP ANNOUNCEMENT TICKER')) {
  sf = sf.replace('{/* BEGIN: MainHeader */}', promoRibbon);
}

// 3. Update Header styling to Under Armour spec: clean white background, border-b #d0d0d0, 44px pill for CART
sf = sf.replace(
  /<header className="sticky top-0 z-40 bg-white\/95 backdrop-blur-md border-b border-\[#e5e5e7\] transition-all !p-0 !m-0">/g,
  '<header className="sticky top-0 z-40 bg-white border-b border-[#d0d0d0] transition-all !p-0 !m-0">'
);

// Cart pill: 44px pill, near-black fill, white text, no green dot
const oldCartBtnRegex = /<button[\s\S]*?onClick=\{\(\) => setIsCartOpen\(true\)\}[\s\S]*?<\/button>/;
const newCartBtn = `<button
              onClick={() => setIsCartOpen(true)}
              className="h-[44px] px-5 rounded-full bg-[#1d1d1d] text-white hover:bg-black font-semibold text-xs tracking-wider uppercase transition-all shadow-none flex items-center gap-2 cursor-pointer"
            >
              <span>CART ({cartCount})</span>
            </button>`;
sf = sf.replace(oldCartBtnRegex, newCartBtn);

// 4. Update Bottom-Left & Bottom-Right in Hero
const oldBottomStripRegex = /{\/\* Bottom Editorial Controls & Metas Strip \*\/}[\s\S]*?{\/\* END: ScrollZoomHero Section \*\/}/;
const newBottomStrip = `{/* Bottom Editorial Controls & Metas Strip */}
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
      </section>
      {/* END: ScrollZoomHero Section */}`;

sf = sf.replace(oldBottomStripRegex, newBottomStrip);

// 5. Update renderProductCard: 1px #1d1d1d border, 0px radius, no shadow, 44px pill button
const oldProductCardRegex = /const renderProductCard = \(item, idx\) => \{[\s\S]*?return \([\s\S]*?<\/article>\s*\);\s*\};/;

const newProductCard = `const renderProductCard = (item, idx, isDarkSection = false) => {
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
  };`;

sf = sf.replace(oldProductCardRegex, newProductCard);

fs.writeFileSync(storefrontPath, sf, 'utf8');
console.log('Part 1 applied successfully!');
