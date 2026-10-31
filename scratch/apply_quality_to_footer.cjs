const fs = require('fs');

let code = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');

const beginMarker = '{/* BEGIN: QualityGradesSection (ENGINEERING SPECS) */}';
const endMarker = '{/* QUICK PRODUCT DETAIL MODAL */}';

const beginIdx = code.indexOf(beginMarker);
const endIdx = code.indexOf(endMarker);

if (beginIdx === -1 || endIdx === -1) {
  console.error('Markers not found! begin:', beginIdx, 'end:', endIdx);
  process.exit(1);
}

const newSection = `{/* BEGIN: QualityGradesSection (ENGINEERING SPECS) */}
      <section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="quality-grades">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-[#1d1d1d]"></span>
                <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">
                  MANUFACTURING SPEC // 03 TIERS
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Choose your quality grade
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Every grade is checked before it ships. Pick the one that fits how you wear it.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Grade 01 - Fan Version (White Card) */}
            <div style={{ '--stagger-idx': 0 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between hover:border-black transition-colors">
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#5f5f5f] block mb-1">
                  For fans
                </span>
                <h3 className="text-3xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none mb-4">
                  Original
                </h3>
                <ul className="space-y-3 text-sm text-[#5f5f5f] font-sans my-4 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Embroidered club crest &amp; manufacturer badge</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Club-standard breathable polyester fabric</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Standard relaxed regular fit for everyday &amp; terrace wear</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Durable construction optimized for frequent machine wash</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 border-t border-[#f0f0f0] mt-6">
                <button
                  onClick={() => navigate('/shop?quality=fan')}
                  className="h-[44px] w-full rounded-none bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-[#1d1d1d] font-semibold text-xs uppercase tracking-wider transition-colors font-sans cursor-pointer"
                >
                  Choose original
                </button>
              </div>
            </div>

            {/* Grade 02 - Athletic / Player Version (THE ONLY NEAR-BLACK CARD IN ITS ROW) */}
            <div style={{ '--stagger-idx': 1 }} className="stagger-item p-7 rounded-none bg-[#1d1d1d] text-white border border-[#1d1d1d] shadow-none flex flex-col justify-between relative">
              <div className="absolute -top-3 left-6 bg-white text-[#1d1d1d] font-mono text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-none border border-[#1d1d1d]">
                Most chosen
              </div>
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#d0d0d0] block mb-1">
                  Pro Match Issue
                </span>
                <h3 className="text-3xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-white leading-none mb-4">
                  Athletic
                </h3>
                <ul className="space-y-3 text-sm text-[#d0d0d0] font-sans my-4 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#999999] font-mono">—</span>
                    <span>Heat-applied bonded crest &amp; sponsor logos (exact match spec)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#999999] font-mono">—</span>
                    <span>Laser-cut ventilation and ultra-lightweight matchday fabric</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#999999] font-mono">—</span>
                    <span>Athletic aerodynamic slim cut (same cut as worn by pro athletes)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#999999] font-mono">—</span>
                    <span>Built for high-intensity match-day play &amp; tournament action</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 border-t border-[#333333] mt-6">
                <button
                  onClick={() => navigate('/shop?quality=player')}
                  className="h-[44px] w-full rounded-none bg-white text-[#1d1d1d] hover:bg-[#e5e5e5] border border-white font-semibold text-xs uppercase tracking-wider transition-colors font-sans cursor-pointer"
                >
                  Choose athletic
                </button>
              </div>
            </div>

            {/* Grade 03 - Master Version (White Card) */}
            <div style={{ '--stagger-idx': 2 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between hover:border-black transition-colors">
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#5f5f5f] block mb-1">
                  For collectors
                </span>
                <h3 className="text-3xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none mb-4">
                  Showroom
                </h3>
                <ul className="space-y-3 text-sm text-[#5f5f5f] font-sans my-4 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>1:1 Stadium showroom recreation with sharpest stitch density</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Heavyweight premium textile with authentic woven club patches</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Limited single production run with archival packaging</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Flawless collector-grade finish, swing tags, and garment bag</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 border-t border-[#f0f0f0] mt-6">
                <button
                  onClick={() => navigate('/shop?quality=master')}
                  className="h-[44px] w-full rounded-none bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-[#1d1d1d] font-semibold text-xs uppercase tracking-wider transition-colors font-sans cursor-pointer"
                >
                  Choose showroom
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}
      <section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="reviews">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-[#1d1d1d]"></span>
                <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">
                  VERIFIED DISPATCHES // 5.0 RATING
                </span>
              </div>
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
            <article style={{ '--stagger-idx': 0 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-bold text-4xl text-[#1d1d1d] leading-none mb-3">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "The fit is exactly right and the crest is crisp. Worth every rupee."
              </blockquote>
              <p className="mt-auto pt-4 border-t border-[#d0d0d0] text-xs text-[#5f5f5f] font-sans">
                Tomas R. · Madrid, ES · Verified buyer
              </p>
            </article>

            {/* Review 2 */}
            <article style={{ '--stagger-idx': 1 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-bold text-4xl text-[#1d1d1d] leading-none mb-3">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "Fabric feels light on match day. Delivery was fast and packaging was careful."
              </blockquote>
              <p className="mt-auto pt-4 border-t border-[#d0d0d0] text-xs text-[#5f5f5f] font-sans">
                Amrit S. · Kochi, IN · Verified buyer
              </p>
            </article>

            {/* Review 3 */}
            <article style={{ '--stagger-idx': 2 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-bold text-4xl text-[#1d1d1d] leading-none mb-3">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "The showroom grade looks identical to the one on the pitch. Very impressed."
              </blockquote>
              <p className="mt-auto pt-4 border-t border-[#d0d0d0] text-xs text-[#5f5f5f] font-sans">
                Marcus N. · London, UK · Verified buyer
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* BEGIN: MinimalFooter */}
      <footer className="bg-white text-[#5f5f5f] pt-16 pb-12 border-t border-[#d0d0d0] relative z-30" data-purpose="site-footer">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 pb-16 border-b border-[#d0d0d0]">
            <div className="lg:col-span-2 pr-6">
              <Link className="text-2xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] block mb-4" to="/">KITVERSE</Link>
              <p className="text-xs sm:text-sm text-[#5f5f5f] font-sans font-normal leading-relaxed mb-6 max-w-sm">
                Authentic and fan-grade football kits, released in limited drops from the clubs you follow.
              </p>
              <div className="flex items-center gap-4 text-xs font-mono text-[#5f5f5f]">
                <span>EST. 2026</span>
                <span>•</span>
                <span>AUTHENTIC VINTAGE &amp; MODERN</span>
              </div>
            </div>

            <div className="lg:col-span-2 pr-6">
              <span className="font-sans text-xs uppercase tracking-wider text-[#1d1d1d] font-semibold block mb-2">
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
                    placeholder="Enter email address..."
                    className="w-full bg-[#f7f7f7] border border-[#1d1d1d] px-4 h-[44px] rounded-none text-xs text-[#1d1d1d] placeholder-[#5f5f5f] focus:outline-none focus:border-black transition-colors"
                  />
                  <button className="h-[44px] px-6 bg-[#1d1d1d] text-white text-xs font-semibold uppercase tracking-wider rounded-none hover:bg-black transition-colors whitespace-nowrap shadow-none cursor-pointer" type="submit">
                    JOIN
                  </button>
                </form>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">SHOP</span>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#featured-kits">New Season</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#shop-by-category">First Copy</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#match-shorts">Match Shorts</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#track-pants">Track Pants</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Player Version</a>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">CLUBS</span>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=Premier+League">Premier League</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=La+Liga">La Liga</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=Serie+A">Serie A</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=Bundesliga">Bundesliga</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=National">National Teams</Link>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">QUALITY</span>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Grade Guide</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Fabric Care</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Sizing Guide</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Thermo Badging</a>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">HELP</span>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/profile">Delivery Info</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/profile">Returns &amp; Swaps</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/profile">Contact Team</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop">Authenticity</Link>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#5f5f5f]">
            <p>© 2026 KITVERSE. ALL RIGHTS RESERVED.</p>
            <div className="flex gap-8 mt-4 sm:mt-0 uppercase tracking-wider text-xs">
              <a className="hover:text-[#1d1d1d] hover:underline transition-colors" href="#">PRIVACY</a>
              <a className="hover:text-[#1d1d1d] hover:underline transition-colors" href="#">TERMS</a>
              <a className="hover:text-[#1d1d1d] hover:underline transition-colors" href="#">SHIPPING</a>
            </div>
          </div>
        </div>
      </footer>

      `;

const updatedCode = code.slice(0, beginIdx) + newSection + code.slice(endIdx);
fs.writeFileSync('client/src/pages/Storefront.jsx', updatedCode, 'utf8');
console.log('Successfully updated Quality Grades to Footer!');

