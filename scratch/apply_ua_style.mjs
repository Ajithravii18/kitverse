import fs from 'fs';

let content = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');
content = content.replace(/\r\n/g, '\n');

// 1. SIMPLE PRODUCT CARD (Matching Kitverse homepage (Under Armour style).html)
const oldCardStart = '  const renderProductCard = (item, idx, isDarkSection = false) => {';
const oldCardEnd = '  // Dedicated Section Reveal Scroll Animation Observer';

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
        {/* 1:1 Aspect Ratio Image Vitrine (Pure, High Quality Product Photography) */}
        <div className={\`aspect-square w-full \${
          isDarkSection ? 'bg-[#252525]' : 'bg-[#f0f0f0]'
        } rounded-none flex items-center justify-center p-3 overflow-hidden mb-3 relative\`}>
          
          {/* Subtle Wishlist Heart */}
          <button
            type="button"
            onClick={(e) => handleToggleWishlist(item, e)}
            aria-label="Wishlist"
            className={\`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center z-10 cursor-pointer transition-colors \${
              isWishlisted
                ? 'text-rose-500'
                : isDarkSection
                ? 'text-[#949494] hover:text-white'
                : 'text-[#5f5f5f] hover:text-[#1d1d1d]'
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

          {/* Product Image */}
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-contain filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextSibling.style.display = 'flex';
            }}
          />

          {/* Fallback Monogram */}
          <div className="hidden text-center p-4 w-full h-full items-center justify-center flex-col">
            <div className="w-14 h-14 mx-auto mb-2 border border-[#d0d0d0] rounded-none flex items-center justify-center bg-white shadow-none font-bold text-lg font-mono text-[#1d1d1d]">
              {item.monogram}
            </div>
            <span className="text-[11px] font-mono tracking-widest text-[#5f5f5f] uppercase">{item.tagline}</span>
          </div>
        </div>

        {/* Product Info: Name & Subtitle/Meta */}
        <div className="flex flex-col gap-1 mb-3">
          <h3 className={\`text-[15px] sm:text-[16px] font-semibold tracking-tight uppercase truncate \${
            isDarkSection ? 'text-white' : 'text-[#1d1d1d]'
          }\`}>
            {item.name}
          </h3>
          <p className={\`text-[12px] truncate \${
            isDarkSection ? 'text-[#949494]' : 'text-[#5f5f5f]'
          }\`}>
            {item.subtitle ? item.subtitle.split('//')[0].trim() : ''} · {item.quality || 'Authentic'}
          </p>
        </div>

        {/* Bottom Row: Price & Add to bag */}
        <div className={\`flex items-center justify-between mt-auto pt-3 border-t \${
          isDarkSection ? 'border-[#333333]' : 'border-[#f0f0f0]'
        }\`}>
          <span className={\`text-[15px] sm:text-[16px] font-semibold \${
            isDarkSection ? 'text-white' : 'text-[#1d1d1d]'
          }\`}>
            {item.priceDisplay}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickAdd(item, 'M', e);
            }}
            className={\`text-[13px] sm:text-[14px] font-semibold underline underline-offset-4 cursor-pointer hover:opacity-75 transition-opacity \${
              isDarkSection ? 'text-white' : 'text-[#1d1d1d]'
            }\`}
          >
            Add to bag
          </button>
        </div>
      </article>
    );
  };\n\n  // Dedicated Section Reveal Scroll Animation Observer`;

const idxCardStart = content.indexOf(oldCardStart);
const idxCardEnd = content.indexOf(oldCardEnd);

if (idxCardStart === -1 || idxCardEnd === -1) {
  console.error('Could not find renderProductCard boundaries');
  process.exit(1);
}

content = content.slice(0, idxCardStart) + newRenderProductCard + content.slice(idxCardEnd + oldCardEnd.length);

// 2. FEATURED KITS HEADER (exact string replacement)
const oldFeaturedHeader = `          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-200">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">MOST DEMANDED</span>
              <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">FEATURED KITS</h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-neutral-600 font-sans font-normal leading-relaxed mt-2 md:mt-0">
              Match-calibrated jerseys selected for standout pitch graphics, heritage typography, and streetwear drape.
            </p>
          </div>`;

const newFeaturedHeader = `          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Featured kits
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Our most-wanted shirts, chosen for construction, fit and finish.
              </p>
            </div>
            <Link to="/shop" className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap">
              Shop all kits
            </Link>
          </div>`;

if (!content.includes(oldFeaturedHeader)) {
  console.error('Could not find oldFeaturedHeader');
  process.exit(1);
}
content = content.replace(oldFeaturedHeader, newFeaturedHeader);

// 3. 26/27 NEW SEASON KITS HEADER (exact string replacement)
const oldSeasonHeader = `          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-300">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">FUTURE REVEALS &amp; PROTOTYPES</span>
              <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">26/27 NEW SEASON KITS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-widest px-4 py-2 border border-[#1d1d1d] bg-white text-[#1d1d1d] rounded-none shadow-none mt-3 md:mt-0">
                LIMITED PROTOTYPE RUNS
              </span>
            </div>
          </div>`;

const newSeasonHeader = `          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                26/27 new season kits
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Released in limited quantities. Once a size sells out, it's gone.
              </p>
            </div>
            <Link to="/shop" className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap">
              View all new kits
            </Link>
          </div>`;

if (!content.includes(oldSeasonHeader)) {
  console.error('Could not find oldSeasonHeader');
  process.exit(1);
}
content = content.replace(oldSeasonHeader, newSeasonHeader);

// 4. CHOOSE BY TEAM HEADER (exact string replacement)
const oldTeamHeader = `        <div className="max-w-[1720px] mx-auto px-6 md:px-12 text-center">
          <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">03 // FEDERATIONS &amp; LEAGUES</span>
          <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 mb-12 font-sans">CHOOSE BY TEAM</h2>`;

const newTeamHeader = `        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4 text-left">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Choose your team
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Domestic and European clubs, with new kits added each season.
              </p>
            </div>
            <Link to="/shop" className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap">
              View all teams
            </Link>
          </div>`;

if (!content.includes(oldTeamHeader)) {
  console.error('Could not find oldTeamHeader');
  process.exit(1);
}
content = content.replace(oldTeamHeader, newTeamHeader);

// 5. MATCH SHORTS HEADER (exact string replacement)
const oldShortsHeader = `          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-300">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#949494]">04 // ON-PITCH ACCURACY (FIRST COPY SETS)</span>
              <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-white mt-1 font-sans">MATCH SHORTS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-widest px-4 py-2 border border-[#5f5f5f] bg-[#252525] text-white rounded-none shadow-none mt-3 md:mt-0">COMPLETE MATCH COMBINATIONS</span>
            </div>
          </div>`;

const newShortsHeader = `          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#444444] gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-white leading-none">
                Match shorts
              </h2>
              <p className="text-[#949494] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Complete the kit with shorts from the same club and season. Built to match-day specification.
              </p>
            </div>
            <Link to="/shop?q=shorts" className="text-white font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#949494] transition-colors whitespace-nowrap">
              Shop all shorts
            </Link>
          </div>`;

if (!content.includes(oldShortsHeader)) {
  console.error('Could not find oldShortsHeader');
  process.exit(1);
}
content = content.replace(oldShortsHeader, newShortsHeader);

// 6. QUALITY SECTION HEADER (exact string replacement)
const oldQualityHeader = `          <div className="mb-12 pb-4 border-b border-[#d0d0d0]">
            <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">ENGINEERING SPECS // 3 TIERS</span>
            <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">CHOOSE YOUR GRADE</h2>
          </div>`;

const newQualityHeader = `          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Choose your quality grade
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Every grade is checked before it ships. Pick the one that fits how you wear it.
              </p>
            </div>
          </div>`;

if (!content.includes(oldQualityHeader)) {
  console.error('Could not find oldQualityHeader');
  process.exit(1);
}
content = content.replace(oldQualityHeader, newQualityHeader);

// 7. REVIEWS SECTION (exact string replacement)
const oldReviewsBlock = `      {/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}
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
      </section>`;

const newReviewsBlock = `      {/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}
      <section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="reviews">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                What fans say
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Verified collector dispatches across Europe and India.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Review 1 */}
            <article style={{ '--stagger-idx': 0 }} className="stagger-item p-6 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-extrabold text-4xl text-[#1d1d1d] leading-none mb-4">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "The fit is exactly right and the crest is crisp. Worth every rupee."
              </blockquote>
              <p className="mt-auto pt-4 border-t border-[#f0f0f0] text-xs text-[#5f5f5f]">
                Tomas R. · Madrid, ES · Verified buyer
              </p>
            </article>

            {/* Review 2 */}
            <article style={{ '--stagger-idx': 1 }} className="stagger-item p-6 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-extrabold text-4xl text-[#1d1d1d] leading-none mb-4">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "Fabric feels light on match day. Delivery was fast and packaging was careful."
              </blockquote>
              <p className="mt-auto pt-4 border-t border-[#f0f0f0] text-xs text-[#5f5f5f]">
                Amrit S. · Kochi, IN · Verified buyer
              </p>
            </article>

            {/* Review 3 */}
            <article style={{ '--stagger-idx': 2 }} className="stagger-item p-6 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-extrabold text-4xl text-[#1d1d1d] leading-none mb-4">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "The showroom grade looks identical to the one on the pitch. Very impressed."
              </blockquote>
              <p className="mt-auto pt-4 border-t border-[#f0f0f0] text-xs text-[#5f5f5f]">
                Marcus N. · London, UK · Verified buyer
              </p>
            </article>
          </div>
        </div>
      </section>`;

if (!content.includes(oldReviewsBlock)) {
  console.error('Could not find oldReviewsBlock');
  process.exit(1);
}
content = content.replace(oldReviewsBlock, newReviewsBlock);

fs.writeFileSync('client/src/pages/Storefront.jsx', content, 'utf8');
console.log('Applied Under Armour HTML theme cleanly!');
